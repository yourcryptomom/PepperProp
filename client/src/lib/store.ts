import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { ChallengeAccount, MarketData, ChallengePlan, AuditEvent } from '@shared/schema';

interface AuthUser {
  id: number;
  email: string;
  username: string;
  phone?: string | null;
  role: string;
  kycStatus: string;
  referralCode?: string | null;
  createdAt: Date | string;
}

interface AppState {
  demoMode: boolean;
  setDemoMode: (mode: boolean) => void;

  theme: 'dark' | 'light';
  setTheme: (theme: 'dark' | 'light') => void;

  currentUser: AuthUser | null;
  setCurrentUser: (user: AuthUser | null) => void;

  authToken: string | null;
  setAuthToken: (token: string | null) => void;

  challengeAccount: ChallengeAccount | null;
  setChallengeAccount: (account: ChallengeAccount | null) => void;

  marketData: Record<string, MarketData>;
  updateMarketData: (symbol: string, data: MarketData) => void;

  selectedSymbol: string;
  setSelectedSymbol: (symbol: string) => void;

  plans: ChallengePlan[];
  setPlans: (plans: ChallengePlan[]) => void;

  auditLog: AuditEvent[];
  setAuditLog: (log: AuditEvent[]) => void;
  addAuditEvent: (event: AuditEvent) => void;

  tourActive: boolean;
  setTourActive: (active: boolean) => void;
  tourStep: number;
  setTourStep: (step: number) => void;

  wsConnected: boolean;
  setWsConnected: (connected: boolean) => void;

  logout: () => void;
}

export const useAppStore = create<AppState>()(
  persist(
    (set) => ({
      demoMode: true,
      setDemoMode: (mode) => set({ demoMode: mode }),

      theme: 'dark',
      setTheme: (theme) => {
        if (theme === 'dark') {
          document.documentElement.classList.add('dark');
        } else {
          document.documentElement.classList.remove('dark');
        }
        set({ theme });
      },

      currentUser: null,
      setCurrentUser: (user) => set({ currentUser: user }),

      authToken: null,
      setAuthToken: (token) => set({ authToken: token }),

      challengeAccount: null,
      setChallengeAccount: (account) => set({ challengeAccount: account }),

      marketData: {},
      updateMarketData: (symbol, data) => set((state) => ({
        marketData: { ...state.marketData, [symbol]: data }
      })),

      selectedSymbol: 'BTCUSDT',
      setSelectedSymbol: (symbol) => set({ selectedSymbol: symbol }),

      plans: [],
      setPlans: (plans) => set({ plans }),

      auditLog: [],
      setAuditLog: (log) => set({ auditLog: log }),
      addAuditEvent: (event) => set((state) => ({
        auditLog: [event, ...state.auditLog]
      })),

      tourActive: false,
      setTourActive: (active) => set({ tourActive: active }),
      tourStep: 0,
      setTourStep: (step) => set({ tourStep: step }),

      wsConnected: false,
      setWsConnected: (connected) => set({ wsConnected: connected }),

      logout: () => set({ currentUser: null, authToken: null, challengeAccount: null }),
    }),
    {
      name: 'prop-trading-storage',
      partialize: (state) => ({
        demoMode: state.demoMode,
        theme: state.theme,
        authToken: state.authToken,
        currentUser: state.currentUser,
      }),
    }
  )
);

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
