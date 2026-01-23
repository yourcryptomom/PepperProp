import { Link } from "wouter";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Users,
  DollarSign,
  TrendingUp,
  AlertTriangle,
  Activity,
  Shield,
  Settings,
  History,
  Wrench,
  ArrowRight,
} from "lucide-react";

export default function AdminOverview() {
  const stats = {
    totalUsers: 1247,
    activeTraders: 892,
    totalVolume: 4520000,
    activeChallenges: 156,
    passedToday: 8,
    failedToday: 12,
    pendingPayouts: 23400,
  };
  
  const recentActivity = [
    { id: 1, type: "user_registered", user: "john_doe", time: "2 min ago" },
    { id: 2, type: "challenge_passed", user: "crypto_trader", time: "15 min ago" },
    { id: 3, type: "payout_requested", user: "whale_hunter", amount: 1200, time: "32 min ago" },
    { id: 4, type: "challenge_failed", user: "new_trader", reason: "Daily loss", time: "1h ago" },
    { id: 5, type: "purchase", user: "pro_trader", plan: "100k Elite", time: "2h ago" },
  ];
  
  const quickLinks = [
    { title: "User Management", description: "View and manage users", href: "/admin/users", icon: Users },
    { title: "Settings", description: "Platform configuration", href: "/admin/settings", icon: Settings },
    { title: "Audit Log", description: "View system events", href: "/admin/audit", icon: History },
    { title: "Demo Tools", description: "Testing & simulation", href: "/admin/demo-tools", icon: Wrench },
  ];
  
  return (
    <div className="p-6 space-y-6" id="admin-panel">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Admin Dashboard</h1>
          <p className="text-muted-foreground">Platform overview and management</p>
        </div>
        <Badge variant="secondary" className="gap-1">
          <Shield className="h-3 w-3" />
          Admin Access
        </Badge>
      </div>
      
      {/* Stats Grid */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card data-testid="card-total-users">
          <CardContent className="p-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-muted-foreground">Total Users</span>
              <Users className="h-4 w-4 text-muted-foreground" />
            </div>
            <p className="text-2xl font-bold">{stats.totalUsers.toLocaleString()}</p>
            <p className="text-xs text-muted-foreground">{stats.activeTraders} active traders</p>
          </CardContent>
        </Card>
        
        <Card data-testid="card-active-challenges">
          <CardContent className="p-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-muted-foreground">Active Challenges</span>
              <Activity className="h-4 w-4 text-muted-foreground" />
            </div>
            <p className="text-2xl font-bold">{stats.activeChallenges}</p>
            <div className="flex items-center gap-2 text-xs">
              <span className="text-profit">+{stats.passedToday} passed</span>
              <span className="text-loss">-{stats.failedToday} failed</span>
            </div>
          </CardContent>
        </Card>
        
        <Card data-testid="card-total-volume">
          <CardContent className="p-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-muted-foreground">24h Volume</span>
              <TrendingUp className="h-4 w-4 text-muted-foreground" />
            </div>
            <p className="text-2xl font-bold font-mono">${(stats.totalVolume / 1000000).toFixed(1)}M</p>
            <p className="text-xs text-muted-foreground">Trading volume</p>
          </CardContent>
        </Card>
        
        <Card data-testid="card-pending-payouts">
          <CardContent className="p-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-muted-foreground">Pending Payouts</span>
              <DollarSign className="h-4 w-4 text-muted-foreground" />
            </div>
            <p className="text-2xl font-bold font-mono text-gradient">${stats.pendingPayouts.toLocaleString()}</p>
            <p className="text-xs text-muted-foreground">Awaiting processing</p>
          </CardContent>
        </Card>
      </div>
      
      {/* Quick Links & Activity */}
      <div className="grid lg:grid-cols-3 gap-6">
        {/* Quick Links */}
        <div className="lg:col-span-2">
          <h2 className="text-lg font-semibold mb-4">Quick Access</h2>
          <div className="grid sm:grid-cols-2 gap-4">
            {quickLinks.map((link) => (
              <Card key={link.href} className="hover-elevate" data-testid={`card-link-${link.title.toLowerCase().replace(/\s/g, '-')}`}>
                <CardContent className="p-4">
                  <Link href={link.href} className="flex items-start gap-4">
                    <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
                      <link.icon className="h-5 w-5 text-primary" />
                    </div>
                    <div className="flex-1">
                      <h3 className="font-medium">{link.title}</h3>
                      <p className="text-sm text-muted-foreground">{link.description}</p>
                    </div>
                    <ArrowRight className="h-4 w-4 text-muted-foreground" />
                  </Link>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
        
        {/* Recent Activity */}
        <Card data-testid="card-recent-activity">
          <CardHeader className="pb-2">
            <CardTitle className="text-base">Recent Activity</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {recentActivity.map((activity) => (
              <div key={activity.id} className="flex items-start gap-3 text-sm">
                <div className={`w-2 h-2 rounded-full mt-1.5 flex-shrink-0 ${
                  activity.type === 'challenge_passed' ? 'bg-profit' :
                  activity.type === 'challenge_failed' ? 'bg-loss' :
                  activity.type === 'payout_requested' ? 'bg-primary' :
                  'bg-muted-foreground'
                }`} />
                <div className="flex-1 min-w-0">
                  <p className="truncate">
                    <span className="font-medium">{activity.user}</span>
                    {activity.type === 'user_registered' && ' registered'}
                    {activity.type === 'challenge_passed' && ' passed challenge'}
                    {activity.type === 'challenge_failed' && ` failed - ${activity.reason}`}
                    {activity.type === 'payout_requested' && ` requested $${activity.amount} payout`}
                    {activity.type === 'purchase' && ` purchased ${activity.plan}`}
                  </p>
                  <p className="text-xs text-muted-foreground">{activity.time}</p>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
      
      {/* Alerts */}
      <Card className="border-destructive/20 bg-destructive/5">
        <CardContent className="p-4 flex items-center gap-4">
          <AlertTriangle className="h-5 w-5 text-destructive flex-shrink-0" />
          <div className="flex-1">
            <p className="font-medium">3 users flagged for review</p>
            <p className="text-sm text-muted-foreground">Unusual trading patterns detected</p>
          </div>
          <Button variant="outline" asChild>
            <Link href="/admin/users?flagged=true">Review</Link>
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
