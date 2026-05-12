import { Card, CardContent } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import StatusBadge from "@/components/StatusBadge";
import { useRecruitment } from "@/contexts/RecruitmentContext";

export default function Enrollments() {
  const { loading, enrollments, jobSeekers, trainingPrograms } = useRecruitment();

  if (loading) {
    return <div className="text-sm text-muted-foreground">Loading enrollments...</div>;
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Enrollments</h1>
        <p className="text-sm text-muted-foreground mt-1">Skills program enrollment tracking</p>
      </div>

      {/* Summary */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {(["pending", "confirmed", "completed", "declined"] as const).map(status => (
          <Card key={status} className="stat-card-gradient">
            <CardContent className="p-4 text-center">
              <p className="text-2xl font-bold text-card-foreground">{enrollments.filter(e => e.status === status).length}</p>
              <p className="text-xs text-muted-foreground capitalize mt-1">{status}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>ID</TableHead>
                  <TableHead>Job Seeker</TableHead>
                  <TableHead>Program</TableHead>
                  <TableHead>Provider</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead>Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {enrollments.map(enr => {
                  const seeker = jobSeekers.find(s => s.id === enr.jobSeekerId);
                  const program = trainingPrograms.find(p => p.id === enr.programId);
                  return (
                    <TableRow key={enr.id}>
                      <TableCell className="font-mono text-xs">ENR-{String(enr.id).padStart(3, "0")}</TableCell>
                      <TableCell className="font-medium">{seeker?.name} {seeker?.surname}</TableCell>
                      <TableCell className="text-sm">{program?.programName}</TableCell>
                      <TableCell className="text-sm text-muted-foreground">{program?.providerName}</TableCell>
                      <TableCell className="text-sm text-muted-foreground">{enr.enrollmentDate}</TableCell>
                      <TableCell><StatusBadge status={enr.status} /></TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
