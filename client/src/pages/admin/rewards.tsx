import { useQuery } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Skeleton } from "@/components/ui/skeleton";
import { Trophy } from "lucide-react";

export default function AdminRewards() {
  const { data, isLoading } = useQuery<any>({
    queryKey: ["/api/admin/rewards"],
  });

  if (isLoading) return <div className="p-6"><Skeleton className="h-96" /></div>;

  const rewards = data?.rewards || [];

  return (
    <div className="p-6 space-y-6">
      <h1 className="text-2xl font-bold flex items-center gap-2" data-testid="text-admin-rewards-title">
        <Trophy className="h-6 w-6 text-primary" />
        Reward Entitlements
      </h1>

      <Card data-testid="card-rewards">
        <CardContent className="p-0">
          {rewards.length === 0 ? (
            <p className="p-6 text-muted-foreground">No rewards issued yet.</p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>User</TableHead>
                  <TableHead>Email</TableHead>
                  <TableHead>Type</TableHead>
                  <TableHead>Qualified Referrals</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Date</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {rewards.map((r: any) => (
                  <TableRow key={r.id} data-testid={`row-reward-${r.id}`}>
                    <TableCell>{r.username}</TableCell>
                    <TableCell>{r.email}</TableCell>
                    <TableCell>{r.rewardType}</TableCell>
                    <TableCell>{r.qualifiedReferrals}</TableCell>
                    <TableCell>
                      <Badge variant={r.redeemed ? "secondary" : "default"}>
                        {r.redeemed ? "Redeemed" : "Available"}
                      </Badge>
                    </TableCell>
                    <TableCell>{new Date(r.createdAt).toLocaleDateString()}</TableCell>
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
