import { Badge } from "@/components/ui/badge";

const statusStyles: Record<string, string> = {
  active: "bg-success/15 text-success border-success/20",
  inactive: "bg-muted text-muted-foreground border-muted",
  open: "bg-success/15 text-success border-success/20",
  closed: "bg-destructive/15 text-destructive border-destructive/20",
  pending: "bg-warning/15 text-warning border-warning/20",
  shortlisted: "bg-info/15 text-info border-info/20",
  accepted: "bg-success/15 text-success border-success/20",
  rejected: "bg-destructive/15 text-destructive border-destructive/20",
  confirmed: "bg-success/15 text-success border-success/20",
  completed: "bg-primary/15 text-primary border-primary/20",
  declined: "bg-destructive/15 text-destructive border-destructive/20",
};

export default function StatusBadge({ status }: { status: string }) {
  return (
    <Badge variant="outline" className={`capitalize text-xs font-medium ${statusStyles[status] || ""}`}>
      {status}
    </Badge>
  );
}
