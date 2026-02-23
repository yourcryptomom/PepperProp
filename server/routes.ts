import type { Express, Request, Response } from "express";
import { createServer, type Server } from "http";
import { WebSocketServer, WebSocket } from "ws";
import { storage } from "./storage";
import {
  hashPassword, verifyPassword, generateToken, generateReferralCode, hashIpUa,
  authMiddleware, optionalAuth, requireRole
} from "./auth";
import {
  loginSchema, registerSchema, createOrderSchema, affiliateApplicationFormSchema,
  getCommissionRate
} from "@shared/schema";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {

  // ============ AUTH ROUTES ============
  app.post("/api/auth/register", async (req: Request, res: Response) => {
    try {
      const parsed = registerSchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({ error: "Invalid input", details: parsed.error.flatten() });
      }
      const { email, username, password, phone, ref, aff } = parsed.data;

      const existing = await storage.getUserByEmail(email);
      if (existing) {
        return res.status(400).json({ error: "Email already registered" });
      }

      const passwordHash = await hashPassword(password);
      const referralCode = generateReferralCode();

      let attributedAffiliateId: number | undefined;
      let attributedReferrerId: number | undefined;

      const ip = (req.headers["x-forwarded-for"] as string || req.socket.remoteAddress || "").split(",")[0].trim();
      const ua = req.headers["user-agent"] || "";
      const ipUaHash = hashIpUa(ip, ua);

      if (aff) {
        const affiliate = await storage.getAffiliateByCode(aff);
        if (affiliate && affiliate.enabled) {
          attributedAffiliateId = affiliate.id;
          await storage.updateAffiliate(affiliate.id, {
            totalRegistrations: (affiliate.totalRegistrations || 0) + 1,
          });
        }
      } else if (ref) {
        const referrer = await storage.getUserByReferralCode(ref);
        if (referrer) {
          if (referrer.email === email || (phone && referrer.phone === phone)) {
            await storage.createFraudFlag({
              userId: null,
              flagType: "self_referral",
              reason: `Self-referral attempt: email match or phone match with referrer ${referrer.id}`,
              details: { referrerEmail: referrer.email, newEmail: email },
              resolved: false,
            });
          } else if (referrer.registrationIpHash === ipUaHash) {
            await storage.createFraudFlag({
              userId: null,
              flagType: "same_device",
              reason: `Same device/IP detected for referral from user ${referrer.id}`,
              details: { ipUaHash },
              resolved: false,
            });
          } else {
            attributedReferrerId = referrer.id;
          }
        }
      }

      const user = await storage.createUser({
        email,
        username,
        phone: phone || null,
        passwordHash,
        role: "user",
        kycStatus: "pending",
        referralCode,
        attributedAffiliateId: attributedAffiliateId || null,
        attributedReferrerId: attributedReferrerId || null,
        deviceFingerprint: null,
        registrationIpHash: ipUaHash,
        registrationUaHash: ua.slice(0, 255),
      });

      const token = generateToken(user);

      await storage.createAuditEvent({
        userId: user.id,
        action: "user.registered",
        details: `New user ${username} registered`,
        timestamp: new Date(),
      });

      const { passwordHash: _, ...safeUser } = user;
      res.json({ user: safeUser, token });
    } catch (err: any) {
      console.error("Register error:", err);
      res.status(500).json({ error: "Registration failed" });
    }
  });

  app.post("/api/auth/login", async (req: Request, res: Response) => {
    try {
      const parsed = loginSchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({ error: "Invalid input" });
      }
      const { email, password } = parsed.data;

      const user = await storage.getUserByEmail(email);
      if (!user) {
        return res.status(401).json({ error: "Invalid email or password" });
      }

      const valid = await verifyPassword(password, user.passwordHash);
      if (!valid) {
        return res.status(401).json({ error: "Invalid email or password" });
      }

      const token = generateToken(user);

      await storage.createAuditEvent({
        userId: user.id,
        action: "user.login",
        details: `User ${user.username} logged in`,
        timestamp: new Date(),
      });

      const { passwordHash: _, ...safeUser } = user;
      res.json({ user: safeUser, token });
    } catch (err: any) {
      console.error("Login error:", err);
      res.status(500).json({ error: "Login failed" });
    }
  });

  app.get("/api/auth/me", authMiddleware, async (req: Request, res: Response) => {
    const { passwordHash: _, ...safeUser } = req.user!;
    res.json({ user: safeUser });
  });

  app.post("/api/auth/logout", (_req: Request, res: Response) => {
    res.json({ success: true });
  });

  // ============ SYMBOLS & MARKET DATA ============
  app.get("/api/symbols", async (_req: Request, res: Response) => {
    const syms = await storage.getSymbols();
    const marketData: Record<string, any> = {};
    for (const sym of syms) {
      const data = await storage.getMarketData(sym.symbol);
      if (data) marketData[sym.symbol] = data;
    }
    res.json({ symbols: syms, marketData });
  });

  // ============ PLANS ============
  app.get("/api/plans", async (_req: Request, res: Response) => {
    const plans = await storage.getPlans();
    res.json({ plans });
  });

  // ============ PURCHASE ============
  app.post("/api/purchase", optionalAuth, async (req: Request, res: Response) => {
    try {
      const { planId } = req.body;
      const user = req.user;
      if (!user) return res.status(401).json({ error: "Authentication required" });

      const plan = await storage.getPlan(Number(planId));
      if (!plan) return res.status(404).json({ error: "Plan not found" });

      const existingPurchases = await storage.getPurchasesByUserId(user.id);
      const isFirstPurchase = existingPurchases.length === 0;

      let originalAmount = plan.price;
      let discountAmount = 0;
      let discountReason: string | null = null;

      if (isFirstPurchase && user.attributedAffiliateId) {
        discountAmount = originalAmount * 0.20;
        discountReason = "affiliate_20_percent";
      }

      const unredeemedReward = await storage.getUnredeemedReward(user.id);
      if (unredeemedReward) {
        discountAmount = originalAmount;
        discountReason = "referral_free_challenge";
        await storage.redeemReward(unredeemedReward.id, plan.id);
      }

      const finalAmount = originalAmount - discountAmount;

      const withinWindow = isFirstPurchase && user.createdAt &&
        (Date.now() - new Date(user.createdAt).getTime()) <= 7 * 24 * 60 * 60 * 1000;

      const purchase = await storage.createPurchase({
        userId: user.id,
        planId: plan.id,
        originalAmount,
        discountAmount,
        finalAmount,
        discountReason,
        paymentMethod: req.body.paymentMethod || "USDT",
        status: "succeeded",
        affiliateId: user.attributedAffiliateId || null,
        referrerId: user.attributedReferrerId || null,
        isFirstPurchase,
        isQualified: isFirstPurchase && !!withinWindow,
      });

      if (purchase.isQualified && purchase.affiliateId) {
        const affiliate = await storage.getAffiliateByUserId(purchase.affiliateId);
        if (affiliate) {
          const newQualified = (affiliate.qualifiedCount || 0) + 1;
          const rate = getCommissionRate(newQualified, affiliate.commissionOverride);
          const commissionAmount = finalAmount * rate;

          await storage.createCommissionEntry({
            affiliateId: affiliate.id,
            purchaseId: purchase.id,
            userId: user.id,
            purchaseAmount: finalAmount,
            commissionRate: rate,
            commissionAmount,
            tierAtTime: `${(rate * 100).toFixed(0)}%`,
            status: "pending",
          });

          await storage.updateAffiliate(affiliate.id, {
            qualifiedCount: newQualified,
            totalCommissions: (affiliate.totalCommissions || 0) + commissionAmount,
            pendingCommissions: (affiliate.pendingCommissions || 0) + commissionAmount,
          });
        }

        await storage.createPurchaseAttribution({
          purchaseId: purchase.id,
          userId: user.id,
          attributionType: "affiliate",
          affiliateId: purchase.affiliateId,
          referrerId: null,
          codeUsed: null,
          commissionRate: null,
          commissionAmount: null,
          discountApplied: discountAmount,
          discountReason,
        });
      }

      if (purchase.isQualified && purchase.referrerId) {
        await storage.createPurchaseAttribution({
          purchaseId: purchase.id,
          userId: user.id,
          attributionType: "referral",
          affiliateId: null,
          referrerId: purchase.referrerId,
          codeUsed: null,
          commissionRate: null,
          commissionAmount: null,
          discountApplied: discountAmount,
          discountReason,
        });

        const stats = await storage.getReferralStats(purchase.referrerId);
        if (stats.qualifiedPurchases > 0 && stats.qualifiedPurchases % 3 === 0) {
          const existingRewards = await storage.getRewardsByUserId(purchase.referrerId);
          const milestoneRewardExists = existingRewards.some(
            r => r.qualifiedReferrals === stats.qualifiedPurchases
          );
          if (!milestoneRewardExists) {
            await storage.createRewardEntitlement({
              userId: purchase.referrerId,
              rewardType: "free_challenge",
              qualifiedReferrals: stats.qualifiedPurchases,
              milestoneThreshold: 3,
              redeemed: false,
              redeemedAt: null,
              redeemedPlanId: null,
            });
            await storage.createAuditEvent({
              userId: purchase.referrerId,
              action: "reward.earned",
              details: `Earned free challenge reward for ${stats.qualifiedPurchases} qualified referrals`,
              timestamp: new Date(),
            });
          }
        }
      }

      const account = await storage.createChallengeAccount({
        userId: user.id,
        planId: plan.id,
        status: "active",
        startingBalance: plan.accountSize,
        currentBalance: plan.accountSize,
        equity: plan.accountSize,
        unrealizedPnl: 0,
        realizedPnl: 0,
        tradingDays: 0,
        dailyPnl: 0,
        dailyLossLimit: plan.accountSize * (plan.dailyLossLimit / 100),
        totalDrawdown: plan.accountSize * (plan.totalDrawdown / 100),
        highWaterMark: plan.accountSize,
        profitTargetReached: false,
        dailyLossBreached: false,
        totalDrawdownBreached: false,
        lastTradedAt: null,
      });

      await storage.createAuditEvent({
        userId: user.id,
        action: "purchase.completed",
        details: `Purchased ${plan.name} challenge for $${finalAmount.toFixed(2)}`,
        timestamp: new Date(),
      });

      res.json({ purchase, account });
    } catch (err: any) {
      console.error("Purchase error:", err);
      res.status(500).json({ error: "Purchase failed" });
    }
  });

  // ============ CHALLENGE STATUS ============
  app.get("/api/challenge/status", optionalAuth, async (req: Request, res: Response) => {
    const userId = req.user?.id || Number(req.query.userId);
    if (!userId) return res.json({ account: null });

    const account = await storage.getChallengeAccountByUserId(userId);
    if (!account) return res.json({ account: null });

    const hist = await storage.getEquityHistory(account.id);
    res.json({ account, equityHistory: hist });
  });

  // ============ TRADING ============
  app.get("/api/trade/state", optionalAuth, async (req: Request, res: Response) => {
    const accountId = Number(req.query.accountId);
    if (!accountId) return res.json({ account: null, positions: [], openOrders: [], orderHistory: [], recentFills: [] });

    const account = await storage.getChallengeAccount(accountId);
    const pos = await storage.getPositions(accountId);
    const ords = await storage.getOrders(accountId);
    const fls = await storage.getFills(accountId);

    res.json({
      account,
      positions: pos,
      openOrders: ords.filter(o => o.status === "open"),
      orderHistory: ords.filter(o => o.status !== "open"),
      recentFills: fls.slice(-20),
    });
  });

  app.post("/api/trade/order", optionalAuth, async (req: Request, res: Response) => {
    try {
      const { accountId: rawAccountId, ...orderData } = req.body;
      const accountId = Number(rawAccountId);

      const account = await storage.getChallengeAccount(accountId);
      if (!account || account.status !== "active") {
        return res.status(400).json({ error: "No active challenge account" });
      }

      const marketData = await storage.getMarketData(orderData.symbol);
      if (!marketData) return res.status(400).json({ error: "Invalid symbol" });

      const order = await storage.createOrder({
        accountId: account.id,
        symbol: orderData.symbol,
        type: orderData.type,
        side: orderData.side,
        quantity: orderData.quantity,
        price: orderData.type === "market" ? null : orderData.price,
        triggerPrice: orderData.type === "conditional" ? orderData.triggerPrice : null,
        leverage: orderData.leverage,
        stopLoss: orderData.stopLoss || null,
        takeProfit: orderData.takeProfit || null,
        status: orderData.type === "market" ? "filled" : "open",
        filledQty: orderData.type === "market" ? orderData.quantity : 0,
        avgFillPrice: orderData.type === "market" ? marketData.markPrice : null,
        filledAt: orderData.type === "market" ? new Date() : null,
      });

      if (orderData.type === "market") {
        const fillPrice = marketData.markPrice * (orderData.side === "buy" ? 1.0002 : 0.9998);
        const fee = orderData.quantity * fillPrice * 0.0005;

        await storage.createFill({
          orderId: String(order.id),
          accountId: account.id,
          symbol: orderData.symbol,
          side: orderData.side,
          quantity: orderData.quantity,
          price: fillPrice,
          fee,
          realizedPnl: 0,
          timestamp: new Date(),
        });

        const margin = (orderData.quantity * fillPrice) / orderData.leverage;
        const liqPrice = orderData.side === "buy"
          ? fillPrice * (1 - 1 / orderData.leverage * 0.9)
          : fillPrice * (1 + 1 / orderData.leverage * 0.9);

        await storage.createPosition({
          accountId: account.id,
          symbol: orderData.symbol,
          side: orderData.side,
          quantity: orderData.quantity,
          entryPrice: fillPrice,
          markPrice: marketData.markPrice,
          leverage: orderData.leverage,
          unrealizedPnl: 0,
          margin,
          liquidationPrice: liqPrice,
          stopLoss: orderData.stopLoss || null,
          takeProfit: orderData.takeProfit || null,
        });

        await storage.updateChallengeAccount(account.id, {
          currentBalance: account.currentBalance - fee,
          lastTradedAt: new Date(),
        });
      }

      res.json({ order });
    } catch (err: any) {
      console.error("Order error:", err);
      res.status(500).json({ error: "Order failed" });
    }
  });

  app.post("/api/trade/close", optionalAuth, async (req: Request, res: Response) => {
    try {
      const { positionId, accountId: rawAccountId } = req.body;
      const accId = Number(rawAccountId);

      const allPositions = await storage.getPositions(accId);
      const position = allPositions.find(p => p.id === Number(positionId));
      if (!position) return res.status(404).json({ error: "Position not found" });

      const marketData = await storage.getMarketData(position.symbol);
      if (!marketData) return res.status(400).json({ error: "Invalid symbol" });

      const exitPrice = marketData.markPrice;
      const pnl = position.side === "buy"
        ? (exitPrice - position.entryPrice) * position.quantity
        : (position.entryPrice - exitPrice) * position.quantity;
      const fee = position.quantity * exitPrice * 0.0005;
      const netPnl = pnl - fee;

      await storage.createFill({
        orderId: "close",
        accountId: position.accountId,
        symbol: position.symbol,
        side: position.side === "buy" ? "sell" : "buy",
        quantity: position.quantity,
        price: exitPrice,
        fee,
        realizedPnl: netPnl,
        timestamp: new Date(),
      });

      const account = await storage.getChallengeAccount(position.accountId);
      if (account) {
        const newBalance = account.currentBalance + netPnl;
        const newRealizedPnl = account.realizedPnl + netPnl;
        const newDailyPnl = account.dailyPnl + netPnl;
        const dailyLossBreached = newDailyPnl < -account.dailyLossLimit;
        const totalDrawdownBreached = newBalance < account.startingBalance - account.totalDrawdown;
        const status = (dailyLossBreached || totalDrawdownBreached) ? "failed" : account.status;
        const profitTarget = account.startingBalance * 0.08;
        const profitTargetReached = newRealizedPnl >= profitTarget;

        await storage.updateChallengeAccount(account.id, {
          currentBalance: newBalance,
          equity: newBalance,
          realizedPnl: newRealizedPnl,
          dailyPnl: newDailyPnl,
          unrealizedPnl: 0,
          highWaterMark: Math.max(account.highWaterMark, newBalance),
          dailyLossBreached,
          totalDrawdownBreached,
          profitTargetReached,
          status,
        });

        await storage.addEquityPoint(account.id, { timestamp: new Date(), equity: newBalance });
      }

      await storage.closePosition(Number(positionId));
      res.json({ success: true, pnl: netPnl });
    } catch (err: any) {
      console.error("Close error:", err);
      res.status(500).json({ error: "Close failed" });
    }
  });

  // ============ CLICK TRACKING ============
  app.post("/api/track/click", async (req: Request, res: Response) => {
    try {
      const { codeType, codeValue, subId, landingUrl, referrer: referer } = req.body;
      const ip = (req.headers["x-forwarded-for"] as string || req.socket.remoteAddress || "").split(",")[0].trim();
      const ua = req.headers["user-agent"] || "";

      await storage.createClickEvent({
        codeType,
        codeValue,
        subId: subId || null,
        landingUrl: landingUrl || null,
        referrer: referer || null,
        userAgent: ua,
        ipHash: hashIpUa(ip, ua),
      });

      if (codeType === "affiliate") {
        const affiliate = await storage.getAffiliateByCode(codeValue);
        if (affiliate) {
          await storage.updateAffiliate(affiliate.id, {
            totalClicks: (affiliate.totalClicks || 0) + 1,
          });
          if (subId) {
            await storage.incrementSubIdMetric(affiliate.id, subId, "clicks");
          }
        }
      }

      res.json({ success: true });
    } catch (err: any) {
      console.error("Click tracking error:", err);
      res.status(500).json({ error: "Click tracking failed" });
    }
  });

  // ============ REFERRAL / AFFILIATE LINK HANDLERS ============
  app.get("/r/:refCode", async (req: Request, res: Response) => {
    const { refCode } = req.params;
    res.redirect(`/?ref=${refCode}`);
  });

  app.get("/a/:affiliateSlug", async (req: Request, res: Response) => {
    const { affiliateSlug } = req.params;
    const affiliate = await storage.getAffiliateBySlug(affiliateSlug);
    if (affiliate) {
      res.redirect(`/?aff=${affiliate.affiliateCode}`);
    } else {
      res.redirect("/");
    }
  });

  // ============ AFFILIATE APPLICATION ============
  app.post("/api/affiliate/apply", async (req: Request, res: Response) => {
    try {
      const parsed = affiliateApplicationFormSchema.safeParse(req.body);
      if (!parsed.success) return res.status(400).json({ error: "Invalid input", details: parsed.error.flatten() });

      const application = await storage.createAffiliateApplication({
        ...parsed.data,
        socialMedia: parsed.data.socialMedia || null,
        contactDetails: parsed.data.contactDetails || null,
        status: "pending",
      });

      await storage.createAuditEvent({
        userId: null,
        action: "affiliate.application_submitted",
        details: `Affiliate application from ${parsed.data.name} (${parsed.data.email})`,
        timestamp: new Date(),
      });

      res.json({ application });
    } catch (err: any) {
      console.error("Affiliate apply error:", err);
      res.status(500).json({ error: "Application failed" });
    }
  });

  // ============ AFFILIATE DASHBOARD (for affiliates) ============
  app.get("/api/affiliate/dashboard", authMiddleware, async (req: Request, res: Response) => {
    try {
      const affiliate = await storage.getAffiliateByUserId(req.user!.id);
      if (!affiliate) return res.status(404).json({ error: "Not an affiliate" });

      const commissions = await storage.getCommissionsByAffiliate(affiliate.id);
      const subIds = await storage.getAffiliateSubIds(affiliate.id);

      res.json({
        affiliate,
        commissions,
        subIds,
        metrics: {
          clicks: affiliate.totalClicks || 0,
          registrations: affiliate.totalRegistrations || 0,
          qualifiedPurchases: affiliate.qualifiedCount || 0,
          totalCommissions: affiliate.totalCommissions || 0,
          pendingCommissions: affiliate.pendingCommissions || 0,
          currentTier: `${(getCommissionRate(affiliate.qualifiedCount || 0, affiliate.commissionOverride) * 100).toFixed(0)}%`,
        },
      });
    } catch (err: any) {
      console.error("Affiliate dashboard error:", err);
      res.status(500).json({ error: "Failed to load dashboard" });
    }
  });

  app.post("/api/affiliate/sub-id", authMiddleware, async (req: Request, res: Response) => {
    try {
      const affiliate = await storage.getAffiliateByUserId(req.user!.id);
      if (!affiliate) return res.status(404).json({ error: "Not an affiliate" });

      const { subId, label } = req.body;
      const created = await storage.createAffiliateSubId(affiliate.id, subId, label);
      res.json({ subId: created });
    } catch (err: any) {
      res.status(500).json({ error: "Failed to create sub-ID" });
    }
  });

  // ============ USER REFERRAL DASHBOARD ============
  app.get("/api/user/referrals", authMiddleware, async (req: Request, res: Response) => {
    try {
      const user = req.user!;
      const stats = await storage.getReferralStats(user.id);
      const rewards = await storage.getRewardsByUserId(user.id);

      res.json({
        referralCode: user.referralCode,
        referralLink: `${req.protocol}://${req.get("host")}/r/${user.referralCode}`,
        registrations: stats.registrations,
        qualifiedPurchases: stats.qualifiedPurchases,
        progressToReward: stats.qualifiedPurchases % 3,
        rewards,
      });
    } catch (err: any) {
      console.error("Referral stats error:", err);
      res.status(500).json({ error: "Failed to load referral stats" });
    }
  });

  // ============ ADMIN ROUTES ============
  app.get("/api/admin/users", authMiddleware, requireRole("admin"), async (_req: Request, res: Response) => {
    const allUsers = await storage.getUsers();
    const usersWithStats = await Promise.all(allUsers.map(async (user) => {
      const account = await storage.getChallengeAccountByUserId(user.id);
      const { passwordHash: _, ...safeUser } = user;
      return {
        ...safeUser,
        challenges: account ? 1 : 0,
        balance: account?.equity || 0,
        flagged: false,
      };
    }));
    res.json({ users: usersWithStats });
  });

  app.get("/api/admin/user/:id", authMiddleware, requireRole("admin"), async (req: Request, res: Response) => {
    const user = await storage.getUser(Number(req.params.id));
    if (!user) return res.status(404).json({ error: "User not found" });

    const account = await storage.getChallengeAccountByUserId(user.id);
    const accounts = await storage.getChallengeAccounts();
    const userAccounts = accounts.filter(a => a.userId === user.id);

    const { passwordHash: _, ...safeUser } = user;
    res.json({ user: safeUser, account, accounts: userAccounts });
  });

  app.post("/api/admin/user/:id/stop", authMiddleware, requireRole("admin"), async (req: Request, res: Response) => {
    const account = await storage.getChallengeAccountByUserId(Number(req.params.id));
    if (account) {
      await storage.updateChallengeAccount(account.id, { status: "failed" });
      await storage.createAuditEvent({
        userId: req.user!.id,
        action: "admin.stop_challenge",
        details: `Admin stopped challenge for user ${req.params.id}`,
        timestamp: new Date(),
      });
    }
    res.json({ success: true });
  });

  app.get("/api/admin/audit", authMiddleware, requireRole("admin"), async (_req: Request, res: Response) => {
    const events = await storage.getAuditEvents();
    res.json({ events });
  });

  // Affiliate Applications (Admin)
  app.get("/api/admin/affiliate-applications", authMiddleware, requireRole("admin"), async (_req: Request, res: Response) => {
    const apps = await storage.getAffiliateApplications();
    res.json({ applications: apps });
  });

  app.post("/api/admin/affiliate-applications/:id/approve", authMiddleware, requireRole("admin"), async (req: Request, res: Response) => {
    try {
      const appId = Number(req.params.id);
      const application = await storage.getAffiliateApplication(appId);
      if (!application) return res.status(404).json({ error: "Application not found" });

      await storage.updateAffiliateApplication(appId, {
        status: "approved",
        reviewedBy: req.user!.id,
        reviewedAt: new Date(),
      });

      const tempPassword = await hashPassword("TempPass123!");
      let affiliateUser = await storage.getUserByEmail(application.email);
      if (!affiliateUser) {
        affiliateUser = await storage.createUser({
          email: application.email,
          username: application.name.replace(/\s+/g, "").toLowerCase(),
          phone: null,
          passwordHash: tempPassword,
          role: "affiliate",
          kycStatus: "verified",
          referralCode: generateReferralCode(),
          attributedAffiliateId: null,
          attributedReferrerId: null,
          deviceFingerprint: null,
          registrationIpHash: null,
          registrationUaHash: null,
        });
      } else {
        await storage.updateUser(affiliateUser.id, { role: "affiliate" });
      }

      const affiliateCode = generateReferralCode();
      const affiliateSlug = application.name.toLowerCase().replace(/\s+/g, "-").replace(/[^a-z0-9-]/g, "");

      const affiliate = await storage.createAffiliate({
        userId: affiliateUser.id,
        affiliateCode,
        affiliateSlug,
        enabled: true,
        commissionOverride: null,
        qualifiedCount: 0,
        totalClicks: 0,
        totalRegistrations: 0,
        totalCommissions: 0,
        pendingCommissions: 0,
      });

      await storage.createAuditEvent({
        userId: req.user!.id,
        action: "admin.affiliate_approved",
        details: `Approved affiliate application from ${application.name}`,
        timestamp: new Date(),
      });

      res.json({ success: true, affiliate });
    } catch (err: any) {
      console.error("Approve error:", err);
      res.status(500).json({ error: "Approval failed" });
    }
  });

  app.post("/api/admin/affiliate-applications/:id/reject", authMiddleware, requireRole("admin"), async (req: Request, res: Response) => {
    const appId = Number(req.params.id);
    await storage.updateAffiliateApplication(appId, {
      status: "rejected",
      reviewedBy: req.user!.id,
      reviewedAt: new Date(),
    });

    await storage.createAuditEvent({
      userId: req.user!.id,
      action: "admin.affiliate_rejected",
      details: `Rejected affiliate application ${appId}`,
      timestamp: new Date(),
    });

    res.json({ success: true });
  });

  // Affiliates list (Admin)
  app.get("/api/admin/affiliates", authMiddleware, requireRole("admin"), async (_req: Request, res: Response) => {
    const allAffiliates = await storage.getAffiliates();
    res.json({ affiliates: allAffiliates });
  });

  app.post("/api/admin/affiliates/:id/toggle", authMiddleware, requireRole("admin"), async (req: Request, res: Response) => {
    const affId = Number(req.params.id);
    const affiliates = await storage.getAffiliates();
    const aff = affiliates.find(a => a.id === affId);
    if (!aff) return res.status(404).json({ error: "Affiliate not found" });

    await storage.updateAffiliate(affId, { enabled: !aff.enabled });
    res.json({ success: true });
  });

  // Fraud flags (Admin)
  app.get("/api/admin/fraud", authMiddleware, requireRole("admin"), async (_req: Request, res: Response) => {
    const flags = await storage.getFraudFlags();
    res.json({ flags });
  });

  // Rewards (Admin)
  app.get("/api/admin/rewards", authMiddleware, requireRole("admin"), async (_req: Request, res: Response) => {
    const allUsers = await storage.getUsers();
    const allRewards: any[] = [];
    for (const user of allUsers) {
      const rewards = await storage.getRewardsByUserId(user.id);
      for (const r of rewards) {
        allRewards.push({ ...r, username: user.username, email: user.email });
      }
    }
    res.json({ rewards: allRewards });
  });

  // Manual rollup (Admin)
  app.post("/api/admin/run-rollup", authMiddleware, requireRole("admin"), async (_req: Request, res: Response) => {
    try {
      await runDailyRollup();
      res.json({ success: true });
    } catch (err: any) {
      console.error("Rollup error:", err);
      res.status(500).json({ error: "Rollup failed" });
    }
  });

  // ============ DEMO TOOLS ============
  app.post("/api/admin/demo/reset", async (_req: Request, res: Response) => {
    await storage.resetDemoData();
    await storage.createAuditEvent({
      userId: null,
      action: "demo.reset",
      details: "Demo data reset",
      timestamp: new Date(),
    });
    res.json({ success: true });
  });

  // ============ WEBSOCKET ============
  const wss = new WebSocketServer({ server: httpServer, path: "/ws/market" });
  const clients = new Set<WebSocket>();

  wss.on("connection", (ws: WebSocket) => {
    clients.add(ws);
    ws.on("close", () => clients.delete(ws));
  });

  setInterval(async () => {
    const syms = await storage.getSymbols();
    for (const sym of syms) {
      const data = await storage.getMarketData(sym.symbol);
      if (data) {
        const change = (Math.random() - 0.5) * data.markPrice * 0.001;
        const newPrice = data.markPrice + change;
        await storage.updateMarketData(sym.symbol, {
          markPrice: newPrice,
          lastPrice: newPrice,
          change24h: Math.max(-10, Math.min(10, data.change24h + (Math.random() - 0.5) * 0.1)),
          high24h: Math.max(data.high24h, newPrice),
          low24h: Math.min(data.low24h, newPrice),
        });
      }
    }

    const allMarketData: Record<string, any> = {};
    for (const sym of syms) {
      const data = await storage.getMarketData(sym.symbol);
      if (data) allMarketData[sym.symbol] = data;
    }

    const message = JSON.stringify({ type: "market", data: allMarketData });
    clients.forEach((client) => {
      if (client.readyState === WebSocket.OPEN) client.send(message);
    });

    const accounts = await storage.getChallengeAccounts();
    for (const account of accounts) {
      const pos = await storage.getPositions(account.id);
      let totalUnrealized = 0;
      for (const p of pos) {
        const md = await storage.getMarketData(p.symbol);
        if (md) {
          const pnl = p.side === "buy"
            ? (md.markPrice - p.entryPrice) * p.quantity
            : (p.entryPrice - md.markPrice) * p.quantity;
          await storage.updatePosition(p.id, { markPrice: md.markPrice, unrealizedPnl: pnl });
          totalUnrealized += pnl;
        }
      }
      if (pos.length > 0) {
        await storage.updateChallengeAccount(account.id, {
          unrealizedPnl: totalUnrealized,
          equity: account.currentBalance + totalUnrealized,
        });
      }
    }
  }, 2000);

  return httpServer;
}

// ============ DAILY ROLLUP FUNCTION ============
async function runDailyRollup() {
  const dateStr = new Date().toISOString().split("T")[0];
  const allAffiliates = await storage.getAffiliates();

  for (const aff of allAffiliates) {
    const commissions = await storage.getCommissionsByAffiliate(aff.id);
    const totalCommissions = commissions.reduce((sum, c) => sum + c.commissionAmount, 0);

    await storage.updateAffiliate(aff.id, {
      totalCommissions,
    });

    await storage.createDailyRollup({
      rollupDate: dateStr,
      affiliateId: aff.id,
      totalClicks: aff.totalClicks || 0,
      totalRegistrations: aff.totalRegistrations || 0,
      qualifiedPurchases: aff.qualifiedCount || 0,
      totalCommissions,
    });
  }

  await storage.createAuditEvent({
    userId: null,
    action: "system.daily_rollup",
    details: `Daily rollup completed for ${dateStr}`,
    timestamp: new Date(),
  });
}

export { runDailyRollup };
