import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { User, ChallengeAccount, Position, Order, Fill, MarketData, ChallengePlan, EquityPoint, AuditEvent, Purchase, Payout, AffiliateSummary, AffiliatePurchase } from '@shared/schema';

interface AppState {
  // Demo Mode
  demoMode: boolean;
  setDemoMode: (mode: boolean) => void;
  
  // Theme
  theme: 'dark' | 'light';
  setTheme: (theme: 'dark' | 'light') => void;
  
  // Current User
  currentUser: User | null;
  setCurrentUser: (user: User | null) => void;
  
  // Challenge Account
  challengeAccount: ChallengeAccount | null;
  setChallengeAccount: (account: ChallengeAccount | null) => void;
  
  // Trading State
  positions: Position[];
  setPositions: (positions: Position[]) => void;
  
  openOrders: Order[];
  setOpenOrders: (orders: Order[]) => void;
  
  orderHistory: Order[];
  setOrderHistory: (orders: Order[]) => void;
  
  fills: Fill[];
  setFills: (fills: Fill[]) => void;
  
  // Market Data
  marketData: Record<string, MarketData>;
  updateMarketData: (symbol: string, data: MarketData) => void;
  
  // Selected Symbol
  selectedSymbol: string;
  setSelectedSymbol: (symbol: string) => void;
  
  // Plans
  plans: ChallengePlan[];
  setPlans: (plans: ChallengePlan[]) => void;
  
  // Equity History
  equityHistory: EquityPoint[];
  setEquityHistory: (history: EquityPoint[]) => void;
  
  // Audit Log
  auditLog: AuditEvent[];
  setAuditLog: (log: AuditEvent[]) => void;
  addAuditEvent: (event: AuditEvent) => void;
  
  // Purchases
  purchases: Purchase[];
  setPurchases: (purchases: Purchase[]) => void;
  
  // Payouts
  payouts: Payout[];
  setPayouts: (payouts: Payout[]) => void;
  
  // Affiliate
  affiliateSummary: AffiliateSummary | null;
  setAffiliateSummary: (summary: AffiliateSummary | null) => void;
  
  affiliatePurchases: AffiliatePurchase[];
  setAffiliatePurchases: (purchases: AffiliatePurchase[]) => void;
  
  // Product Tour
  tourActive: boolean;
  setTourActive: (active: boolean) => void;
  tourStep: number;
  setTourStep: (step: number) => void;
  
  // WebSocket
  wsConnected: boolean;
  setWsConnected: (connected: boolean) => void;
}

export const useAppStore = create<AppState>()(
  persist(
    (set) => ({
      // Demo Mode
      demoMode: true,
      setDemoMode: (mode) => set({ demoMode: mode }),
      
      // Theme
      theme: 'dark',
      setTheme: (theme) => {
        if (theme === 'dark') {
          document.documentElement.classList.add('dark');
        } else {
          document.documentElement.classList.remove('dark');
        }
        set({ theme });
      },
      
      // Current User
      currentUser: null,
      setCurrentUser: (user) => set({ currentUser: user }),
      
      // Challenge Account
      challengeAccount: null,
      setChallengeAccount: (account) => set({ challengeAccount: account }),
      
      // Trading State
      positions: [],
      setPositions: (positions) => set({ positions }),
      
      openOrders: [],
      setOpenOrders: (orders) => set({ openOrders: orders }),
      
      orderHistory: [],
      setOrderHistory: (orders) => set({ orderHistory: orders }),
      
      fills: [],
      setFills: (fills) => set({ fills }),
      
      // Market Data
      marketData: {},
      updateMarketData: (symbol, data) => set((state) => ({
        marketData: { ...state.marketData, [symbol]: data }
      })),
      
      // Selected Symbol
      selectedSymbol: 'BTCUSDT',
      setSelectedSymbol: (symbol) => set({ selectedSymbol: symbol }),
      
      // Plans
      plans: [],
      setPlans: (plans) => set({ plans }),
      
      // Equity History
      equityHistory: [],
      setEquityHistory: (history) => set({ equityHistory: history }),
      
      // Audit Log
      auditLog: [],
      setAuditLog: (log) => set({ auditLog: log }),
      addAuditEvent: (event) => set((state) => ({
        auditLog: [event, ...state.auditLog]
      })),
      
      // Purchases
      purchases: [],
      setPurchases: (purchases) => set({ purchases }),
      
      // Payouts
      payouts: [],
      setPayouts: (payouts) => set({ payouts }),
      
      // Affiliate
      affiliateSummary: null,
      setAffiliateSummary: (summary) => set({ affiliateSummary: summary }),
      
      affiliatePurchases: [],
      setAffiliatePurchases: (purchases) => set({ affiliatePurchases: purchases }),
      
      // Product Tour
      tourActive: false,
      setTourActive: (active) => set({ tourActive: active }),
      tourStep: 0,
      setTourStep: (step) => set({ tourStep: step }),
      
      // WebSocket
      wsConnected: false,
      setWsConnected: (connected) => set({ wsConnected: connected }),
    }),
    {
      name: 'prop-trading-storage',
      partialize: (state) => ({
        demoMode: state.demoMode,
        theme: state.theme,
      }),
    }
  )
);

// Initialize theme on load
if (typeof window !== 'undefined') {
  const stored = localStorage.getItem('prop-trading-storage');
  if (stored) {
    try {
      const parsed = JSON.parse(stored);
      if (parsed.state?.theme === 'dark') {
        document.documentElement.classList.add('dark');
      }
    } catch {
      document.documentElement.classList.add('dark');
    }
  } else {
    document.documentElement.classList.add('dark');
  }
}
