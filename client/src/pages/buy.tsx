import { useState } from "react";
import { useParams, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { useToast } from "@/hooks/use-toast";
import { useAppStore } from "@/lib/store";
import {
  Bitcoin,
  Wallet,
  Check,
  ArrowLeft,
  Loader2,
  Copy,
  Users,
} from "lucide-react";
import { Link } from "wouter";

const planData: Record<string, { name: string; size: number; price: number }> = {
  "5k": { name: "Starter", size: 5000, price: 49 },
  "10k": { name: "Standard", size: 10000, price: 99 },
  "25k": { name: "Professional", size: 25000, price: 199 },
  "50k": { name: "Advanced", size: 50000, price: 349 },
  "100k": { name: "Elite", size: 100000, price: 599 },
};

export default function Buy() {
  const { planId } = useParams<{ planId: string }>();
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const { demoMode, setChallengeAccount, setCurrentUser } = useAppStore();
  
  const [isProcessing, setIsProcessing] = useState(false);
  const [affiliateCode, setAffiliateCode] = useState("");
  const [simulateAffiliate, setSimulateAffiliate] = useState(false);
  
  const plan = planData[planId || ""] || planData["25k"];
  const mockWalletAddress = "0x1a2b3c4d5e6f7890abcdef1234567890abcdef12";
  
  const handlePurchase = async () => {
    setIsProcessing(true);
    
    // Simulate payment processing
    await new Promise((resolve) => setTimeout(resolve, 2000));
    
    // Create demo challenge account
    const newAccount = {
      id: `acc-${Date.now()}`,
      userId: "demo-trader",
      planId: planId || "25k",
      status: "active" as const,
      startingBalance: plan.size,
      currentBalance: plan.size,
      equity: plan.size,
      unrealizedPnl: 0,
      realizedPnl: 0,
      tradingDays: 0,
      dailyPnl: 0,
      dailyLossLimit: plan.size * 0.05,
      totalDrawdown: plan.size * 0.1,
      highWaterMark: plan.size,
      profitTargetReached: false,
      dailyLossBreached: false,
      totalDrawdownBreached: false,
      createdAt: new Date().toISOString(),
      lastTradedAt: null,
    };
    
    setChallengeAccount(newAccount);
    
    if (!demoMode) {
      setCurrentUser({
        id: "demo-trader",
        email: "trader@propfi.io",
        username: "DemoTrader",
        role: "trader",
        kycStatus: "pending",
        createdAt: new Date().toISOString(),
      });
    }
    
    toast({
      title: "Challenge Activated!",
      description: `Your ${plan.name} challenge ($${plan.size.toLocaleString()}) is now active. Good luck!`,
    });
    
    setIsProcessing(false);
    setLocation("/dashboard");
  };
  
  const copyAddress = () => {
    navigator.clipboard.writeText(mockWalletAddress);
    toast({
      title: "Copied!",
      description: "Wallet address copied to clipboard.",
    });
  };
  
  return (
    <div className="min-h-screen py-12" id="checkout-page">
      <div className="container mx-auto px-4 max-w-4xl">
        <Button asChild variant="ghost" className="mb-6" data-testid="button-back-pricing">
          <Link href="/pricing">
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Pricing
          </Link>
        </Button>
        
        <div className="grid lg:grid-cols-2 gap-8">
          {/* Order Summary */}
          <Card data-testid="card-order-summary">
            <CardHeader>
              <CardTitle>Order Summary</CardTitle>
              <CardDescription>Review your challenge details</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="flex items-center justify-between p-4 rounded-lg bg-muted/50">
                <div>
                  <p className="font-medium">{plan.name} Challenge</p>
                  <p className="text-sm text-muted-foreground">
                    ${plan.size.toLocaleString()} Account
                  </p>
                </div>
                <Badge variant="secondary" className="text-lg font-bold">
                  ${plan.price}
                </Badge>
              </div>
              
              <div className="space-y-3">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Account Size</span>
                  <span>${plan.size.toLocaleString()}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Profit Target</span>
                  <span>8%</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Daily Loss Limit</span>
                  <span>5%</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Total Drawdown</span>
                  <span>10%</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Min Trading Days</span>
                  <span>5 days</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Profit Split</span>
                  <span>80%</span>
                </div>
              </div>
              
              <Separator />
              
              <div className="flex justify-between font-medium text-lg">
                <span>Total</span>
                <span className="text-gradient">${plan.price}</span>
              </div>
            </CardContent>
          </Card>
          
          {/* Payment Form */}
          <Card data-testid="card-payment">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Bitcoin className="h-5 w-5 text-primary" />
                Crypto Payment
              </CardTitle>
              <CardDescription>Pay with cryptocurrency</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="p-4 rounded-lg border border-border bg-muted/30">
                <div className="flex items-center gap-2 mb-3">
                  <Wallet className="h-4 w-4 text-muted-foreground" />
                  <span className="text-sm text-muted-foreground">Send payment to:</span>
                </div>
                <div className="flex items-center gap-2">
                  <code className="flex-1 p-2 rounded bg-background text-xs break-all font-mono">
                    {mockWalletAddress}
                  </code>
                  <Button 
                    size="icon" 
                    variant="ghost" 
                    onClick={copyAddress}
                    data-testid="button-copy-address"
                  >
                    <Copy className="h-4 w-4" />
                  </Button>
                </div>
                <p className="text-xs text-muted-foreground mt-3">
                  Send exactly ${plan.price} in USDT (ERC-20) to complete your purchase.
                </p>
              </div>
              
              {demoMode && (
                <>
                  <Separator />
                  
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Users className="h-4 w-4 text-muted-foreground" />
                        <Label htmlFor="affiliate-toggle">Simulate Affiliate</Label>
                      </div>
                      <Switch
                        id="affiliate-toggle"
                        checked={simulateAffiliate}
                        onCheckedChange={setSimulateAffiliate}
                        data-testid="switch-simulate-affiliate"
                      />
                    </div>
                    
                    {simulateAffiliate && (
                      <div className="space-y-2">
                        <Label htmlFor="affiliate-code">Affiliate Code</Label>
                        <Input
                          id="affiliate-code"
                          placeholder="Enter affiliate code"
                          value={affiliateCode}
                          onChange={(e) => setAffiliateCode(e.target.value)}
                          data-testid="input-affiliate-code"
                        />
                        <p className="text-xs text-muted-foreground">
                          Demo: Enter any code to simulate affiliate attribution.
                        </p>
                      </div>
                    )}
                  </div>
                </>
              )}
            </CardContent>
            <CardFooter className="flex-col gap-4">
              <Button
                className="w-full"
                size="lg"
                onClick={handlePurchase}
                disabled={isProcessing}
                data-testid="button-complete-purchase"
              >
                {isProcessing ? (
                  <>
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    Processing...
                  </>
                ) : (
                  <>
                    <Check className="h-4 w-4 mr-2" />
                    Complete Purchase
                  </>
                )}
              </Button>
              
              <p className="text-xs text-center text-muted-foreground">
                By completing this purchase, you agree to our terms of service.
                This is a demo - no real payment is required.
              </p>
            </CardFooter>
          </Card>
        </div>
      </div>
    </div>
  );
}
