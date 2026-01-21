import { randomUUID } from "crypto";
import type {
  User,
  ChallengePlan,
  ChallengeAccount,
  Order,
  Position,
  Fill,
  Purchase,
  Payout,
  AuditEvent,
  Symbol,
  MarketData,
  AffiliateSummary,
  AffiliatePurchase,
  EquityPoint,
} from "@shared/schema";

export interface IStorage {
  // Users
  getUser(id: string): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  createUser(user: Omit<User, "id" | "createdAt">): Promise<User>;
  getUsers(): Promise<User[]>;
  updateUser(id: string, updates: Partial<User>): Promise<User | undefined>;
  
  // Challenge Plans
  getPlans(): Promise<ChallengePlan[]>;
  getPlan(id: string): Promise<ChallengePlan | undefined>;
  
  // Challenge Accounts
  getChallengeAccount(id: string): Promise<ChallengeAccount | undefined>;
  getChallengeAccountByUserId(userId: string): Promise<ChallengeAccount | undefined>;
  createChallengeAccount(account: Omit<ChallengeAccount, "id" | "createdAt">): Promise<ChallengeAccount>;
  updateChallengeAccount(id: string, updates: Partial<ChallengeAccount>): Promise<ChallengeAccount | undefined>;
  getChallengeAccounts(): Promise<ChallengeAccount[]>;
  
  // Orders
  createOrder(order: Omit<Order, "id" | "createdAt">): Promise<Order>;
  getOrders(accountId: string): Promise<Order[]>;
  updateOrder(id: string, updates: Partial<Order>): Promise<Order | undefined>;
  
  // Positions
  createPosition(position: Omit<Position, "id" | "createdAt">): Promise<Position>;
  getPositions(accountId: string): Promise<Position[]>;
  updatePosition(id: string, updates: Partial<Position>): Promise<Position | undefined>;
  closePosition(id: string): Promise<void>;
  
  // Fills
  createFill(fill: Omit<Fill, "id">): Promise<Fill>;
  getFills(accountId: string): Promise<Fill[]>;
  
  // Purchases
  createPurchase(purchase: Omit<Purchase, "id" | "createdAt">): Promise<Purchase>;
  getPurchases(): Promise<Purchase[]>;
  getPurchasesByUserId(userId: string): Promise<Purchase[]>;
  
  // Payouts
  createPayout(payout: Omit<Payout, "id" | "createdAt">): Promise<Payout>;
  getPayouts(userId: string): Promise<Payout[]>;
  updatePayout(id: string, updates: Partial<Payout>): Promise<Payout | undefined>;
  
  // Audit
  createAuditEvent(event: Omit<AuditEvent, "id">): Promise<AuditEvent>;
  getAuditEvents(): Promise<AuditEvent[]>;
  
  // Symbols
  getSymbols(): Promise<Symbol[]>;
  
  // Market Data
  getMarketData(symbol: string): Promise<MarketData | undefined>;
  updateMarketData(symbol: string, data: Partial<MarketData>): Promise<void>;
  
  // Affiliate
  getAffiliateSummary(userId: string): Promise<AffiliateSummary>;
  getAffiliatePurchases(userId: string): Promise<AffiliatePurchase[]>;
  
  // Equity History
  getEquityHistory(accountId: string): Promise<EquityPoint[]>;
  addEquityPoint(accountId: string, point: EquityPoint): Promise<void>;
  
  // Demo Tools
  resetDemoData(): Promise<void>;
}

export class MemStorage implements IStorage {
  private users: Map<string, User> = new Map();
  private plans: Map<string, ChallengePlan> = new Map();
  private accounts: Map<string, ChallengeAccount> = new Map();
  private orders: Map<string, Order> = new Map();
  private positions: Map<string, Position> = new Map();
  private fills: Map<string, Fill> = new Map();
  private purchases: Map<string, Purchase> = new Map();
  private payouts: Map<string, Payout> = new Map();
  private auditEvents: Map<string, AuditEvent> = new Map();
  private symbols: Map<string, Symbol> = new Map();
  private marketData: Map<string, MarketData> = new Map();
  private equityHistory: Map<string, EquityPoint[]> = new Map();

  constructor() {
    this.seedData();
  }

  private seedData() {
    // Seed Users
    const demoTrader: User = {
      id: "demo-trader",
      email: "demo@propfi.io",
      username: "DemoTrader",
      role: "trader",
      kycStatus: "verified",
      createdAt: new Date().toISOString(),
    };
    const demoAffiliate: User = {
      id: "demo-affiliate",
      email: "affiliate@propfi.io",
      username: "DemoAffiliate",
      role: "affiliate",
      kycStatus: "verified",
      createdAt: new Date().toISOString(),
    };
    const demoAdmin: User = {
      id: "demo-admin",
      email: "admin@propfi.io",
      username: "DemoAdmin",
      role: "admin",
      kycStatus: "verified",
      createdAt: new Date().toISOString(),
    };
    this.users.set(demoTrader.id, demoTrader);
    this.users.set(demoAffiliate.id, demoAffiliate);
    this.users.set(demoAdmin.id, demoAdmin);

    // Seed Plans
    const planData = [
      { id: "5k", name: "Starter", accountSize: 5000, price: 49 },
      { id: "10k", name: "Standard", accountSize: 10000, price: 99 },
      { id: "25k", name: "Professional", accountSize: 25000, price: 199 },
      { id: "50k", name: "Advanced", accountSize: 50000, price: 349 },
      { id: "100k", name: "Elite", accountSize: 100000, price: 599 },
    ];
    planData.forEach((p) => {
      const plan: ChallengePlan = {
        id: p.id,
        name: p.name,
        accountSize: p.accountSize,
        price: p.price,
        profitTarget: 8,
        dailyLossLimit: 5,
        totalDrawdown: 10,
        minTradingDays: 5,
        maxLeverageBtcEth: 5,
        maxLeverageAlts: 3,
      };
      this.plans.set(plan.id, plan);
    });

    // Seed Symbols
    const symbolData = [
      { symbol: "BTCUSDT", baseAsset: "BTC", quoteAsset: "USDT", tickSize: 0.01, lotSize: 0.001, maxLeverage: 5, price: 43250.50, change: 2.35 },
      { symbol: "ETHUSDT", baseAsset: "ETH", quoteAsset: "USDT", tickSize: 0.01, lotSize: 0.01, maxLeverage: 5, price: 2280.75, change: -1.12 },
      { symbol: "SOLUSDT", baseAsset: "SOL", quoteAsset: "USDT", tickSize: 0.01, lotSize: 0.1, maxLeverage: 3, price: 98.45, change: 5.67 },
      { symbol: "XRPUSDT", baseAsset: "XRP", quoteAsset: "USDT", tickSize: 0.0001, lotSize: 1, maxLeverage: 3, price: 0.628, change: 0.85 },
      { symbol: "BNBUSDT", baseAsset: "BNB", quoteAsset: "USDT", tickSize: 0.01, lotSize: 0.01, maxLeverage: 3, price: 312.40, change: -0.43 },
      { symbol: "ADAUSDT", baseAsset: "ADA", quoteAsset: "USDT", tickSize: 0.0001, lotSize: 1, maxLeverage: 3, price: 0.512, change: 3.21 },
    ];
    symbolData.forEach((s) => {
      const sym: Symbol = {
        symbol: s.symbol,
        baseAsset: s.baseAsset,
        quoteAsset: s.quoteAsset,
        tickSize: s.tickSize,
        lotSize: s.lotSize,
        maxLeverage: s.maxLeverage,
      };
      this.symbols.set(sym.symbol, sym);
      
      const md: MarketData = {
        symbol: s.symbol,
        markPrice: s.price,
        lastPrice: s.price,
        change24h: s.change,
        high24h: s.price * 1.03,
        low24h: s.price * 0.97,
        volume24h: Math.random() * 1000000000,
      };
      this.marketData.set(s.symbol, md);
    });

    // Seed Demo Challenge Account
    const demoAccount: ChallengeAccount = {
      id: "demo-acc",
      userId: "demo-trader",
      planId: "25k",
      status: "active",
      startingBalance: 25000,
      currentBalance: 26500,
      equity: 26800,
      unrealizedPnl: 300,
      realizedPnl: 1500,
      tradingDays: 3,
      dailyPnl: 450,
      dailyLossLimit: 1250,
      totalDrawdown: 2500,
      highWaterMark: 26500,
      profitTargetReached: false,
      dailyLossBreached: false,
      totalDrawdownBreached: false,
      createdAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
      lastTradedAt: new Date().toISOString(),
    };
    this.accounts.set(demoAccount.id, demoAccount);

    // Seed Equity History
    const equityPoints: EquityPoint[] = [];
    let equity = 25000;
    for (let i = 7; i >= 0; i--) {
      equity += (Math.random() - 0.3) * 500;
      equityPoints.push({
        timestamp: new Date(Date.now() - i * 24 * 60 * 60 * 1000).toISOString(),
        equity: Math.round(equity),
      });
    }
    this.equityHistory.set("demo-acc", equityPoints);

    // Seed Audit Events
    const auditData = [
      { action: "user.registered", details: "Demo trader registered", userId: "demo-trader" },
      { action: "purchase.completed", details: "Purchased 25k Professional challenge", userId: "demo-trader" },
      { action: "challenge.started", details: "Challenge account activated", userId: "demo-trader" },
    ];
    auditData.forEach((a, i) => {
      const event: AuditEvent = {
        id: `audit-seed-${i}`,
        userId: a.userId,
        action: a.action,
        details: a.details,
        timestamp: new Date(Date.now() - (i + 1) * 60 * 60 * 1000).toISOString(),
      };
      this.auditEvents.set(event.id, event);
    });

    // Seed Purchases
    const purchase: Purchase = {
      id: "purchase-1",
      userId: "demo-trader",
      planId: "25k",
      amount: 199,
      paymentMethod: "USDT",
      affiliateId: null,
      isRecurring: false,
      createdAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
    };
    this.purchases.set(purchase.id, purchase);
  }

  // Users
  async getUser(id: string) {
    return this.users.get(id);
  }
  
  async getUserByEmail(email: string) {
    return Array.from(this.users.values()).find((u) => u.email === email);
  }
  
  async createUser(user: Omit<User, "id" | "createdAt">) {
    const newUser: User = {
      ...user,
      id: randomUUID(),
      createdAt: new Date().toISOString(),
    };
    this.users.set(newUser.id, newUser);
    return newUser;
  }
  
  async getUsers() {
    return Array.from(this.users.values());
  }
  
  async updateUser(id: string, updates: Partial<User>) {
    const user = this.users.get(id);
    if (!user) return undefined;
    const updated = { ...user, ...updates };
    this.users.set(id, updated);
    return updated;
  }

  // Plans
  async getPlans() {
    return Array.from(this.plans.values());
  }
  
  async getPlan(id: string) {
    return this.plans.get(id);
  }

  // Challenge Accounts
  async getChallengeAccount(id: string) {
    return this.accounts.get(id);
  }
  
  async getChallengeAccountByUserId(userId: string) {
    return Array.from(this.accounts.values()).find((a) => a.userId === userId);
  }
  
  async createChallengeAccount(account: Omit<ChallengeAccount, "id" | "createdAt">) {
    const newAccount: ChallengeAccount = {
      ...account,
      id: randomUUID(),
      createdAt: new Date().toISOString(),
    };
    this.accounts.set(newAccount.id, newAccount);
    return newAccount;
  }
  
  async updateChallengeAccount(id: string, updates: Partial<ChallengeAccount>) {
    const account = this.accounts.get(id);
    if (!account) return undefined;
    const updated = { ...account, ...updates };
    this.accounts.set(id, updated);
    return updated;
  }
  
  async getChallengeAccounts() {
    return Array.from(this.accounts.values());
  }

  // Orders
  async createOrder(order: Omit<Order, "id" | "createdAt">) {
    const newOrder: Order = {
      ...order,
      id: randomUUID(),
      createdAt: new Date().toISOString(),
    };
    this.orders.set(newOrder.id, newOrder);
    return newOrder;
  }
  
  async getOrders(accountId: string) {
    return Array.from(this.orders.values()).filter((o) => o.accountId === accountId);
  }
  
  async updateOrder(id: string, updates: Partial<Order>) {
    const order = this.orders.get(id);
    if (!order) return undefined;
    const updated = { ...order, ...updates };
    this.orders.set(id, updated);
    return updated;
  }

  // Positions
  async createPosition(position: Omit<Position, "id" | "createdAt">) {
    const newPosition: Position = {
      ...position,
      id: randomUUID(),
      createdAt: new Date().toISOString(),
    };
    this.positions.set(newPosition.id, newPosition);
    return newPosition;
  }
  
  async getPositions(accountId: string) {
    return Array.from(this.positions.values()).filter((p) => p.accountId === accountId);
  }
  
  async updatePosition(id: string, updates: Partial<Position>) {
    const position = this.positions.get(id);
    if (!position) return undefined;
    const updated = { ...position, ...updates };
    this.positions.set(id, updated);
    return updated;
  }
  
  async closePosition(id: string) {
    this.positions.delete(id);
  }

  // Fills
  async createFill(fill: Omit<Fill, "id">) {
    const newFill: Fill = {
      ...fill,
      id: randomUUID(),
    };
    this.fills.set(newFill.id, newFill);
    return newFill;
  }
  
  async getFills(accountId: string) {
    return Array.from(this.fills.values()).filter((f) => f.accountId === accountId);
  }

  // Purchases
  async createPurchase(purchase: Omit<Purchase, "id" | "createdAt">) {
    const newPurchase: Purchase = {
      ...purchase,
      id: randomUUID(),
      createdAt: new Date().toISOString(),
    };
    this.purchases.set(newPurchase.id, newPurchase);
    return newPurchase;
  }
  
  async getPurchases() {
    return Array.from(this.purchases.values());
  }
  
  async getPurchasesByUserId(userId: string) {
    return Array.from(this.purchases.values()).filter((p) => p.userId === userId);
  }

  // Payouts
  async createPayout(payout: Omit<Payout, "id" | "createdAt">) {
    const newPayout: Payout = {
      ...payout,
      id: randomUUID(),
      createdAt: new Date().toISOString(),
    };
    this.payouts.set(newPayout.id, newPayout);
    return newPayout;
  }
  
  async getPayouts(userId: string) {
    return Array.from(this.payouts.values()).filter((p) => p.userId === userId);
  }
  
  async updatePayout(id: string, updates: Partial<Payout>) {
    const payout = this.payouts.get(id);
    if (!payout) return undefined;
    const updated = { ...payout, ...updates };
    this.payouts.set(id, updated);
    return updated;
  }

  // Audit
  async createAuditEvent(event: Omit<AuditEvent, "id">) {
    const newEvent: AuditEvent = {
      ...event,
      id: randomUUID(),
    };
    this.auditEvents.set(newEvent.id, newEvent);
    return newEvent;
  }
  
  async getAuditEvents() {
    return Array.from(this.auditEvents.values()).sort(
      (a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
    );
  }

  // Symbols
  async getSymbols() {
    return Array.from(this.symbols.values());
  }

  // Market Data
  async getMarketData(symbol: string) {
    return this.marketData.get(symbol);
  }
  
  async updateMarketData(symbol: string, data: Partial<MarketData>) {
    const existing = this.marketData.get(symbol);
    if (existing) {
      this.marketData.set(symbol, { ...existing, ...data });
    }
  }

  // Affiliate
  async getAffiliateSummary(userId: string): Promise<AffiliateSummary> {
    const purchases = await this.getPurchases();
    const affiliatePurchases = purchases.filter((p) => p.affiliateId === userId);
    const totalCommissions = affiliatePurchases.reduce((sum, p) => sum + p.amount * 0.2, 0);
    
    return {
      totalReferrals: affiliatePurchases.length + 47,
      newReferrals: 12,
      totalCommissions: totalCommissions + 3450,
      pendingCommissions: 780,
      conversionRate: 18.5,
    };
  }
  
  async getAffiliatePurchases(userId: string): Promise<AffiliatePurchase[]> {
    return [
      { id: "1", clientEmail: "j***@gmail.com", planName: "Professional 25k", amount: 199, commission: 39.80, isRecurring: false, createdAt: "2024-01-18" },
      { id: "2", clientEmail: "m***@yahoo.com", planName: "Elite 100k", amount: 599, commission: 119.80, isRecurring: true, createdAt: "2024-01-17" },
      { id: "3", clientEmail: "t***@outlook.com", planName: "Standard 10k", amount: 99, commission: 19.80, isRecurring: false, createdAt: "2024-01-16" },
    ];
  }

  // Equity History
  async getEquityHistory(accountId: string) {
    return this.equityHistory.get(accountId) || [];
  }
  
  async addEquityPoint(accountId: string, point: EquityPoint) {
    const history = this.equityHistory.get(accountId) || [];
    history.push(point);
    this.equityHistory.set(accountId, history);
  }

  // Demo Tools
  async resetDemoData() {
    this.orders.clear();
    this.positions.clear();
    this.fills.clear();
    
    const demoAccount = this.accounts.get("demo-acc");
    if (demoAccount) {
      this.accounts.set("demo-acc", {
        ...demoAccount,
        status: "active",
        currentBalance: 25000,
        equity: 25000,
        unrealizedPnl: 0,
        realizedPnl: 0,
        tradingDays: 0,
        dailyPnl: 0,
        highWaterMark: 25000,
        profitTargetReached: false,
        dailyLossBreached: false,
        totalDrawdownBreached: false,
        lastTradedAt: null,
      });
    }
    
    this.equityHistory.set("demo-acc", [
      { timestamp: new Date().toISOString(), equity: 25000 }
    ]);
  }
}

export const storage = new MemStorage();
