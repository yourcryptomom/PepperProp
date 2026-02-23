import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { TrendingUp, Users, DollarSign, BarChart3, ArrowRight, CheckCircle } from "lucide-react";

const tiers = [
  { range: "0–10 qualified users", rate: "10%" },
  { range: "11–30 qualified users", rate: "15%" },
  { range: "31–60 qualified users", rate: "20%" },
  { range: "61–100 qualified users", rate: "25%" },
  { range: "150+ qualified users", rate: "30%" },
];

const benefits = [
  { icon: DollarSign, title: "Competitive Commissions", description: "Earn up to 30% commission on every qualified purchase" },
  { icon: BarChart3, title: "Real-Time Dashboard", description: "Track clicks, registrations, and earnings in real-time" },
  { icon: Users, title: "Sub-ID Tracking", description: "Create custom tracking links for different campaigns" },
  { icon: TrendingUp, title: "Growing Tiers", description: "Your commission rate increases as you bring more traders" },
];

export default function AffiliateLanding() {
  return (
    <div className="min-h-screen">
      <div className="max-w-5xl mx-auto px-4 py-16 space-y-16">
        <div className="text-center space-y-4">
          <h1 className="text-4xl font-bold bg-gradient-to-r from-[hsl(var(--primary))] to-[hsl(var(--chart-2))] bg-clip-text text-transparent" data-testid="text-affiliate-title">
            PepperProp Affiliate Program
          </h1>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Partner with PepperProp and earn commissions by referring traders to our prop trading platform.
          </p>
          <Link href="/affiliate/apply">
            <Button size="lg" className="mt-4" data-testid="button-apply-now">
              Apply Now
              <ArrowRight className="h-4 w-4 ml-2" />
            </Button>
          </Link>
        </div>

        <div className="grid md:grid-cols-2 gap-6">
          {benefits.map((b, i) => (
            <Card key={i} className="transition-transform duration-200 hover:scale-[1.02]" data-testid={`card-benefit-${i}`}>
              <CardContent className="p-6 flex gap-4">
                <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                  <b.icon className="h-6 w-6 text-primary" />
                </div>
                <div>
                  <h3 className="font-semibold mb-1">{b.title}</h3>
                  <p className="text-sm text-muted-foreground">{b.description}</p>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        <Card data-testid="card-commission-tiers">
          <CardHeader>
            <CardTitle>Commission Tiers</CardTitle>
            <CardDescription>Your rate grows as you refer more qualified traders</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {tiers.map((tier, i) => (
                <div key={i} className="flex items-center justify-between p-3 rounded-lg bg-muted/50" data-testid={`tier-${i}`}>
                  <div className="flex items-center gap-2">
                    <CheckCircle className="h-4 w-4 text-profit" />
                    <span className="text-sm">{tier.range}</span>
                  </div>
                  <span className="font-bold text-primary">{tier.rate}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <div className="text-center">
          <h2 className="text-2xl font-bold mb-4">How It Works</h2>
          <div className="grid md:grid-cols-3 gap-8">
            <div className="space-y-2">
              <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center mx-auto">
                <span className="font-bold text-primary">1</span>
              </div>
              <h3 className="font-semibold">Apply</h3>
              <p className="text-sm text-muted-foreground">Submit your application with your social media and contact details</p>
            </div>
            <div className="space-y-2">
              <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center mx-auto">
                <span className="font-bold text-primary">2</span>
              </div>
              <h3 className="font-semibold">Get Approved</h3>
              <p className="text-sm text-muted-foreground">Our team will review and approve your application</p>
            </div>
            <div className="space-y-2">
              <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center mx-auto">
                <span className="font-bold text-primary">3</span>
              </div>
              <h3 className="font-semibold">Start Earning</h3>
              <p className="text-sm text-muted-foreground">Share your unique link and earn commissions on every sale</p>
            </div>
          </div>
        </div>

        <div className="text-center">
          <Link href="/affiliate/apply">
            <Button size="lg" data-testid="button-apply-bottom">
              Apply to Become an Affiliate
              <ArrowRight className="h-4 w-4 ml-2" />
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
