import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Separator } from "@/components/ui/separator";
import { useToast } from "@/hooks/use-toast";
import {
  Settings as SettingsIcon,
  DollarSign,
  Percent,
  Shield,
  Bell,
  Save,
} from "lucide-react";

export default function AdminSettings() {
  const { toast } = useToast();
  
  const handleSave = () => {
    toast({
      title: "Settings Saved",
      description: "Platform settings have been updated.",
    });
  };
  
  return (
    <div className="p-6 max-w-4xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Platform Settings</h1>
        <p className="text-muted-foreground">Configure platform-wide settings and parameters</p>
      </div>
      
      {/* Trading Rules */}
      <Card data-testid="card-trading-rules">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Shield className="h-5 w-5" />
            Trading Rules
          </CardTitle>
          <CardDescription>Default risk parameters for challenges</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="grid sm:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="daily-loss">Daily Loss Limit (%)</Label>
              <Input id="daily-loss" type="number" defaultValue="5" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="total-drawdown">Total Drawdown (%)</Label>
              <Input id="total-drawdown" type="number" defaultValue="10" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="profit-target">Profit Target (%)</Label>
              <Input id="profit-target" type="number" defaultValue="8" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="min-days">Min Trading Days</Label>
              <Input id="min-days" type="number" defaultValue="5" />
            </div>
          </div>
          
          <Separator />
          
          <div className="grid sm:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="max-lev-btc">Max Leverage (BTC/ETH)</Label>
              <Input id="max-lev-btc" type="number" defaultValue="5" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="max-lev-alts">Max Leverage (Alts)</Label>
              <Input id="max-lev-alts" type="number" defaultValue="3" />
            </div>
          </div>
        </CardContent>
      </Card>
      
      {/* Fees & Commissions */}
      <Card data-testid="card-fees">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Percent className="h-5 w-5" />
            Fees & Commissions
          </CardTitle>
          <CardDescription>Platform fees and affiliate commission rates</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="grid sm:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="trading-fee">Trading Fee (%)</Label>
              <Input id="trading-fee" type="number" step="0.01" defaultValue="0.05" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="profit-split">Trader Profit Split (%)</Label>
              <Input id="profit-split" type="number" defaultValue="80" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="affiliate-rate">Affiliate Commission (%)</Label>
              <Input id="affiliate-rate" type="number" defaultValue="20" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="min-payout">Minimum Payout ($)</Label>
              <Input id="min-payout" type="number" defaultValue="100" />
            </div>
          </div>
        </CardContent>
      </Card>
      
      {/* Notifications */}
      <Card data-testid="card-notifications">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Bell className="h-5 w-5" />
            Notifications
          </CardTitle>
          <CardDescription>Configure admin notification preferences</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="font-medium">Challenge Pass Alerts</p>
              <p className="text-sm text-muted-foreground">Get notified when a trader passes their challenge</p>
            </div>
            <Switch defaultChecked />
          </div>
          <Separator />
          <div className="flex items-center justify-between">
            <div>
              <p className="font-medium">Large Payout Alerts</p>
              <p className="text-sm text-muted-foreground">Notify when payout exceeds $5,000</p>
            </div>
            <Switch defaultChecked />
          </div>
          <Separator />
          <div className="flex items-center justify-between">
            <div>
              <p className="font-medium">Flagged User Alerts</p>
              <p className="text-sm text-muted-foreground">Alert when unusual activity is detected</p>
            </div>
            <Switch defaultChecked />
          </div>
          <Separator />
          <div className="flex items-center justify-between">
            <div>
              <p className="font-medium">Daily Summary Email</p>
              <p className="text-sm text-muted-foreground">Receive daily platform summary</p>
            </div>
            <Switch />
          </div>
        </CardContent>
      </Card>
      
      <div className="flex justify-end">
        <Button onClick={handleSave} data-testid="button-save-settings">
          <Save className="h-4 w-4 mr-2" />
          Save Settings
        </Button>
      </div>
    </div>
  );
}
