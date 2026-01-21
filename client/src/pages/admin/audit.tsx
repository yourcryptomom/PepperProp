import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { useQuery } from "@tanstack/react-query";
import {
  Search,
  Download,
  History,
  User,
  Shield,
  DollarSign,
  Activity,
} from "lucide-react";
import type { AuditEvent } from "@shared/schema";

export default function AdminAudit() {
  // Fetch audit events from API
  const { data, isLoading } = useQuery({
    queryKey: ['/api/admin/audit'],
    refetchInterval: 10000,
  });
  
  const events: AuditEvent[] = data?.events || [];
  
  const getActionIcon = (action: string) => {
    if (action.startsWith("demo.")) return <Activity className="h-4 w-4 text-primary" />;
    if (action.startsWith("rule.")) return <Shield className="h-4 w-4 text-orange-500" />;
    if (action.startsWith("challenge.")) return <Activity className="h-4 w-4 text-blue-500" />;
    if (action.startsWith("payout.")) return <DollarSign className="h-4 w-4 text-profit" />;
    if (action.startsWith("trade.")) return <Activity className="h-4 w-4 text-muted-foreground" />;
    if (action.startsWith("user.")) return <User className="h-4 w-4 text-blue-500" />;
    if (action.startsWith("purchase.")) return <DollarSign className="h-4 w-4 text-primary" />;
    if (action.startsWith("admin.")) return <Shield className="h-4 w-4 text-destructive" />;
    return <History className="h-4 w-4" />;
  };
  
  const getActionBadge = (action: string) => {
    const parts = action.split(".");
    const category = parts[0];
    
    const variants: Record<string, "default" | "secondary" | "destructive"> = {
      demo: "secondary",
      rule: "default",
      challenge: "default",
      payout: "default",
      trade: "secondary",
      user: "secondary",
      purchase: "default",
      admin: "destructive",
    };
    
    return (
      <Badge variant={variants[category] || "secondary"} className="font-mono text-xs">
        {action}
      </Badge>
    );
  };
  
  if (isLoading) {
    return (
      <div className="p-6 space-y-6">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-12 w-full" />
        <Skeleton className="h-96 w-full" />
      </div>
    );
  }
  
  return (
    <div className="p-6 space-y-6" id="audit-log">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Audit Log</h1>
          <p className="text-muted-foreground">System events and administrative actions</p>
        </div>
        <Button variant="outline" data-testid="button-export-logs">
          <Download className="h-4 w-4 mr-2" />
          Export
        </Button>
      </div>
      
      {/* Filters */}
      <Card>
        <CardContent className="p-4">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input placeholder="Search logs..." className="pl-9" data-testid="input-search-logs" />
            </div>
            <Select defaultValue="all">
              <SelectTrigger className="w-40" data-testid="select-action-filter">
                <SelectValue placeholder="Action Type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Actions</SelectItem>
                <SelectItem value="demo">Demo Tools</SelectItem>
                <SelectItem value="rule">Rule Changes</SelectItem>
                <SelectItem value="challenge">Challenges</SelectItem>
                <SelectItem value="payout">Payouts</SelectItem>
                <SelectItem value="user">User Actions</SelectItem>
              </SelectContent>
            </Select>
            <Select defaultValue="all">
              <SelectTrigger className="w-40" data-testid="select-user-filter">
                <SelectValue placeholder="User" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Users</SelectItem>
                <SelectItem value="admin">Admin</SelectItem>
                <SelectItem value="system">System</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>
      
      {/* Logs Table */}
      <Card data-testid="card-audit-logs">
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-[180px]">Timestamp</TableHead>
                <TableHead className="w-[120px]">User</TableHead>
                <TableHead className="w-[180px]">Action</TableHead>
                <TableHead>Details</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {events.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={4} className="text-center text-muted-foreground py-8">
                    No audit events found
                  </TableCell>
                </TableRow>
              ) : (
                events.map((event) => (
                  <TableRow key={event.id}>
                    <TableCell className="font-mono text-sm text-muted-foreground">
                      {new Date(event.timestamp).toLocaleString()}
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        {event.userId === "system" ? (
                          <Badge variant="secondary">System</Badge>
                        ) : event.userId === "admin" ? (
                          <Badge variant="default">Admin</Badge>
                        ) : (
                          <span className="text-sm">{event.userId}</span>
                        )}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        {getActionIcon(event.action)}
                        {getActionBadge(event.action)}
                      </div>
                    </TableCell>
                    <TableCell className="text-sm">{event.details}</TableCell>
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
