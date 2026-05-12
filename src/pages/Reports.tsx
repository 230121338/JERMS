import { useMemo, useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { useRecruitment } from "@/contexts/RecruitmentContext";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";

function startOfMonthISO() {
  const now = new Date();
  return new Date(now.getFullYear(), now.getMonth(), 1).toISOString().slice(0, 10);
}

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

export default function Reports() {
  const { role } = useAuth();
  const { loading, employers, jobSeekers, jobPostings, applications, trainingPrograms, enrollments, currentJobSeekerId } =
    useRecruitment();
  const [fromDate, setFromDate] = useState(startOfMonthISO());
  const [toDate, setToDate] = useState(new Date().toISOString().slice(0, 10));

  const scopedApplications = useMemo(() => {
    let filtered = applications.filter((item) => item.applicationDate >= fromDate && item.applicationDate <= toDate);
    if (role === "job_seeker") {
      filtered = filtered.filter((item) => item.jobSeekerId === currentJobSeekerId);
    }
    return filtered;
  }, [applications, currentJobSeekerId, fromDate, role, toDate]);

  const scopedEnrollments = useMemo(() => {
    let filtered = enrollments.filter((item) => item.enrollmentDate >= fromDate && item.enrollmentDate <= toDate);
    if (role === "job_seeker") {
      filtered = filtered.filter((item) => item.jobSeekerId === currentJobSeekerId);
    }
    return filtered;
  }, [currentJobSeekerId, enrollments, fromDate, role, toDate]);

  const summaryRows = useMemo(
    () => [{
      period_start: fromDate,
      period_end: toDate,
      job_postings: jobPostings.length,
      applications: scopedApplications.length,
      accepted: scopedApplications.filter((a) => a.status === "accepted").length,
      enrollments: scopedEnrollments.length,
    }],
    [fromDate, jobPostings.length, scopedApplications, scopedEnrollments.length, toDate],
  );

  const applicationReportRows = useMemo(
    () =>
      scopedApplications.map((item) => {
        const seeker = jobSeekers.find((s) => s.id === item.jobSeekerId);
        const job = jobPostings.find((j) => j.id === item.jobId);
        const employer = employers.find((e) => e.id === job?.employerId);
        return {
          application_id: item.id,
          date: item.applicationDate,
          applicant: seeker ? `${seeker.name} ${seeker.surname}` : "Unknown",
          employer: employer?.companyName ?? "Unknown",
          position: job?.jobTitle ?? "Unknown",
          status: item.status,
        };
      }),
    [employers, jobPostings, jobSeekers, scopedApplications],
  );

  const trainingReportRows = useMemo(
    () =>
      trainingPrograms.map((program) => {
        const related = scopedEnrollments.filter((e) => e.programId === program.id);
        return {
          program: program.programName,
          provider: program.providerName,
          enrolled: related.length,
          completed: related.filter((e) => e.status === "completed").length,
          completion_rate: related.length ? `${Math.round((related.filter((e) => e.status === "completed").length / related.length) * 100)}%` : "0%",
        };
      }),
    [scopedEnrollments, trainingPrograms],
  );

  const profileActivityRows = useMemo(
    () =>
      jobSeekers
        .filter((s) => (role === "job_seeker" ? s.id === currentJobSeekerId : true))
        .map((s) => ({
          job_seeker: `${s.name} ${s.surname}`,
          email: s.email,
          applications: scopedApplications.filter((a) => a.jobSeekerId === s.id).length,
          enrollments: scopedEnrollments.filter((e) => e.jobSeekerId === s.id).length,
          status: s.status,
        })),
    [currentJobSeekerId, jobSeekers, role, scopedApplications, scopedEnrollments],
  );

  if (loading) return <div className="text-sm text-muted-foreground">Loading reports...</div>;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Reports</h1>
        <p className="text-sm text-muted-foreground mt-1">Management and operational reporting with export options.</p>
      </div>

      <Card>
        <CardContent className="pt-6 grid sm:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="fromDate">From date</Label>
            <Input id="fromDate" type="date" value={fromDate} onChange={(e) => setFromDate(e.target.value)} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="toDate">To date</Label>
            <Input id="toDate" type="date" value={toDate} onChange={(e) => setToDate(e.target.value)} />
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-4">
        <Card>
          <CardHeader className="flex-row items-center justify-between">
            <CardTitle className="text-base">1) Summary Report</CardTitle>
            <Button size="sm" onClick={() => downloadCsv("summary-report.csv", summaryRows)}>Export CSV</Button>
          </CardHeader>
          <CardContent className="text-sm">
            <pre>{JSON.stringify(summaryRows[0], null, 2)}</pre>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex-row items-center justify-between">
            <CardTitle className="text-base">2) Applications by Employer</CardTitle>
            <Button size="sm" onClick={() => downloadCsv("applications-report.csv", applicationReportRows)}>Export CSV</Button>
          </CardHeader>
          <CardContent className="text-sm">
            <p>{applicationReportRows.length} rows</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex-row items-center justify-between">
            <CardTitle className="text-base">3) Training Outcomes</CardTitle>
            <Button size="sm" onClick={() => downloadCsv("training-report.csv", trainingReportRows)}>Export CSV</Button>
          </CardHeader>
          <CardContent className="text-sm">
            <p>{trainingReportRows.length} rows</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex-row items-center justify-between">
            <CardTitle className="text-base">4) Job Seeker Activity</CardTitle>
            <Button size="sm" onClick={() => downloadCsv("activity-report.csv", profileActivityRows)}>Export CSV</Button>
          </CardHeader>
          <CardContent className="text-sm">
            <p>{profileActivityRows.length} rows</p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
