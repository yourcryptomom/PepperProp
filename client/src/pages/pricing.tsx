import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Check, Zap, Star } from "lucide-react";

const plans = [
  {
    id: "5k",
    name: "Starter",
    accountSize: 5000,
    price: 49,
    profitTarget: 8,
    dailyLoss: 5,
    totalDrawdown: 10,
    minDays: 5,
    maxLeverageBtc: 5,
    maxLeverageAlts: 3,
    popular: false,
  },
  {
    id: "10k",
    name: "Standard",
    accountSize: 10000,
    price: 99,
    profitTarget: 8,
    dailyLoss: 5,
    totalDrawdown: 10,
    minDays: 5,
    maxLeverageBtc: 5,
    maxLeverageAlts: 3,
    popular: false,
  },
  {
    id: "25k",
    name: "Professional",
    accountSize: 25000,
    price: 199,
    profitTarget: 8,
    dailyLoss: 5,
    totalDrawdown: 10,
    minDays: 5,
    maxLeverageBtc: 5,
    maxLeverageAlts: 3,
    popular: true,
  },
  {
    id: "50k",
    name: "Advanced",
    accountSize: 50000,
    price: 349,
    profitTarget: 8,
    dailyLoss: 5,
    totalDrawdown: 10,
    minDays: 5,
    maxLeverageBtc: 5,
    maxLeverageAlts: 3,
    popular: false,
  },
  {
    id: "100k",
    name: "Elite",
    accountSize: 100000,
    price: 599,
    profitTarget: 8,
    dailyLoss: 5,
    totalDrawdown: 10,
    minDays: 5,
    maxLeverageBtc: 5,
    maxLeverageAlts: 3,
    popular: false,
  },
];

export default function Pricing() {
  return (
    <div className="min-h-screen py-12" id="pricing-page">
      <div className="container mx-auto px-4">
        <div className="text-center mb-12">
          <Badge variant="secondary" className="mb-4">
            <Zap className="h-3 w-3 mr-1" />
            Limited Time Offer
          </Badge>
          <h1 className="text-4xl font-bold mb-4">Choose Your Challenge</h1>
          <p className="text-muted-foreground max-w-2xl mx-auto">
            Select an account size that matches your trading style. All plans include 
            the same profit split and trading rules.
          </p>
        </div>
        
        <div className="grid md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-6 mb-12">
          {plans.map((plan) => (
            <Card 
              key={plan.id} 
              className={`relative flex flex-col ${plan.popular ? 'border-primary glow-primary' : ''}`}
              data-testid={`card-plan-${plan.id}`}
            >
              {plan.popular && (
                <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                  <Badge className="gap-1">
                    <Star className="h-3 w-3" />
                    Most Popular
                  </Badge>
                </div>
              )}
              
              <CardHeader className="text-center pb-4">
                <CardTitle className="text-lg">{plan.name}</CardTitle>
                <CardDescription className="text-2xl font-bold text-foreground">
                  ${plan.accountSize.toLocaleString()}
                </CardDescription>
              </CardHeader>
              
              <CardContent className="flex-1 space-y-4">
                <div className="text-center pb-4 border-b border-border">
                  <span className="text-3xl font-bold">${plan.price}</span>
                  <span className="text-muted-foreground">/one-time</span>
                </div>
                
                <ul className="space-y-2 text-sm">
                  <li className="flex items-center gap-2">
                    <Check className="h-4 w-4 text-primary flex-shrink-0" />
                    <span>{plan.profitTarget}% Profit Target</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="h-4 w-4 text-primary flex-shrink-0" />
                    <span>{plan.dailyLoss}% Daily Loss Limit</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="h-4 w-4 text-primary flex-shrink-0" />
                    <span>{plan.totalDrawdown}% Total Drawdown</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="h-4 w-4 text-primary flex-shrink-0" />
                    <span>{plan.minDays} Min Trading Days</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="h-4 w-4 text-primary flex-shrink-0" />
                    <span>{plan.maxLeverageBtc}x BTC/ETH Leverage</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="h-4 w-4 text-primary flex-shrink-0" />
                    <span>{plan.maxLeverageAlts}x Alts Leverage</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="h-4 w-4 text-primary flex-shrink-0" />
                    <span>80% Profit Split</span>
                  </li>
                </ul>
              </CardContent>
              
              <CardFooter>
                <Button 
                  asChild 
                  className="w-full" 
                  variant={plan.popular ? "default" : "outline"}
                  data-testid={`button-buy-${plan.id}`}
                >
                  <Link href={`/buy/${plan.id}`}>
                    Buy Challenge
                  </Link>
                </Button>
              </CardFooter>
            </Card>
          ))}
        </div>
        
        {/* FAQ Preview */}
        <Card className="max-w-3xl mx-auto">
          <CardHeader>
            <CardTitle>Frequently Asked Questions</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <h4 className="font-medium mb-1">How do payouts work?</h4>
              <p className="text-sm text-muted-foreground">
                Once you pass the challenge and start trading with a funded account, you can request 
                payouts at any time. Payouts are processed within 24 hours via cryptocurrency.
              </p>
            </div>
            <div>
              <h4 className="font-medium mb-1">What happens if I fail the challenge?</h4>
              <p className="text-sm text-muted-foreground">
                If you breach any of the risk rules, your challenge ends. You can always purchase 
                a new challenge and try again with what you've learned.
              </p>
            </div>
            <div>
              <h4 className="font-medium mb-1">Can I trade any crypto pair?</h4>
              <p className="text-sm text-muted-foreground">
                Yes! You can trade BTC, ETH, SOL, XRP, BNB, and more. Leverage limits vary 
                by asset class to ensure proper risk management.
              </p>
            </div>
          </CardContent>
          <CardFooter>
            <Button asChild variant="ghost" className="w-full">
              <Link href="/faq">View All FAQs</Link>
            </Button>
          </CardFooter>
        </Card>
      </div>
    </div>
  );
}
