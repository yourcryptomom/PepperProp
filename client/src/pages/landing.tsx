import { useState } from "react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import pepperImage from "@/assets/images/pepper.png";
import heroImage from "@assets/ChatGPT_Image_Jan_26,_2026,_11_31_33_AM_(1)_1769399777038.png";
import academyBg from "@/assets/images/academy-bg.png";
import referBg from "@/assets/images/refer-bg.png";
import pepperIcon from "@/assets/images/pepper-icon.png";
import aboutIcon from "@/assets/images/about-icon.png";
import challengesIcon from "@/assets/images/challenges-icon.png";
import partnersIcon from "@/assets/images/partners-icon.png";
import academyIcon from "@/assets/images/academy-icon.png";
import referralIcon from "@/assets/images/referral-icon.jpg";
import helpIcon from "@/assets/images/help-icon.png";
import {
  ArrowRight,
  TrendingUp,
  Shield,
  DollarSign,
  Zap,
  Target,
  HelpCircle,
  Users,
  BookOpen,
  Gift,
  Briefcase,
  Handshake,
  Trophy,
  MessageCircle,
  Star,
  ChevronDown,
  ChevronUp,
  Clock,
  CheckCircle,
  Wallet,
} from "lucide-react";

const directoryItems = [
  { icon: null, label: "About Us", href: "#about", isPage: false, image: aboutIcon, imageSize: "w-[84px] h-[84px]" },
  { icon: null, label: "Why Us", href: "#why", isPage: false, image: pepperIcon },
  { icon: null, label: "Challenges", href: "#challenges", isPage: false, image: challengesIcon, imageSize: "w-[84px] h-[84px]" },
  { icon: null, label: "Partners", href: "#affiliates", isPage: false, image: partnersIcon, imageSize: "w-[84px] h-[84px]" },
  { icon: null, label: "Academy", href: "/academy", isPage: true, image: academyIcon, imageSize: "w-[84px] h-[84px]" },
  { icon: null, label: "Bring Friends", href: "/account", isPage: true, image: referralIcon, imageSize: "w-[84px] h-[84px]" },
  { icon: null, label: "Help", href: "#support", isPage: false, image: helpIcon, imageSize: "w-[84px] h-[84px]" },
];

const whyFeatures = [
  {
    icon: Clock,
    title: "Instant Payouts",
    description: "Request payouts anytime. Receive funds within 24 hours via crypto.",
  },
  {
    icon: Shield,
    title: "No Hidden Rules",
    description: "Trade freely without consistency rules, profit caps, or hidden limitations.",
  },
  {
    icon: CheckCircle,
    title: "Transparent Process",
    description: "Clear rules from day one. No shady disqualifications or surprise terms.",
  },
  {
    icon: TrendingUp,
    title: "Premium Liquidity",
    description: "Tier-1 exchange liquidity with tight spreads and deep order books.",
  },
];

const howItWorksSteps = [
  {
    step: 1,
    title: "Choose Your Challenge",
    description: "Select an account size from $5K to $100K. Complete a simple purchase to get started.",
  },
  {
    step: 2,
    title: "Prove Your Skills",
    description: "Trade within the risk limits and hit the profit target over the minimum trading days.",
  },
  {
    step: 3,
    title: "Get Funded",
    description: "Pass the challenge and receive a funded account. Keep up to 90% of your profits.",
  },
];

const ecosystemBoxes = [
  {
    id: "academy",
    title: "Academy",
    description: "Learn strategies and improve your trading skills",
    href: "#academy",
    large: true,
    icon: BookOpen,
  },
  {
    id: "referral",
    title: "Refer a Friend",
    description: "Invite 3 friends and get a free challenge",
    href: "#referral",
    icon: Gift,
  },
  {
    id: "careers",
    title: "Vacancies",
    description: "Join the PepperProp team",
    href: "#careers",
    icon: Briefcase,
  },
  {
    id: "partners",
    title: "Become a Partner",
    description: "Help us grow and shape the platform",
    href: "#partners",
    icon: Handshake,
  },
];

const faqItems = [
  {
    question: "What is PepperProp?",
    answer: "PepperProp is a crypto prop trading platform that provides funded trading accounts to skilled traders. Pass our challenge and trade with our capital while keeping up to 90% of your profits.",
  },
  {
    question: "How does the challenge work?",
    answer: "Select a challenge account ($5K-$100K), trade within the risk limits, hit the profit target over the minimum trading days, and receive a funded account upon passing.",
  },
  {
    question: "What are the risk limits?",
    answer: "Our standard limits include a 5% daily loss limit and an 8-10% maximum drawdown. These protect both you and our capital while giving you room to trade effectively.",
  },
  {
    question: "How fast are payouts?",
    answer: "Payouts are processed within 24 hours. Once approved, funds are sent directly to your crypto wallet.",
  },
  {
    question: "Can I trade any crypto?",
    answer: "Yes, trade major cryptocurrencies including BTC, ETH, SOL, XRP, BNB, and ADA with up to 5x leverage.",
  },
];

const accountSizes = [
  { size: 5000, label: "$5,000" },
  { size: 10000, label: "$10,000" },
  { size: 25000, label: "$25,000" },
  { size: 50000, label: "$50,000" },
  { size: 100000, label: "$100,000" },
];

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
  const [challengeType, setChallengeType] = useState<"1-step" | "2-step">("2-step");
  const [selectedSize, setSelectedSize] = useState<number>(5000);
  const [openFaq, setOpenFaq] = useState<number | null>(null);
  
  const scrollToSection = (href: string) => {
    const element = document.querySelector(href);
    element?.scrollIntoView({ behavior: "smooth" });
  };
  
  const currentPricing = pricingData[challengeType][selectedSize as keyof typeof pricingData["1-step"]];
  
  return (
    <div className="min-h-screen bg-background">
      {/* SECTION 1: Hero */}
      <section className="py-20 lg:py-32 bg-gradient-to-b from-muted/50 to-background">
        <div className="container mx-auto px-4">
          <div className="max-w-3xl mx-auto text-center">
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold tracking-tight mb-6">
              Trade crypto with funded capital.{" "}
              <span className="text-gradient">Zero risk.</span>
            </h1>
            
            <p className="text-lg md:text-xl text-muted-foreground mb-10 max-w-2xl mx-auto">
              Prove your trading skills, get funded up to $100,000, and keep up to 90% of your profits. 
              No hidden fees. Instant payouts.
            </p>
            
            <Button 
              size="lg" 
              onClick={() => scrollToSection("#challenges")}
              data-testid="button-get-funded"
            >
              Get Funded
              <ArrowRight className="h-5 w-5 ml-2" />
            </Button>
            
            <div className="mt-12 -mb-16">
              <img 
                src={heroImage} 
                alt="Trading platform showing $100K funding opportunity" 
                className="max-w-full md:max-w-2xl lg:max-w-3xl mx-auto"
                data-testid="image-hero"
              />
            </div>
          </div>
        </div>
      </section>
      
      {/* SECTION 2: Directory */}
      <section className="py-4 bg-card border-y border-border" id="directory">
        <div className="container mx-auto px-4">
          <div className="flex flex-wrap justify-center gap-4 md:gap-6">
            {directoryItems.map((item) => 
              item.isPage ? (
                <Button
                  key={item.label}
                  variant="outline"
                  asChild
                  className={`flex flex-col items-center gap-2 h-auto py-4 ${item.image ? 'min-w-[80px]' : 'min-w-[100px]'}`}
                  data-testid={`directory-${item.label.toLowerCase().replace(/\s/g, '-')}`}
                >
                  <Link href={item.href}>
                    {item.image ? (
                      <img src={item.image} alt={item.label} className={`${item.imageSize || 'w-14 h-14'} object-contain`} />
                    ) : (
                      <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
                        {item.icon && <item.icon className="h-5 w-5 text-primary" />}
                      </div>
                    )}
                    <span className="text-sm font-medium text-center">{item.label}</span>
                  </Link>
                </Button>
              ) : (
                <Button
                  key={item.label}
                  variant="outline"
                  onClick={() => scrollToSection(item.href)}
                  className={`flex flex-col items-center gap-2 h-auto py-4 ${item.image ? 'min-w-[80px]' : 'min-w-[100px]'}`}
                  data-testid={`directory-${item.label.toLowerCase().replace(/\s/g, '-')}`}
                >
                  {item.image ? (
                    <img src={item.image} alt={item.label} className={`${item.imageSize || 'w-14 h-14'} object-contain`} />
                  ) : (
                    <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
                      {item.icon && <item.icon className="h-5 w-5 text-primary" />}
                    </div>
                  )}
                  <span className="text-sm font-medium text-center">{item.label}</span>
                </Button>
              )
            )}
          </div>
        </div>
      </section>
      
      {/* SECTION 3: About Us */}
      <section className="py-20" id="about">
        <div className="container mx-auto px-4">
          <div className="max-w-5xl mx-auto">
            <div className="grid md:grid-cols-2 gap-12 items-center">
              <div className="flex justify-center">
                <img 
                  src={pepperImage} 
                  alt="PepperProp Mascot" 
                  className="w-64 h-64 md:w-80 md:h-80 object-contain"
                  data-testid="image-pepper"
                />
              </div>
              <div>
                <h2 className="text-3xl font-bold mb-6">About Us</h2>
                <p className="text-lg text-muted-foreground leading-relaxed">
                  PepperProp brings discipline, professionalism and education to the young and volatile industry of crypto. Put "Rekt" behind you, become a systematic, constantly profitable trader with PepperProp.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>
      
      {/* SECTION 4: Why Choose PepperProp */}
      <section className="py-20 bg-muted/30" id="why">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold mb-4">Why Choose PepperProp?</h2>
            <p className="text-muted-foreground max-w-xl mx-auto">
              Built by traders, for traders. We focus on transparency, fair rules, and fast payouts.
            </p>
          </div>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 max-w-5xl mx-auto">
            {whyFeatures.map((feature) => (
              <Card key={feature.title} className="hover-elevate" data-testid={`why-${feature.title.toLowerCase().replace(/\s/g, '-')}`}>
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
      
      {/* SECTION 4: How It Works */}
      <section className="py-20 bg-muted/30" id="how">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold mb-4">How It Works</h2>
            <p className="text-muted-foreground max-w-xl mx-auto">
              Three simple steps to start trading with our capital.
            </p>
          </div>
          
          <div className="grid md:grid-cols-3 gap-8 max-w-4xl mx-auto">
            {howItWorksSteps.map((item) => (
              <Card key={item.step} className="relative overflow-visible" data-testid={`step-${item.step}`}>
                <div className="absolute -top-4 left-6 w-8 h-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center font-bold text-sm">
                  {item.step}
                </div>
                <CardContent className="p-6 pt-8">
                  <h3 className="font-semibold mb-2">{item.title}</h3>
                  <p className="text-sm text-muted-foreground">{item.description}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>
      
      {/* SECTION 5: Challenges / Pricing */}
      <section className="py-20" id="challenges">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold mb-4">Choose Your Challenge</h2>
            <p className="text-muted-foreground max-w-xl mx-auto">
              Select your preferred challenge type and account size to get started.
            </p>
          </div>
          
          <div className="max-w-4xl mx-auto">
            {/* Challenge Type Toggle */}
            <div className="flex justify-center mb-8">
              <div className="inline-flex rounded-full bg-muted p-1" data-testid="toggle-challenge-type">
                <Button
                  variant={challengeType === "1-step" ? "default" : "ghost"}
                  size="sm"
                  onClick={() => setChallengeType("1-step")}
                  className="rounded-full"
                  data-testid="button-1-step"
                >
                  1-Step
                </Button>
                <Button
                  variant={challengeType === "2-step" ? "default" : "ghost"}
                  size="sm"
                  onClick={() => setChallengeType("2-step")}
                  className="rounded-full"
                  data-testid="button-2-step"
                >
                  2-Step
                </Button>
              </div>
            </div>
            
            {/* Account Size Toggle */}
            <div className="flex justify-center mb-8">
              <div className="inline-flex flex-wrap justify-center gap-2 p-1" data-testid="toggle-account-size">
                {accountSizes.map((account) => (
                  <Button
                    key={account.size}
                    variant={selectedSize === account.size ? "default" : "secondary"}
                    size="sm"
                    onClick={() => setSelectedSize(account.size)}
                    className="rounded-full"
                    data-testid={`button-size-${account.size}`}
                  >
                    {account.label}
                  </Button>
                ))}
              </div>
            </div>
            
            {/* Rules Table */}
            <Card className="mb-6" data-testid="card-pricing-table">
              <CardContent className="p-0">
                <Table>
                  <TableHeader>
                    <TableRow className="border-border">
                      <TableHead className="w-[200px]">Rule</TableHead>
                      {challengeType === "1-step" ? (
                        <>
                          <TableHead className="text-center">Step 1</TableHead>
                          <TableHead className="text-center">Funded</TableHead>
                        </>
                      ) : (
                        <>
                          <TableHead className="text-center">Stage 1</TableHead>
                          <TableHead className="text-center">Stage 2</TableHead>
                          <TableHead className="text-center">Funded</TableHead>
                        </>
                      )}
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    <TableRow>
                      <TableCell className="font-medium">
                        <div className="flex items-center gap-1">
                          Target Profit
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
                          Daily Loss Limit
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
                          Max Drawdown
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
                          Min. Trading Days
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
                      <TableCell className="font-medium">Trading Period</TableCell>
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
                      <TableCell className="font-medium">Max Leverage</TableCell>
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
              <CardContent className="p-6">
                <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
                  <div>
                    <p className="text-sm text-muted-foreground">Account Size</p>
                    <p className="text-2xl font-bold">${selectedSize.toLocaleString()}</p>
                  </div>
                  <div className="flex items-center gap-6">
                    <div className="text-right">
                      <p className="text-sm text-muted-foreground">Price</p>
                      <p className="text-3xl font-bold text-gradient">${currentPricing.price}</p>
                    </div>
                    <Button 
                      size="lg"
                      asChild
                      data-testid="button-start-now"
                    >
                      <Link href={`/buy/${selectedSize === 5000 ? '5k' : selectedSize === 10000 ? '10k' : selectedSize === 25000 ? '25k' : selectedSize === 50000 ? '50k' : '100k'}`}>
                        Start Challenge
                        <ArrowRight className="h-5 w-5 ml-2" />
                      </Link>
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>
      
      {/* SECTION 6: Dive Deeper / Ecosystem */}
      <section className="py-20 bg-muted/30" id="ecosystem">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold mb-4">Dive Deeper into PepperProp</h2>
            <p className="text-muted-foreground max-w-xl mx-auto">
              Explore resources, programs, and opportunities to grow with us.
            </p>
          </div>
          
          <div className="max-w-4xl mx-auto">
            {/* Large Academy Box */}
            <Link href="/academy">
              <Card
                className="mb-6 cursor-pointer hover-elevate overflow-hidden transition-transform duration-200 hover:scale-[1.02]"
                data-testid="ecosystem-academy"
                style={{
                  backgroundImage: `url(${academyBg})`,
                  backgroundSize: 'cover',
                  backgroundPosition: 'center',
                }}
              >
                <CardContent className="p-8">
                  <div className="flex items-start gap-4 w-[70%]">
                    <div className="w-14 h-14 rounded-xl bg-white/20 flex items-center justify-center flex-shrink-0">
                      <BookOpen className="h-7 w-7 text-white" />
                    </div>
                    <div>
                      <h3 className="text-xl font-semibold mb-2 text-white">Academy</h3>
                      <p className="text-white/80">
                        Learn proven trading strategies, risk management, and market analysis. 
                        Free resources for all PepperProp traders.
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </Link>
            
            {/* Smaller Boxes Grid */}
            <div className="grid md:grid-cols-3 gap-4">
              {ecosystemBoxes.filter(b => !b.large).map((box) => (
                box.id === "referral" ? (
                  <Card
                    key={box.id}
                    className="cursor-pointer hover-elevate transition-transform duration-200 hover:scale-[1.02] overflow-hidden aspect-square"
                    onClick={() => scrollToSection(box.href)}
                    data-testid={`ecosystem-${box.id}`}
                    style={{
                      backgroundImage: `url(${referBg})`,
                      backgroundSize: 'cover',
                      backgroundPosition: 'center',
                    }}
                  >
                    <CardContent className="p-6">
                      <h3 className="font-semibold mb-1 text-white">{box.title}</h3>
                      <p className="text-sm text-white/80">{box.description}</p>
                    </CardContent>
                  </Card>
                ) : (
                  <Card
                    key={box.id}
                    className="cursor-pointer hover-elevate transition-transform duration-200 hover:scale-[1.02] aspect-square"
                    onClick={() => scrollToSection(box.href)}
                    data-testid={`ecosystem-${box.id}`}
                  >
                    <CardContent className="p-6">
                      <h3 className="font-semibold mb-1">{box.title}</h3>
                      <p className="text-sm text-muted-foreground">{box.description}</p>
                    </CardContent>
                  </Card>
                )
              ))}
            </div>
          </div>
        </div>
      </section>
      
      {/* Affiliate Section Anchor */}
      <div id="affiliates" />
      <div id="academy" />
      <div id="referral" />
      <div id="community" />
      <div id="careers" />
      <div id="partners" />
      <div id="about" />
      
      {/* SECTION 7: FAQ */}
      <section className="py-20" id="faq">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold mb-4">Frequently Asked Questions</h2>
            <p className="text-muted-foreground max-w-xl mx-auto">
              Everything you need to know about PepperProp.
            </p>
          </div>
          
          <div className="max-w-2xl mx-auto space-y-3">
            {faqItems.map((item, index) => (
              <Card key={index} className="overflow-visible" data-testid={`faq-${index}`}>
                <CardContent className="p-0">
                  <Button
                    variant="ghost"
                    onClick={() => setOpenFaq(openFaq === index ? null : index)}
                    className="w-full p-4 h-auto flex items-center justify-between text-left rounded-none"
                    data-testid={`faq-toggle-${index}`}
                  >
                    <span className="font-medium">{item.question}</span>
                    {openFaq === index ? (
                      <ChevronUp className="h-5 w-5 text-muted-foreground flex-shrink-0" />
                    ) : (
                      <ChevronDown className="h-5 w-5 text-muted-foreground flex-shrink-0" />
                    )}
                  </Button>
                  {openFaq === index && (
                    <div className="px-4 pb-4">
                      <p className="text-muted-foreground text-sm">{item.answer}</p>
                    </div>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>
      
      {/* SECTION 8: Still Got Questions / Support */}
      <section className="py-20 bg-muted/30" id="support">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold mb-4">Still Got Questions?</h2>
            <p className="text-muted-foreground max-w-xl mx-auto">
              Our team is here to help you 24/7.
            </p>
          </div>
          
          <div className="grid md:grid-cols-2 gap-6 max-w-3xl mx-auto">
            <Card className="hover-elevate" data-testid="support-live">
              <CardContent className="p-8 text-center">
                <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-4">
                  <MessageCircle className="h-8 w-8 text-primary" />
                </div>
                <h3 className="text-xl font-semibold mb-2">24/7 Live Support</h3>
                <p className="text-muted-foreground mb-4">
                  Get instant help from our support team anytime, anywhere.
                </p>
                <Button variant="outline" data-testid="button-start-chat">Start Chat</Button>
              </CardContent>
            </Card>
            
            <Card className="hover-elevate" data-testid="support-reviews">
              <CardContent className="p-8 text-center">
                <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-4">
                  <Star className="h-8 w-8 text-primary" />
                </div>
                <h3 className="text-xl font-semibold mb-2">Community Reviews</h3>
                <p className="text-muted-foreground mb-4">
                  Join 12,500+ traders and read what they say about us.
                </p>
                <Button variant="outline" data-testid="button-read-reviews">Read Reviews</Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>
      
      {/* SECTION 9: Final CTA */}
      <section className="py-20">
        <div className="container mx-auto px-4">
          <Card className="bg-card border-border max-w-4xl mx-auto">
            <CardContent className="p-8 md:p-12">
              <div className="grid md:grid-cols-2 gap-8 items-center">
                <div>
                  <h2 className="text-3xl font-bold mb-4">Ready to prove your skills?</h2>
                  <p className="text-muted-foreground mb-6">
                    Join thousands of funded traders. Start your challenge today and trade with up to $100,000 in capital.
                  </p>
                  <div className="flex flex-col sm:flex-row gap-3">
                    <Button size="lg" onClick={() => scrollToSection("#challenges")} data-testid="button-final-cta">
                      Get Funded
                      <ArrowRight className="h-5 w-5 ml-2" />
                    </Button>
                    <Button asChild variant="outline" size="lg" data-testid="button-login-cta">
                      <Link href="/login">Sign In</Link>
                    </Button>
                  </div>
                </div>
                
                {/* App Mockup */}
                <div className="relative">
                  <div className="bg-muted rounded-2xl p-4 shadow-xl">
                    <div className="bg-background rounded-xl p-4 space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-medium">Account Balance</span>
                        <Wallet className="h-4 w-4 text-muted-foreground" />
                      </div>
                      <p className="text-2xl font-bold text-gradient">$26,500.00</p>
                      <div className="flex items-center gap-2 text-sm text-profit">
                        <TrendingUp className="h-4 w-4" />
                        <span>+$1,500 today</span>
                      </div>
                      <div className="pt-2 border-t border-border">
                        <div className="flex justify-between text-sm">
                          <span className="text-muted-foreground">Profit Target</span>
                          <span className="font-medium">65% complete</span>
                        </div>
                        <div className="mt-2 h-2 bg-muted rounded-full overflow-hidden">
                          <div className="h-full w-[65%] bg-gradient-to-r from-profit to-primary rounded-full" />
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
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
              <span className="font-semibold">PepperProp</span>
            </div>
            <p className="text-sm text-muted-foreground text-center">
              © 2024 PepperProp. This is a demo platform for demonstration purposes only.
            </p>
            <div className="flex items-center gap-4">
              <Link href="/faq" className="text-sm text-muted-foreground hover:text-foreground">
                FAQ
              </Link>
              <Link href="/academy" className="text-sm text-muted-foreground hover:text-foreground" data-testid="footer-academy">
                Academy
              </Link>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
