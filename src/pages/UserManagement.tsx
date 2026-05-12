import { useMemo, useState } from "react";
import { useRecruitment } from "@/contexts/RecruitmentContext";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

export default function UserManagement() {
  const { loading, jobSeekers } = useRecruitment();
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [form, setForm] = useState({
    fullName: "",
    email: "",
    password: "",
    phone: "",
    idNumber: "",
    skills: "",
    education: "",
    role: "job_seeker" as "admin" | "job_seeker",
  });

  const nextJobSeekerId = useMemo(
    () => (jobSeekers.length ? Math.max(...jobSeekers.map((item) => item.id)) + 1 : 1),
    [jobSeekers],
  );

  const validate = () => {
    if (!form.fullName.trim() || !form.email.trim() || !form.password.trim()) {
      return "Full name, email and password are required.";
    }
    if (form.password.length < 8) return "Password must be at least 8 characters.";
    if (form.phone && !/^\d{10}$/.test(form.phone)) return "Phone must be 10 digits.";
    if (form.idNumber && !/^\d{13}$/.test(form.idNumber)) return "ID number must be 13 digits.";
    if (form.fullName.length > 80) return "Full name is too long (max 80).";
    return null;
  };

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    const validationError = validate();
    if (validationError) {
      setError(validationError);
      return;
    }

    setSubmitting(true);
    const [firstName, ...rest] = form.fullName.trim().split(" ");
    const surname = rest.join(" ") || "N/A";
    const role = form.role;

    const { error: functionError } = await supabase.functions.invoke("admin-create-user", {
      body: {
        email: form.email.trim().toLowerCase(),
        password: form.password,
        fullName: form.fullName.trim(),
        role,
      },
    });

    if (functionError) {
      setSubmitting(false);
      setError(functionError.message);
      return;
    }

    if (role === "job_seeker") {
      const { error: seekerError } = await supabase.from("job_seekers").insert({
        id: nextJobSeekerId,
        name: firstName,
        surname,
        id_number: form.idNumber || String(Date.now()).slice(-13),
        email: form.email.trim().toLowerCase(),
        phone: form.phone || "0000000000",
        skills: form.skills || "Not specified",
        education: form.education || "Not specified",
        status: "active",
      });
      if (seekerError) {
        setSubmitting(false);
        setError(seekerError.message);
        return;
      }
    }

    setSuccess("User created successfully.");
    setForm({
      fullName: "",
      email: "",
      password: "",
      phone: "",
      idNumber: "",
      skills: "",
      education: "",
      role: "job_seeker",
    });
    setSubmitting(false);
  };

  if (loading) return <div className="text-sm text-muted-foreground">Loading users...</div>;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground">User Management</h1>
        <p className="text-sm text-muted-foreground mt-1">Create system users and assign roles.</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Create New User</CardTitle>
        </CardHeader>
        <CardContent>
          <form className="grid sm:grid-cols-2 gap-4" onSubmit={onSubmit}>
            <div className="space-y-2">
              <Label htmlFor="fullName">Full Name</Label>
              <Input id="fullName" value={form.fullName} onChange={(e) => setForm((p) => ({ ...p, fullName: e.target.value }))} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input id="email" type="email" value={form.email} onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <Input id="password" type="password" minLength={8} value={form.password} onChange={(e) => setForm((p) => ({ ...p, password: e.target.value }))} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="role">Role</Label>
              <Select value={form.role} onValueChange={(value: "admin" | "job_seeker") => setForm((p) => ({ ...p, role: value }))}>
                <SelectTrigger id="role">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="admin">Admin</SelectItem>
                  <SelectItem value="job_seeker">Job Seeker</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="phone">Phone (10 digits)</Label>
              <Input id="phone" value={form.phone} onChange={(e) => setForm((p) => ({ ...p, phone: e.target.value }))} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="idNumber">ID Number (13 digits)</Label>
              <Input id="idNumber" value={form.idNumber} onChange={(e) => setForm((p) => ({ ...p, idNumber: e.target.value }))} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="skills">Skills</Label>
              <Input id="skills" value={form.skills} onChange={(e) => setForm((p) => ({ ...p, skills: e.target.value }))} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="education">Education</Label>
              <Input id="education" value={form.education} onChange={(e) => setForm((p) => ({ ...p, education: e.target.value }))} />
            </div>
            {error && <p className="sm:col-span-2 text-sm text-destructive">{error}</p>}
            {success && <p className="sm:col-span-2 text-sm text-green-600">{success}</p>}
            <div className="sm:col-span-2">
              <Button type="submit" disabled={submitting}>{submitting ? "Creating..." : "Create User"}</Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
