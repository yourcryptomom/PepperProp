import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useState } from "react";
import { BarChart3, Users, DollarSign, MousePointer, Copy, Plus } from "lucide-react";

export default function AffiliatePortal() {
  const { toast } = useToast();
  const [newSubId, setNewSubId] = useState("");
  const [newSubLabel, setNewSubLabel] = useState("");

  const { data, isLoading } = useQuery<any>({
    queryKey: ["/api/affiliate/dashboard"],
  });

  const createSubIdMutation = useMutation({
    mutationFn: async () => {
      const res = await apiRequest("POST", "/api/affiliate/sub-id", { subId: newSubId, label: newSubLabel });
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/affiliate/dashboard"] });
      setNewSubId("");
      setNewSubLabel("");
      toast({ title: "Sub-ID Created", description: "New tracking link created successfully." });
    },
  });

  if (isLoading) {
    return (
      <div className="p-6 space-y-6">
        <Skeleton className="h-8 w-64" />
        <div className="grid md:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map(i => <Skeleton key={i} className="h-32" />)}
        </div>
      </div>
    );
  }

  const metrics = data?.metrics || {};
  const affiliate = data?.affiliate;
  const commissions = data?.commissions || [];
  const subIds = data?.subIds || [];

  const affiliateLink = affiliate ? `${window.location.origin}/a/${affiliate.affiliateSlug}` : "";

  return (
    <div className="p-6 space-y-6 max-w-6xl mx-auto">
      <div>
        <h1 className="text-2xl font-bold" data-testid="text-portal-title">Affiliate Portal</h1>
        <p className="text-muted-foreground">Track your referrals, commissions, and performance</p>
      </div>

      <div className="grid md:grid-cols-4 gap-4">
        <Card data-testid="card-metric-clicks">
          <CardContent className="p-4">
            <div className="flex items-center gap-2 text-muted-foreground text-sm">
              <MousePointer className="h-4 w-4" />
              Clicks
            </div>
            <p className="text-2xl font-bold mt-1">{metrics.clicks || 0}</p>
          </CardContent>
        </Card>
        <Card data-testid="card-metric-registrations">
          <CardContent className="p-4">
            <div className="flex items-center gap-2 text-muted-foreground text-sm">
              <Users className="h-4 w-4" />
              Registrations
            </div>
            <p className="text-2xl font-bold mt-1">{metrics.registrations || 0}</p>
          </CardContent>
        </Card>
        <Card data-testid="card-metric-purchases">
          <CardContent className="p-4">
            <div className="flex items-center gap-2 text-muted-foreground text-sm">
              <BarChart3 className="h-4 w-4" />
              Qualified Purchases
            </div>
            <p className="text-2xl font-bold mt-1">{metrics.qualifiedPurchases || 0}</p>
          </CardContent>
        </Card>
        <Card data-testid="card-metric-commissions">
          <CardContent className="p-4">
            <div className="flex items-center gap-2 text-muted-foreground text-sm">
              <DollarSign className="h-4 w-4" />
              Total Commissions
            </div>
            <p className="text-2xl font-bold mt-1 text-profit">${(metrics.totalCommissions || 0).toFixed(2)}</p>
            <p className="text-xs text-muted-foreground">Current tier: {metrics.currentTier}</p>
          </CardContent>
        </Card>
      </div>

      <Card data-testid="card-affiliate-link">
        <CardHeader>
          <CardTitle>Your Affiliate Link</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex gap-2">
            <Input value={affiliateLink} readOnly data-testid="input-affiliate-link" />
            <Button
              variant="outline"
              onClick={() => {
                navigator.clipboard.writeText(affiliateLink);
                toast({ title: "Copied!", description: "Affiliate link copied to clipboard." });
              }}
              data-testid="button-copy-link"
            >
              <Copy className="h-4 w-4" />
            </Button>
          </div>
          {affiliate && (
            <p className="text-xs text-muted-foreground mt-2">
              Code: {affiliate.affiliateCode} | Slug: {affiliate.affiliateSlug}
            </p>
          )}
        </CardContent>
      </Card>

      <Card data-testid="card-sub-ids">
        <CardHeader>
          <CardTitle>Campaign Tracking (Sub-IDs)</CardTitle>
          <CardDescription>Create unique tracking links for different campaigns</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex gap-2">
            <Input
              placeholder="Sub-ID (e.g. youtube-jan)"
              value={newSubId}
              onChange={(e) => setNewSubId(e.target.value)}
              data-testid="input-new-subid"
            />
            <Input
              placeholder="Label (optional)"
              value={newSubLabel}
              onChange={(e) => setNewSubLabel(e.target.value)}
              data-testid="input-new-sublabel"
            />
            <Button
              onClick={() => createSubIdMutation.mutate()}
              disabled={!newSubId || createSubIdMutation.isPending}
              data-testid="button-create-subid"
            >
              <Plus className="h-4 w-4 mr-1" /> Add
            </Button>
          </div>
          {subIds.length > 0 && (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Sub-ID</TableHead>
                  <TableHead>Label</TableHead>
                  <TableHead>Clicks</TableHead>
                  <TableHead>Registrations</TableHead>
                  <TableHead>Purchases</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {subIds.map((s: any) => (
                  <TableRow key={s.id}>
                    <TableCell className="font-mono text-sm">{s.subId}</TableCell>
                    <TableCell>{s.label || "—"}</TableCell>
                    <TableCell>{s.clicks}</TableCell>
                    <TableCell>{s.registrations}</TableCell>
                    <TableCell>{s.purchases}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      <Card data-testid="card-commissions-list">
        <CardHeader>
          <CardTitle>Commission History</CardTitle>
        </CardHeader>
        <CardContent>
          {commissions.length === 0 ? (
            <p className="text-muted-foreground text-sm">No commissions yet. Start sharing your affiliate link!</p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Date</TableHead>
                  <TableHead>User ID</TableHead>
                  <TableHead>Purchase Amount</TableHead>
                  <TableHead>Rate</TableHead>
                  <TableHead>Commission</TableHead>
                  <TableHead>Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {commissions.map((c: any) => (
                  <TableRow key={c.id}>
                    <TableCell>{new Date(c.createdAt).toLocaleDateString()}</TableCell>
                    <TableCell className="font-mono text-sm">#{c.userId}</TableCell>
                    <TableCell>${c.purchaseAmount.toFixed(2)}</TableCell>
                    <TableCell>{(c.commissionRate * 100).toFixed(0)}%</TableCell>
                    <TableCell className="text-profit font-medium">${c.commissionAmount.toFixed(2)}</TableCell>
                    <TableCell>{c.status}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
