import { Card, CardContent } from "@/components/ui/card";
import { GraduationCap, Clock, Users, CheckCircle2 } from "lucide-react";
import { useRecruitment } from "@/contexts/RecruitmentContext";

export default function Training() {
  const { loading, trainingPrograms, enrollments } = useRecruitment();

  if (loading) {
    return <div className="text-sm text-muted-foreground">Loading training programs...</div>;
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Training Programs</h1>
        <p className="text-sm text-muted-foreground mt-1">Skills development and upskilling programs</p>
      </div>

      <div className="grid sm:grid-cols-2 gap-4">
        {trainingPrograms.map(prog => {
          const progEnrollments = enrollments.filter(e => e.programId === prog.id);
          const completed = progEnrollments.filter(e => e.status === "completed").length;
          return (
            <Card key={prog.id} className="hover:shadow-md transition-shadow">
              <CardContent className="p-5">
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                    <GraduationCap className="w-5 h-5 text-primary" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="font-semibold text-card-foreground">{prog.programName}</h3>
                    <p className="text-sm text-muted-foreground">{prog.providerName}</p>
                    <p className="text-xs text-muted-foreground mt-2 line-clamp-1">Eligibility: {prog.eligibility}</p>
                    <div className="flex items-center gap-4 mt-3 text-xs text-muted-foreground">
                      <span className="flex items-center gap-1"><Clock className="w-3.5 h-3.5" />{prog.duration} weeks</span>
                      <span className="flex items-center gap-1"><Users className="w-3.5 h-3.5" />{progEnrollments.length} enrolled</span>
                      <span className="flex items-center gap-1"><CheckCircle2 className="w-3.5 h-3.5 text-success" />{completed} completed</span>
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
