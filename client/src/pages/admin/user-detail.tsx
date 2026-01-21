import { useParams } from "wouter";
import { Link } from "wouter";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Separator } from "@/components/ui/separator";
import { useToast } from "@/hooks/use-toast";
import {
  ArrowLeft,
  User,
  Mail,
  Shield,
  Calendar,
  AlertTriangle,
  CheckCircle,
  XCircle,
  StopCircle,
  RefreshCw,
  Clock,
  TrendingUp,
  DollarSign,
} from "lucide-react";

export default function UserDetail() {
  const { id } = useParams<{ id: string }>();
  const { toast } = useToast();
  
  // Mock user data
  const user = {
    id,
    username: "crypto_master",
    email: "crypto@email.com",
    role: "trader",
    status: "active",
    kycStatus: "verified",
    createdAt: "2023-11-15",
    lastLogin: "2024-01-18 14:32",
    flagged: false,
  };
  
  const challenges = [
    { id: "ch1", plan: "Professional 25k", status: "active", balance: 28500, pnl: 3500, startDate: "2024-01-10" },
    { id: "ch2", plan: "Standard 10k", status: "passed", balance: 11200, pnl: 1200, startDate: "2023-12-01" },
    { id: "ch3", plan: "Starter 5k", status: "failed", balance: 4250, pnl: -750, startDate: "2023-10-15" },
  ];
  
  const handleStopChallenge = (challengeId: string) => {
    toast({
      title: "Challenge Stopped",
      description: `Challenge ${challengeId} has been stopped.`,
    });
  };
  
  const handleOverrideRules = () => {
    toast({
      title: "Rule Override Applied",
      description: "Risk rule limits have been adjusted for this user.",
    });
  };
  
  return (
    <div className="p-6 max-w-5xl mx-auto space-y-6">
      <Button asChild variant="ghost" data-testid="button-back">
        <Link href="/admin/users">
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back to Users
        </Link>
      </Button>
      
      {/* User Header */}
      <Card data-testid="card-user-header">
        <CardContent className="p-6">
          <div className="flex items-start gap-6">
            <Avatar className="h-20 w-20">
              <AvatarFallback className="text-2xl bg-primary text-primary-foreground">
                {user.username.slice(0, 2).toUpperCase()}
              </AvatarFallback>
            </Avatar>
            <div className="flex-1">
              <div className="flex items-center gap-3 mb-2">
                <h1 className="text-2xl font-bold">{user.username}</h1>
                {user.flagged && (
                  <Badge variant="destructive" className="gap-1">
                    <AlertTriangle className="h-3 w-3" />
                    Flagged
                  </Badge>
                )}
              </div>
              <div className="flex items-center gap-4 text-sm text-muted-foreground mb-4">
                <span className="flex items-center gap-1">
                  <Mail className="h-4 w-4" />
                  {user.email}
                </span>
                <span className="flex items-center gap-1">
                  <Calendar className="h-4 w-4" />
                  Joined {user.createdAt}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <Badge variant="secondary" className="capitalize">{user.role}</Badge>
                <Badge variant={user.status === "active" ? "default" : "destructive"}>
                  {user.status}
                </Badge>
                <Badge variant="default" className="gap-1 bg-profit">
                  <CheckCircle className="h-3 w-3" />
                  KYC {user.kycStatus}
                </Badge>
              </div>
            </div>
            <div className="flex gap-2">
              <Button variant="outline" onClick={handleOverrideRules} data-testid="button-override-rules">
                <Shield className="h-4 w-4 mr-2" />
                Rule Override
              </Button>
              <Button variant="destructive" data-testid="button-suspend">
                <StopCircle className="h-4 w-4 mr-2" />
                Suspend
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
      
      {/* Stats */}
      <div className="grid sm:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-muted-foreground">Total Challenges</span>
              <TrendingUp className="h-4 w-4 text-muted-foreground" />
            </div>
            <p className="text-2xl font-bold">{challenges.length}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-muted-foreground">Pass Rate</span>
              <CheckCircle className="h-4 w-4 text-muted-foreground" />
            </div>
            <p className="text-2xl font-bold text-profit">33%</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-muted-foreground">Total Volume</span>
              <DollarSign className="h-4 w-4 text-muted-foreground" />
            </div>
            <p className="text-2xl font-bold font-mono">$145K</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-muted-foreground">Last Login</span>
              <Clock className="h-4 w-4 text-muted-foreground" />
            </div>
            <p className="text-lg font-medium">14:32 today</p>
          </CardContent>
        </Card>
      </div>
      
      {/* Challenges */}
      <Card data-testid="card-challenges">
        <CardHeader>
          <CardTitle>Challenge Accounts</CardTitle>
          <CardDescription>All challenge accounts for this user</CardDescription>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Plan</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Balance</TableHead>
                <TableHead>P&L</TableHead>
                <TableHead>Start Date</TableHead>
                <TableHead></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {challenges.map((challenge) => (
                <TableRow key={challenge.id}>
                  <TableCell className="font-medium">{challenge.plan}</TableCell>
                  <TableCell>
                    <Badge variant={
                      challenge.status === "active" ? "secondary" :
                      challenge.status === "passed" ? "default" : "destructive"
                    } className={challenge.status === "passed" ? "bg-profit" : ""}>
                      {challenge.status}
                    </Badge>
                  </TableCell>
                  <TableCell className="font-mono">${challenge.balance.toLocaleString()}</TableCell>
                  <TableCell className={`font-mono ${challenge.pnl >= 0 ? 'text-profit' : 'text-loss'}`}>
                    {challenge.pnl >= 0 ? '+' : ''}${challenge.pnl.toLocaleString()}
                  </TableCell>
                  <TableCell>{challenge.startDate}</TableCell>
                  <TableCell>
                    {challenge.status === "active" && (
                      <Button 
                        variant="ghost" 
                        size="sm"
                        onClick={() => handleStopChallenge(challenge.id)}
                        className="text-destructive"
                        data-testid={`button-stop-${challenge.id}`}
                      >
                        <StopCircle className="h-4 w-4 mr-1" />
                        Stop
                      </Button>
                    )}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
      
      {/* Activity Log */}
      <Card>
        <CardHeader>
          <CardTitle>Recent Activity</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {[
              { action: "Placed order", detail: "BUY 0.05 BTCUSDT @ Market", time: "2h ago" },
              { action: "Position closed", detail: "SELL 0.05 BTCUSDT, +$135 profit", time: "4h ago" },
              { action: "Logged in", detail: "From 192.168.1.x", time: "6h ago" },
              { action: "Payout requested", detail: "$500 to 0x1a2b...ef12", time: "1d ago" },
            ].map((activity, i) => (
              <div key={i} className="flex items-center justify-between py-2 border-b border-border last:border-0">
                <div>
                  <p className="font-medium">{activity.action}</p>
                  <p className="text-sm text-muted-foreground">{activity.detail}</p>
                </div>
                <span className="text-sm text-muted-foreground">{activity.time}</span>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
