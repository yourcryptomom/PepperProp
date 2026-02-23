import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { Copy, Gift, Users, ShoppingCart, Trophy } from "lucide-react";

export default function ReferralDashboard() {
  const { toast } = useToast();

  const { data, isLoading } = useQuery<any>({
    queryKey: ["/api/user/referrals"],
  });

  if (isLoading) {
    return (
      <div className="p-6 space-y-6">
        <Skeleton className="h-8 w-64" />
        <div className="grid md:grid-cols-3 gap-4">
          {[1, 2, 3].map(i => <Skeleton key={i} className="h-32" />)}
        </div>
      </div>
    );
  }

  const referralLink = data?.referralLink || "";
  const registrations = data?.registrations || 0;
  const qualifiedPurchases = data?.qualifiedPurchases || 0;
  const progressToReward = data?.progressToReward || 0;
  const rewards = data?.rewards || [];

  return (
    <div className="p-6 space-y-6 max-w-4xl mx-auto">
      <div>
        <h1 className="text-2xl font-bold" data-testid="text-referral-title">Referral Program</h1>
        <p className="text-muted-foreground">Invite friends and earn free challenges</p>
      </div>

      <Card data-testid="card-referral-link">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Gift className="h-5 w-5" />
            Your Referral Link
          </CardTitle>
          <CardDescription>Share this link with friends to earn rewards</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex gap-2">
            <Input value={referralLink} readOnly data-testid="input-referral-link" />
            <Button
              variant="outline"
              onClick={() => {
                navigator.clipboard.writeText(referralLink);
                toast({ title: "Copied!", description: "Referral link copied to clipboard." });
              }}
              data-testid="button-copy-referral"
            >
              <Copy className="h-4 w-4" />
            </Button>
          </div>
        </CardContent>
      </Card>

      <div className="grid md:grid-cols-3 gap-4">
        <Card data-testid="card-registrations">
          <CardContent className="p-4">
            <div className="flex items-center gap-2 text-muted-foreground text-sm">
              <Users className="h-4 w-4" />
              Friends Registered
            </div>
            <p className="text-2xl font-bold mt-1">{registrations}</p>
          </CardContent>
        </Card>
        <Card data-testid="card-qualified">
          <CardContent className="p-4">
            <div className="flex items-center gap-2 text-muted-foreground text-sm">
              <ShoppingCart className="h-4 w-4" />
              Qualified Purchases
            </div>
            <p className="text-2xl font-bold mt-1">{qualifiedPurchases}</p>
          </CardContent>
        </Card>
        <Card data-testid="card-rewards-count">
          <CardContent className="p-4">
            <div className="flex items-center gap-2 text-muted-foreground text-sm">
              <Trophy className="h-4 w-4" />
              Rewards Earned
            </div>
            <p className="text-2xl font-bold mt-1">{rewards.length}</p>
          </CardContent>
        </Card>
      </div>

      <Card data-testid="card-progress">
        <CardHeader>
          <CardTitle>Progress to Next Reward</CardTitle>
          <CardDescription>
            Get 3 friends to make their first purchase within 7 days of signing up to earn a free challenge
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between text-sm">
            <span>{progressToReward} / 3 qualified referrals</span>
            <span className="text-muted-foreground">{3 - progressToReward} more to go</span>
          </div>
          <Progress value={(progressToReward / 3) * 100} className="h-3" />
          {progressToReward >= 3 && (
            <p className="text-sm text-profit font-medium">
              You've earned a free challenge! It will be applied on your next purchase.
            </p>
          )}
        </CardContent>
      </Card>

      {rewards.length > 0 && (
        <Card data-testid="card-rewards-list">
          <CardHeader>
            <CardTitle>Your Rewards</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {rewards.map((r: any) => (
                <div key={r.id} className="flex items-center justify-between p-3 rounded-lg bg-muted/50" data-testid={`reward-${r.id}`}>
                  <div>
                    <p className="font-medium">Free Challenge</p>
                    <p className="text-xs text-muted-foreground">
                      Earned for {r.qualifiedReferrals} qualified referrals
                    </p>
                  </div>
                  <Badge variant={r.redeemed ? "secondary" : "default"}>
                    {r.redeemed ? "Redeemed" : "Available"}
                  </Badge>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader>
          <CardTitle>How It Works</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid md:grid-cols-3 gap-6">
            <div className="text-center space-y-2">
              <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center mx-auto">
                <span className="font-bold text-primary">1</span>
              </div>
              <h3 className="font-semibold text-sm">Share Your Link</h3>
              <p className="text-xs text-muted-foreground">Send your referral link to friends</p>
            </div>
            <div className="text-center space-y-2">
              <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center mx-auto">
                <span className="font-bold text-primary">2</span>
              </div>
              <h3 className="font-semibold text-sm">They Sign Up & Buy</h3>
              <p className="text-xs text-muted-foreground">Friends register and purchase within 7 days</p>
            </div>
            <div className="text-center space-y-2">
              <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center mx-auto">
                <span className="font-bold text-primary">3</span>
              </div>
              <h3 className="font-semibold text-sm">You Earn Rewards</h3>
              <p className="text-xs text-muted-foreground">Every 3 qualified referrals = 1 free challenge</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
