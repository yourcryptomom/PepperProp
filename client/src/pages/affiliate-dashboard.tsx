import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { useAppStore } from "@/lib/store";
import {
  Users,
  DollarSign,
  TrendingUp,
  Copy,
  RefreshCw,
  Filter,
  ArrowUpRight,
  UserPlus,
} from "lucide-react";

export default function AffiliateDashboard() {
  const { toast } = useToast();
  
  const affiliateCode = "PROPFI-ABC123";
  const affiliateLink = `https://propfi.io/ref/${affiliateCode}`;
  
  const summary = {
    totalReferrals: 47,
    newReferrals: 12,
    totalCommissions: 3450,
    pendingCommissions: 780,
    conversionRate: 18.5,
  };
  
  const purchases = [
    { id: 1, clientEmail: "j***@gmail.com", planName: "Professional 25k", amount: 199, commission: 39.80, isRecurring: false, createdAt: "2024-01-18" },
    { id: 2, clientEmail: "m***@yahoo.com", planName: "Elite 100k", amount: 599, commission: 119.80, isRecurring: true, createdAt: "2024-01-17" },
    { id: 3, clientEmail: "t***@outlook.com", planName: "Standard 10k", amount: 99, commission: 19.80, isRecurring: false, createdAt: "2024-01-16" },
    { id: 4, clientEmail: "a***@gmail.com", planName: "Professional 25k", amount: 199, commission: 39.80, isRecurring: false, createdAt: "2024-01-15" },
    { id: 5, clientEmail: "s***@hotmail.com", planName: "Advanced 50k", amount: 349, commission: 69.80, isRecurring: true, createdAt: "2024-01-14" },
    { id: 6, clientEmail: "d***@gmail.com", planName: "Starter 5k", amount: 49, commission: 9.80, isRecurring: false, createdAt: "2024-01-13" },
  ];
  
  const copyLink = () => {
    navigator.clipboard.writeText(affiliateLink);
    toast({
      title: "Copied!",
      description: "Affiliate link copied to clipboard.",
    });
  };
  
  const copyCode = () => {
    navigator.clipboard.writeText(affiliateCode);
    toast({
      title: "Copied!",
      description: "Affiliate code copied to clipboard.",
    });
  };
  
  return (
    <div className="p-6 space-y-6" id="affiliate-dashboard">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Affiliate Dashboard</h1>
          <p className="text-muted-foreground">Track your referrals and commissions</p>
        </div>
        <Button variant="outline">
          <RefreshCw className="h-4 w-4 mr-2" />
          Refresh
        </Button>
      </div>
      
      {/* Affiliate Link Card */}
      <Card className="border-primary/20 bg-primary/5" data-testid="card-affiliate-link">
        <CardContent className="p-4">
          <div className="flex flex-col lg:flex-row lg:items-center gap-4">
            <div className="flex-1">
              <p className="text-sm text-muted-foreground mb-1">Your Affiliate Link</p>
              <div className="flex items-center gap-2">
                <code className="flex-1 p-2 rounded bg-background text-sm font-mono">
                  {affiliateLink}
                </code>
                <Button size="icon" variant="outline" onClick={copyLink} data-testid="button-copy-link">
                  <Copy className="h-4 w-4" />
                </Button>
              </div>
            </div>
            <div className="lg:border-l lg:border-border lg:pl-4">
              <p className="text-sm text-muted-foreground mb-1">Your Code</p>
              <div className="flex items-center gap-2">
                <Badge variant="secondary" className="text-lg font-mono px-3 py-1">
                  {affiliateCode}
                </Badge>
                <Button size="icon" variant="ghost" onClick={copyCode} data-testid="button-copy-code">
                  <Copy className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
      
      {/* Summary Cards */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-4">
        <Card data-testid="card-total-referrals">
          <CardContent className="p-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-muted-foreground">Total Referrals</span>
              <Users className="h-4 w-4 text-muted-foreground" />
            </div>
            <p className="text-2xl font-bold">{summary.totalReferrals}</p>
          </CardContent>
        </Card>
        
        <Card data-testid="card-new-referrals">
          <CardContent className="p-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-muted-foreground">New (30d)</span>
              <UserPlus className="h-4 w-4 text-muted-foreground" />
            </div>
            <p className="text-2xl font-bold text-profit">+{summary.newReferrals}</p>
          </CardContent>
        </Card>
        
        <Card data-testid="card-total-commissions">
          <CardContent className="p-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-muted-foreground">Total Earned</span>
              <DollarSign className="h-4 w-4 text-muted-foreground" />
            </div>
            <p className="text-2xl font-bold font-mono">${summary.totalCommissions.toLocaleString()}</p>
          </CardContent>
        </Card>
        
        <Card data-testid="card-pending-commissions">
          <CardContent className="p-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-muted-foreground">Pending</span>
              <ArrowUpRight className="h-4 w-4 text-muted-foreground" />
            </div>
            <p className="text-2xl font-bold font-mono text-gradient">${summary.pendingCommissions}</p>
          </CardContent>
        </Card>
        
        <Card data-testid="card-conversion-rate">
          <CardContent className="p-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-muted-foreground">Conversion</span>
              <TrendingUp className="h-4 w-4 text-muted-foreground" />
            </div>
            <p className="text-2xl font-bold">{summary.conversionRate}%</p>
          </CardContent>
        </Card>
      </div>
      
      {/* Purchases Table */}
      <Card data-testid="card-purchases">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Recent Purchases</CardTitle>
              <CardDescription>Purchases made through your referral link</CardDescription>
            </div>
            <div className="flex items-center gap-2">
              <Select defaultValue="all">
                <SelectTrigger className="w-32">
                  <SelectValue placeholder="Filter" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All</SelectItem>
                  <SelectItem value="new">New</SelectItem>
                  <SelectItem value="recurring">Recurring</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Date</TableHead>
                <TableHead>Client</TableHead>
                <TableHead>Plan</TableHead>
                <TableHead>Amount</TableHead>
                <TableHead>Commission (20%)</TableHead>
                <TableHead>Type</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {purchases.map((purchase) => (
                <TableRow key={purchase.id}>
                  <TableCell>{new Date(purchase.createdAt).toLocaleDateString()}</TableCell>
                  <TableCell className="font-mono text-sm">{purchase.clientEmail}</TableCell>
                  <TableCell>{purchase.planName}</TableCell>
                  <TableCell className="font-mono">${purchase.amount}</TableCell>
                  <TableCell className="font-mono text-profit">${purchase.commission.toFixed(2)}</TableCell>
                  <TableCell>
                    <Badge variant={purchase.isRecurring ? "default" : "secondary"}>
                      {purchase.isRecurring ? "Recurring" : "New"}
                    </Badge>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
      
      {/* Performance Chart Placeholder */}
      <Card>
        <CardHeader>
          <CardTitle>Performance Over Time</CardTitle>
          <CardDescription>Track your referral performance</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="h-64 flex items-center justify-center border border-dashed border-border rounded-md">
            <p className="text-muted-foreground">Chart will be rendered here</p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
