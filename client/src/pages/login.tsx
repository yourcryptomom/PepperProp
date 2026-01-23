import { useState } from "react";
import { Link, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useToast } from "@/hooks/use-toast";
import { useAppStore } from "@/lib/store";
import { DollarSign, Mail, Phone, Loader2, ArrowRight } from "lucide-react";

export default function Login() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const { setCurrentUser, setChallengeAccount } = useAppStore();
  
  const [isLoading, setIsLoading] = useState(false);
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  
  const handleLogin = async (method: "email" | "phone") => {
    setIsLoading(true);
    
    // Simulate API call
    await new Promise((resolve) => setTimeout(resolve, 1000));
    
    // Mock login - create demo user
    setCurrentUser({
      id: "user-1",
      email: method === "email" ? email : `${phone}@phone.user`,
      username: method === "email" ? email.split("@")[0] : `user${phone.slice(-4)}`,
      role: "trader",
      kycStatus: "pending",
      createdAt: new Date().toISOString(),
    });
    
    // Create demo challenge account
    setChallengeAccount({
      id: "acc-1",
      userId: "user-1",
      planId: "25k",
      status: "active",
      startingBalance: 25000,
      currentBalance: 26500,
      equity: 26800,
      unrealizedPnl: 300,
      realizedPnl: 1500,
      tradingDays: 3,
      dailyPnl: 450,
      dailyLossLimit: 1250,
      totalDrawdown: 2500,
      highWaterMark: 26500,
      profitTargetReached: false,
      dailyLossBreached: false,
      totalDrawdownBreached: false,
      createdAt: new Date().toISOString(),
      lastTradedAt: new Date().toISOString(),
    });
    
    toast({
      title: "Welcome back!",
      description: "You have been logged in successfully.",
    });
    
    setIsLoading(false);
    setLocation("/dashboard");
  };
  
  return (
    <div className="min-h-screen flex items-center justify-center py-12 px-4">
      <Card className="w-full max-w-md" data-testid="card-login">
        <CardHeader className="text-center">
          <div className="w-12 h-12 rounded-lg bg-gradient-to-r from-profit to-loss flex items-center justify-center mx-auto mb-4">
            <DollarSign className="h-6 w-6 text-white" />
          </div>
          <CardTitle className="text-2xl">Welcome Back</CardTitle>
          <CardDescription>Sign in to your PepperProp account</CardDescription>
        </CardHeader>
        
        <CardContent>
          <Tabs defaultValue="email" className="w-full">
            <TabsList className="grid w-full grid-cols-2 mb-6">
              <TabsTrigger value="email" data-testid="tab-email">
                <Mail className="h-4 w-4 mr-2" />
                Email
              </TabsTrigger>
              <TabsTrigger value="phone" data-testid="tab-phone">
                <Phone className="h-4 w-4 mr-2" />
                Phone
              </TabsTrigger>
            </TabsList>
            
            <TabsContent value="email" className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="trader@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  data-testid="input-email"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="password">Password</Label>
                <Input
                  id="password"
                  type="password"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  data-testid="input-password"
                />
              </div>
              <Button
                className="w-full"
                onClick={() => handleLogin("email")}
                disabled={isLoading}
                data-testid="button-login-email"
              >
                {isLoading ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <>
                    Sign In
                    <ArrowRight className="h-4 w-4 ml-2" />
                  </>
                )}
              </Button>
            </TabsContent>
            
            <TabsContent value="phone" className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="phone">Phone Number</Label>
                <Input
                  id="phone"
                  type="tel"
                  placeholder="+1 234 567 8900"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  data-testid="input-phone"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="password-phone">Password</Label>
                <Input
                  id="password-phone"
                  type="password"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  data-testid="input-password-phone"
                />
              </div>
              <Button
                className="w-full"
                onClick={() => handleLogin("phone")}
                disabled={isLoading}
                data-testid="button-login-phone"
              >
                {isLoading ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <>
                    Sign In
                    <ArrowRight className="h-4 w-4 ml-2" />
                  </>
                )}
              </Button>
            </TabsContent>
          </Tabs>
        </CardContent>
        
        <CardFooter className="flex-col gap-4">
          <div className="text-sm text-center text-muted-foreground">
            <Link href="#" className="hover:text-foreground">
              Forgot password?
            </Link>
          </div>
          <div className="text-sm text-center">
            <span className="text-muted-foreground">Don't have an account? </span>
            <Link href="/register" className="text-primary hover:underline" data-testid="link-register">
              Sign up
            </Link>
          </div>
        </CardFooter>
      </Card>
    </div>
  );
}
