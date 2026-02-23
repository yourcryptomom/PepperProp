import { useQuery } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Skeleton } from "@/components/ui/skeleton";
import { AlertTriangle } from "lucide-react";

export default function AdminFraud() {
  const { data, isLoading } = useQuery<any>({
    queryKey: ["/api/admin/fraud"],
  });

  if (isLoading) return <div className="p-6"><Skeleton className="h-96" /></div>;

  const flags = data?.flags || [];

  return (
    <div className="p-6 space-y-6">
      <h1 className="text-2xl font-bold flex items-center gap-2" data-testid="text-admin-fraud-title">
        <AlertTriangle className="h-6 w-6 text-destructive" />
        Fraud Flags
      </h1>

      <Card data-testid="card-fraud-flags">
        <CardContent className="p-0">
          {flags.length === 0 ? (
            <p className="p-6 text-muted-foreground">No fraud flags detected.</p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Type</TableHead>
                  <TableHead>Reason</TableHead>
                  <TableHead>User ID</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Date</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {flags.map((f: any) => (
                  <TableRow key={f.id} data-testid={`row-fraud-${f.id}`}>
                    <TableCell>
                      <Badge variant="destructive">{f.flagType}</Badge>
                    </TableCell>
                    <TableCell className="max-w-md">{f.reason}</TableCell>
                    <TableCell>{f.userId || "—"}</TableCell>
                    <TableCell>
                      <Badge variant={f.resolved ? "default" : "secondary"}>
                        {f.resolved ? "Resolved" : "Open"}
                      </Badge>
                    </TableCell>
                    <TableCell>{new Date(f.createdAt).toLocaleDateString()}</TableCell>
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
