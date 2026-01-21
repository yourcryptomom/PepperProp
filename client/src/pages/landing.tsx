import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useAppStore } from "@/lib/store";
import {
  ArrowRight,
  TrendingUp,
  Shield,
  DollarSign,
  Zap,
  Target,
  Users,
  Trophy,
  ChartLine,
  Play,
} from "lucide-react";

const features = [
  {
    icon: TrendingUp,
    title: "Simulated Trading",
    description: "Trade crypto derivatives with up to 5x leverage in a risk-free environment.",
  },
  {
    icon: Shield,
    title: "Risk Management",
    description: "Built-in daily loss limits and drawdown protection to keep you disciplined.",
  },
  {
    icon: DollarSign,
    title: "Funded Accounts",
    description: "Pass the challenge and trade with our capital. Keep up to 80% of profits.",
  },
  {
    icon: Zap,
    title: "Instant Payouts",
    description: "Request payouts anytime. Receive funds within 24 hours via crypto.",
  },
];

const stats = [
  { label: "Active Traders", value: "12,500+" },
  { label: "Total Payouts", value: "$2.4M" },
  { label: "Success Rate", value: "34%" },
  { label: "Avg. Payout", value: "$4,200" },
];

export default function Landing() {
  const { setTourActive } = useAppStore();
  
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
              Trade Crypto.{" "}
              <span className="text-primary">Get Funded.</span>
              <br />
              Keep Your Profits.
            </h1>
            
            <p className="text-lg md:text-xl text-muted-foreground mb-8 max-w-2xl mx-auto">
              Prove your trading skills in our challenge and unlock access to funded accounts 
              up to $100,000. No risk, all reward.
            </p>
            
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button asChild size="lg" className="glow-primary" data-testid="button-try-demo">
                <Link href="/terminal">
                  <ChartLine className="h-5 w-5 mr-2" />
                  Try Demo
                </Link>
              </Button>
              <Button
                variant="outline"
                size="lg"
                onClick={() => setTourActive(true)}
                data-testid="button-start-tour-hero"
              >
                <Play className="h-5 w-5 mr-2" />
                Start Tour
              </Button>
              <Button asChild variant="secondary" size="lg" data-testid="button-view-pricing">
                <Link href="/pricing">
                  View Pricing
                  <ArrowRight className="h-5 w-5 ml-2" />
                </Link>
              </Button>
            </div>
          </div>
        </div>
      </section>
      
      {/* Stats Section */}
      <section className="py-12 border-y border-border bg-card/50">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {stats.map((stat) => (
              <div key={stat.label} className="text-center" data-testid={`stat-${stat.label.toLowerCase().replace(/\s/g, '-')}`}>
                <p className="text-3xl md:text-4xl font-bold text-primary mb-1">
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
            <h2 className="text-3xl font-bold mb-4">Why Choose PropFi?</h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              We provide everything you need to become a successful funded trader.
            </p>
          </div>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {features.map((feature) => (
              <Card key={feature.title} className="hover-elevate" data-testid={`card-feature-${feature.title.toLowerCase().replace(/\s/g, '-')}`}>
                <CardContent className="p-6">
                  <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center mb-4">
                    <feature.icon className="h-6 w-6 text-primary" />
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
              <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-4">
                <Target className="h-8 w-8 text-primary" />
              </div>
              <div className="text-sm text-primary font-medium mb-2">Step 1</div>
              <h3 className="font-semibold mb-2">Choose Your Challenge</h3>
              <p className="text-sm text-muted-foreground">
                Select an account size from $5K to $100K and complete your purchase.
              </p>
            </div>
            
            <div className="text-center" data-testid="step-2">
              <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-4">
                <TrendingUp className="h-8 w-8 text-primary" />
              </div>
              <div className="text-sm text-primary font-medium mb-2">Step 2</div>
              <h3 className="font-semibold mb-2">Pass the Challenge</h3>
              <p className="text-sm text-muted-foreground">
                Hit the profit target while staying within risk limits over 5+ trading days.
              </p>
            </div>
            
            <div className="text-center" data-testid="step-3">
              <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-4">
                <DollarSign className="h-8 w-8 text-primary" />
              </div>
              <div className="text-sm text-primary font-medium mb-2">Step 3</div>
              <h3 className="font-semibold mb-2">Get Funded</h3>
              <p className="text-sm text-muted-foreground">
                Trade with our capital and keep up to 80% of your profits.
              </p>
            </div>
          </div>
        </div>
      </section>
      
      {/* CTA Section */}
      <section className="py-20">
        <div className="container mx-auto px-4">
          <Card className="bg-gradient-to-r from-primary/10 via-primary/5 to-transparent border-primary/20">
            <CardContent className="p-8 md:p-12 text-center">
              <h2 className="text-3xl font-bold mb-4">Ready to Start Trading?</h2>
              <p className="text-muted-foreground mb-8 max-w-xl mx-auto">
                Join thousands of traders who have already proven their skills and are trading with funded accounts.
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Button asChild size="lg" data-testid="button-get-funded">
                  <Link href="/pricing">
                    Get Funded Today
                    <ArrowRight className="h-5 w-5 ml-2" />
                  </Link>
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
              <div className="w-6 h-6 rounded bg-primary flex items-center justify-center">
                <DollarSign className="h-4 w-4 text-primary-foreground" />
              </div>
              <span className="font-semibold">PropFi</span>
            </div>
            <p className="text-sm text-muted-foreground">
              © 2024 PropFi. This is a demo platform for demonstration purposes only.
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
