import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { SidebarProvider } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/app-sidebar";
import { TopHeader } from "@/components/top-header";
import { ProductTour } from "@/components/product-tour";
import { useAppStore } from "@/lib/store";
import { useWebSocket } from "@/hooks/use-websocket";
import { useEffect } from "react";

import NotFound from "@/pages/not-found";
import Landing from "@/pages/landing";
import Pricing from "@/pages/pricing";
import Buy from "@/pages/buy";
import Login from "@/pages/login";
import Register from "@/pages/register";
import FAQ from "@/pages/faq";
import Academy from "@/pages/academy";
import Terminal from "@/pages/terminal";
import Dashboard from "@/pages/dashboard";
import Account from "@/pages/account";
import Payouts from "@/pages/payouts";
import AffiliateLanding from "@/pages/affiliate-landing";
import AffiliateApply from "@/pages/affiliate-apply";
import AffiliatePortal from "@/pages/affiliate-portal";
import ReferralDashboard from "@/pages/referral-dashboard";
import AdminOverview from "@/pages/admin/index";
import AdminUsers from "@/pages/admin/users";
import UserDetail from "@/pages/admin/user-detail";
import AdminSettings from "@/pages/admin/settings";
import AdminAudit from "@/pages/admin/audit";
import AdminAffiliateApplications from "@/pages/admin/affiliate-applications";
import AdminAffiliates from "@/pages/admin/affiliates";
import AdminFraud from "@/pages/admin/fraud";
import AdminRewards from "@/pages/admin/rewards";
import DemoTools from "@/pages/admin/demo-tools";

function Router() {
  return (
    <Switch>
      {/* Public Routes */}
      <Route path="/" component={Landing} />
      <Route path="/pricing" component={Pricing} />
      <Route path="/buy/:planId" component={Buy} />
      <Route path="/login" component={Login} />
      <Route path="/register" component={Register} />
      <Route path="/faq" component={FAQ} />
      <Route path="/academy" component={Academy} />
      <Route path="/affiliate" component={AffiliateLanding} />
      <Route path="/affiliate/apply" component={AffiliateApply} />

      {/* Trader Routes */}
      <Route path="/terminal" component={Terminal} />
      <Route path="/dashboard" component={Dashboard} />
      <Route path="/account" component={Account} />
      <Route path="/payouts" component={Payouts} />
      <Route path="/dashboard/referrals" component={ReferralDashboard} />

      {/* Affiliate Portal */}
      <Route path="/affiliate/dashboard" component={AffiliatePortal} />

      {/* Admin Routes */}
      <Route path="/admin" component={AdminOverview} />
      <Route path="/admin/users" component={AdminUsers} />
      <Route path="/admin/user/:id" component={UserDetail} />
      <Route path="/admin/settings" component={AdminSettings} />
      <Route path="/admin/audit" component={AdminAudit} />
      <Route path="/admin/affiliate-applications" component={AdminAffiliateApplications} />
      <Route path="/admin/affiliates" component={AdminAffiliates} />
      <Route path="/admin/fraud" component={AdminFraud} />
      <Route path="/admin/rewards" component={AdminRewards} />
      <Route path="/admin/demo-tools" component={DemoTools} />

      {/* Fallback */}
      <Route component={NotFound} />
    </Switch>
  );
}

function AppLayout() {
  const style = {
    "--sidebar-width": "14rem",
    "--sidebar-width-icon": "3rem",
  };

  return (
    <SidebarProvider style={style as React.CSSProperties}>
      <div className="flex h-screen w-full">
        <AppSidebar />
        <div className="flex flex-col flex-1 min-w-0">
          <TopHeader />
          <main className="flex-1 overflow-auto">
            <Router />
          </main>
        </div>
      </div>
    </SidebarProvider>
  );
}

function App() {
  const { theme } = useAppStore();

  useWebSocket();

  useEffect(() => {
    if (theme === "dark") {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
  }, [theme]);

  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <AppLayout />
        <ProductTour />
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
