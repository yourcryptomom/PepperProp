import { useEffect, useRef } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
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
  Calendar,
  Target,
  ArrowRight,
  CheckCircle2,
  Wallet,
  Clock,
  Activity,
  BarChart3,
} from "lucide-react";
import type { ChallengeAccount } from "@shared/schema";

interface EquityPoint {
  timestamp: number;
  equity: number;
}

interface ChallengeResponse {
  account: ChallengeAccount | null;
  equityHistory: EquityPoint[];
}

export default function Dashboard() {
  const { challengeAccount, setChallengeAccount } = useAppStore();
  const chartRef = useRef<HTMLCanvasElement>(null);
  
  const { data: challengeData, isLoading } = useQuery<ChallengeResponse>({
    queryKey: ['/api/challenge/status'],
    refetchInterval: 5000,
  });
  
  useEffect(() => {
    if (challengeData?.account) {
      setChallengeAccount(challengeData.account);
    }
  }, [challengeData, setChallengeAccount]);
  
  // Draw equity curve chart
  useEffect(() => {
    const canvas = chartRef.current;
    if (!canvas || !challengeData?.equityHistory) return;
    
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    
    const history = challengeData.equityHistory;
    if (history.length < 2) return;
    
    const dpr = window.devicePixelRatio || 1;
    const rect = canvas.getBoundingClientRect();
    canvas.width = rect.width * dpr;
    canvas.height = rect.height * dpr;
    ctx.scale(dpr, dpr);
    
    const width = rect.width;
    const height = rect.height;
    const padding = { top: 20, right: 20, bottom: 30, left: 60 };
    const chartWidth = width - padding.left - padding.right;
    const chartHeight = height - padding.top - padding.bottom;
    
    // Clear canvas
    ctx.fillStyle = 'transparent';
    ctx.fillRect(0, 0, width, height);
    
    // Calculate min/max
    const startingBalance = challengeAccount?.startingBalance || 5000;
    const profitTarget = startingBalance * 1.08;
    const maxLoss = startingBalance * 0.9;
    
    const minVal = Math.min(...history.map(h => h.equity), maxLoss) * 0.99;
    const maxVal = Math.max(...history.map(h => h.equity), profitTarget) * 1.01;
    const range = maxVal - minVal;
    
    const getY = (val: number) => padding.top + chartHeight - ((val - minVal) / range) * chartHeight;
    const getX = (i: number) => padding.left + (i / (history.length - 1)) * chartWidth;
    
    // Draw grid lines
    ctx.strokeStyle = 'rgba(255,255,255,0.05)';
    ctx.lineWidth = 1;
    for (let i = 0; i <= 4; i++) {
      const y = padding.top + (chartHeight / 4) * i;
      ctx.beginPath();
      ctx.moveTo(padding.left, y);
      ctx.lineTo(width - padding.right, y);
      ctx.stroke();
    }
    
    // Draw profit target line (green dashed)
    ctx.strokeStyle = '#22c55e';
    ctx.setLineDash([5, 5]);
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    const targetY = getY(profitTarget);
    ctx.moveTo(padding.left, targetY);
    ctx.lineTo(width - padding.right, targetY);
    ctx.stroke();
    
    // Label for profit target
    ctx.fillStyle = '#22c55e';
    ctx.font = '11px Inter, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(`Target $${profitTarget.toLocaleString()}`, padding.left + 5, targetY - 5);
    
    // Draw max loss line (red dashed)
    ctx.strokeStyle = '#ef4444';
    ctx.beginPath();
    const lossY = getY(maxLoss);
    ctx.moveTo(padding.left, lossY);
    ctx.lineTo(width - padding.right, lossY);
    ctx.stroke();
    
    // Label for max loss
    ctx.fillStyle = '#ef4444';
    ctx.fillText(`Max Loss $${maxLoss.toLocaleString()}`, padding.left + 5, lossY + 15);
    
    // Reset line dash
    ctx.setLineDash([]);
    
    // Draw equity line (gradient)
    const gradient = ctx.createLinearGradient(0, padding.top, 0, height - padding.bottom);
    gradient.addColorStop(0, 'rgba(34, 197, 94, 0.3)');
    gradient.addColorStop(1, 'rgba(34, 197, 94, 0)');
    
    // Fill area under curve
    ctx.beginPath();
    ctx.moveTo(getX(0), getY(history[0].equity));
    history.forEach((h, i) => {
      ctx.lineTo(getX(i), getY(h.equity));
    });
    ctx.lineTo(getX(history.length - 1), height - padding.bottom);
    ctx.lineTo(getX(0), height - padding.bottom);
    ctx.closePath();
    ctx.fillStyle = gradient;
    ctx.fill();
    
    // Draw equity line
    ctx.strokeStyle = '#22c55e';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(getX(0), getY(history[0].equity));
    history.forEach((h, i) => {
      ctx.lineTo(getX(i), getY(h.equity));
    });
    ctx.stroke();
    
    // Draw current equity dot
    const lastPoint = history[history.length - 1];
    ctx.beginPath();
    ctx.arc(getX(history.length - 1), getY(lastPoint.equity), 4, 0, Math.PI * 2);
    ctx.fillStyle = '#22c55e';
    ctx.fill();
    
    // Y-axis labels
    ctx.fillStyle = 'rgba(255,255,255,0.5)';
    ctx.font = '10px Inter, sans-serif';
    ctx.textAlign = 'right';
    for (let i = 0; i <= 4; i++) {
      const val = minVal + (range / 4) * (4 - i);
      const y = padding.top + (chartHeight / 4) * i;
      ctx.fillText(`$${val.toFixed(0)}`, padding.left - 8, y + 4);
    }
  }, [challengeData?.equityHistory, challengeAccount]);
  
  const account = challengeAccount;
  
  if (isLoading) {
    return (
      <div className="p-6 space-y-6">
        <Skeleton className="h-40 w-full" />
        <div className="grid lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-4">
            <Skeleton className="h-80" />
          </div>
          <div className="space-y-4">
            {[1, 2, 3, 4].map(i => <Skeleton key={i} className="h-24" />)}
          </div>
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
  
  // Calculate progress metrics (Stage 1: 10% target)
  const profitTarget = account.startingBalance * 0.10;
  const profitProgress = Math.min(100, Math.max(0, (account.realizedPnl / profitTarget) * 100));
  const tradingDaysProgress = Math.min(100, (account.tradingDays / 5) * 100);
  
  const dailyLossUsed = Math.abs(Math.min(0, account.dailyPnl));
  const dailyLossPercent = Math.min(100, (dailyLossUsed / account.dailyLossLimit) * 100);
  
  const drawdownUsed = Math.max(0, account.highWaterMark - account.equity);
  const drawdownPercent = Math.min(100, (drawdownUsed / account.totalDrawdown) * 100);
  
  const unrealizedPercent = (account.unrealizedPnl / account.startingBalance) * 100;
  const realizedPercent = (account.realizedPnl / account.startingBalance) * 100;
  
  const getStatusBadge = () => {
    if (account.status === "passed") return { label: "Passed", variant: "default" as const, className: "bg-profit text-white" };
    if (account.status === "failed") return { label: "Failed", variant: "destructive" as const, className: "" };
    return { label: "Live", variant: "default" as const, className: "bg-primary text-primary-foreground" };
  };
  
  const statusBadge = getStatusBadge();
  
  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto" id="trader-dashboard">
      {/* Hero Section */}
      <Card className="bg-gradient-to-br from-card via-card to-card/80 border-border/50" data-testid="card-hero">
        <CardContent className="p-6">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div className="space-y-2">
              <div className="flex items-center gap-3">
                <Badge variant="outline" className="text-xs font-normal px-2 py-0.5">
                  {account.planId.toUpperCase()} CHALLENGE
                </Badge>
                <Badge {...statusBadge} className={statusBadge.className}>
                  {statusBadge.label}
                </Badge>
              </div>
              <h1 className="text-2xl font-bold">Starter Account</h1>
              <p className="text-sm text-muted-foreground font-mono">
                ID: {account.id.slice(0, 16)}...
              </p>
            </div>
            <div className="flex items-center gap-4">
              <div className="text-right">
                <p className="text-sm text-muted-foreground">Account Balance</p>
                <p className="text-3xl font-bold font-mono text-gradient">
                  ${account.currentBalance.toLocaleString()}
                </p>
              </div>
              <Button asChild size="lg" data-testid="button-proceed-trade">
                <Link href="/terminal">
                  Proceed to Trade
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Link>
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
      
      {/* Main Content - Two Column Layout */}
      <div className="grid lg:grid-cols-10 gap-6">
        {/* Left Column - 70% */}
        <div className="lg:col-span-7 space-y-6">
          {/* Stage Header + Equity */}
          <Card data-testid="card-equity-section">
            <CardHeader className="pb-2">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <CardTitle className="text-lg">Stage 1</CardTitle>
                  <Badge variant="outline" className="text-xs">7D</Badge>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <p className="text-sm text-muted-foreground mb-1">Current Equity</p>
                <p className="text-4xl font-bold font-mono">
                  ${account.equity.toLocaleString()}
                </p>
              </div>
              
              {/* Equity Curve Chart */}
              <div className="h-64 rounded-lg bg-background/50 border border-border/50 overflow-hidden" data-testid="equity-curve">
                <canvas 
                  ref={chartRef} 
                  className="w-full h-full"
                  style={{ display: 'block' }}
                />
              </div>
            </CardContent>
          </Card>
          
          {/* Criteria Table */}
          <Card data-testid="card-criteria">
            <CardHeader>
              <CardTitle className="text-lg">Criteria</CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow className="bg-muted/30">
                    <TableHead className="w-[200px]">Rule</TableHead>
                    <TableHead className="text-center">Stage 1</TableHead>
                    <TableHead className="text-center">Stage 2</TableHead>
                    <TableHead className="text-center">Funded</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  <TableRow>
                    <TableCell className="font-medium">Account Type</TableCell>
                    <TableCell className="text-center">Challenge</TableCell>
                    <TableCell className="text-center text-muted-foreground">Challenge</TableCell>
                    <TableCell className="text-center text-muted-foreground">Live</TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell className="font-medium">Initial Balance</TableCell>
                    <TableCell className="text-center">${account.startingBalance.toLocaleString()}</TableCell>
                    <TableCell className="text-center text-muted-foreground">${account.startingBalance.toLocaleString()}</TableCell>
                    <TableCell className="text-center text-muted-foreground">${account.startingBalance.toLocaleString()}</TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell className="font-medium">Challenge Leverage</TableCell>
                    <TableCell className="text-center">1:5</TableCell>
                    <TableCell className="text-center text-muted-foreground">1:5</TableCell>
                    <TableCell className="text-center text-muted-foreground">1:5</TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell className="font-medium">Trading Period</TableCell>
                    <TableCell className="text-center">Unlimited</TableCell>
                    <TableCell className="text-center text-muted-foreground">Unlimited</TableCell>
                    <TableCell className="text-center text-muted-foreground">Unlimited</TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell className="font-medium">
                      <div className="flex items-center gap-2">
                        <Calendar className="h-4 w-4 text-muted-foreground" />
                        Min. Trading Days
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="space-y-1">
                        <div className="flex justify-between text-xs">
                          <span>{account.tradingDays}/5 days</span>
                          <span className={tradingDaysProgress >= 100 ? "text-profit" : ""}>
                            {tradingDaysProgress >= 100 ? "Complete" : `${tradingDaysProgress.toFixed(0)}%`}
                          </span>
                        </div>
                        <Progress value={tradingDaysProgress} className="h-1.5" />
                      </div>
                    </TableCell>
                    <TableCell className="text-center text-muted-foreground">3 days</TableCell>
                    <TableCell className="text-center text-muted-foreground">N/A</TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell className="font-medium">
                      <div className="flex items-center gap-2">
                        <TrendingDown className="h-4 w-4 text-muted-foreground" />
                        Max Daily Loss (5%)
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="space-y-1">
                        <div className="flex justify-between text-xs">
                          <span>${dailyLossUsed.toFixed(0)} used</span>
                          <span className={dailyLossPercent > 80 ? "text-loss" : ""}>
                            {dailyLossPercent.toFixed(1)}%
                          </span>
                        </div>
                        <Progress 
                          value={dailyLossPercent} 
                          className={`h-1.5 ${dailyLossPercent > 80 ? '[&>div]:bg-destructive' : ''}`}
                        />
                      </div>
                    </TableCell>
                    <TableCell className="text-center text-muted-foreground">5%</TableCell>
                    <TableCell className="text-center text-muted-foreground">5%</TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell className="font-medium">
                      <div className="flex items-center gap-2">
                        <TrendingDown className="h-4 w-4 text-muted-foreground" />
                        Max Drawdown (8%)
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="space-y-1">
                        <div className="flex justify-between text-xs">
                          <span>${drawdownUsed.toFixed(0)} used</span>
                          <span className={drawdownPercent > 80 ? "text-loss" : ""}>
                            {drawdownPercent.toFixed(1)}%
                          </span>
                        </div>
                        <Progress 
                          value={drawdownPercent} 
                          className={`h-1.5 ${drawdownPercent > 80 ? '[&>div]:bg-destructive' : ''}`}
                        />
                      </div>
                    </TableCell>
                    <TableCell className="text-center text-muted-foreground">8%</TableCell>
                    <TableCell className="text-center text-muted-foreground">10%</TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell className="font-medium">
                      <div className="flex items-center gap-2">
                        <Target className="h-4 w-4 text-muted-foreground" />
                        Profit Target (10%)
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="space-y-1">
                        <div className="flex justify-between text-xs">
                          <span>${Math.max(0, account.realizedPnl).toFixed(0)} / ${profitTarget.toFixed(0)}</span>
                          <span className={profitProgress >= 100 ? "text-profit" : ""}>
                            {profitProgress >= 100 ? "Target!" : `${profitProgress.toFixed(1)}%`}
                          </span>
                        </div>
                        <Progress value={profitProgress} className="h-1.5" />
                      </div>
                    </TableCell>
                    <TableCell className="text-center text-muted-foreground">15%</TableCell>
                    <TableCell className="text-center text-muted-foreground">90-10</TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell className="font-medium">Payout</TableCell>
                    <TableCell className="text-center text-muted-foreground">-</TableCell>
                    <TableCell className="text-center text-muted-foreground">-</TableCell>
                    <TableCell className="text-center text-muted-foreground">Daily</TableCell>
                  </TableRow>
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </div>
        
        {/* Right Column - 30% */}
        <div className="lg:col-span-3 space-y-4">
          {/* KPI Cards */}
          <Card className="bg-card/80" data-testid="card-unrealized">
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                  <Activity className="h-5 w-5 text-primary" />
                </div>
                <div className="flex-1">
                  <p className="text-xs text-muted-foreground">Unrealized Profit</p>
                  <div className="flex items-baseline gap-2">
                    <p className={`text-xl font-bold font-mono ${account.unrealizedPnl >= 0 ? 'text-profit' : 'text-loss'}`}>
                      {account.unrealizedPnl >= 0 ? '+' : ''}${account.unrealizedPnl.toLocaleString()}
                    </p>
                    <span className={`text-xs ${account.unrealizedPnl >= 0 ? 'text-profit' : 'text-loss'}`}>
                      ({unrealizedPercent >= 0 ? '+' : ''}{unrealizedPercent.toFixed(2)}%)
                    </span>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Card className="bg-card/80" data-testid="card-realized">
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-profit/10 flex items-center justify-center">
                  <BarChart3 className="h-5 w-5 text-profit" />
                </div>
                <div className="flex-1">
                  <p className="text-xs text-muted-foreground">Realized Profit</p>
                  <div className="flex items-baseline gap-2">
                    <p className={`text-xl font-bold font-mono ${account.realizedPnl >= 0 ? 'text-profit' : 'text-loss'}`}>
                      {account.realizedPnl >= 0 ? '+' : ''}${account.realizedPnl.toLocaleString()}
                    </p>
                    <span className={`text-xs ${account.realizedPnl >= 0 ? 'text-profit' : 'text-loss'}`}>
                      ({realizedPercent >= 0 ? '+' : ''}{realizedPercent.toFixed(2)}%)
                    </span>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Card className="bg-card/80" data-testid="card-equity">
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-blue-500/10 flex items-center justify-center">
                  <TrendingUp className="h-5 w-5 text-blue-500" />
                </div>
                <div className="flex-1">
                  <p className="text-xs text-muted-foreground">Equity</p>
                  <p className="text-xl font-bold font-mono">
                    ${account.equity.toLocaleString()}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Card className="bg-card/80" data-testid="card-balance">
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-purple-500/10 flex items-center justify-center">
                  <Wallet className="h-5 w-5 text-purple-500" />
                </div>
                <div className="flex-1">
                  <p className="text-xs text-muted-foreground">Balance</p>
                  <p className="text-xl font-bold font-mono">
                    ${account.currentBalance.toLocaleString()}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
          
          {/* Status Card */}
          <Card className="bg-card/80" data-testid="card-status">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm flex items-center gap-2">
                <Clock className="h-4 w-4 text-muted-foreground" />
                Challenge Status
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Status</span>
                <Badge {...statusBadge} className={statusBadge.className}>
                  {statusBadge.label}
                </Badge>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">Start Date</span>
                <span>{new Date(account.createdAt).toLocaleDateString()}</span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">End Date</span>
                <span className="text-muted-foreground">Unlimited</span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">Last Update</span>
                <span>{new Date().toLocaleTimeString()}</span>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
      
      {/* Status Banner - Bottom */}
      {account.status === "failed" && (
        <Card className="bg-amber-500/10 border-amber-500/30" data-testid="banner-failed">
          <CardContent className="p-4 flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-amber-500/20 flex items-center justify-center">
              <TrendingDown className="h-5 w-5 text-amber-500" />
            </div>
            <div>
              <p className="font-medium text-amber-500">Challenge Ended</p>
              <p className="text-sm text-muted-foreground">
                {account.dailyLossBreached 
                  ? "Your daily loss limit was breached. You can purchase a new challenge to try again."
                  : "Your total drawdown limit was breached. You can purchase a new challenge to try again."}
              </p>
            </div>
          </CardContent>
        </Card>
      )}
      
      {account.status === "passed" && (
        <Card className="bg-profit/10 border-profit/30" data-testid="banner-passed">
          <CardContent className="p-4 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-profit/20 flex items-center justify-center">
                <CheckCircle2 className="h-5 w-5 text-profit" />
              </div>
              <div>
                <p className="font-medium text-profit">Challenge Passed!</p>
                <p className="text-sm text-muted-foreground">
                  Congratulations! You have successfully passed your challenge.
                </p>
              </div>
            </div>
            <Button asChild>
              <Link href="/payouts">Request Payout</Link>
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
