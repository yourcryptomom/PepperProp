import { eq, desc, and, sql, gte, lte } from "drizzle-orm";
import { db } from "./db";
import {
  users, challengePlans, challengeAccounts, orders, positions, fills,
  purchases, payouts, auditEvents, equityHistory, clickEvents,
  affiliateApplications, affiliates, affiliateSubIds, commissionLedger,
  fraudFlags, rewardEntitlements, dailyRollups, purchaseAttributions, symbols as symbolsTable,
  type User, type InsertUser, type ChallengePlan, type ChallengeAccount,
  type Order, type Position, type Fill, type Purchase, type Payout,
  type AuditEvent, type EquityPoint, type MarketData, type Symbol,
  type ClickEvent, type InsertClickEvent,
  type AffiliateApplication, type InsertAffiliateApplication,
  type Affiliate, type InsertAffiliate,
  type AffiliateSubId, type CommissionEntry, type FraudFlag,
  type RewardEntitlement, type DailyRollup, type PurchaseAttribution,
} from "@shared/schema";

export interface IStorage {
  getUser(id: number): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  getUserByReferralCode(code: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  getUsers(): Promise<User[]>;
  updateUser(id: number, updates: Partial<User>): Promise<User | undefined>;

  getPlans(): Promise<ChallengePlan[]>;
  getPlan(id: number): Promise<ChallengePlan | undefined>;

  getChallengeAccount(id: number): Promise<ChallengeAccount | undefined>;
  getChallengeAccountByUserId(userId: number): Promise<ChallengeAccount | undefined>;
  createChallengeAccount(account: Omit<ChallengeAccount, "id" | "createdAt">): Promise<ChallengeAccount>;
  updateChallengeAccount(id: number, updates: Partial<ChallengeAccount>): Promise<ChallengeAccount | undefined>;
  getChallengeAccounts(): Promise<ChallengeAccount[]>;

  createOrder(order: Omit<Order, "id" | "createdAt">): Promise<Order>;
  getOrders(accountId: number): Promise<Order[]>;
  updateOrder(id: number, updates: Partial<Order>): Promise<Order | undefined>;

  createPosition(position: Omit<Position, "id" | "createdAt">): Promise<Position>;
  getPositions(accountId: number): Promise<Position[]>;
  updatePosition(id: number, updates: Partial<Position>): Promise<Position | undefined>;
  closePosition(id: number): Promise<void>;

  createFill(fill: Omit<Fill, "id">): Promise<Fill>;
  getFills(accountId: number): Promise<Fill[]>;

  createPurchase(purchase: Omit<Purchase, "id" | "createdAt">): Promise<Purchase>;
  getPurchases(): Promise<Purchase[]>;
  getPurchasesByUserId(userId: number): Promise<Purchase[]>;
  getFirstPurchaseByUserId(userId: number): Promise<Purchase | undefined>;

  createPayout(payout: Omit<Payout, "id" | "createdAt">): Promise<Payout>;
  getPayouts(userId: number): Promise<Payout[]>;
  updatePayout(id: number, updates: Partial<Payout>): Promise<Payout | undefined>;

  createAuditEvent(event: Omit<AuditEvent, "id">): Promise<AuditEvent>;
  getAuditEvents(): Promise<AuditEvent[]>;

  getSymbols(): Promise<Symbol[]>;
  getMarketData(symbol: string): Promise<MarketData | undefined>;
  updateMarketData(symbol: string, data: Partial<MarketData>): Promise<void>;

  getEquityHistory(accountId: number): Promise<EquityPoint[]>;
  addEquityPoint(accountId: number, point: { equity: number; timestamp: Date }): Promise<void>;

  createClickEvent(event: InsertClickEvent): Promise<ClickEvent>;
  getClickEventsByCode(codeType: string, codeValue: string, since?: Date): Promise<ClickEvent[]>;

  createAffiliateApplication(app: InsertAffiliateApplication): Promise<AffiliateApplication>;
  getAffiliateApplications(): Promise<AffiliateApplication[]>;
  getAffiliateApplication(id: number): Promise<AffiliateApplication | undefined>;
  updateAffiliateApplication(id: number, updates: Partial<AffiliateApplication>): Promise<AffiliateApplication | undefined>;

  createAffiliate(affiliate: InsertAffiliate): Promise<Affiliate>;
  getAffiliateByUserId(userId: number): Promise<Affiliate | undefined>;
  getAffiliateByCode(code: string): Promise<Affiliate | undefined>;
  getAffiliateBySlug(slug: string): Promise<Affiliate | undefined>;
  getAffiliates(): Promise<Affiliate[]>;
  updateAffiliate(id: number, updates: Partial<Affiliate>): Promise<Affiliate | undefined>;

  createAffiliateSubId(affiliateId: number, subId: string, label?: string): Promise<AffiliateSubId>;
  getAffiliateSubIds(affiliateId: number): Promise<AffiliateSubId[]>;
  incrementSubIdMetric(affiliateId: number, subId: string, metric: 'clicks' | 'registrations' | 'purchases'): Promise<void>;

  createCommissionEntry(entry: Omit<CommissionEntry, "id" | "createdAt">): Promise<CommissionEntry>;
  getCommissionsByAffiliate(affiliateId: number): Promise<CommissionEntry[]>;

  createFraudFlag(flag: Omit<FraudFlag, "id" | "createdAt">): Promise<FraudFlag>;
  getFraudFlags(): Promise<FraudFlag[]>;

  createRewardEntitlement(reward: Omit<RewardEntitlement, "id" | "createdAt">): Promise<RewardEntitlement>;
  getRewardsByUserId(userId: number): Promise<RewardEntitlement[]>;
  getUnredeemedReward(userId: number): Promise<RewardEntitlement | undefined>;
  redeemReward(id: number, planId: number): Promise<void>;

  createDailyRollup(rollup: Omit<DailyRollup, "id" | "createdAt">): Promise<DailyRollup>;

  createPurchaseAttribution(attr: Omit<PurchaseAttribution, "id" | "createdAt">): Promise<PurchaseAttribution>;

  getReferralStats(userId: number): Promise<{ registrations: number; qualifiedPurchases: number }>;

  seedInitialData(): Promise<void>;
  resetDemoData(): Promise<void>;
}

// In-memory market data cache (not persisted — changes every 2s)
const marketDataCache: Map<string, MarketData> = new Map();

export class PgStorage implements IStorage {
  // ====== USERS ======
  async getUser(id: number) {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }
  async getUserByEmail(email: string) {
    const [user] = await db.select().from(users).where(eq(users.email, email));
    return user;
  }
  async getUserByReferralCode(code: string) {
    const [user] = await db.select().from(users).where(eq(users.referralCode, code));
    return user;
  }
  async createUser(user: InsertUser) {
    const [created] = await db.insert(users).values(user).returning();
    return created;
  }
  async getUsers() {
    return db.select().from(users);
  }
  async updateUser(id: number, updates: Partial<User>) {
    const [updated] = await db.update(users).set(updates).where(eq(users.id, id)).returning();
    return updated;
  }

  // ====== PLANS ======
  async getPlans() {
    return db.select().from(challengePlans);
  }
  async getPlan(id: number) {
    const [plan] = await db.select().from(challengePlans).where(eq(challengePlans.id, id));
    return plan;
  }

  // ====== CHALLENGE ACCOUNTS ======
  async getChallengeAccount(id: number) {
    const [acc] = await db.select().from(challengeAccounts).where(eq(challengeAccounts.id, id));
    return acc;
  }
  async getChallengeAccountByUserId(userId: number) {
    const [acc] = await db.select().from(challengeAccounts).where(eq(challengeAccounts.userId, userId));
    return acc;
  }
  async createChallengeAccount(account: Omit<ChallengeAccount, "id" | "createdAt">) {
    const [created] = await db.insert(challengeAccounts).values(account).returning();
    return created;
  }
  async updateChallengeAccount(id: number, updates: Partial<ChallengeAccount>) {
    const [updated] = await db.update(challengeAccounts).set(updates).where(eq(challengeAccounts.id, id)).returning();
    return updated;
  }
  async getChallengeAccounts() {
    return db.select().from(challengeAccounts);
  }

  // ====== ORDERS ======
  async createOrder(order: Omit<Order, "id" | "createdAt">) {
    const [created] = await db.insert(orders).values(order).returning();
    return created;
  }
  async getOrders(accountId: number) {
    return db.select().from(orders).where(eq(orders.accountId, accountId));
  }
  async updateOrder(id: number, updates: Partial<Order>) {
    const [updated] = await db.update(orders).set(updates).where(eq(orders.id, id)).returning();
    return updated;
  }

  // ====== POSITIONS ======
  async createPosition(position: Omit<Position, "id" | "createdAt">) {
    const [created] = await db.insert(positions).values(position).returning();
    return created;
  }
  async getPositions(accountId: number) {
    return db.select().from(positions).where(eq(positions.accountId, accountId));
  }
  async updatePosition(id: number, updates: Partial<Position>) {
    const [updated] = await db.update(positions).set(updates).where(eq(positions.id, id)).returning();
    return updated;
  }
  async closePosition(id: number) {
    await db.delete(positions).where(eq(positions.id, id));
  }

  // ====== FILLS ======
  async createFill(fill: Omit<Fill, "id">) {
    const [created] = await db.insert(fills).values(fill).returning();
    return created;
  }
  async getFills(accountId: number) {
    return db.select().from(fills).where(eq(fills.accountId, accountId));
  }

  // ====== PURCHASES ======
  async createPurchase(purchase: Omit<Purchase, "id" | "createdAt">) {
    const [created] = await db.insert(purchases).values(purchase).returning();
    return created;
  }
  async getPurchases() {
    return db.select().from(purchases);
  }
  async getPurchasesByUserId(userId: number) {
    return db.select().from(purchases).where(eq(purchases.userId, userId));
  }
  async getFirstPurchaseByUserId(userId: number) {
    const [purchase] = await db.select().from(purchases)
      .where(and(eq(purchases.userId, userId), eq(purchases.isFirstPurchase, true)));
    return purchase;
  }

  // ====== PAYOUTS ======
  async createPayout(payout: Omit<Payout, "id" | "createdAt">) {
    const [created] = await db.insert(payouts).values(payout).returning();
    return created;
  }
  async getPayouts(userId: number) {
    return db.select().from(payouts).where(eq(payouts.userId, userId));
  }
  async updatePayout(id: number, updates: Partial<Payout>) {
    const [updated] = await db.update(payouts).set(updates).where(eq(payouts.id, id)).returning();
    return updated;
  }

  // ====== AUDIT ======
  async createAuditEvent(event: Omit<AuditEvent, "id">) {
    const [created] = await db.insert(auditEvents).values(event).returning();
    return created;
  }
  async getAuditEvents() {
    return db.select().from(auditEvents).orderBy(desc(auditEvents.timestamp));
  }

  // ====== SYMBOLS (DB-backed) ======
  async getSymbols() {
    return db.select().from(symbolsTable);
  }

  // ====== MARKET DATA (in-memory cache) ======
  async getMarketData(symbol: string) {
    return marketDataCache.get(symbol);
  }
  async updateMarketData(symbol: string, data: Partial<MarketData>) {
    const existing = marketDataCache.get(symbol);
    if (existing) {
      marketDataCache.set(symbol, { ...existing, ...data });
    } else {
      marketDataCache.set(symbol, data as MarketData);
    }
  }

  // ====== EQUITY HISTORY ======
  async getEquityHistory(accountId: number) {
    return db.select().from(equityHistory).where(eq(equityHistory.accountId, accountId)).orderBy(equityHistory.timestamp);
  }
  async addEquityPoint(accountId: number, point: { equity: number; timestamp: Date }) {
    await db.insert(equityHistory).values({ accountId, equity: point.equity, timestamp: point.timestamp });
  }

  // ====== CLICK EVENTS ======
  async createClickEvent(event: InsertClickEvent) {
    const [created] = await db.insert(clickEvents).values(event).returning();
    return created;
  }
  async getClickEventsByCode(codeType: string, codeValue: string, since?: Date) {
    const conditions = [eq(clickEvents.codeType, codeType), eq(clickEvents.codeValue, codeValue)];
    if (since) conditions.push(gte(clickEvents.createdAt, since));
    return db.select().from(clickEvents).where(and(...conditions));
  }

  // ====== AFFILIATE APPLICATIONS ======
  async createAffiliateApplication(app: InsertAffiliateApplication) {
    const [created] = await db.insert(affiliateApplications).values(app).returning();
    return created;
  }
  async getAffiliateApplications() {
    return db.select().from(affiliateApplications).orderBy(desc(affiliateApplications.createdAt));
  }
  async getAffiliateApplication(id: number) {
    const [app] = await db.select().from(affiliateApplications).where(eq(affiliateApplications.id, id));
    return app;
  }
  async updateAffiliateApplication(id: number, updates: Partial<AffiliateApplication>) {
    const [updated] = await db.update(affiliateApplications).set(updates).where(eq(affiliateApplications.id, id)).returning();
    return updated;
  }

  // ====== AFFILIATES ======
  async createAffiliate(affiliate: InsertAffiliate) {
    const [created] = await db.insert(affiliates).values(affiliate).returning();
    return created;
  }
  async getAffiliateByUserId(userId: number) {
    const [aff] = await db.select().from(affiliates).where(eq(affiliates.userId, userId));
    return aff;
  }
  async getAffiliateByCode(code: string) {
    const [aff] = await db.select().from(affiliates).where(eq(affiliates.affiliateCode, code));
    return aff;
  }
  async getAffiliateBySlug(slug: string) {
    const [aff] = await db.select().from(affiliates).where(eq(affiliates.affiliateSlug, slug));
    return aff;
  }
  async getAffiliates() {
    return db.select().from(affiliates);
  }
  async updateAffiliate(id: number, updates: Partial<Affiliate>) {
    const [updated] = await db.update(affiliates).set(updates).where(eq(affiliates.id, id)).returning();
    return updated;
  }

  // ====== AFFILIATE SUB-IDS ======
  async createAffiliateSubId(affiliateId: number, subId: string, label?: string) {
    const [created] = await db.insert(affiliateSubIds).values({ affiliateId, subId, label }).returning();
    return created;
  }
  async getAffiliateSubIds(affiliateId: number) {
    return db.select().from(affiliateSubIds).where(eq(affiliateSubIds.affiliateId, affiliateId));
  }
  async incrementSubIdMetric(affiliateId: number, subId: string, metric: 'clicks' | 'registrations' | 'purchases') {
    const col = metric === 'clicks' ? affiliateSubIds.clicks : metric === 'registrations' ? affiliateSubIds.registrations : affiliateSubIds.purchases;
    await db.update(affiliateSubIds).set({ [metric]: sql`${col} + 1` })
      .where(and(eq(affiliateSubIds.affiliateId, affiliateId), eq(affiliateSubIds.subId, subId)));
  }

  // ====== COMMISSION LEDGER ======
  async createCommissionEntry(entry: Omit<CommissionEntry, "id" | "createdAt">) {
    const [created] = await db.insert(commissionLedger).values(entry).returning();
    return created;
  }
  async getCommissionsByAffiliate(affiliateId: number) {
    return db.select().from(commissionLedger).where(eq(commissionLedger.affiliateId, affiliateId)).orderBy(desc(commissionLedger.createdAt));
  }

  // ====== FRAUD FLAGS ======
  async createFraudFlag(flag: Omit<FraudFlag, "id" | "createdAt">) {
    const [created] = await db.insert(fraudFlags).values(flag).returning();
    return created;
  }
  async getFraudFlags() {
    return db.select().from(fraudFlags).orderBy(desc(fraudFlags.createdAt));
  }

  // ====== REWARDS ======
  async createRewardEntitlement(reward: Omit<RewardEntitlement, "id" | "createdAt">) {
    const [created] = await db.insert(rewardEntitlements).values(reward).returning();
    return created;
  }
  async getRewardsByUserId(userId: number) {
    return db.select().from(rewardEntitlements).where(eq(rewardEntitlements.userId, userId));
  }
  async getUnredeemedReward(userId: number) {
    const [reward] = await db.select().from(rewardEntitlements)
      .where(and(eq(rewardEntitlements.userId, userId), eq(rewardEntitlements.redeemed, false)));
    return reward;
  }
  async redeemReward(id: number, planId: number) {
    await db.update(rewardEntitlements).set({ redeemed: true, redeemedAt: new Date(), redeemedPlanId: planId }).where(eq(rewardEntitlements.id, id));
  }

  // ====== DAILY ROLLUPS ======
  async createDailyRollup(rollup: Omit<DailyRollup, "id" | "createdAt">) {
    const [created] = await db.insert(dailyRollups).values(rollup).returning();
    return created;
  }

  // ====== PURCHASE ATTRIBUTIONS ======
  async createPurchaseAttribution(attr: Omit<PurchaseAttribution, "id" | "createdAt">) {
    const [created] = await db.insert(purchaseAttributions).values(attr).returning();
    return created;
  }

  // ====== REFERRAL STATS ======
  async getReferralStats(userId: number) {
    const referredUsers = await db.select().from(users).where(eq(users.attributedReferrerId, userId));
    const referredUserIds = referredUsers.map(u => u.id);

    let qualifiedPurchases = 0;
    for (const uid of referredUserIds) {
      const [purchase] = await db.select().from(purchases)
        .where(and(eq(purchases.userId, uid), eq(purchases.isQualified, true), eq(purchases.referrerId, userId)));
      if (purchase) qualifiedPurchases++;
    }

    return { registrations: referredUsers.length, qualifiedPurchases };
  }

  // ====== SEED DATA ======
  async seedInitialData() {
    const existingPlans = await db.select().from(challengePlans);
    if (existingPlans.length > 0) return;

    const planData = [
      { name: "Starter", accountSize: 5000, price: 49, challengeType: "1-step" as const, profitTarget: 8, dailyLossLimit: 5, totalDrawdown: 10, minTradingDays: 5, maxLeverageBtcEth: 5, maxLeverageAlts: 3 },
      { name: "Standard", accountSize: 10000, price: 99, challengeType: "1-step" as const, profitTarget: 8, dailyLossLimit: 5, totalDrawdown: 10, minTradingDays: 5, maxLeverageBtcEth: 5, maxLeverageAlts: 3 },
      { name: "Professional", accountSize: 25000, price: 199, challengeType: "1-step" as const, profitTarget: 8, dailyLossLimit: 5, totalDrawdown: 10, minTradingDays: 5, maxLeverageBtcEth: 5, maxLeverageAlts: 3 },
      { name: "Advanced", accountSize: 50000, price: 349, challengeType: "1-step" as const, profitTarget: 8, dailyLossLimit: 5, totalDrawdown: 10, minTradingDays: 5, maxLeverageBtcEth: 5, maxLeverageAlts: 3 },
      { name: "Elite", accountSize: 100000, price: 599, challengeType: "1-step" as const, profitTarget: 8, dailyLossLimit: 5, totalDrawdown: 10, minTradingDays: 5, maxLeverageBtcEth: 5, maxLeverageAlts: 3 },
    ];
    await db.insert(challengePlans).values(planData);

    const symbolData = [
      { symbol: "BTCUSDT", baseAsset: "BTC", quoteAsset: "USDT", tickSize: 0.01, lotSize: 0.001, maxLeverage: 5 },
      { symbol: "ETHUSDT", baseAsset: "ETH", quoteAsset: "USDT", tickSize: 0.01, lotSize: 0.01, maxLeverage: 5 },
      { symbol: "SOLUSDT", baseAsset: "SOL", quoteAsset: "USDT", tickSize: 0.01, lotSize: 0.1, maxLeverage: 3 },
      { symbol: "XRPUSDT", baseAsset: "XRP", quoteAsset: "USDT", tickSize: 0.0001, lotSize: 1, maxLeverage: 3 },
      { symbol: "BNBUSDT", baseAsset: "BNB", quoteAsset: "USDT", tickSize: 0.01, lotSize: 0.01, maxLeverage: 3 },
      { symbol: "ADAUSDT", baseAsset: "ADA", quoteAsset: "USDT", tickSize: 0.0001, lotSize: 1, maxLeverage: 3 },
    ];
    await db.insert(symbolsTable).values(symbolData);

    const priceData: Record<string, { price: number; change: number }> = {
      BTCUSDT: { price: 43250.50, change: 2.35 },
      ETHUSDT: { price: 2280.75, change: -1.12 },
      SOLUSDT: { price: 98.45, change: 5.67 },
      XRPUSDT: { price: 0.628, change: 0.85 },
      BNBUSDT: { price: 312.40, change: -0.43 },
      ADAUSDT: { price: 0.512, change: 3.21 },
    };
    for (const [sym, pd] of Object.entries(priceData)) {
      marketDataCache.set(sym, {
        symbol: sym,
        markPrice: pd.price,
        lastPrice: pd.price,
        change24h: pd.change,
        high24h: pd.price * 1.03,
        low24h: pd.price * 0.97,
        volume24h: Math.random() * 1000000000,
      });
    }
  }

  async resetDemoData() {
    await db.delete(orders);
    await db.delete(positions);
    await db.delete(fills);
  }
}

export const storage = new PgStorage();
