import { Link, useLocation } from "wouter";
import {
  LayoutDashboard,
  LineChart,
  CreditCard,
  Users,
  Settings,
  FileText,
  DollarSign,
  UserCircle,
  Wallet,
  Shield,
  HelpCircle,
  Home,
  BadgeDollarSign,
  Wrench,
  History,
  Gift,
  AlertTriangle,
  Trophy,
  UserPlus,
} from "lucide-react";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarHeader,
  SidebarFooter,
} from "@/components/ui/sidebar";
import { useAppStore } from "@/lib/store";
import { Badge } from "@/components/ui/badge";

const publicItems = [
  { title: "Home", url: "/", icon: Home },
  { title: "Pricing", url: "/pricing", icon: BadgeDollarSign },
  { title: "FAQ", url: "/faq", icon: HelpCircle },
  { title: "Academy", url: "/academy", icon: FileText },
  { title: "Affiliate", url: "/affiliate", icon: Users },
];

const traderItems = [
  { title: "Terminal", url: "/terminal", icon: LineChart },
  { title: "Dashboard", url: "/dashboard", icon: LayoutDashboard },
  { title: "Account", url: "/account", icon: UserCircle },
  { title: "Payouts", url: "/payouts", icon: Wallet },
  { title: "Referrals", url: "/dashboard/referrals", icon: Gift },
];

const affiliateItems = [
  { title: "Affiliate Portal", url: "/affiliate/dashboard", icon: Users },
];

const adminItems = [
  { title: "Admin Overview", url: "/admin", icon: Shield },
  { title: "Users", url: "/admin/users", icon: Users },
  { title: "Affiliate Apps", url: "/admin/affiliate-applications", icon: UserPlus },
  { title: "Affiliates", url: "/admin/affiliates", icon: Users },
  { title: "Fraud Flags", url: "/admin/fraud", icon: AlertTriangle },
  { title: "Rewards", url: "/admin/rewards", icon: Trophy },
  { title: "Settings", url: "/admin/settings", icon: Settings },
  { title: "Audit Log", url: "/admin/audit", icon: History },
  { title: "Demo Tools", url: "/admin/demo-tools", icon: Wrench },
];

export function AppSidebar() {
  const [location] = useLocation();
  const { demoMode, currentUser, challengeAccount } = useAppStore();
  
  const isActive = (url: string) => {
    if (url === "/") return location === "/";
    return location.startsWith(url);
  };
  
  const showTraderSection = demoMode || (currentUser?.role === "user" || currentUser?.role === "admin");
  const showAffiliateSection = demoMode || (currentUser?.role === "affiliate" || currentUser?.role === "admin");
  const showAdminSection = demoMode || currentUser?.role === "admin";
  
  return (
    <Sidebar className="border-r border-sidebar-border">
      <SidebarHeader className="p-4 border-b border-sidebar-border">
        <Link href="/" className="flex items-center gap-2" data-testid="link-logo">
          <div className="w-8 h-8 rounded-md bg-gradient-to-r from-profit to-loss flex items-center justify-center">
            <DollarSign className="h-5 w-5 text-white" />
          </div>
          <span className="font-bold text-lg">PepperProp</span>
        </Link>
      </SidebarHeader>
      
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>Public</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {publicItems.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton asChild isActive={isActive(item.url)}>
                    <Link href={item.url} data-testid={`link-${item.title.toLowerCase().replace(/\s/g, '-')}`}>
                      <item.icon className="h-4 w-4" />
                      <span>{item.title}</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
        
        {showTraderSection && (
          <SidebarGroup>
            <SidebarGroupLabel>Trading</SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                {traderItems.map((item) => (
                  <SidebarMenuItem key={item.title}>
                    <SidebarMenuButton asChild isActive={isActive(item.url)}>
                      <Link href={item.url} data-testid={`link-${item.title.toLowerCase().replace(/\s/g, '-')}`}>
                        <item.icon className="h-4 w-4" />
                        <span>{item.title}</span>
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                ))}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        )}
        
        {showAffiliateSection && (
          <SidebarGroup>
            <SidebarGroupLabel>Affiliate</SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                {affiliateItems.map((item) => (
                  <SidebarMenuItem key={item.title}>
                    <SidebarMenuButton asChild isActive={isActive(item.url)}>
                      <Link href={item.url} data-testid={`link-${item.title.toLowerCase().replace(/\s/g, '-')}`}>
                        <item.icon className="h-4 w-4" />
                        <span>{item.title}</span>
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                ))}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        )}
        
        {showAdminSection && (
          <SidebarGroup>
            <SidebarGroupLabel>Admin</SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                {adminItems.map((item) => (
                  <SidebarMenuItem key={item.title}>
                    <SidebarMenuButton asChild isActive={isActive(item.url)}>
                      <Link href={item.url} data-testid={`link-${item.title.toLowerCase().replace(/\s/g, '-')}`}>
                        <item.icon className="h-4 w-4" />
                        <span>{item.title}</span>
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                ))}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        )}
      </SidebarContent>
      
      <SidebarFooter className="p-4 border-t border-sidebar-border">
        {challengeAccount && (
          <div className="space-y-2">
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">Challenge Status</span>
              <Badge
                variant={
                  challengeAccount.status === 'passed' ? 'default' :
                  challengeAccount.status === 'failed' ? 'destructive' : 'secondary'
                }
                data-testid="badge-challenge-status"
              >
                {challengeAccount.status.toUpperCase()}
              </Badge>
            </div>
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">Equity</span>
              <span className="font-mono font-medium">${challengeAccount.equity.toLocaleString()}</span>
            </div>
          </div>
        )}
      </SidebarFooter>
    </Sidebar>
  );
}
