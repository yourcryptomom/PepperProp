# PepperProp - Crypto Prop Trading Platform

## Overview

PepperProp is a full-stack crypto prop trading platform MVP where traders can purchase challenge accounts ($5K-$100K), trade crypto derivatives with leverage (up to 5x), track their progress against profit targets and risk limits, pass challenges to receive funded accounts, and request payouts.

## Project Architecture

### Frontend (React + TypeScript)
- **Framework**: Vite + React with TypeScript
- **Routing**: Wouter
- **State Management**: Zustand (global state) + TanStack Query (server state)
- **UI Components**: shadcn/ui components
- **Styling**: Tailwind CSS with Bybit-inspired dark theme
- **Charts**: Canvas-based candlestick charts (custom implementation)
- **Tour**: react-joyride for product demonstrations
- **Confetti**: canvas-confetti for celebratory effects

### Backend (Express + TypeScript)
- **Framework**: Express.js
- **Storage**: In-memory storage (MemStorage class)
- **Real-time**: WebSocket for market data streaming
- **API**: RESTful endpoints for all operations

### Key Design Decisions
1. **In-Memory Storage**: Using MemStorage instead of PostgreSQL for MVP simplicity
2. **Demo Mode**: Platform runs in demo mode by default with all features accessible
3. **Trading Simulation**: Mock market data with random walk price updates every 2 seconds
4. **Risk Monitoring**: Real-time daily loss limit (5%) and total drawdown (10%) checking

## File Structure

```
├── client/src/
│   ├── components/       # Reusable UI components
│   │   ├── app-sidebar.tsx    # Navigation sidebar
│   │   ├── top-header.tsx     # Top navigation bar
│   │   ├── theme-toggle.tsx   # Dark/light mode toggle
│   │   ├── demo-mode-badge.tsx # Demo mode indicator
│   │   └── product-tour.tsx   # Guided tour component
│   ├── pages/            # Route components
│   │   ├── landing.tsx        # Home page
│   │   ├── pricing.tsx        # Challenge plan selection
│   │   ├── buy.tsx            # Checkout page
│   │   ├── terminal.tsx       # Trading terminal
│   │   ├── dashboard.tsx      # Trader dashboard
│   │   ├── account.tsx        # Account settings
│   │   ├── payouts.tsx        # Payout management
│   │   ├── affiliate-dashboard.tsx # Affiliate tracking
│   │   └── admin/             # Admin pages
│   │       ├── index.tsx      # Admin overview
│   │       ├── users.tsx      # User management
│   │       ├── settings.tsx   # Platform settings
│   │       ├── audit.tsx      # Audit log
│   │       └── demo-tools.tsx # Demo testing tools
│   ├── hooks/            # Custom React hooks
│   │   └── use-websocket.ts   # WebSocket connection hook
│   ├── lib/              # Utilities
│   │   ├── store.ts           # Zustand store
│   │   └── queryClient.ts     # TanStack Query client
│   └── App.tsx           # Root component with routing
├── server/
│   ├── routes.ts         # API endpoints + WebSocket
│   └── storage.ts        # In-memory data storage
└── shared/
    └── schema.ts         # TypeScript types & Zod schemas
```

## Key Features

### Trading Terminal (`/terminal`)
- Real-time candlestick chart
- Symbol selector (BTC, ETH, SOL, XRP, BNB, ADA)
- Market/Limit/Conditional orders
- Leverage slider (up to 5x for BTC/ETH, 3x for alts)
- Stop Loss / Take Profit
- Positions, orders, and fills tables

### Trader Dashboard (`/dashboard`)
- Equity and balance cards
- Daily P&L tracking
- Profit target progress bar
- Trading days counter
- Rule status widget (daily loss, drawdown)
- Equity curve chart
- Recent trades table

### Admin Panel (`/admin/*`)
- User management with search/filter
- Platform settings configuration
- Audit log with action filtering
- **Demo Tools**: Reset demo, simulate new day, pass challenge, fake payout

### Product Tour
- Interactive guided tour using react-joyride
- Navigates through all key platform features
- Triggered via "Tour" button in header

## API Endpoints

### Auth
- `POST /api/auth/login` - User login
- `POST /api/auth/register` - User registration

### Trading
- `GET /api/symbols` - Get available trading pairs
- `GET /api/trade/state` - Get current trading state
- `POST /api/trade/order` - Place new order
- `POST /api/trade/close` - Close position

### Challenge
- `GET /api/challenge/status` - Get challenge account status
- `POST /api/purchase` - Purchase challenge plan

### Admin
- `GET /api/admin/users` - List all users
- `GET /api/admin/audit` - Get audit log
- `POST /api/admin/demo/reset` - Reset demo data
- `POST /api/admin/demo/pass-challenge` - Instantly pass challenge
- `POST /api/admin/demo/fake-payout` - Simulate payout

### WebSocket
- `ws://host/ws/market` - Real-time market data stream

## Development

### Running the App
```bash
npm run dev
```

The app runs on port 5000 with both frontend and backend served together.

### Color Theme
- Primary: Gold/Yellow (`hsl(45 100% 51%)`)
- Profit: Green (`hsl(142 71% 45%)`)
- Loss: Red (`hsl(0 72% 51%)`)
- Background: Dark blue-gray (`hsl(225 15% 8%)`)

## Demo Mode Features

When demo mode is enabled (default):
- All sections are accessible without authentication
- Demo challenge account is pre-populated
- Admin tools are available for testing:
  - **Reset Demo**: Clear all positions/orders, reset to starting balance
  - **Simulate New Day**: Reset daily P&L, increment trading days
  - **Pass Challenge**: Instantly set challenge to PASSED status
  - **Fake Payout**: Trigger simulated payout with confetti

All demo tool actions are logged to the audit trail.

## User Preferences
- Default theme: Dark mode (Bybit-inspired)
- Demo mode enabled by default
