import { Users, Briefcase, FileText, GraduationCap, TrendingUp, Building2 } from "lucide-react";
import StatCard from "@/components/StatCard";
import StatusBadge from "@/components/StatusBadge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useRecruitment } from "@/contexts/RecruitmentContext";

export default function Dashboard() {
  const { loading, jobSeekers, employers, jobPostings, applications, trainingPrograms, enrollments } = useRecruitment();
  const openJobs = jobPostings.filter(j => j.status === "open").length;
  const pendingApps = applications.filter(a => a.status === "pending").length;
  const placementRate = applications.length
    ? Math.round((applications.filter(a => a.status === "accepted").length / applications.length) * 100)
    : 0;

  if (loading) {
    return <div className="text-sm text-muted-foreground">Loading dashboard...</div>;
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Dashboard</h1>
        <p className="text-sm text-muted-foreground mt-1">Economic resilience overview and key indicators</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        <StatCard title="Job Seekers" value={jobSeekers.length} subtitle="Registered profiles" icon={Users} trend={{ value: "12% this month", positive: true }} />
        <StatCard title="Open Vacancies" value={openJobs} subtitle={`${jobPostings.length} total postings`} icon={Briefcase} trend={{ value: "3 new this week", positive: true }} />
        <StatCard title="Applications" value={applications.length} subtitle={`${pendingApps} pending review`} icon={FileText} />
        <StatCard title="Placement Rate" value={`${placementRate}%`} subtitle="Accepted / Total" icon={TrendingUp} trend={{ value: "5% improvement", positive: true }} />
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Recent Applications */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base font-semibold">Recent Applications</CardTitle>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="text-xs">Applicant</TableHead>
                  <TableHead className="text-xs">Position</TableHead>
                  <TableHead className="text-xs">Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {applications.slice(0, 5).map(app => {
                  const seeker = jobSeekers.find(s => s.id === app.jobSeekerId);
                  const job = jobPostings.find(j => j.id === app.jobId);
                  return (
                    <TableRow key={app.id}>
                      <TableCell className="text-sm font-medium">{seeker?.name} {seeker?.surname}</TableCell>
                      <TableCell className="text-sm text-muted-foreground">{job?.jobTitle}</TableCell>
                      <TableCell><StatusBadge status={app.status} /></TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        {/* Training & Enrollment Overview */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base font-semibold">Training Programs</CardTitle>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="text-xs">Program</TableHead>
                  <TableHead className="text-xs">Provider</TableHead>
                  <TableHead className="text-xs">Enrolled</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {trainingPrograms.map(prog => {
                  const enrolled = enrollments.filter(e => e.programId === prog.id).length;
                  return (
                    <TableRow key={prog.id}>
                      <TableCell className="text-sm font-medium">{prog.programName}</TableCell>
                      <TableCell className="text-sm text-muted-foreground">{prog.providerName}</TableCell>
                      <TableCell className="text-sm">{enrolled}</TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>

      {/* Quick Stats Row */}
      <div className="grid sm:grid-cols-3 gap-4">
        <StatCard title="Employers" value={employers.length} subtitle="Registered companies" icon={Building2} />
        <StatCard title="Training Programs" value={trainingPrograms.length} subtitle="Available courses" icon={GraduationCap} />
        <StatCard title="Enrollments" value={enrollments.length} subtitle={`${enrollments.filter(e => e.status === "completed").length} completed`} icon={GraduationCap} />
      </div>
    </div>
  );
}
