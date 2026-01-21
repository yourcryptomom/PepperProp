import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { useAppStore } from "@/lib/store";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useMutation, useQuery } from "@tanstack/react-query";
import confetti from "canvas-confetti";
import {
  RefreshCw,
  Calendar,
  Trophy,
  DollarSign,
  Loader2,
  Wrench,
  AlertTriangle,
} from "lucide-react";

export default function DemoTools() {
  const { toast } = useToast();
  const { challengeAccount, setChallengeAccount, setPositions, setOpenOrders, setFills, addAuditEvent } = useAppStore();
  
  // Fetch challenge status
  const { refetch: refetchChallenge } = useQuery({
    queryKey: ['/api/challenge/status'],
    refetchInterval: 5000,
  });
  
  // Reset Demo mutation
  const resetMutation = useMutation({
    mutationFn: async () => {
      const response = await apiRequest('POST', '/api/admin/demo/reset', {});
      return response.json();
    },
    onSuccess: () => {
      setPositions([]);
      setOpenOrders([]);
      setFills([]);
      queryClient.invalidateQueries({ queryKey: ['/api/challenge/status'] });
      queryClient.invalidateQueries({ queryKey: ['/api/trade/state'] });
      queryClient.invalidateQueries({ queryKey: ['/api/admin/audit'] });
      refetchChallenge();
      
      addAuditEvent({
        id: `audit-${Date.now()}`,
        userId: "admin",
        action: "demo.reset",
        details: "Demo data reset to initial state",
        timestamp: new Date().toISOString(),
      });
      
      toast({
        title: "Demo Reset Complete",
        description: "All demo data has been reset to initial state.",
      });
    },
    onError: () => {
      toast({
        title: "Reset Failed",
        description: "Failed to reset demo data.",
        variant: "destructive",
      });
    },
  });
  
  // Simulate New Day mutation
  const simulateDayMutation = useMutation({
    mutationFn: async () => {
      const response = await apiRequest('POST', '/api/admin/demo/simulate-new-day', {});
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/challenge/status'] });
      queryClient.invalidateQueries({ queryKey: ['/api/admin/audit'] });
      refetchChallenge();
      
      addAuditEvent({
        id: `audit-${Date.now()}`,
        userId: "admin",
        action: "demo.simulate_new_day",
        details: "Simulated new trading day (00:00 UTC reset)",
        timestamp: new Date().toISOString(),
      });
      
      toast({
        title: "New Day Simulated",
        description: "Daily P&L reset and trading day counter incremented.",
      });
    },
    onError: () => {
      toast({
        title: "Simulation Failed",
        description: "Failed to simulate new day.",
        variant: "destructive",
      });
    },
  });
  
  // Pass Challenge mutation
  const passChallengeMutation = useMutation({
    mutationFn: async () => {
      const response = await apiRequest('POST', '/api/admin/demo/pass-challenge', {});
      return response.json();
    },
    onSuccess: () => {
      confetti({
        particleCount: 100,
        spread: 70,
        origin: { y: 0.6 }
      });
      
      queryClient.invalidateQueries({ queryKey: ['/api/challenge/status'] });
      queryClient.invalidateQueries({ queryKey: ['/api/admin/audit'] });
      refetchChallenge();
      
      addAuditEvent({
        id: `audit-${Date.now()}`,
        userId: "admin",
        action: "demo.pass_challenge",
        details: "Demo trader challenge passed via admin tool. Trading days set to 5, profit target achieved.",
        timestamp: new Date().toISOString(),
      });
      
      toast({
        title: "Challenge Passed!",
        description: "Demo trader's challenge status has been set to PASSED.",
      });
    },
    onError: () => {
      toast({
        title: "Action Failed",
        description: "Failed to pass challenge.",
        variant: "destructive",
      });
    },
  });
  
  // Fake Payout mutation
  const fakePayoutMutation = useMutation({
    mutationFn: async () => {
      const response = await apiRequest('POST', '/api/admin/demo/fake-payout', {});
      return response.json();
    },
    onSuccess: () => {
      confetti({
        particleCount: 150,
        spread: 100,
        origin: { y: 0.6 }
      });
      
      queryClient.invalidateQueries({ queryKey: ['/api/admin/audit'] });
      
      addAuditEvent({
        id: `audit-${Date.now()}`,
        userId: "admin",
        action: "demo.fake_payout",
        details: "Simulated payout of $1,600 (80% of $2,000 profit) for demo trader",
        timestamp: new Date().toISOString(),
      });
      
      toast({
        title: "Payout Sent!",
        description: "$1,600 has been 'sent' to the demo trader's wallet.",
      });
    },
    onError: () => {
      toast({
        title: "Payout Failed",
        description: "Failed to simulate payout.",
        variant: "destructive",
      });
    },
  });
  
  return (
    <div className="p-6 max-w-4xl mx-auto space-y-6" id="demo-tools">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
          <Wrench className="h-5 w-5 text-primary" />
        </div>
        <div>
          <h1 className="text-2xl font-bold">Demo Tools</h1>
          <p className="text-muted-foreground">Testing and simulation tools for demonstrations</p>
        </div>
      </div>
      
      <Card className="border-orange-500/20 bg-orange-500/5">
        <CardContent className="p-4 flex items-center gap-3">
          <AlertTriangle className="h-5 w-5 text-orange-500 flex-shrink-0" />
          <div>
            <p className="font-medium text-orange-500">Demo Mode Only</p>
            <p className="text-sm text-muted-foreground">
              These tools are for demonstration purposes. Actions are logged to the audit trail.
            </p>
          </div>
        </CardContent>
      </Card>
      
      <div className="grid md:grid-cols-2 gap-6">
        {/* Reset Demo */}
        <Card data-testid="card-reset-demo">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <RefreshCw className="h-5 w-5" />
              Reset Demo
            </CardTitle>
            <CardDescription>
              Clear all positions, orders, and fills. Reset equity/balance to starting balance. 
              Set challenge status back to ACTIVE.
            </CardDescription>
          </CardHeader>
          <CardFooter>
            <Button 
              variant="outline" 
              className="w-full" 
              onClick={() => resetMutation.mutate()}
              disabled={resetMutation.isPending}
              data-testid="button-reset-demo"
            >
              {resetMutation.isPending ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <>
                  <RefreshCw className="h-4 w-4 mr-2" />
                  Reset Demo Data
                </>
              )}
            </Button>
          </CardFooter>
        </Card>
        
        {/* Simulate New Day */}
        <Card data-testid="card-simulate-day">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Calendar className="h-5 w-5" />
              Simulate New Day
            </CardTitle>
            <CardDescription>
              Trigger the 00:00 UTC daily reset. Resets daily P&L tracking and 
              increments the trading days counter.
            </CardDescription>
          </CardHeader>
          <CardFooter>
            <Button 
              variant="outline" 
              className="w-full" 
              onClick={() => simulateDayMutation.mutate()}
              disabled={simulateDayMutation.isPending}
              data-testid="button-simulate-day"
            >
              {simulateDayMutation.isPending ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <>
                  <Calendar className="h-4 w-4 mr-2" />
                  Simulate New Day
                </>
              )}
            </Button>
          </CardFooter>
        </Card>
        
        {/* Pass Challenge */}
        <Card className="border-profit/20" data-testid="card-pass-challenge">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Trophy className="h-5 w-5 text-profit" />
              Pass Challenge Instantly
            </CardTitle>
            <CardDescription>
              Set demo trader's challenge to PASSED. Sets trading days to 5 (requirement met) 
              and marks profit target as achieved.
            </CardDescription>
          </CardHeader>
          <CardFooter>
            <Button 
              className="w-full bg-profit hover:bg-profit/90" 
              onClick={() => passChallengeMutation.mutate()}
              disabled={passChallengeMutation.isPending}
              data-testid="button-pass-challenge"
            >
              {passChallengeMutation.isPending ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <>
                  <Trophy className="h-4 w-4 mr-2" />
                  Pass Challenge (Demo)
                </>
              )}
            </Button>
          </CardFooter>
        </Card>
        
        {/* Fake Payout */}
        <Card className="border-primary/20" data-testid="card-fake-payout">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <DollarSign className="h-5 w-5 text-primary" />
              Fake Payout
            </CardTitle>
            <CardDescription>
              Create a demo payout record. Shows toast notification with confetti 
              and logs the event to audit.
            </CardDescription>
          </CardHeader>
          <CardFooter>
            <Button 
              className="w-full" 
              onClick={() => fakePayoutMutation.mutate()}
              disabled={fakePayoutMutation.isPending}
              data-testid="button-fake-payout"
            >
              {fakePayoutMutation.isPending ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <>
                  <DollarSign className="h-4 w-4 mr-2" />
                  Trigger Fake Payout
                </>
              )}
            </Button>
          </CardFooter>
        </Card>
      </div>
      
      {/* Current State Display */}
      <Card>
        <CardHeader>
          <CardTitle>Current Demo State</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div>
              <p className="text-sm text-muted-foreground">Challenge Status</p>
              <Badge 
                variant={
                  challengeAccount?.status === "passed" ? "default" :
                  challengeAccount?.status === "failed" ? "destructive" : "secondary"
                }
                className={challengeAccount?.status === "passed" ? "bg-profit" : ""}
              >
                {challengeAccount?.status?.toUpperCase() || "NO ACCOUNT"}
              </Badge>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Balance</p>
              <p className="font-mono font-medium">${challengeAccount?.currentBalance?.toLocaleString() || "0"}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Trading Days</p>
              <p className="font-mono font-medium">{challengeAccount?.tradingDays || 0} / 5</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Realized P&L</p>
              <p className={`font-mono font-medium ${(challengeAccount?.realizedPnl || 0) >= 0 ? 'text-profit' : 'text-loss'}`}>
                ${challengeAccount?.realizedPnl?.toLocaleString() || "0"}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
