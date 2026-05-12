import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import StatusBadge from "@/components/StatusBadge";
import { MapPin, Calendar, Users } from "lucide-react";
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

export default function JobPostings() {
  const { role } = useAuth();
  const { employers, jobPostings, applications, loading, addJob, deleteJob, updateJobStatus, applyToJob, currentJobSeekerId } =
    useRecruitment();

  const [newJob, setNewJob] = useState({
    employerId: String(employers[0]?.id ?? 1),
    jobTitle: "",
    description: "",
    location: "",
    closingDate: "",
  });
  const [actionError, setActionError] = useState<string | null>(null);
  const [statusFilter, setStatusFilter] = useState<"all" | "open" | "closed">("all");
  const [companyFilter, setCompanyFilter] = useState("");

  const isAdmin = role === "admin";

  const handleAddJob = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newJob.jobTitle || !newJob.description || !newJob.location || !newJob.closingDate) return;

    setActionError(null);
    const result = await addJob({
      employerId: Number(newJob.employerId),
      jobTitle: newJob.jobTitle,
      description: newJob.description,
      location: newJob.location,
      closingDate: newJob.closingDate,
    });
    if (!result.ok) {
      setActionError(result.message ?? "Could not add job.");
      return;
    }

    setNewJob({
      employerId: String(employers[0]?.id ?? 1),
      jobTitle: "",
      description: "",
      location: "",
      closingDate: "",
    });
  };

  const handleApply = async (jobId: number) => {
    setActionError(null);
    const result = await applyToJob(jobId);
    if (!result.ok) {
      setActionError(result.message ?? "Could not complete application.");
    }
  };

  if (loading) {
    return <div className="text-sm text-muted-foreground">Loading job postings...</div>;
  }

  const filteredJobs = jobPostings.filter((job) => {
    const employer = employers.find((e) => e.id === job.employerId);
    const matchesStatus = statusFilter === "all" ? true : job.status === statusFilter;
    const matchesCompany = companyFilter.trim()
      ? (employer?.companyName ?? "").toLowerCase().includes(companyFilter.toLowerCase())
      : true;
    return matchesStatus && matchesCompany;
  });

  const postingReportRows = filteredJobs.map((job) => {
    const employer = employers.find((e) => e.id === job.employerId);
    const appCount = applications.filter((a) => a.jobId === job.id).length;
    return {
      id: job.id,
      company: employer?.companyName ?? "Unknown",
      title: job.jobTitle,
      location: job.location,
      closing_date: job.closingDate,
      status: job.status,
      applicants: appCount,
    };
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Job Postings</h1>
        <p className="text-sm text-muted-foreground mt-1">{jobPostings.length} total vacancies</p>
      </div>

      {isAdmin && (
        <Card>
          <CardContent className="p-5">
            <h2 className="font-semibold text-card-foreground mb-4">Add New Job</h2>
            <form onSubmit={handleAddJob} className="grid sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="employer">Employer</Label>
                <Select
                  value={newJob.employerId}
                  onValueChange={(value) => setNewJob((prev) => ({ ...prev, employerId: value }))}
                >
                  <SelectTrigger id="employer">
                    <SelectValue placeholder="Select employer" />
                  </SelectTrigger>
                  <SelectContent>
                    {employers.map((employer) => (
                      <SelectItem key={employer.id} value={String(employer.id)}>
                        {employer.companyName}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="job-title">Job Title</Label>
                <Input
                  id="job-title"
                  value={newJob.jobTitle}
                  onChange={(e) => setNewJob((prev) => ({ ...prev, jobTitle: e.target.value }))}
                  placeholder="e.g. Frontend Developer"
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="location">Location</Label>
                <Input
                  id="location"
                  value={newJob.location}
                  onChange={(e) => setNewJob((prev) => ({ ...prev, location: e.target.value }))}
                  placeholder="e.g. Johannesburg"
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="closing-date">Closing Date</Label>
                <Input
                  id="closing-date"
                  type="date"
                  value={newJob.closingDate}
                  onChange={(e) => setNewJob((prev) => ({ ...prev, closingDate: e.target.value }))}
                  required
                />
              </div>
              <div className="sm:col-span-2 space-y-2">
                <Label htmlFor="description">Description</Label>
                <Input
                  id="description"
                  value={newJob.description}
                  onChange={(e) => setNewJob((prev) => ({ ...prev, description: e.target.value }))}
                  placeholder="Brief role description"
                  required
                />
              </div>
              <div className="sm:col-span-2">
                <Button type="submit">Add Job</Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      {actionError && <p className="text-sm text-destructive">{actionError}</p>}

      <Card>
        <CardContent className="p-5 grid sm:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="status-filter">Status</Label>
            <Select value={statusFilter} onValueChange={(value: "all" | "open" | "closed") => setStatusFilter(value)}>
              <SelectTrigger id="status-filter">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All</SelectItem>
                <SelectItem value="open">Open</SelectItem>
                <SelectItem value="closed">Closed</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="company-filter">Company</Label>
            <Input
              id="company-filter"
              placeholder="Search company name..."
              value={companyFilter}
              onChange={(e) => setCompanyFilter(e.target.value)}
            />
          </div>
        </CardContent>
      </Card>

      <div className="grid sm:grid-cols-2 gap-4">
        {filteredJobs.map(job => {
          const employer = employers.find(e => e.id === job.employerId);
          const appCount = applications.filter(a => a.jobId === job.id).length;
          const alreadyApplied = applications.some(
            (application) => application.jobId === job.id && application.jobSeekerId === currentJobSeekerId,
          );
          return (
            <Card key={job.id} className="hover:shadow-md transition-shadow">
              <CardContent className="p-5">
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <h3 className="font-semibold text-card-foreground">{job.jobTitle}</h3>
                    <p className="text-sm text-muted-foreground">{employer?.companyName}</p>
                  </div>
                  <StatusBadge status={job.status} />
                </div>
                <p className="text-sm text-muted-foreground mb-4 line-clamp-2">{job.description}</p>
                <div className="flex flex-wrap items-center gap-4 text-xs text-muted-foreground">
                  <span className="flex items-center gap-1"><MapPin className="w-3.5 h-3.5" />{job.location}</span>
                  <span className="flex items-center gap-1"><Calendar className="w-3.5 h-3.5" />Closes {job.closingDate}</span>
                  <span className="flex items-center gap-1"><Users className="w-3.5 h-3.5" />{appCount} applicant{appCount !== 1 ? "s" : ""}</span>
                </div>
                <div className="mt-4 flex flex-wrap gap-2">
                  {isAdmin ? (
                    <>
                      <Select
                        value={job.status}
                        onValueChange={async (value: "open" | "closed") => {
                          await updateJobStatus(job.id, value);
                        }}
                      >
                        <SelectTrigger className="w-[130px]">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="open">Open</SelectItem>
                          <SelectItem value="closed">Closed</SelectItem>
                        </SelectContent>
                      </Select>
                      <Button variant="destructive" onClick={async () => {
                        await deleteJob(job.id);
                      }}>
                        Delete Job
                      </Button>
                    </>
                  ) : (
                    <Button
                      disabled={job.status !== "open" || alreadyApplied}
                      onClick={async () => {
                        await handleApply(job.id);
                      }}
                    >
                      {alreadyApplied ? "Applied" : job.status === "open" ? "Apply" : "Closed"}
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      <div className="pt-2">
        <Button onClick={() => downloadCsv("job-postings-report.csv", postingReportRows)}>
          Download Job Postings Report
        </Button>
      </div>
    </div>
  );
}
