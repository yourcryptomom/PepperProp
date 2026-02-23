import { pgTable, text, integer, boolean, real, timestamp, varchar, jsonb, serial, index } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// ============ USERS ============
export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  email: varchar("email", { length: 255 }).notNull().unique(),
  username: varchar("username", { length: 100 }).notNull(),
  phone: varchar("phone", { length: 50 }),
  passwordHash: text("password_hash").notNull(),
  role: varchar("role", { length: 20 }).notNull().default("user"),
  kycStatus: varchar("kyc_status", { length: 20 }).notNull().default("pending"),
  referralCode: varchar("referral_code", { length: 50 }).unique(),
  attributedAffiliateId: integer("attributed_affiliate_id"),
  attributedReferrerId: integer("attributed_referrer_id"),
  deviceFingerprint: text("device_fingerprint"),
  registrationIpHash: text("registration_ip_hash"),
  registrationUaHash: text("registration_ua_hash"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertUserSchema = createInsertSchema(users).omit({ id: true, createdAt: true });
export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;

// ============ CHALLENGE PLANS ============
export const challengePlans = pgTable("challenge_plans", {
  id: serial("id").primaryKey(),
  name: varchar("name", { length: 100 }).notNull(),
  accountSize: integer("account_size").notNull(),
  price: real("price").notNull(),
  challengeType: varchar("challenge_type", { length: 20 }).notNull().default("1-step"),
  profitTarget: real("profit_target").notNull(),
  dailyLossLimit: real("daily_loss_limit").notNull(),
  totalDrawdown: real("total_drawdown").notNull(),
  minTradingDays: integer("min_trading_days").notNull(),
  maxLeverageBtcEth: integer("max_leverage_btc_eth").notNull(),
  maxLeverageAlts: integer("max_leverage_alts").notNull(),
});

export const insertChallengePlanSchema = createInsertSchema(challengePlans).omit({ id: true });
export type InsertChallengePlan = z.infer<typeof insertChallengePlanSchema>;
export type ChallengePlan = typeof challengePlans.$inferSelect;

// ============ CHALLENGE ACCOUNTS ============
export const challengeAccounts = pgTable("challenge_accounts", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull(),
  planId: integer("plan_id").notNull(),
  status: varchar("status", { length: 20 }).notNull().default("active"),
  startingBalance: real("starting_balance").notNull(),
  currentBalance: real("current_balance").notNull(),
  equity: real("equity").notNull(),
  unrealizedPnl: real("unrealized_pnl").notNull().default(0),
  realizedPnl: real("realized_pnl").notNull().default(0),
  tradingDays: integer("trading_days").notNull().default(0),
  dailyPnl: real("daily_pnl").notNull().default(0),
  dailyLossLimit: real("daily_loss_limit").notNull(),
  totalDrawdown: real("total_drawdown").notNull(),
  highWaterMark: real("high_water_mark").notNull(),
  profitTargetReached: boolean("profit_target_reached").notNull().default(false),
  dailyLossBreached: boolean("daily_loss_breached").notNull().default(false),
  totalDrawdownBreached: boolean("total_drawdown_breached").notNull().default(false),
  lastTradedAt: timestamp("last_traded_at"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertChallengeAccountSchema = createInsertSchema(challengeAccounts).omit({ id: true, createdAt: true });
export type InsertChallengeAccount = z.infer<typeof insertChallengeAccountSchema>;
export type ChallengeAccount = typeof challengeAccounts.$inferSelect;

// ============ SYMBOLS ============
export const symbols = pgTable("symbols", {
  id: serial("id").primaryKey(),
  symbol: varchar("symbol", { length: 20 }).notNull().unique(),
  baseAsset: varchar("base_asset", { length: 10 }).notNull(),
  quoteAsset: varchar("quote_asset", { length: 10 }).notNull(),
  tickSize: real("tick_size").notNull(),
  lotSize: real("lot_size").notNull(),
  maxLeverage: integer("max_leverage").notNull(),
});

export type Symbol = typeof symbols.$inferSelect;

// ============ MARKET DATA (in-memory only, not persisted) ============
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
export const orders = pgTable("orders", {
  id: serial("id").primaryKey(),
  accountId: integer("account_id").notNull(),
  symbol: varchar("symbol", { length: 20 }).notNull(),
  type: varchar("type", { length: 20 }).notNull(),
  side: varchar("side", { length: 10 }).notNull(),
  quantity: real("quantity").notNull(),
  price: real("price"),
  triggerPrice: real("trigger_price"),
  leverage: real("leverage").notNull(),
  stopLoss: real("stop_loss"),
  takeProfit: real("take_profit"),
  status: varchar("status", { length: 20 }).notNull(),
  filledQty: real("filled_qty").notNull().default(0),
  avgFillPrice: real("avg_fill_price"),
  filledAt: timestamp("filled_at"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertOrderSchema = createInsertSchema(orders).omit({ id: true, createdAt: true });
export type InsertOrder = z.infer<typeof insertOrderSchema>;
export type Order = typeof orders.$inferSelect;

// ============ POSITIONS ============
export const positions = pgTable("positions", {
  id: serial("id").primaryKey(),
  accountId: integer("account_id").notNull(),
  symbol: varchar("symbol", { length: 20 }).notNull(),
  side: varchar("side", { length: 10 }).notNull(),
  quantity: real("quantity").notNull(),
  entryPrice: real("entry_price").notNull(),
  markPrice: real("mark_price").notNull(),
  leverage: real("leverage").notNull(),
  unrealizedPnl: real("unrealized_pnl").notNull().default(0),
  margin: real("margin").notNull(),
  liquidationPrice: real("liquidation_price").notNull(),
  stopLoss: real("stop_loss"),
  takeProfit: real("take_profit"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertPositionSchema = createInsertSchema(positions).omit({ id: true, createdAt: true });
export type InsertPosition = z.infer<typeof insertPositionSchema>;
export type Position = typeof positions.$inferSelect;

// ============ FILLS ============
export const fills = pgTable("fills", {
  id: serial("id").primaryKey(),
  orderId: varchar("order_id", { length: 100 }).notNull(),
  accountId: integer("account_id").notNull(),
  symbol: varchar("symbol", { length: 20 }).notNull(),
  side: varchar("side", { length: 10 }).notNull(),
  quantity: real("quantity").notNull(),
  price: real("price").notNull(),
  fee: real("fee").notNull(),
  realizedPnl: real("realized_pnl").notNull().default(0),
  timestamp: timestamp("timestamp").defaultNow().notNull(),
});

export const insertFillSchema = createInsertSchema(fills).omit({ id: true });
export type InsertFill = z.infer<typeof insertFillSchema>;
export type Fill = typeof fills.$inferSelect;

// ============ PURCHASES ============
export const purchases = pgTable("purchases", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull(),
  planId: integer("plan_id").notNull(),
  originalAmount: real("original_amount").notNull(),
  discountAmount: real("discount_amount").notNull().default(0),
  finalAmount: real("final_amount").notNull(),
  discountReason: varchar("discount_reason", { length: 100 }),
  paymentMethod: varchar("payment_method", { length: 50 }).notNull(),
  status: varchar("status", { length: 20 }).notNull().default("succeeded"),
  affiliateId: integer("affiliate_id"),
  referrerId: integer("referrer_id"),
  isFirstPurchase: boolean("is_first_purchase").notNull().default(false),
  isQualified: boolean("is_qualified").notNull().default(false),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertPurchaseSchema = createInsertSchema(purchases).omit({ id: true, createdAt: true });
export type InsertPurchase = z.infer<typeof insertPurchaseSchema>;
export type Purchase = typeof purchases.$inferSelect;

// ============ PAYOUTS ============
export const payouts = pgTable("payouts", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull(),
  accountId: integer("account_id").notNull(),
  amount: real("amount").notNull(),
  status: varchar("status", { length: 20 }).notNull().default("pending"),
  walletAddress: text("wallet_address").notNull(),
  txHash: text("tx_hash"),
  processedAt: timestamp("processed_at"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertPayoutSchema = createInsertSchema(payouts).omit({ id: true, createdAt: true });
export type InsertPayout = z.infer<typeof insertPayoutSchema>;
export type Payout = typeof payouts.$inferSelect;

// ============ AUDIT LOG ============
export const auditEvents = pgTable("audit_events", {
  id: serial("id").primaryKey(),
  userId: integer("user_id"),
  action: varchar("action", { length: 100 }).notNull(),
  details: text("details").notNull(),
  timestamp: timestamp("timestamp").defaultNow().notNull(),
});

export const insertAuditEventSchema = createInsertSchema(auditEvents).omit({ id: true });
export type InsertAuditEvent = z.infer<typeof insertAuditEventSchema>;
export type AuditEvent = typeof auditEvents.$inferSelect;

// ============ EQUITY HISTORY ============
export const equityHistory = pgTable("equity_history", {
  id: serial("id").primaryKey(),
  accountId: integer("account_id").notNull(),
  equity: real("equity").notNull(),
  timestamp: timestamp("timestamp").defaultNow().notNull(),
});

export type EquityPoint = typeof equityHistory.$inferSelect;

// ============ CLICK EVENTS (AFFILIATE/REFERRAL TRACKING) ============
export const clickEvents = pgTable("click_events", {
  id: serial("id").primaryKey(),
  codeType: varchar("code_type", { length: 20 }).notNull(), // 'affiliate' or 'referral'
  codeValue: varchar("code_value", { length: 100 }).notNull(),
  subId: varchar("sub_id", { length: 100 }),
  landingUrl: text("landing_url"),
  referrer: text("referrer"),
  userAgent: text("user_agent"),
  ipHash: text("ip_hash"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
}, (table) => [
  index("click_events_code_idx").on(table.codeType, table.codeValue),
]);

export const insertClickEventSchema = createInsertSchema(clickEvents).omit({ id: true, createdAt: true });
export type InsertClickEvent = z.infer<typeof insertClickEventSchema>;
export type ClickEvent = typeof clickEvents.$inferSelect;

// ============ AFFILIATE APPLICATIONS ============
export const affiliateApplications = pgTable("affiliate_applications", {
  id: serial("id").primaryKey(),
  name: varchar("name", { length: 255 }).notNull(),
  email: varchar("email", { length: 255 }).notNull(),
  socialMedia: text("social_media"),
  contactDetails: text("contact_details"),
  status: varchar("status", { length: 20 }).notNull().default("pending"),
  reviewedBy: integer("reviewed_by"),
  reviewedAt: timestamp("reviewed_at"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertAffiliateApplicationSchema = createInsertSchema(affiliateApplications).omit({ id: true, createdAt: true, reviewedBy: true, reviewedAt: true });
export type InsertAffiliateApplication = z.infer<typeof insertAffiliateApplicationSchema>;
export type AffiliateApplication = typeof affiliateApplications.$inferSelect;

// ============ AFFILIATES (APPROVED PARTNERS) ============
export const affiliates = pgTable("affiliates", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().unique(),
  affiliateCode: varchar("affiliate_code", { length: 50 }).notNull().unique(),
  affiliateSlug: varchar("affiliate_slug", { length: 100 }).notNull().unique(),
  enabled: boolean("enabled").notNull().default(true),
  commissionOverride: real("commission_override"),
  qualifiedCount: integer("qualified_count").notNull().default(0),
  totalClicks: integer("total_clicks").notNull().default(0),
  totalRegistrations: integer("total_registrations").notNull().default(0),
  totalCommissions: real("total_commissions").notNull().default(0),
  pendingCommissions: real("pending_commissions").notNull().default(0),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertAffiliateSchema = createInsertSchema(affiliates).omit({ id: true, createdAt: true });
export type InsertAffiliate = z.infer<typeof insertAffiliateSchema>;
export type Affiliate = typeof affiliates.$inferSelect;

// ============ AFFILIATE SUB-IDS ============
export const affiliateSubIds = pgTable("affiliate_sub_ids", {
  id: serial("id").primaryKey(),
  affiliateId: integer("affiliate_id").notNull(),
  subId: varchar("sub_id", { length: 100 }).notNull(),
  label: varchar("label", { length: 255 }),
  clicks: integer("clicks").notNull().default(0),
  registrations: integer("registrations").notNull().default(0),
  purchases: integer("purchases").notNull().default(0),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export type AffiliateSubId = typeof affiliateSubIds.$inferSelect;

// ============ COMMISSION LEDGER ============
export const commissionLedger = pgTable("commission_ledger", {
  id: serial("id").primaryKey(),
  affiliateId: integer("affiliate_id").notNull(),
  purchaseId: integer("purchase_id").notNull(),
  userId: integer("user_id").notNull(),
  purchaseAmount: real("purchase_amount").notNull(),
  commissionRate: real("commission_rate").notNull(),
  commissionAmount: real("commission_amount").notNull(),
  tierAtTime: varchar("tier_at_time", { length: 50 }),
  status: varchar("status", { length: 20 }).notNull().default("pending"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export type CommissionEntry = typeof commissionLedger.$inferSelect;

// ============ FRAUD FLAGS ============
export const fraudFlags = pgTable("fraud_flags", {
  id: serial("id").primaryKey(),
  userId: integer("user_id"),
  flagType: varchar("flag_type", { length: 50 }).notNull(),
  reason: text("reason").notNull(),
  details: jsonb("details"),
  resolved: boolean("resolved").notNull().default(false),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export type FraudFlag = typeof fraudFlags.$inferSelect;

// ============ REWARD ENTITLEMENTS ============
export const rewardEntitlements = pgTable("reward_entitlements", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull(),
  rewardType: varchar("reward_type", { length: 50 }).notNull().default("free_challenge"),
  qualifiedReferrals: integer("qualified_referrals").notNull(),
  milestoneThreshold: integer("milestone_threshold").notNull().default(3),
  redeemed: boolean("redeemed").notNull().default(false),
  redeemedAt: timestamp("redeemed_at"),
  redeemedPlanId: integer("redeemed_plan_id"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export type RewardEntitlement = typeof rewardEntitlements.$inferSelect;

// ============ DAILY ROLLUPS ============
export const dailyRollups = pgTable("daily_rollups", {
  id: serial("id").primaryKey(),
  rollupDate: varchar("rollup_date", { length: 10 }).notNull(),
  affiliateId: integer("affiliate_id"),
  totalClicks: integer("total_clicks").notNull().default(0),
  totalRegistrations: integer("total_registrations").notNull().default(0),
  qualifiedPurchases: integer("qualified_purchases").notNull().default(0),
  totalCommissions: real("total_commissions").notNull().default(0),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export type DailyRollup = typeof dailyRollups.$inferSelect;

// ============ PURCHASE ATTRIBUTION SNAPSHOT ============
export const purchaseAttributions = pgTable("purchase_attributions", {
  id: serial("id").primaryKey(),
  purchaseId: integer("purchase_id").notNull(),
  userId: integer("user_id").notNull(),
  attributionType: varchar("attribution_type", { length: 20 }), // 'affiliate' or 'referral'
  affiliateId: integer("affiliate_id"),
  referrerId: integer("referrer_id"),
  codeUsed: varchar("code_used", { length: 100 }),
  commissionRate: real("commission_rate"),
  commissionAmount: real("commission_amount"),
  discountApplied: real("discount_applied"),
  discountReason: varchar("discount_reason", { length: 100 }),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export type PurchaseAttribution = typeof purchaseAttributions.$inferSelect;

// ============ ZOD SCHEMAS FOR API VALIDATION ============
export const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
});

export const registerSchema = z.object({
  email: z.string().email(),
  username: z.string().min(2).max(100),
  password: z.string().min(6),
  phone: z.string().optional(),
  ref: z.string().optional(),
  aff: z.string().optional(),
});

export const createOrderSchema = z.object({
  symbol: z.string(),
  type: z.enum(["market", "limit", "conditional"]),
  side: z.enum(["buy", "sell"]),
  quantity: z.number().positive(),
  price: z.number().positive().nullable().optional(),
  triggerPrice: z.number().positive().nullable().optional(),
  leverage: z.number().min(1).max(10),
  stopLoss: z.number().positive().nullable().optional(),
  takeProfit: z.number().positive().nullable().optional(),
});
export type CreateOrder = z.infer<typeof createOrderSchema>;

export const affiliateApplicationFormSchema = z.object({
  name: z.string().min(2),
  email: z.string().email(),
  socialMedia: z.string().optional(),
  contactDetails: z.string().optional(),
});

// ============ COMMISSION TIER HELPER ============
export function getCommissionRate(qualifiedCount: number, override?: number | null): number {
  if (override != null) return override;
  if (qualifiedCount >= 150) return 0.30;
  // TODO: Gap 101-149 — product says set to 25% for MVP. Confirm with PM.
  if (qualifiedCount >= 61) return 0.25;
  if (qualifiedCount >= 31) return 0.20;
  if (qualifiedCount >= 11) return 0.15;
  return 0.10;
}
