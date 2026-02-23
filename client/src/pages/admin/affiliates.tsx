import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";

export default function AdminAffiliates() {
  const { toast } = useToast();

  const { data, isLoading } = useQuery<any>({
    queryKey: ["/api/admin/affiliates"],
  });

  const toggleMutation = useMutation({
    mutationFn: async (id: number) => {
      await apiRequest("POST", `/api/admin/affiliates/${id}/toggle`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/affiliates"] });
      toast({ title: "Updated", description: "Affiliate status updated." });
    },
  });

  if (isLoading) return <div className="p-6"><Skeleton className="h-96" /></div>;

  const affiliatesList = data?.affiliates || [];

  return (
    <div className="p-6 space-y-6">
      <h1 className="text-2xl font-bold" data-testid="text-admin-affiliates-title">Affiliates</h1>

      <Card data-testid="card-affiliates">
        <CardContent className="p-0">
          {affiliatesList.length === 0 ? (
            <p className="p-6 text-muted-foreground">No affiliates yet.</p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Code</TableHead>
                  <TableHead>Slug</TableHead>
                  <TableHead>Clicks</TableHead>
                  <TableHead>Registrations</TableHead>
                  <TableHead>Qualified</TableHead>
                  <TableHead>Commissions</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {affiliatesList.map((aff: any) => (
                  <TableRow key={aff.id} data-testid={`row-affiliate-${aff.id}`}>
                    <TableCell className="font-mono text-sm">{aff.affiliateCode}</TableCell>
                    <TableCell>{aff.affiliateSlug}</TableCell>
                    <TableCell>{aff.totalClicks}</TableCell>
                    <TableCell>{aff.totalRegistrations}</TableCell>
                    <TableCell>{aff.qualifiedCount}</TableCell>
                    <TableCell className="text-profit">${(aff.totalCommissions || 0).toFixed(2)}</TableCell>
                    <TableCell>
                      <Badge variant={aff.enabled ? "default" : "destructive"}>
                        {aff.enabled ? "Active" : "Disabled"}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <Button
                        size="sm"
                        variant={aff.enabled ? "destructive" : "default"}
                        onClick={() => toggleMutation.mutate(aff.id)}
                        data-testid={`button-toggle-${aff.id}`}
                      >
                        {aff.enabled ? "Disable" : "Enable"}
                      </Button>
                    </TableCell>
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
