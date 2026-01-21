import type { Express, Request, Response } from "express";
import { createServer, type Server } from "http";
import { WebSocketServer, WebSocket } from "ws";
import { storage } from "./storage";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  
  // ============ AUTH ROUTES ============
  app.post("/api/auth/login", async (req: Request, res: Response) => {
    const { email, password } = req.body;
    
    // Mock login - in demo mode just create/return user
    let user = await storage.getUserByEmail(email);
    if (!user) {
      user = await storage.createUser({
        email,
        username: email.split("@")[0],
        role: "trader",
        kycStatus: "pending",
      });
    }
    
    await storage.createAuditEvent({
      userId: user.id,
      action: "user.login",
      details: `User ${user.username} logged in`,
      timestamp: new Date().toISOString(),
    });
    
    res.json({ user });
  });
  
  app.post("/api/auth/register", async (req: Request, res: Response) => {
    const { email, username, password } = req.body;
    
    const existing = await storage.getUserByEmail(email);
    if (existing) {
      return res.status(400).json({ error: "Email already registered" });
    }
    
    const user = await storage.createUser({
      email,
      username,
      role: "trader",
      kycStatus: "pending",
    });
    
    await storage.createAuditEvent({
      userId: user.id,
      action: "user.registered",
      details: `New user ${username} registered`,
      timestamp: new Date().toISOString(),
    });
    
    res.json({ user });
  });
  
  app.get("/api/user/me", async (req: Request, res: Response) => {
    // In demo mode, return demo trader
    const user = await storage.getUser("demo-trader");
    res.json({ user });
  });

  // ============ SYMBOLS & MARKET DATA ============
  app.get("/api/symbols", async (req: Request, res: Response) => {
    const symbols = await storage.getSymbols();
    const marketData: Record<string, any> = {};
    
    for (const sym of symbols) {
      const data = await storage.getMarketData(sym.symbol);
      if (data) {
        marketData[sym.symbol] = data;
      }
    }
    
    res.json({ symbols, marketData });
  });

  // ============ PLANS ============
  app.get("/api/plans", async (req: Request, res: Response) => {
    const plans = await storage.getPlans();
    res.json({ plans });
  });

  // ============ PURCHASE ============
  app.post("/api/purchase", async (req: Request, res: Response) => {
    const { planId, userId, affiliateId } = req.body;
    
    const plan = await storage.getPlan(planId);
    if (!plan) {
      return res.status(404).json({ error: "Plan not found" });
    }
    
    // Create purchase
    const purchase = await storage.createPurchase({
      userId: userId || "demo-trader",
      planId,
      amount: plan.price,
      paymentMethod: "USDT",
      affiliateId: affiliateId || null,
      isRecurring: false,
    });
    
    // Create challenge account
    const account = await storage.createChallengeAccount({
      userId: userId || "demo-trader",
      planId,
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
      userId: userId || "demo-trader",
      action: "purchase.completed",
      details: `Purchased ${plan.name} challenge for $${plan.price}`,
      timestamp: new Date().toISOString(),
    });
    
    res.json({ purchase, account });
  });

  // ============ CHALLENGE STATUS ============
  app.get("/api/challenge/status", async (req: Request, res: Response) => {
    const userId = req.query.userId as string || "demo-trader";
    const account = await storage.getChallengeAccountByUserId(userId);
    
    if (!account) {
      return res.json({ account: null });
    }
    
    const equityHistory = await storage.getEquityHistory(account.id);
    res.json({ account, equityHistory });
  });

  // ============ TRADING ============
  app.get("/api/trade/state", async (req: Request, res: Response) => {
    const accountId = req.query.accountId as string || "demo-acc";
    
    const account = await storage.getChallengeAccount(accountId);
    const positions = await storage.getPositions(accountId);
    const orders = await storage.getOrders(accountId);
    const fills = await storage.getFills(accountId);
    
    res.json({
      account,
      positions,
      openOrders: orders.filter(o => o.status === "open"),
      orderHistory: orders.filter(o => o.status !== "open"),
      recentFills: fills.slice(-20),
    });
  });
  
  app.post("/api/trade/order", async (req: Request, res: Response) => {
    const { accountId, symbol, type, side, quantity, price, triggerPrice, leverage, stopLoss, takeProfit } = req.body;
    
    const account = await storage.getChallengeAccount(accountId || "demo-acc");
    if (!account || account.status !== "active") {
      return res.status(400).json({ error: "No active challenge account" });
    }
    
    const marketData = await storage.getMarketData(symbol);
    if (!marketData) {
      return res.status(400).json({ error: "Invalid symbol" });
    }
    
    // Create order
    const order = await storage.createOrder({
      accountId: account.id,
      symbol,
      type,
      side,
      quantity,
      price: type === "market" ? null : price,
      triggerPrice: type === "conditional" ? triggerPrice : null,
      leverage,
      stopLoss: stopLoss || null,
      takeProfit: takeProfit || null,
      status: type === "market" ? "filled" : "open",
      filledQty: type === "market" ? quantity : 0,
      avgFillPrice: type === "market" ? marketData.markPrice : null,
      filledAt: type === "market" ? new Date().toISOString() : null,
    });
    
    // For market orders, create fill and position
    if (type === "market") {
      const fillPrice = marketData.markPrice * (side === "buy" ? 1.0002 : 0.9998); // slippage
      const fee = quantity * fillPrice * 0.0005;
      
      await storage.createFill({
        orderId: order.id,
        accountId: account.id,
        symbol,
        side,
        quantity,
        price: fillPrice,
        fee,
        realizedPnl: 0,
        timestamp: new Date().toISOString(),
      });
      
      // Create position
      const margin = (quantity * fillPrice) / leverage;
      const liqPrice = side === "buy" 
        ? fillPrice * (1 - 1/leverage * 0.9)
        : fillPrice * (1 + 1/leverage * 0.9);
      
      await storage.createPosition({
        accountId: account.id,
        symbol,
        side,
        quantity,
        entryPrice: fillPrice,
        markPrice: marketData.markPrice,
        leverage,
        unrealizedPnl: 0,
        margin,
        liquidationPrice: liqPrice,
        stopLoss: stopLoss || null,
        takeProfit: takeProfit || null,
      });
      
      // Update account
      await storage.updateChallengeAccount(account.id, {
        currentBalance: account.currentBalance - fee,
        lastTradedAt: new Date().toISOString(),
        tradingDays: account.tradingDays + (account.lastTradedAt?.split("T")[0] !== new Date().toISOString().split("T")[0] ? 1 : 0),
      });
      
      await storage.createAuditEvent({
        userId: account.userId,
        action: "trade.executed",
        details: `${side.toUpperCase()} ${quantity} ${symbol} @ ${fillPrice.toFixed(2)}`,
        timestamp: new Date().toISOString(),
      });
    }
    
    res.json({ order });
  });
  
  app.post("/api/trade/close", async (req: Request, res: Response) => {
    const { positionId } = req.body;
    
    const positions = await storage.getPositions("demo-acc");
    const position = positions.find(p => p.id === positionId);
    
    if (!position) {
      return res.status(404).json({ error: "Position not found" });
    }
    
    const marketData = await storage.getMarketData(position.symbol);
    if (!marketData) {
      return res.status(400).json({ error: "Invalid symbol" });
    }
    
    const exitPrice = marketData.markPrice;
    const pnl = position.side === "buy"
      ? (exitPrice - position.entryPrice) * position.quantity
      : (position.entryPrice - exitPrice) * position.quantity;
    
    const fee = position.quantity * exitPrice * 0.0005;
    const netPnl = pnl - fee;
    
    // Create fill
    await storage.createFill({
      orderId: "close",
      accountId: position.accountId,
      symbol: position.symbol,
      side: position.side === "buy" ? "sell" : "buy",
      quantity: position.quantity,
      price: exitPrice,
      fee,
      realizedPnl: netPnl,
      timestamp: new Date().toISOString(),
    });
    
    // Update account
    const account = await storage.getChallengeAccount(position.accountId);
    if (account) {
      const newBalance = account.currentBalance + netPnl;
      const newRealizedPnl = account.realizedPnl + netPnl;
      const newDailyPnl = account.dailyPnl + netPnl;
      
      // Check for breaches
      const dailyLossBreached = newDailyPnl < -account.dailyLossLimit;
      const totalDrawdownBreached = newBalance < account.startingBalance - account.totalDrawdown;
      const status = (dailyLossBreached || totalDrawdownBreached) ? "failed" : account.status;
      
      // Check for profit target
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
      
      // Add equity point
      await storage.addEquityPoint(account.id, {
        timestamp: new Date().toISOString(),
        equity: newBalance,
      });
      
      if (status === "failed") {
        await storage.createAuditEvent({
          userId: account.userId,
          action: "challenge.failed",
          details: dailyLossBreached ? "Daily loss limit breached" : "Total drawdown limit breached",
          timestamp: new Date().toISOString(),
        });
      }
    }
    
    // Close position
    await storage.closePosition(positionId);
    
    res.json({ success: true, pnl: netPnl });
  });

  // ============ AFFILIATE ============
  app.get("/api/affiliate/summary", async (req: Request, res: Response) => {
    const userId = req.query.userId as string || "demo-affiliate";
    const summary = await storage.getAffiliateSummary(userId);
    res.json({ summary });
  });
  
  app.get("/api/affiliate/purchases", async (req: Request, res: Response) => {
    const userId = req.query.userId as string || "demo-affiliate";
    const purchases = await storage.getAffiliatePurchases(userId);
    res.json({ purchases });
  });

  // ============ ADMIN ============
  app.get("/api/admin/users", async (req: Request, res: Response) => {
    const users = await storage.getUsers();
    const usersWithStats = await Promise.all(users.map(async (user) => {
      const account = await storage.getChallengeAccountByUserId(user.id);
      return {
        ...user,
        challenges: account ? 1 : 0,
        balance: account?.equity || 0,
        flagged: false,
      };
    }));
    res.json({ users: usersWithStats });
  });
  
  app.get("/api/admin/user/:id", async (req: Request, res: Response) => {
    const user = await storage.getUser(req.params.id);
    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }
    
    const account = await storage.getChallengeAccountByUserId(user.id);
    const accounts = await storage.getChallengeAccounts();
    const userAccounts = accounts.filter(a => a.userId === user.id);
    
    res.json({ user, account, accounts: userAccounts });
  });
  
  app.post("/api/admin/user/:id/stop", async (req: Request, res: Response) => {
    const account = await storage.getChallengeAccountByUserId(req.params.id);
    if (account) {
      await storage.updateChallengeAccount(account.id, { status: "failed" });
      
      await storage.createAuditEvent({
        userId: "admin",
        action: "admin.stop_challenge",
        details: `Admin stopped challenge for user ${req.params.id}`,
        timestamp: new Date().toISOString(),
      });
    }
    res.json({ success: true });
  });
  
  app.post("/api/admin/rules/override", async (req: Request, res: Response) => {
    const { userId, dailyLossLimit, totalDrawdown } = req.body;
    
    const account = await storage.getChallengeAccountByUserId(userId);
    if (account) {
      await storage.updateChallengeAccount(account.id, {
        dailyLossLimit: dailyLossLimit || account.dailyLossLimit,
        totalDrawdown: totalDrawdown || account.totalDrawdown,
      });
      
      await storage.createAuditEvent({
        userId: "admin",
        action: "rule.override",
        details: `Rules overridden for user ${userId}`,
        timestamp: new Date().toISOString(),
      });
    }
    res.json({ success: true });
  });
  
  app.get("/api/admin/audit", async (req: Request, res: Response) => {
    const events = await storage.getAuditEvents();
    res.json({ events });
  });

  // ============ DEMO TOOLS ============
  app.post("/api/admin/demo/reset", async (req: Request, res: Response) => {
    await storage.resetDemoData();
    
    await storage.createAuditEvent({
      userId: "admin",
      action: "demo.reset",
      details: "Demo data reset to initial state",
      timestamp: new Date().toISOString(),
    });
    
    res.json({ success: true });
  });
  
  app.post("/api/admin/demo/simulate-new-day", async (req: Request, res: Response) => {
    const account = await storage.getChallengeAccount("demo-acc");
    if (account) {
      await storage.updateChallengeAccount(account.id, {
        dailyPnl: 0,
        tradingDays: account.tradingDays + 1,
      });
      
      await storage.addEquityPoint(account.id, {
        timestamp: new Date().toISOString(),
        equity: account.equity,
      });
    }
    
    await storage.createAuditEvent({
      userId: "admin",
      action: "demo.simulate_new_day",
      details: "Simulated new trading day (00:00 UTC reset)",
      timestamp: new Date().toISOString(),
    });
    
    res.json({ success: true });
  });
  
  app.post("/api/admin/demo/pass-challenge", async (req: Request, res: Response) => {
    const account = await storage.getChallengeAccount("demo-acc");
    if (account) {
      const profitTarget = account.startingBalance * 0.08;
      
      await storage.updateChallengeAccount(account.id, {
        status: "passed",
        tradingDays: 5,
        realizedPnl: profitTarget,
        currentBalance: account.startingBalance + profitTarget,
        equity: account.startingBalance + profitTarget,
        highWaterMark: account.startingBalance + profitTarget,
        profitTargetReached: true,
      });
    }
    
    await storage.createAuditEvent({
      userId: "admin",
      action: "demo.pass_challenge",
      details: "Demo trader challenge passed via admin tool",
      timestamp: new Date().toISOString(),
    });
    
    res.json({ success: true });
  });
  
  app.post("/api/admin/demo/fake-payout", async (req: Request, res: Response) => {
    const payout = await storage.createPayout({
      userId: "demo-trader",
      accountId: "demo-acc",
      amount: 1600,
      status: "completed",
      walletAddress: "0x1a2b3c4d5e6f7890abcdef1234567890abcdef12",
      txHash: "0x" + Math.random().toString(16).slice(2, 66),
      processedAt: new Date().toISOString(),
    });
    
    await storage.createAuditEvent({
      userId: "admin",
      action: "demo.fake_payout",
      details: "Simulated payout of $1,600 for demo trader",
      timestamp: new Date().toISOString(),
    });
    
    res.json({ success: true, payout });
  });

  // ============ WEBSOCKET ============
  const wss = new WebSocketServer({ server: httpServer, path: "/ws/market" });
  
  const clients = new Set<WebSocket>();
  
  wss.on("connection", (ws: WebSocket) => {
    clients.add(ws);
    
    ws.on("close", () => {
      clients.delete(ws);
    });
  });
  
  // Simulate market data updates
  setInterval(async () => {
    const symbols = await storage.getSymbols();
    
    for (const sym of symbols) {
      const data = await storage.getMarketData(sym.symbol);
      if (data) {
        // Random walk
        const change = (Math.random() - 0.5) * data.markPrice * 0.001;
        const newPrice = data.markPrice + change;
        const newChange24h = data.change24h + (Math.random() - 0.5) * 0.1;
        
        await storage.updateMarketData(sym.symbol, {
          markPrice: newPrice,
          lastPrice: newPrice,
          change24h: Math.max(-10, Math.min(10, newChange24h)),
          high24h: Math.max(data.high24h, newPrice),
          low24h: Math.min(data.low24h, newPrice),
        });
      }
    }
    
    // Broadcast to all clients
    const allMarketData: Record<string, any> = {};
    for (const sym of symbols) {
      const data = await storage.getMarketData(sym.symbol);
      if (data) {
        allMarketData[sym.symbol] = data;
      }
    }
    
    const message = JSON.stringify({ type: "market", data: allMarketData });
    clients.forEach((client) => {
      if (client.readyState === WebSocket.OPEN) {
        client.send(message);
      }
    });
    
    // Update positions with new mark prices
    const accounts = await storage.getChallengeAccounts();
    for (const account of accounts) {
      const positions = await storage.getPositions(account.id);
      let totalUnrealized = 0;
      
      for (const pos of positions) {
        const marketData = await storage.getMarketData(pos.symbol);
        if (marketData) {
          const pnl = pos.side === "buy"
            ? (marketData.markPrice - pos.entryPrice) * pos.quantity
            : (pos.entryPrice - marketData.markPrice) * pos.quantity;
          
          await storage.updatePosition(pos.id, {
            markPrice: marketData.markPrice,
            unrealizedPnl: pnl,
          });
          
          totalUnrealized += pnl;
        }
      }
      
      // Update account equity
      if (positions.length > 0) {
        await storage.updateChallengeAccount(account.id, {
          unrealizedPnl: totalUnrealized,
          equity: account.currentBalance + totalUnrealized,
        });
      }
    }
  }, 2000);

  return httpServer;
}
