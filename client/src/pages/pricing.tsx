import { useState } from "react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { HelpCircle, ArrowRight } from "lucide-react";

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

export default function Pricing() {
  const [challengeType, setChallengeType] = useState<"1-step" | "2-step">("2-step");
  const [selectedSize, setSelectedSize] = useState<number>(5000);
  
  const currentPricing = pricingData[challengeType][selectedSize as keyof typeof pricingData["1-step"]];

  return (
    <div className="min-h-screen py-12" id="pricing-page">
      <div className="container mx-auto px-4">
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold mb-4">Choose Your Challenge</h1>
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
          
          {/* FAQ Preview */}
          <Card className="max-w-3xl mx-auto mt-12">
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
    </div>
  );
}
