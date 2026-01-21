import { z } from "zod";

// ============ USER & AUTH ============
export const userRoles = ["trader", "affiliate", "admin"] as const;
export type UserRole = typeof userRoles[number];

export const userSchema = z.object({
  id: z.string(),
  email: z.string().email(),
  username: z.string(),
  role: z.enum(userRoles),
  kycStatus: z.enum(["pending", "verified", "rejected"]),
  createdAt: z.string(),
});

export type User = z.infer<typeof userSchema>;

export const insertUserSchema = userSchema.omit({ id: true, createdAt: true });
export type InsertUser = z.infer<typeof insertUserSchema>;

// ============ CHALLENGE PLANS ============
export const challengePlanSchema = z.object({
  id: z.string(),
  name: z.string(),
  accountSize: z.number(),
  price: z.number(),
  profitTarget: z.number(),
  dailyLossLimit: z.number(),
  totalDrawdown: z.number(),
  minTradingDays: z.number(),
  maxLeverageBtcEth: z.number(),
  maxLeverageAlts: z.number(),
});

export type ChallengePlan = z.infer<typeof challengePlanSchema>;

// ============ CHALLENGE ACCOUNTS ============
export const challengeStatusSchema = z.enum(["active", "passed", "failed"]);
export type ChallengeStatus = z.infer<typeof challengeStatusSchema>;

export const challengeAccountSchema = z.object({
  id: z.string(),
  userId: z.string(),
  planId: z.string(),
  status: challengeStatusSchema,
  startingBalance: z.number(),
  currentBalance: z.number(),
  equity: z.number(),
  unrealizedPnl: z.number(),
  realizedPnl: z.number(),
  tradingDays: z.number(),
  dailyPnl: z.number(),
  dailyLossLimit: z.number(),
  totalDrawdown: z.number(),
  highWaterMark: z.number(),
  profitTargetReached: z.boolean(),
  dailyLossBreached: z.boolean(),
  totalDrawdownBreached: z.boolean(),
  createdAt: z.string(),
  lastTradedAt: z.string().nullable(),
});

export type ChallengeAccount = z.infer<typeof challengeAccountSchema>;

// ============ SYMBOLS ============
export const symbolSchema = z.object({
  symbol: z.string(),
  baseAsset: z.string(),
  quoteAsset: z.string(),
  tickSize: z.number(),
  lotSize: z.number(),
  maxLeverage: z.number(),
});

export type Symbol = z.infer<typeof symbolSchema>;

// ============ MARKET DATA ============
export const marketDataSchema = z.object({
  symbol: z.string(),
  markPrice: z.number(),
  lastPrice: z.number(),
  change24h: z.number(),
  high24h: z.number(),
  low24h: z.number(),
  volume24h: z.number(),
});

export type MarketData = z.infer<typeof marketDataSchema>;

// ============ ORDERS ============
export const orderTypeSchema = z.enum(["market", "limit", "conditional"]);
export const orderSideSchema = z.enum(["buy", "sell"]);
export const orderStatusSchema = z.enum(["open", "filled", "cancelled", "triggered"]);

export const orderSchema = z.object({
  id: z.string(),
  accountId: z.string(),
  symbol: z.string(),
  type: orderTypeSchema,
  side: orderSideSchema,
  quantity: z.number(),
  price: z.number().nullable(),
  triggerPrice: z.number().nullable(),
  leverage: z.number(),
  stopLoss: z.number().nullable(),
  takeProfit: z.number().nullable(),
  status: orderStatusSchema,
  filledQty: z.number(),
  avgFillPrice: z.number().nullable(),
  createdAt: z.string(),
  filledAt: z.string().nullable(),
});

export type Order = z.infer<typeof orderSchema>;

export const createOrderSchema = z.object({
  symbol: z.string(),
  type: orderTypeSchema,
  side: orderSideSchema,
  quantity: z.number().positive(),
  price: z.number().positive().nullable(),
  triggerPrice: z.number().positive().nullable(),
  leverage: z.number().min(1).max(10),
  stopLoss: z.number().positive().nullable(),
  takeProfit: z.number().positive().nullable(),
});

export type CreateOrder = z.infer<typeof createOrderSchema>;

// ============ POSITIONS ============
export const positionSchema = z.object({
  id: z.string(),
  accountId: z.string(),
  symbol: z.string(),
  side: orderSideSchema,
  quantity: z.number(),
  entryPrice: z.number(),
  markPrice: z.number(),
  leverage: z.number(),
  unrealizedPnl: z.number(),
  margin: z.number(),
  liquidationPrice: z.number(),
  stopLoss: z.number().nullable(),
  takeProfit: z.number().nullable(),
  createdAt: z.string(),
});

export type Position = z.infer<typeof positionSchema>;

// ============ FILLS ============
export const fillSchema = z.object({
  id: z.string(),
  orderId: z.string(),
  accountId: z.string(),
  symbol: z.string(),
  side: orderSideSchema,
  quantity: z.number(),
  price: z.number(),
  fee: z.number(),
  realizedPnl: z.number(),
  timestamp: z.string(),
});

export type Fill = z.infer<typeof fillSchema>;

// ============ PURCHASES ============
export const purchaseSchema = z.object({
  id: z.string(),
  userId: z.string(),
  planId: z.string(),
  amount: z.number(),
  paymentMethod: z.string(),
  affiliateId: z.string().nullable(),
  isRecurring: z.boolean(),
  createdAt: z.string(),
});

export type Purchase = z.infer<typeof purchaseSchema>;

// ============ PAYOUTS ============
export const payoutStatusSchema = z.enum(["pending", "processing", "completed", "failed"]);

export const payoutSchema = z.object({
  id: z.string(),
  userId: z.string(),
  accountId: z.string(),
  amount: z.number(),
  status: payoutStatusSchema,
  walletAddress: z.string(),
  txHash: z.string().nullable(),
  createdAt: z.string(),
  processedAt: z.string().nullable(),
});

export type Payout = z.infer<typeof payoutSchema>;

// ============ AFFILIATE ============
export const affiliateSummarySchema = z.object({
  totalReferrals: z.number(),
  newReferrals: z.number(),
  totalCommissions: z.number(),
  pendingCommissions: z.number(),
  conversionRate: z.number(),
});

export type AffiliateSummary = z.infer<typeof affiliateSummarySchema>;

export const affiliatePurchaseSchema = z.object({
  id: z.string(),
  clientEmail: z.string(), // masked
  planName: z.string(),
  amount: z.number(),
  commission: z.number(),
  isRecurring: z.boolean(),
  createdAt: z.string(),
});

export type AffiliatePurchase = z.infer<typeof affiliatePurchaseSchema>;

// ============ AUDIT LOG ============
export const auditEventSchema = z.object({
  id: z.string(),
  userId: z.string().nullable(),
  action: z.string(),
  details: z.string(),
  timestamp: z.string(),
});

export type AuditEvent = z.infer<typeof auditEventSchema>;

// ============ EQUITY HISTORY ============
export const equityPointSchema = z.object({
  timestamp: z.string(),
  equity: z.number(),
});

export type EquityPoint = z.infer<typeof equityPointSchema>;

// ============ TRADE STATE (WebSocket response) ============
export const tradeStateSchema = z.object({
  account: challengeAccountSchema,
  positions: z.array(positionSchema),
  openOrders: z.array(orderSchema),
  recentFills: z.array(fillSchema),
});

export type TradeState = z.infer<typeof tradeStateSchema>;

// ============ DEMO USER CONTEXT ============
export const demoContextSchema = z.object({
  demoMode: z.boolean(),
  currentUser: userSchema.nullable(),
  challengeAccount: challengeAccountSchema.nullable(),
});

export type DemoContext = z.infer<typeof demoContextSchema>;
