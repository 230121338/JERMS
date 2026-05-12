import { Card, CardContent } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import StatusBadge from "@/components/StatusBadge";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useAuth } from "@/contexts/AuthContext";
import { useRecruitment } from "@/contexts/RecruitmentContext";

function downloadCsv(filename: string, rows: Array<Record<string, string | number>>) {
  if (!rows.length) return;
  const headers = Object.keys(rows[0]);
  const csv = [
    headers.join(","),
    ...rows.map((row) => headers.map((h) => `"${String(row[h] ?? "").replace(/"/g, '""')}"`).join(",")),
  ].join("\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = filename;
  link.click();
  URL.revokeObjectURL(link.href);
}

export default function Applications() {
  const { role } = useAuth();
  const { employers, jobSeekers, applications, jobPostings, loading, currentJobSeekerId, updateApplicationStatus, deleteApplication } =
    useRecruitment();
  const isAdmin = role === "admin";
  const visibleApplications = isAdmin
    ? applications
    : applications.filter((application) => application.jobSeekerId === currentJobSeekerId);
  const applicationReportRows = visibleApplications.map((app) => {
    const seeker = jobSeekers.find((s) => s.id === app.jobSeekerId);
    const job = jobPostings.find((j) => j.id === app.jobId);
    const employer = employers.find((e) => e.id === job?.employerId);
    return {
      id: app.id,
      applicant: seeker ? `${seeker.name} ${seeker.surname}` : "Unknown",
      company: employer?.companyName ?? "Unknown",
      position: job?.jobTitle ?? "Unknown",
      date: app.applicationDate,
      status: app.status,
    };
  });

  if (loading) {
    return <div className="text-sm text-muted-foreground">Loading applications...</div>;
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Applications</h1>
        <p className="text-sm text-muted-foreground mt-1">
          {isAdmin ? "Track and manage all job applications" : "Track only your applications"}
        </p>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {(["pending", "shortlisted", "accepted", "rejected"] as const).map(status => (
          <Card key={status} className="stat-card-gradient">
            <CardContent className="p-4 text-center">
              <p className="text-2xl font-bold text-card-foreground">
                {visibleApplications.filter(a => a.status === status).length}
              </p>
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
                  <TableHead>Applicant</TableHead>
                  <TableHead>Position</TableHead>
                  <TableHead>Employer</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {visibleApplications.map(app => {
                  const seeker = jobSeekers.find(s => s.id === app.jobSeekerId);
                  const job = jobPostings.find(j => j.id === app.jobId);
                  const employer = employers.find(e => e.id === job?.employerId);
                  return (
                    <TableRow key={app.id}>
                      <TableCell className="font-mono text-xs">APP-{String(app.id).padStart(3, "0")}</TableCell>
                      <TableCell className="font-medium">{seeker?.name} {seeker?.surname}</TableCell>
                      <TableCell className="text-sm">{job?.jobTitle}</TableCell>
                      <TableCell className="text-sm text-muted-foreground">{employer?.companyName}</TableCell>
                      <TableCell className="text-sm text-muted-foreground">{app.applicationDate}</TableCell>
                      <TableCell>
                        {isAdmin ? (
                          <Select
                            value={app.status}
                            onValueChange={async (value: "pending" | "shortlisted" | "accepted" | "rejected") => {
                              await updateApplicationStatus(app.id, value);
                            }}
                          >
                            <SelectTrigger className="w-[140px]">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="pending">Pending</SelectItem>
                              <SelectItem value="shortlisted">Shortlisted</SelectItem>
                              <SelectItem value="accepted">Accepted</SelectItem>
                              <SelectItem value="rejected">Rejected</SelectItem>
                            </SelectContent>
                          </Select>
                        ) : (
                          <StatusBadge status={app.status} />
                        )}
                      </TableCell>
                      <TableCell>
                        <Button variant="outline" size="sm" onClick={async () => {
                          await deleteApplication(app.id);
                        }}>
                          Delete
                        </Button>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      <div className="pt-2">
        <Button onClick={() => downloadCsv("applications-report.csv", applicationReportRows)}>
          Download Applications Report
        </Button>
      </div>
    </div>
  );
}
