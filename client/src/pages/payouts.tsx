import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter, DialogTrigger } from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { useAppStore } from "@/lib/store";
import confetti from "canvas-confetti";
import {
  Wallet,
  DollarSign,
  ArrowUpRight,
  Clock,
  CheckCircle,
  XCircle,
  Copy,
  Loader2,
  PartyPopper,
} from "lucide-react";

export default function Payouts() {
  const { toast } = useToast();
  const { challengeAccount, payouts, setPayouts } = useAppStore();
  
  const [isRequesting, setIsRequesting] = useState(false);
  const [walletAddress, setWalletAddress] = useState("");
  const [amount, setAmount] = useState("");
  const [dialogOpen, setDialogOpen] = useState(false);
  
  const account = challengeAccount || {
    status: "passed",
    equity: 28500,
    realizedPnl: 3500,
  };
  
  const canRequestPayout = account.status === "passed" && parseFloat(amount) >= 100;
  const availableForPayout = account.status === "passed" ? Math.floor(account.realizedPnl * 0.8) : 0;
  
  const demoPayouts = [
    { id: "pay-1", amount: 1200, status: "completed", wallet: "0x1a2b...ef12", txHash: "0xabc123...", createdAt: "2024-01-15", processedAt: "2024-01-15" },
    { id: "pay-2", amount: 800, status: "completed", wallet: "0x1a2b...ef12", txHash: "0xdef456...", createdAt: "2024-01-10", processedAt: "2024-01-10" },
    { id: "pay-3", amount: 500, status: "processing", wallet: "0x1a2b...ef12", txHash: null, createdAt: "2024-01-18", processedAt: null },
  ];
  
  const allPayouts = payouts.length > 0 ? payouts : demoPayouts;
  
  const totalPaid = allPayouts
    .filter(p => p.status === "completed")
    .reduce((sum, p) => sum + p.amount, 0);
  
  const handleRequestPayout = async () => {
    setIsRequesting(true);
    
    await new Promise(r => setTimeout(r, 1500));
    
    // Trigger confetti
    confetti({
      particleCount: 100,
      spread: 70,
      origin: { y: 0.6 }
    });
    
    const newPayout = {
      id: `pay-${Date.now()}`,
      userId: "demo",
      accountId: challengeAccount?.id || "demo",
      amount: parseFloat(amount),
      status: "pending" as const,
      walletAddress,
      txHash: null,
      createdAt: new Date().toISOString(),
      processedAt: null,
    };
    
    setPayouts([...payouts, newPayout]);
    
    toast({
      title: "Payout Requested!",
      description: `$${amount} will be sent to your wallet within 24 hours.`,
    });
    
    setIsRequesting(false);
    setDialogOpen(false);
    setAmount("");
    setWalletAddress("");
  };
  
  const handleFakePayout = async () => {
    setIsRequesting(true);
    
    await new Promise(r => setTimeout(r, 1000));
    
    confetti({
      particleCount: 150,
      spread: 100,
      origin: { y: 0.6 }
    });
    
    toast({
      title: "Payout Sent!",
      description: "Your payout has been processed and sent to your wallet.",
    });
    
    setIsRequesting(false);
  };
  
  const statusColors = {
    pending: "secondary",
    processing: "default",
    completed: "default",
    failed: "destructive",
  } as const;
  
  const StatusIcon = ({ status }: { status: string }) => {
    switch (status) {
      case "completed":
        return <CheckCircle className="h-4 w-4 text-profit" />;
      case "processing":
        return <Clock className="h-4 w-4 text-primary" />;
      case "failed":
        return <XCircle className="h-4 w-4 text-destructive" />;
      default:
        return <Clock className="h-4 w-4 text-muted-foreground" />;
    }
  };
  
  return (
    <div className="p-6 max-w-5xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Payouts</h1>
          <p className="text-muted-foreground">Request and track your payouts</p>
        </div>
        
        <Button
          onClick={handleFakePayout}
          disabled={isRequesting}
          className="glow-primary"
          data-testid="button-fake-payout"
        >
          <PartyPopper className="h-4 w-4 mr-2" />
          Fake Payout (Demo)
        </Button>
      </div>
      
      {/* Summary Cards */}
      <div className="grid sm:grid-cols-3 gap-4">
        <Card data-testid="card-available-payout">
          <CardContent className="p-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-muted-foreground">Available for Payout</span>
              <Wallet className="h-4 w-4 text-muted-foreground" />
            </div>
            <p className="text-2xl font-bold font-mono text-profit">${availableForPayout.toLocaleString()}</p>
            <p className="text-xs text-muted-foreground">80% profit split</p>
          </CardContent>
        </Card>
        
        <Card data-testid="card-total-paid">
          <CardContent className="p-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-muted-foreground">Total Paid Out</span>
              <DollarSign className="h-4 w-4 text-muted-foreground" />
            </div>
            <p className="text-2xl font-bold font-mono">${totalPaid.toLocaleString()}</p>
            <p className="text-xs text-muted-foreground">{allPayouts.filter(p => p.status === "completed").length} payouts</p>
          </CardContent>
        </Card>
        
        <Card data-testid="card-pending-payouts">
          <CardContent className="p-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-muted-foreground">Pending</span>
              <Clock className="h-4 w-4 text-muted-foreground" />
            </div>
            <p className="text-2xl font-bold font-mono">
              ${allPayouts.filter(p => p.status === "pending" || p.status === "processing").reduce((s, p) => s + p.amount, 0).toLocaleString()}
            </p>
            <p className="text-xs text-muted-foreground">Processing within 24h</p>
          </CardContent>
        </Card>
      </div>
      
      {/* Request Payout Card */}
      <Card data-testid="card-request-payout">
        <CardHeader>
          <CardTitle>Request Payout</CardTitle>
          <CardDescription>
            {account.status === "passed" 
              ? "Enter the amount and wallet address to request a payout"
              : "You need to pass the challenge before requesting payouts"
            }
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid sm:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="amount">Amount (USD)</Label>
              <Input
                id="amount"
                type="number"
                placeholder="Minimum $100"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                disabled={account.status !== "passed"}
                data-testid="input-payout-amount"
              />
              {parseFloat(amount) > availableForPayout && (
                <p className="text-xs text-destructive">Amount exceeds available balance</p>
              )}
            </div>
            <div className="space-y-2">
              <Label htmlFor="wallet">Wallet Address (ERC-20)</Label>
              <Input
                id="wallet"
                placeholder="0x..."
                value={walletAddress}
                onChange={(e) => setWalletAddress(e.target.value)}
                disabled={account.status !== "passed"}
                data-testid="input-wallet-address"
              />
            </div>
          </div>
        </CardContent>
        <CardFooter>
          <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
            <DialogTrigger asChild>
              <Button
                disabled={!canRequestPayout || parseFloat(amount) > availableForPayout || !walletAddress}
                data-testid="button-request-payout"
              >
                <ArrowUpRight className="h-4 w-4 mr-2" />
                Request Payout
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Confirm Payout Request</DialogTitle>
                <DialogDescription>
                  Please review the details before confirming your payout request.
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4 py-4">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Amount</span>
                  <span className="font-mono font-bold">${amount}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Network Fee (Est.)</span>
                  <span className="font-mono">~$5</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">You'll Receive</span>
                  <span className="font-mono font-bold text-profit">~${(parseFloat(amount) - 5).toFixed(0)}</span>
                </div>
                <div className="pt-2 border-t">
                  <p className="text-sm text-muted-foreground mb-1">Wallet Address</p>
                  <code className="text-xs break-all">{walletAddress}</code>
                </div>
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={() => setDialogOpen(false)}>
                  Cancel
                </Button>
                <Button onClick={handleRequestPayout} disabled={isRequesting}>
                  {isRequesting ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    "Confirm Request"
                  )}
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </CardFooter>
      </Card>
      
      {/* Payout History */}
      <Card data-testid="card-payout-history">
        <CardHeader>
          <CardTitle>Payout History</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Date</TableHead>
                <TableHead>Amount</TableHead>
                <TableHead>Wallet</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Transaction</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {allPayouts.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={5} className="text-center text-muted-foreground py-8">
                    No payouts yet
                  </TableCell>
                </TableRow>
              ) : (
                allPayouts.map((payout) => (
                  <TableRow key={payout.id}>
                    <TableCell>{new Date(payout.createdAt).toLocaleDateString()}</TableCell>
                    <TableCell className="font-mono font-medium">${payout.amount.toLocaleString()}</TableCell>
                    <TableCell className="font-mono text-sm">{payout.wallet}</TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <StatusIcon status={payout.status} />
                        <Badge variant={statusColors[payout.status as keyof typeof statusColors]}>
                          {payout.status}
                        </Badge>
                      </div>
                    </TableCell>
                    <TableCell>
                      {payout.txHash ? (
                        <Button variant="ghost" size="sm" className="gap-1 h-7">
                          <Copy className="h-3 w-3" />
                          {payout.txHash.slice(0, 10)}...
                        </Button>
                      ) : (
                        <span className="text-muted-foreground">-</span>
                      )}
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
