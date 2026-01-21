import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { useAppStore } from "@/lib/store";
import {
  User,
  Mail,
  Shield,
  Clock,
  CheckCircle,
  AlertCircle,
  Upload,
  Key,
} from "lucide-react";

export default function Account() {
  const { currentUser, demoMode } = useAppStore();
  
  const user = currentUser || {
    id: "demo-user",
    email: "demo@propfi.io",
    username: "DemoTrader",
    role: "trader",
    kycStatus: "pending",
    createdAt: new Date().toISOString(),
  };
  
  const kycSteps = [
    { name: "Personal Information", status: "completed" },
    { name: "ID Verification", status: "pending" },
    { name: "Address Verification", status: "pending" },
  ];
  
  return (
    <div className="p-6 max-w-4xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Account Settings</h1>
        <p className="text-muted-foreground">Manage your profile and verification status</p>
      </div>
      
      {/* Profile Card */}
      <Card data-testid="card-profile">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <User className="h-5 w-5" />
            Profile Information
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="flex items-center gap-6">
            <Avatar className="h-20 w-20">
              <AvatarFallback className="text-2xl bg-primary text-primary-foreground">
                {user.username.charAt(0).toUpperCase()}
              </AvatarFallback>
            </Avatar>
            <div className="flex-1">
              <h3 className="text-xl font-semibold">{user.username}</h3>
              <p className="text-muted-foreground">{user.email}</p>
              <div className="flex items-center gap-2 mt-2">
                <Badge variant="secondary" className="capitalize">{user.role}</Badge>
                {demoMode && <Badge variant="outline">Demo Account</Badge>}
              </div>
            </div>
          </div>
          
          <Separator />
          
          <div className="grid sm:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="username">Username</Label>
              <Input id="username" value={user.username} disabled data-testid="input-username" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input id="email" type="email" value={user.email} disabled data-testid="input-email" />
            </div>
          </div>
          
          <div className="flex justify-end">
            <Button variant="outline" disabled>
              Save Changes
            </Button>
          </div>
        </CardContent>
      </Card>
      
      {/* KYC Verification */}
      <Card data-testid="card-kyc">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Shield className="h-5 w-5" />
            KYC Verification
          </CardTitle>
          <CardDescription>
            Complete verification to unlock payouts and higher limits
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="flex items-center gap-3">
            <Badge variant={user.kycStatus === "verified" ? "default" : user.kycStatus === "pending" ? "secondary" : "destructive"}>
              {user.kycStatus === "verified" && <CheckCircle className="h-3 w-3 mr-1" />}
              {user.kycStatus === "pending" && <Clock className="h-3 w-3 mr-1" />}
              {user.kycStatus === "rejected" && <AlertCircle className="h-3 w-3 mr-1" />}
              {user.kycStatus.toUpperCase()}
            </Badge>
            <span className="text-sm text-muted-foreground">
              {user.kycStatus === "verified" 
                ? "Your account is fully verified"
                : user.kycStatus === "pending"
                ? "Verification in progress"
                : "Please resubmit your documents"
              }
            </span>
          </div>
          
          <div className="space-y-4">
            {kycSteps.map((step, index) => (
              <div key={step.name} className="flex items-center gap-4">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                  step.status === "completed" ? "bg-profit" : "bg-muted"
                }`}>
                  {step.status === "completed" ? (
                    <CheckCircle className="h-4 w-4 text-white" />
                  ) : (
                    <span className="text-sm font-medium">{index + 1}</span>
                  )}
                </div>
                <div className="flex-1">
                  <p className="font-medium">{step.name}</p>
                  <p className="text-sm text-muted-foreground capitalize">{step.status}</p>
                </div>
                {step.status === "pending" && (
                  <Button variant="outline" size="sm">
                    <Upload className="h-4 w-4 mr-2" />
                    Upload
                  </Button>
                )}
              </div>
            ))}
          </div>
          
          <div className="p-4 rounded-lg bg-muted/50">
            <h4 className="font-medium mb-2">Required Documents</h4>
            <ul className="text-sm text-muted-foreground space-y-1">
              <li>• Government-issued ID (passport, driver's license)</li>
              <li>• Proof of address (utility bill, bank statement)</li>
              <li>• Selfie with ID for verification</li>
            </ul>
          </div>
        </CardContent>
      </Card>
      
      {/* Security */}
      <Card data-testid="card-security">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Key className="h-5 w-5" />
            Security
          </CardTitle>
          <CardDescription>
            Manage your account security settings
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between p-4 rounded-lg border border-border">
            <div>
              <p className="font-medium">Password</p>
              <p className="text-sm text-muted-foreground">Last changed 30 days ago</p>
            </div>
            <Button variant="outline">Change Password</Button>
          </div>
          
          <div className="flex items-center justify-between p-4 rounded-lg border border-border">
            <div>
              <p className="font-medium">Two-Factor Authentication</p>
              <p className="text-sm text-muted-foreground">Not enabled</p>
            </div>
            <Button variant="outline">Enable 2FA</Button>
          </div>
          
          <div className="flex items-center justify-between p-4 rounded-lg border border-border">
            <div>
              <p className="font-medium">Login History</p>
              <p className="text-sm text-muted-foreground">View recent account activity</p>
            </div>
            <Button variant="outline">View History</Button>
          </div>
        </CardContent>
      </Card>
      
      {/* Account Info */}
      <Card>
        <CardHeader>
          <CardTitle>Account Details</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid sm:grid-cols-2 gap-4 text-sm">
            <div>
              <p className="text-muted-foreground">Account ID</p>
              <p className="font-mono">{user.id}</p>
            </div>
            <div>
              <p className="text-muted-foreground">Account Type</p>
              <p className="capitalize">{user.role}</p>
            </div>
            <div>
              <p className="text-muted-foreground">Member Since</p>
              <p>{new Date(user.createdAt).toLocaleDateString()}</p>
            </div>
            <div>
              <p className="text-muted-foreground">Email Verified</p>
              <p>Yes</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
