import { useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Skeleton } from "@/components/ui/skeleton";
import { useAppStore } from "@/lib/store";
import { useQuery } from "@tanstack/react-query";
import { Link } from "wouter";
import {
  TrendingUp,
  TrendingDown,
  DollarSign,
  Calendar,
  Target,
  AlertTriangle,
  ArrowUpRight,
  CheckCircle2,
  XCircle,
  Wallet,
  LineChart,
} from "lucide-react";
import type { ChallengeAccount, Fill } from "@shared/schema";

export default function Dashboard() {
  const { challengeAccount, setChallengeAccount, fills } = useAppStore();
  
  // Fetch challenge status from API
  const { data: challengeData, isLoading } = useQuery({
    queryKey: ['/api/challenge/status'],
    refetchInterval: 5000,
  });
  
  // Update local state when challenge data changes
  useEffect(() => {
    if (challengeData?.account) {
      setChallengeAccount(challengeData.account);
    }
  }, [challengeData, setChallengeAccount]);
  
  const account = challengeAccount;
  
  if (isLoading) {
    return (
      <div className="p-6 space-y-6">
        <Skeleton className="h-8 w-64" />
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map(i => <Skeleton key={i} className="h-24" />)}
        </div>
      </div>
    );
  }
  
  if (!account) {
    return (
      <div className="p-6">
        <Card>
          <CardContent className="p-8 text-center">
            <h2 className="text-xl font-semibold mb-2">No Active Challenge</h2>
            <p className="text-muted-foreground mb-4">Purchase a challenge to start trading.</p>
            <Button asChild>
              <Link href="/pricing">View Plans</Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }
  
  const profitTarget = account.startingBalance * 0.08;
  const profitProgress = Math.min(100, (account.realizedPnl / profitTarget) * 100);
  const tradingDaysProgress = Math.min(100, (account.tradingDays / 5) * 100);
  
  const dailyLossUsed = Math.abs(Math.min(0, account.dailyPnl));
  const dailyLossPercent = (dailyLossUsed / account.dailyLossLimit) * 100;
  
  const drawdownUsed = account.highWaterMark - account.equity;
  const drawdownPercent = Math.max(0, (drawdownUsed / account.totalDrawdown) * 100);
  
  return (
    <div className="p-6 space-y-6" id="trader-dashboard">
      {/* Status Banner */}
      {account.status === "failed" && (
        <Card className="bg-destructive/10 border-destructive">
          <CardContent className="p-4 flex items-center gap-3">
            <XCircle className="h-5 w-5 text-destructive" />
            <div>
              <p className="font-medium text-destructive">Challenge Failed</p>
              <p className="text-sm text-muted-foreground">
                {account.dailyLossBreached ? "Daily loss limit breached" : "Total drawdown limit breached"}
              </p>
            </div>
          </CardContent>
        </Card>
      )}
      
      {account.status === "passed" && (
        <Card className="bg-profit/10 border-chart-1">
          <CardContent className="p-4 flex items-center gap-3">
            <CheckCircle2 className="h-5 w-5 text-profit" />
            <div className="flex-1">
              <p className="font-medium text-profit">Challenge Passed!</p>
              <p className="text-sm text-muted-foreground">
                Congratulations! You can now request a payout.
              </p>
            </div>
            <Button asChild>
              <Link href="/payouts">Request Payout</Link>
            </Button>
          </CardContent>
        </Card>
      )}
      
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Trader Dashboard</h1>
          <p className="text-muted-foreground">Monitor your challenge progress and performance</p>
        </div>
        <Button asChild variant="outline">
          <Link href="/terminal">
            <LineChart className="h-4 w-4 mr-2" />
            Open Terminal
          </Link>
        </Button>
      </div>
      
      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Card data-testid="card-equity">
          <CardContent className="p-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-muted-foreground">Equity</span>
              <DollarSign className="h-4 w-4 text-muted-foreground" />
            </div>
            <p className="text-2xl font-bold font-mono">${account.equity.toLocaleString()}</p>
            <div className="flex items-center gap-1 text-sm">
              {account.unrealizedPnl >= 0 ? (
                <TrendingUp className="h-3 w-3 text-profit" />
              ) : (
                <TrendingDown className="h-3 w-3 text-loss" />
              )}
              <span className={account.unrealizedPnl >= 0 ? "text-profit" : "text-loss"}>
                {account.unrealizedPnl >= 0 ? "+" : ""}${account.unrealizedPnl.toLocaleString()} unrealized
              </span>
            </div>
          </CardContent>
        </Card>
        
        <Card data-testid="card-balance">
          <CardContent className="p-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-muted-foreground">Balance</span>
              <Wallet className="h-4 w-4 text-muted-foreground" />
            </div>
            <p className="text-2xl font-bold font-mono">${account.currentBalance.toLocaleString()}</p>
            <div className="flex items-center gap-1 text-sm">
              <span className={account.realizedPnl >= 0 ? "text-profit" : "text-loss"}>
                {account.realizedPnl >= 0 ? "+" : ""}${account.realizedPnl.toLocaleString()} realized
              </span>
            </div>
          </CardContent>
        </Card>
        
        <Card data-testid="card-daily-pnl">
          <CardContent className="p-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-muted-foreground">Daily P&L</span>
              <Calendar className="h-4 w-4 text-muted-foreground" />
            </div>
            <p className={`text-2xl font-bold font-mono ${account.dailyPnl >= 0 ? 'text-profit' : 'text-loss'}`}>
              {account.dailyPnl >= 0 ? "+" : ""}${account.dailyPnl.toLocaleString()}
            </p>
            <p className="text-sm text-muted-foreground">
              {account.dailyPnl >= 0 ? "Looking good!" : "Manage your risk"}
            </p>
          </CardContent>
        </Card>
        
        <Card data-testid="card-trading-days">
          <CardContent className="p-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-muted-foreground">Trading Days</span>
              <Target className="h-4 w-4 text-muted-foreground" />
            </div>
            <p className="text-2xl font-bold font-mono">{account.tradingDays} / 5</p>
            <p className="text-sm text-muted-foreground">
              {Math.max(0, 5 - account.tradingDays)} more days required
            </p>
          </CardContent>
        </Card>
      </div>
      
      {/* Progress Cards */}
      <div className="grid lg:grid-cols-2 gap-6" id="challenge-progress">
        {/* Profit Target Progress */}
        <Card data-testid="card-profit-target">
          <CardHeader className="pb-3">
            <CardTitle className="text-base flex items-center gap-2">
              <Target className="h-4 w-4" />
              Profit Target
            </CardTitle>
            <CardDescription>
              Reach ${profitTarget.toLocaleString()} profit (8% of starting balance)
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between text-sm">
              <span>Current: ${account.realizedPnl.toLocaleString()}</span>
              <span>Target: ${profitTarget.toLocaleString()}</span>
            </div>
            <Progress value={Math.max(0, profitProgress)} className="h-3" />
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">{profitProgress.toFixed(1)}% complete</span>
              {profitProgress >= 100 && (
                <Badge className="bg-profit">
                  <CheckCircle2 className="h-3 w-3 mr-1" />
                  Target Reached
                </Badge>
              )}
            </div>
          </CardContent>
        </Card>
        
        {/* Trading Days Progress */}
        <Card data-testid="card-trading-days-progress">
          <CardHeader className="pb-3">
            <CardTitle className="text-base flex items-center gap-2">
              <Calendar className="h-4 w-4" />
              Minimum Trading Days
            </CardTitle>
            <CardDescription>
              Trade on at least 5 different days
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between text-sm">
              <span>Days Traded: {account.tradingDays}</span>
              <span>Required: 5</span>
            </div>
            <Progress value={tradingDaysProgress} className="h-3" />
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">{tradingDaysProgress.toFixed(0)}% complete</span>
              {tradingDaysProgress >= 100 && (
                <Badge className="bg-profit">
                  <CheckCircle2 className="h-3 w-3 mr-1" />
                  Requirement Met
                </Badge>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
      
      {/* Rule Status Widget */}
      <Card id="rule-status-widget" data-testid="card-rule-status">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <AlertTriangle className="h-5 w-5" />
            Rule Status
          </CardTitle>
          <CardDescription>
            Real-time monitoring of your trading limits
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid md:grid-cols-2 gap-6">
            {/* Daily Loss Limit */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="font-medium">Daily Loss Limit (5%)</span>
                <Badge variant={dailyLossPercent > 80 ? "destructive" : "secondary"}>
                  {dailyLossPercent.toFixed(1)}% used
                </Badge>
              </div>
              <Progress 
                value={dailyLossPercent} 
                className={`h-2 ${dailyLossPercent > 80 ? '[&>div]:bg-destructive' : ''}`}
              />
              <div className="flex justify-between text-sm text-muted-foreground">
                <span>Used: ${dailyLossUsed.toFixed(0)}</span>
                <span>Limit: ${account.dailyLossLimit.toLocaleString()}</span>
              </div>
            </div>
            
            {/* Total Drawdown */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="font-medium">Total Drawdown (10%)</span>
                <Badge variant={drawdownPercent > 80 ? "destructive" : "secondary"}>
                  {drawdownPercent.toFixed(1)}% used
                </Badge>
              </div>
              <Progress 
                value={drawdownPercent} 
                className={`h-2 ${drawdownPercent > 80 ? '[&>div]:bg-destructive' : ''}`}
              />
              <div className="flex justify-between text-sm text-muted-foreground">
                <span>Used: ${Math.max(0, drawdownUsed).toFixed(0)}</span>
                <span>Limit: ${account.totalDrawdown.toLocaleString()}</span>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
      
      {/* Equity Curve & Recent Trades */}
      <div className="grid lg:grid-cols-3 gap-6">
        {/* Equity Curve */}
        <Card className="lg:col-span-2" id="equity-curve" data-testid="card-equity-curve">
          <CardHeader>
            <CardTitle>Equity Curve</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-64 flex items-center justify-center border border-dashed border-border rounded-md">
              <p className="text-muted-foreground">Equity history: {challengeData?.equityHistory?.length || 0} points</p>
            </div>
          </CardContent>
        </Card>
        
        {/* Recent Trades */}
        <Card data-testid="card-recent-trades">
          <CardHeader>
            <CardTitle>Recent Trades</CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Trade</TableHead>
                  <TableHead className="text-right">P&L</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {fills.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={2} className="text-center text-muted-foreground py-8">
                      No recent trades
                    </TableCell>
                  </TableRow>
                ) : (
                  fills.slice(-5).reverse().map((fill) => (
                    <TableRow key={fill.id}>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <Badge variant={fill.side === 'buy' ? 'default' : 'destructive'} className="text-xs">
                            {fill.side === 'buy' ? <ArrowUpRight className="h-3 w-3" /> : <TrendingDown className="h-3 w-3" />}
                          </Badge>
                          <div>
                            <p className="font-mono text-sm">{fill.symbol}</p>
                            <p className="text-xs text-muted-foreground">
                              {new Date(fill.timestamp).toLocaleTimeString()}
                            </p>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell className={`text-right font-mono ${fill.realizedPnl >= 0 ? 'text-profit' : 'text-loss'}`}>
                        {fill.realizedPnl >= 0 ? '+' : ''}${fill.realizedPnl.toFixed(2)}
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
      
      {/* Account Info */}
      <Card data-testid="card-account-info">
        <CardHeader>
          <CardTitle>Account Information</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div>
              <p className="text-sm text-muted-foreground">Account ID</p>
              <p className="font-mono">{account.id.slice(0, 12)}...</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Plan</p>
              <p className="capitalize">{account.planId} Challenge</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Started</p>
              <p>{new Date(account.createdAt).toLocaleDateString()}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Status</p>
              <Badge variant={
                account.status === "passed" ? "default" :
                account.status === "failed" ? "destructive" : "secondary"
              } className={account.status === "passed" ? "bg-profit" : ""}>
                {account.status.toUpperCase()}
              </Badge>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
