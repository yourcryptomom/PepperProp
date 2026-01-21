import { useEffect } from "react";
import Joyride, { CallBackProps, STATUS, Step } from "react-joyride";
import { useAppStore } from "@/lib/store";
import { useLocation } from "wouter";

const tourSteps: Step[] = [
  {
    target: "#pricing-page, [data-testid='button-view-pricing']",
    content: "Start by choosing a challenge plan. We offer accounts from $5K to $100K with the same profit split and rules.",
    title: "Step 1: Choose Your Challenge",
    placement: "center",
    disableBeacon: true,
  },
  {
    target: "[data-testid='card-plan-25k']",
    content: "Each plan shows the account size, price, and key rules like profit target and drawdown limits.",
    title: "Challenge Plans",
    placement: "bottom",
  },
  {
    target: "#checkout-page, [data-testid='card-order-summary']",
    content: "Complete your purchase with crypto payment. The checkout shows all plan details and rules.",
    title: "Step 2: Buy Challenge",
    placement: "center",
  },
  {
    target: "#trading-terminal",
    content: "This is your trading terminal - the heart of the platform. Let's explore its features.",
    title: "Step 3: Trading Terminal",
    placement: "center",
  },
  {
    target: "[data-testid='button-symbol-btcusdt']",
    content: "Select which crypto pair you want to trade. We support BTC, ETH, SOL, XRP, and more.",
    title: "Symbol Selector",
    placement: "bottom",
  },
  {
    target: "#mark-price",
    content: "Real-time mark price with 24h change, high, low, and volume data.",
    title: "Mark Price Display",
    placement: "bottom",
  },
  {
    target: "#trading-chart",
    content: "Live candlestick chart showing price action. Analyze the market before placing trades.",
    title: "Price Chart",
    placement: "top",
  },
  {
    target: "#order-panel",
    content: "Place orders here. Choose Market, Limit, or Conditional orders with leverage up to 5x.",
    title: "Order Panel",
    placement: "left",
  },
  {
    target: "[data-testid='tab-positions']",
    content: "Monitor your open positions, pending orders, and trade history in these tabs.",
    title: "Positions & Orders",
    placement: "top",
  },
  {
    target: "#rule-status-widget",
    content: "Critical! This widget shows your daily loss and total drawdown limits in real-time. Breach these and the challenge fails.",
    title: "Rule Status Widget",
    placement: "top",
  },
  {
    target: "#challenge-progress",
    content: "Track your progress toward the profit target and minimum trading days requirement.",
    title: "Challenge Progress",
    placement: "top",
  },
  {
    target: "#equity-curve",
    content: "Your equity curve shows your trading performance over time. Essential for analyzing your strategy.",
    title: "Trader Dashboard",
    placement: "top",
  },
  {
    target: "#affiliate-dashboard",
    content: "Affiliates can track referrals, commissions, and see which purchases came through their link.",
    title: "Affiliate Dashboard",
    placement: "center",
  },
  {
    target: "#demo-tools",
    content: "Admin tools for testing: Reset demo data, simulate a new day, instantly pass the challenge, or trigger a fake payout.",
    title: "Demo Tools",
    placement: "center",
  },
  {
    target: "[data-testid='button-pass-challenge']",
    content: "Click here to instantly pass the demo challenge - great for showing investors the full payout flow!",
    title: "Pass Challenge Button",
    placement: "top",
  },
  {
    target: "[data-testid='button-fake-payout']",
    content: "Trigger a simulated payout with confetti! Perfect for demonstrating the end-to-end experience.",
    title: "Fake Payout Button",
    placement: "top",
  },
  {
    target: "#audit-log",
    content: "Every action is logged for compliance and monitoring. View all system and user activities here.",
    title: "Audit Log",
    placement: "center",
  },
];

export function ProductTour() {
  const { tourActive, setTourActive, tourStep, setTourStep } = useAppStore();
  const [location, setLocation] = useLocation();
  
  const handleCallback = (data: CallBackProps) => {
    const { status, index, action, type } = data;
    
    if ([STATUS.FINISHED, STATUS.SKIPPED].includes(status as any)) {
      setTourActive(false);
      setTourStep(0);
      return;
    }
    
    // Navigate to relevant pages based on step
    if (type === "step:after") {
      const step = tourSteps[index + 1];
      if (step) {
        const target = step.target as string;
        if (target.includes("pricing") && location !== "/pricing") {
          setLocation("/pricing");
        } else if (target.includes("checkout") && !location.includes("/buy")) {
          setLocation("/buy/25k");
        } else if (target.includes("terminal") && location !== "/terminal") {
          setLocation("/terminal");
        } else if (target.includes("rule-status") || target.includes("challenge-progress") || target.includes("equity-curve")) {
          if (location !== "/dashboard") setLocation("/dashboard");
        } else if (target.includes("affiliate") && location !== "/affiliate/dashboard") {
          setLocation("/affiliate/dashboard");
        } else if (target.includes("demo-tools") || target.includes("pass-challenge") || target.includes("fake-payout")) {
          if (location !== "/admin/demo-tools") setLocation("/admin/demo-tools");
        } else if (target.includes("audit") && location !== "/admin/audit") {
          setLocation("/admin/audit");
        }
      }
    }
    
    setTourStep(index);
  };
  
  if (!tourActive) return null;
  
  return (
    <Joyride
      steps={tourSteps}
      run={tourActive}
      continuous
      showProgress
      showSkipButton
      scrollToFirstStep
      spotlightClicks
      callback={handleCallback}
      stepIndex={tourStep}
      styles={{
        options: {
          primaryColor: "hsl(45 100% 51%)",
          backgroundColor: "hsl(225 15% 11%)",
          textColor: "hsl(210 20% 95%)",
          arrowColor: "hsl(225 15% 11%)",
          overlayColor: "rgba(0, 0, 0, 0.7)",
          zIndex: 10000,
        },
        buttonNext: {
          backgroundColor: "hsl(45 100% 51%)",
          color: "hsl(0 0% 0%)",
        },
        buttonBack: {
          color: "hsl(210 20% 95%)",
        },
        buttonSkip: {
          color: "hsl(210 15% 55%)",
        },
        tooltip: {
          borderRadius: "0.375rem",
        },
        tooltipContainer: {
          textAlign: "left",
        },
        tooltipTitle: {
          fontSize: "1rem",
          fontWeight: 600,
        },
        tooltipContent: {
          padding: "0.5rem 0",
        },
      }}
      locale={{
        back: "Back",
        close: "Close",
        last: "Finish",
        next: "Next",
        skip: "Skip Tour",
      }}
    />
  );
}
