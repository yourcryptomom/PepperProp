import { useState, useRef } from "react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import {
  ArrowRight,
  TrendingUp,
  Shield,
  DollarSign,
  Zap,
  Target,
  Trophy,
  HelpCircle,
  CheckCircle,
} from "lucide-react";

const features = [
  {
    icon: Zap,
    title: "Instant Payouts",
    description: "Request payouts anytime. Receive funds within 24 hours via crypto.",
  },
  {
    icon: Shield,
    title: "Trader-Friendly Rules",
    description: "Trade freely without worrying about consistency rules, profit caps, or limitations on your trading style.",
  },
  {
    icon: CheckCircle,
    title: "Trusted & Transparent",
    description: "Built for traders by traders. No hidden rules, no shady disqualifications, or profit caps. Profits get rewarded.",
  },
  {
    icon: TrendingUp,
    title: "Best Trading Environment",
    description: "Liquidity from tier-1 centralized exchanges. Tight spreads with deep order book liquidity.",
  },
];

const stats = [
  { label: "Active Traders", value: "12,500+" },
  { label: "Total Payouts", value: "$2.4M" },
  { label: "Avg. Payout", value: "$4,200" },
];

const accountSizes = [
  { size: 5000, label: "$5 000" },
  { size: 10000, label: "$10 000" },
  { size: 25000, label: "$25 000" },
  { size: 50000, label: "$50 000" },
  { size: 100000, label: "$100 000" },
];

// Pricing data based on challenge type and account size
const pricingData = {
  "1-step": {
    5000: { price: 98, step1: { targetProfit: "15%", maxLossDay: "4%", maxDrawdown: "8%", minDays: 7 }, funded: { targetProfit: "N/A", maxLossDay: "4%", maxDrawdown: "8%", minDays: "N/A" }, tradingPeriod: "Unlimited", maxLeverage: "1:5" },
    10000: { price: 198, step1: { targetProfit: "15%", maxLossDay: "4%", maxDrawdown: "8%", minDays: 7 }, funded: { targetProfit: "N/A", maxLossDay: "4%", maxDrawdown: "8%", minDays: "N/A" }, tradingPeriod: "Unlimited", maxLeverage: "1:5" },
    25000: { price: 398, step1: { targetProfit: "15%", maxLossDay: "4%", maxDrawdown: "8%", minDays: 7 }, funded: { targetProfit: "N/A", maxLossDay: "4%", maxDrawdown: "8%", minDays: "N/A" }, tradingPeriod: "Unlimited", maxLeverage: "1:5" },
    50000: { price: 698, step1: { targetProfit: "15%", maxLossDay: "4%", maxDrawdown: "8%", minDays: 7 }, funded: { targetProfit: "N/A", maxLossDay: "4%", maxDrawdown: "8%", minDays: "N/A" }, tradingPeriod: "Unlimited", maxLeverage: "1:5" },
    100000: { price: 1198, step1: { targetProfit: "15%", maxLossDay: "4%", maxDrawdown: "8%", minDays: 7 }, funded: { targetProfit: "N/A", maxLossDay: "4%", maxDrawdown: "8%", minDays: "N/A" }, tradingPeriod: "Unlimited", maxLeverage: "1:5" },
  },
  "2-step": {
    5000: { price: 49, stage1: { targetProfit: "10%", maxLossDay: "5%", maxDrawdown: "8%", minDays: 5 }, stage2: { targetProfit: "15%", maxLossDay: "5%", maxDrawdown: "8%", minDays: 3 }, funded: { targetProfit: "90-10", maxLossDay: "5%", maxDrawdown: "10%", minDays: "Daily" }, tradingPeriod: "Unlimited", maxLeverage: "1:5" },
    10000: { price: 99, stage1: { targetProfit: "10%", maxLossDay: "5%", maxDrawdown: "8%", minDays: 5 }, stage2: { targetProfit: "15%", maxLossDay: "5%", maxDrawdown: "8%", minDays: 3 }, funded: { targetProfit: "90-10", maxLossDay: "5%", maxDrawdown: "10%", minDays: "Daily" }, tradingPeriod: "Unlimited", maxLeverage: "1:5" },
    25000: { price: 249, stage1: { targetProfit: "10%", maxLossDay: "5%", maxDrawdown: "8%", minDays: 5 }, stage2: { targetProfit: "15%", maxLossDay: "5%", maxDrawdown: "8%", minDays: 3 }, funded: { targetProfit: "90-10", maxLossDay: "5%", maxDrawdown: "10%", minDays: "Daily" }, tradingPeriod: "Unlimited", maxLeverage: "1:5" },
    50000: { price: 399, stage1: { targetProfit: "10%", maxLossDay: "5%", maxDrawdown: "8%", minDays: 5 }, stage2: { targetProfit: "15%", maxLossDay: "5%", maxDrawdown: "8%", minDays: 3 }, funded: { targetProfit: "90-10", maxLossDay: "5%", maxDrawdown: "10%", minDays: "Daily" }, tradingPeriod: "Unlimited", maxLeverage: "1:5" },
    100000: { price: 799, stage1: { targetProfit: "10%", maxLossDay: "5%", maxDrawdown: "8%", minDays: 5 }, stage2: { targetProfit: "15%", maxLossDay: "5%", maxDrawdown: "8%", minDays: 3 }, funded: { targetProfit: "90-10", maxLossDay: "5%", maxDrawdown: "10%", minDays: "Daily" }, tradingPeriod: "Unlimited", maxLeverage: "1:5" },
  },
};

export default function Landing() {
  const pricingRef = useRef<HTMLDivElement>(null);
  const [challengeType, setChallengeType] = useState<"1-step" | "2-step">("2-step");
  const [selectedSize, setSelectedSize] = useState<number>(5000);
  
  const scrollToPricing = () => {
    pricingRef.current?.scrollIntoView({ behavior: "smooth" });
  };
  
  const currentPricing = pricingData[challengeType][selectedSize as keyof typeof pricingData["1-step"]];
  
  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="relative overflow-hidden py-20 lg:py-32">
        <div className="absolute inset-0 bg-gradient-to-b from-primary/5 via-transparent to-transparent" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-primary/10 via-transparent to-transparent" />
        
        <div className="container mx-auto px-4 relative">
          <div className="max-w-4xl mx-auto text-center">
            <Badge variant="secondary" className="mb-6" data-testid="badge-hero">
              <Trophy className="h-3 w-3 mr-1" />
              #1 Crypto Prop Trading Platform
            </Badge>
            
            <h1 className="text-4xl md:text-6xl font-bold tracking-tight mb-6">
              Show your skill.{" "}
              <span className="text-gradient">Get Funded.</span>
              <br />
              Make profits at 0 risk.
            </h1>
            
            <p className="text-lg md:text-xl text-muted-foreground mb-8 max-w-2xl mx-auto">
              Instant funding & Instant payouts with accounts up to $100,000.
            </p>
            
            <Button 
              size="lg" 
              className="glow-primary"
              onClick={scrollToPricing}
              data-testid="button-get-funded"
            >
              Get Funded
              <ArrowRight className="h-5 w-5 ml-2" />
            </Button>
          </div>
        </div>
      </section>
      
      {/* Trustpilot Badge */}
      <div className="flex items-center justify-center gap-3 py-6 bg-background" data-testid="trustpilot-badge">
        <span className="text-lg font-semibold">Excellent</span>
        <div className="flex gap-0.5">
          {[1, 2, 3, 4, 5].map((star) => (
            <div key={star} className="w-6 h-6 bg-[#00b67a] flex items-center justify-center">
              <svg className="w-4 h-4 text-white" viewBox="0 0 24 24" fill="currentColor">
                <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
              </svg>
            </div>
          ))}
        </div>
        <span className="text-sm text-muted-foreground">840 reviews on</span>
        <span className="font-semibold">Trustpilot</span>
      </div>
      
      {/* Stats Section */}
      <section className="py-12 border-y border-border bg-card/50">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-3 gap-8">
            {stats.map((stat) => (
              <div key={stat.label} className="text-center" data-testid={`stat-${stat.label.toLowerCase().replace(/\s/g, '-')}`}>
                <p className="text-3xl md:text-4xl font-bold text-gradient mb-1">
                  {stat.value}
                </p>
                <p className="text-sm text-muted-foreground">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
      
      {/* Features Section */}
      <section className="py-20" id="features">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold mb-4">Why Choose PepperProp?</h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              We provide everything you need to become a successful funded trader.
            </p>
          </div>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {features.map((feature) => (
              <Card key={feature.title} className="hover-elevate" data-testid={`card-feature-${feature.title.toLowerCase().replace(/\s/g, '-')}`}>
                <CardContent className="p-6">
                  <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-profit/20 to-loss/20 flex items-center justify-center mb-4">
                    <feature.icon className="h-6 w-6 text-profit" />
                  </div>
                  <h3 className="font-semibold mb-2">{feature.title}</h3>
                  <p className="text-sm text-muted-foreground">{feature.description}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>
      
      {/* How It Works */}
      <section className="py-20 bg-card/50" id="how-it-works">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold mb-4">How It Works</h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              Three simple steps to start trading with funded capital.
            </p>
          </div>
          
          <div className="grid md:grid-cols-3 gap-8 max-w-4xl mx-auto">
            <div className="text-center" data-testid="step-1">
              <div className="w-16 h-16 rounded-full bg-gradient-to-br from-profit/20 to-loss/20 flex items-center justify-center mx-auto mb-4">
                <Target className="h-8 w-8 text-profit" />
              </div>
              <div className="text-sm text-profit font-medium mb-2">Step 1</div>
              <h3 className="font-semibold mb-2">Choose Your Challenge</h3>
              <p className="text-sm text-muted-foreground">
                Select an account size from $5K to $100K and complete your purchase.
              </p>
            </div>
            
            <div className="text-center" data-testid="step-2">
              <div className="w-16 h-16 rounded-full bg-gradient-to-br from-profit/20 to-loss/20 flex items-center justify-center mx-auto mb-4">
                <TrendingUp className="h-8 w-8 text-profit" />
              </div>
              <div className="text-sm text-profit font-medium mb-2">Step 2</div>
              <h3 className="font-semibold mb-2">Pass the Challenge</h3>
              <p className="text-sm text-muted-foreground">
                Hit the profit target while staying within risk limits over 5+ trading days.
              </p>
            </div>
            
            <div className="text-center" data-testid="step-3">
              <div className="w-16 h-16 rounded-full bg-gradient-to-br from-profit/20 to-loss/20 flex items-center justify-center mx-auto mb-4">
                <DollarSign className="h-8 w-8 text-profit" />
              </div>
              <div className="text-sm text-profit font-medium mb-2">Step 3</div>
              <h3 className="font-semibold mb-2">Get Funded</h3>
              <p className="text-sm text-muted-foreground">
                Trade with our capital and keep up to 80% of your profits.
              </p>
            </div>
          </div>
        </div>
      </section>
      
      {/* Pricing Section */}
      <section className="py-20" id="pricing" ref={pricingRef}>
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold mb-4">Choose Your Challenge</h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              Select your challenge type and account size to get started.
            </p>
          </div>
          
          <div className="max-w-4xl mx-auto">
            {/* Toggle A: Challenge Type */}
            <div className="flex justify-center mb-8">
              <div className="inline-flex rounded-full bg-muted p-1" data-testid="toggle-challenge-type">
                <button
                  onClick={() => setChallengeType("1-step")}
                  className={`px-8 py-3 rounded-full text-sm font-medium transition-all ${
                    challengeType === "1-step"
                      ? "bg-primary text-primary-foreground"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                  data-testid="button-1-step"
                >
                  1-Step
                </button>
                <button
                  onClick={() => setChallengeType("2-step")}
                  className={`px-8 py-3 rounded-full text-sm font-medium transition-all ${
                    challengeType === "2-step"
                      ? "bg-primary text-primary-foreground"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                  data-testid="button-2-step"
                >
                  2-Step
                </button>
              </div>
            </div>
            
            {/* Toggle B: Account Size */}
            <div className="flex justify-center mb-8">
              <div className="inline-flex flex-wrap justify-center gap-2 p-1" data-testid="toggle-account-size">
                {accountSizes.map((account) => (
                  <button
                    key={account.size}
                    onClick={() => setSelectedSize(account.size)}
                    className={`px-6 py-2.5 rounded-full text-sm font-medium transition-all ${
                      selectedSize === account.size
                        ? "bg-primary text-primary-foreground"
                        : "bg-muted text-muted-foreground hover:text-foreground"
                    }`}
                    data-testid={`button-size-${account.size}`}
                  >
                    {account.label}
                  </button>
                ))}
              </div>
            </div>
            
            {/* Rules Table */}
            <Card className="mb-6" data-testid="card-pricing-table">
              <CardContent className="p-0">
                <Table>
                  <TableHeader>
                    <TableRow className="border-border">
                      <TableHead className="w-[200px]">
                        <div className="flex items-center gap-2">
                          <div className="w-6 h-6 rounded bg-gradient-to-r from-profit to-loss flex items-center justify-center">
                            <DollarSign className="h-4 w-4 text-white" />
                          </div>
                          <span className="font-bold">PepperProp</span>
                        </div>
                      </TableHead>
                      {challengeType === "1-step" ? (
                        <>
                          <TableHead className="text-center">STEP 1</TableHead>
                          <TableHead className="text-center">FUNDED</TableHead>
                        </>
                      ) : (
                        <>
                          <TableHead className="text-center">STAGE 1</TableHead>
                          <TableHead className="text-center">STAGE 2</TableHead>
                          <TableHead className="text-center">FUNDED</TableHead>
                        </>
                      )}
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    <TableRow>
                      <TableCell className="font-medium">
                        <div className="flex items-center gap-1">
                          Target profit
                          <HelpCircle className="h-3 w-3 text-muted-foreground" />
                        </div>
                      </TableCell>
                      {challengeType === "1-step" ? (
                        <>
                          <TableCell className="text-center">{(currentPricing as any).step1.targetProfit}</TableCell>
                          <TableCell className="text-center text-muted-foreground">N/A</TableCell>
                        </>
                      ) : (
                        <>
                          <TableCell className="text-center">{(currentPricing as any).stage1.targetProfit}</TableCell>
                          <TableCell className="text-center">{(currentPricing as any).stage2.targetProfit}</TableCell>
                          <TableCell className="text-center">{(currentPricing as any).funded.targetProfit}</TableCell>
                        </>
                      )}
                    </TableRow>
                    <TableRow>
                      <TableCell className="font-medium">
                        <div className="flex items-center gap-1">
                          Max loss per day
                          <HelpCircle className="h-3 w-3 text-muted-foreground" />
                        </div>
                      </TableCell>
                      {challengeType === "1-step" ? (
                        <>
                          <TableCell className="text-center">{(currentPricing as any).step1.maxLossDay}</TableCell>
                          <TableCell className="text-center">{(currentPricing as any).funded.maxLossDay}</TableCell>
                        </>
                      ) : (
                        <>
                          <TableCell className="text-center">{(currentPricing as any).stage1.maxLossDay}</TableCell>
                          <TableCell className="text-center">{(currentPricing as any).stage2.maxLossDay}</TableCell>
                          <TableCell className="text-center">{(currentPricing as any).funded.maxLossDay}</TableCell>
                        </>
                      )}
                    </TableRow>
                    <TableRow>
                      <TableCell className="font-medium">
                        <div className="flex items-center gap-1">
                          Max drawdown
                          <HelpCircle className="h-3 w-3 text-muted-foreground" />
                        </div>
                      </TableCell>
                      {challengeType === "1-step" ? (
                        <>
                          <TableCell className="text-center">{(currentPricing as any).step1.maxDrawdown}</TableCell>
                          <TableCell className="text-center">{(currentPricing as any).funded.maxDrawdown}</TableCell>
                        </>
                      ) : (
                        <>
                          <TableCell className="text-center">{(currentPricing as any).stage1.maxDrawdown}</TableCell>
                          <TableCell className="text-center">{(currentPricing as any).stage2.maxDrawdown}</TableCell>
                          <TableCell className="text-center">{(currentPricing as any).funded.maxDrawdown}</TableCell>
                        </>
                      )}
                    </TableRow>
                    <TableRow>
                      <TableCell className="font-medium">
                        <div className="flex items-center gap-1">
                          Min. trading days
                          <HelpCircle className="h-3 w-3 text-muted-foreground" />
                        </div>
                      </TableCell>
                      {challengeType === "1-step" ? (
                        <>
                          <TableCell className="text-center">{(currentPricing as any).step1.minDays}</TableCell>
                          <TableCell className="text-center text-muted-foreground">N/A</TableCell>
                        </>
                      ) : (
                        <>
                          <TableCell className="text-center">{(currentPricing as any).stage1.minDays}</TableCell>
                          <TableCell className="text-center">{(currentPricing as any).stage2.minDays}</TableCell>
                          <TableCell className="text-center">{(currentPricing as any).funded.minDays}</TableCell>
                        </>
                      )}
                    </TableRow>
                    <TableRow>
                      <TableCell className="font-medium">
                        <div className="flex items-center gap-1">
                          Trading period
                          <HelpCircle className="h-3 w-3 text-muted-foreground" />
                        </div>
                      </TableCell>
                      {challengeType === "1-step" ? (
                        <>
                          <TableCell className="text-center text-muted-foreground">{currentPricing.tradingPeriod}</TableCell>
                          <TableCell className="text-center text-muted-foreground">{currentPricing.tradingPeriod}</TableCell>
                        </>
                      ) : (
                        <>
                          <TableCell className="text-center text-muted-foreground">{currentPricing.tradingPeriod}</TableCell>
                          <TableCell className="text-center text-muted-foreground">{currentPricing.tradingPeriod}</TableCell>
                          <TableCell className="text-center text-muted-foreground">{currentPricing.tradingPeriod}</TableCell>
                        </>
                      )}
                    </TableRow>
                    <TableRow>
                      <TableCell className="font-medium">
                        <div className="flex items-center gap-1">
                          Max leverage
                          <HelpCircle className="h-3 w-3 text-muted-foreground" />
                        </div>
                      </TableCell>
                      {challengeType === "1-step" ? (
                        <>
                          <TableCell className="text-center">{currentPricing.maxLeverage}</TableCell>
                          <TableCell className="text-center">{currentPricing.maxLeverage}</TableCell>
                        </>
                      ) : (
                        <>
                          <TableCell className="text-center">{currentPricing.maxLeverage}</TableCell>
                          <TableCell className="text-center">{currentPricing.maxLeverage}</TableCell>
                          <TableCell className="text-center">{currentPricing.maxLeverage}</TableCell>
                        </>
                      )}
                    </TableRow>
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
            
            {/* Price Footer */}
            <Card data-testid="card-pricing-footer">
              <CardContent className="p-4">
                <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
                  <div>
                    <p className="text-sm text-muted-foreground">Account Size</p>
                    <p className="text-xl font-bold">${selectedSize.toLocaleString()}</p>
                  </div>
                  <div className="flex items-center gap-4">
                    <p className="text-3xl font-bold">${currentPricing.price}</p>
                    <Button 
                      size="lg" 
                      className="bg-primary hover:bg-primary/90"
                      asChild
                      data-testid="button-start-now"
                    >
                      <Link href={`/buy/${selectedSize === 5000 ? '5k' : selectedSize === 10000 ? '10k' : selectedSize === 25000 ? '25k' : selectedSize === 50000 ? '50k' : '100k'}`}>
                        Start now
                      </Link>
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>
      
      {/* CTA Section */}
      <section className="py-20 bg-card/50">
        <div className="container mx-auto px-4">
          <Card className="bg-gradient-to-r from-primary/10 via-primary/5 to-transparent border-primary/20">
            <CardContent className="p-8 md:p-12 text-center">
              <h2 className="text-3xl font-bold mb-4">Ready to Start Trading?</h2>
              <p className="text-muted-foreground mb-8 max-w-xl mx-auto">
                Join thousands of traders who have already proven their skills and are trading with funded accounts.
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Button size="lg" onClick={scrollToPricing} data-testid="button-get-funded-cta">
                  Get Funded Today
                  <ArrowRight className="h-5 w-5 ml-2" />
                </Button>
                <Button asChild variant="outline" size="lg" data-testid="button-login-cta">
                  <Link href="/login">
                    Already have an account?
                  </Link>
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </section>
      
      {/* Footer */}
      <footer className="py-8 border-t border-border">
        <div className="container mx-auto px-4">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <div className="w-6 h-6 rounded bg-gradient-to-r from-profit to-loss flex items-center justify-center">
                <DollarSign className="h-4 w-4 text-white" />
              </div>
              <span className="font-semibold">PepperProp</span>
            </div>
            <p className="text-sm text-muted-foreground">
              © 2024 PepperProp. This is a demo platform for demonstration purposes only.
            </p>
            <div className="flex items-center gap-4">
              <Link href="/faq" className="text-sm text-muted-foreground hover:text-foreground">
                FAQ
              </Link>
              <Link href="/blog" className="text-sm text-muted-foreground hover:text-foreground">
                Blog
              </Link>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
