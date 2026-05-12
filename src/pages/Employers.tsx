import { Card, CardContent } from "@/components/ui/card";
import { Building2 } from "lucide-react";
import { useRecruitment } from "@/contexts/RecruitmentContext";

export default function Employers() {
  const { loading, employers, jobPostings } = useRecruitment();

  if (loading) {
    return <div className="text-sm text-muted-foreground">Loading employers...</div>;
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Employers</h1>
        <p className="text-sm text-muted-foreground mt-1">{employers.length} registered companies</p>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {employers.map((emp) => {
          const jobs = jobPostings.filter((j) => j.employerId === emp.id);
          return (
            <Card key={emp.id} className="hover:shadow-md transition-shadow">
              <CardContent className="p-5">
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                    <Building2 className="w-5 h-5 text-primary" />
                  </div>
                  <div className="min-w-0">
                    <h3 className="font-semibold text-sm text-card-foreground">{emp.companyName}</h3>
                    <p className="text-xs text-muted-foreground mt-0.5">{emp.contactPerson}</p>
                    <p className="text-xs text-muted-foreground">{emp.email}</p>
                    <p className="text-xs text-muted-foreground">{emp.phone}</p>
                    <div className="mt-3 flex items-center gap-2">
                      <span className="text-xs font-medium text-primary">
                        {jobs.length} job{jobs.length !== 1 ? "s" : ""} posted
                      </span>
                      <span className="text-xs text-muted-foreground">- {jobs.filter((j) => j.status === "open").length} open</span>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
