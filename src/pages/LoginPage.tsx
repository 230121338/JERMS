import { useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { Navigate } from "react-router-dom";
import { Shield, LogIn, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { supabase } from "@/integrations/supabase/client";

const testAccounts = [
  { email: "admin@jerms.gov.za", password: "Admin123!", role: "Admin" },
  { email: "alice.mokoena@email.com", password: "Alice123!", role: "Job Seeker" },
  { email: "brian.nkosi@email.com", password: "Brian123!", role: "Job Seeker" },
  { email: "cynthia.pillay@email.com", password: "Cynthi12!", role: "Job Seeker" },
  { email: "david.smith@email.com", password: "David123!", role: "Job Seeker" },
];

export default function LoginPage() {
  const { user, role, loading, signIn } = useAuth();
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [idNumber, setIdNumber] = useState("");
  const [skills, setSkills] = useState("");
  const [education, setEducation] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [submitting, setSubmitting] = useState(false);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  if (user && role === "admin") return <Navigate to="/dashboard" replace />;
  if (user) return <Navigate to="/jobs" replace />;

  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    setSubmitting(true);
    const { error } = await signIn(email, password);
    if (error) setError(error);
    setSubmitting(false);
  };

  const handleCreateAccount = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (!fullName.trim() || !email.trim() || !password.trim() || !phone.trim() || !idNumber.trim()) {
      setError("Full name, email, password, phone, and ID number are required.");
      return;
    }
    if (password.length < 8) {
      setError("Password must be at least 8 characters.");
      return;
    }
    if (!/^\d{10}$/.test(phone)) {
      setError("Phone must be 10 digits.");
      return;
    }
    if (!/^\d{13}$/.test(idNumber)) {
      setError("ID number must be exactly 13 digits.");
      return;
    }
    if (fullName.trim().length > 80) {
      setError("Full name is too long (max 80 characters).");
      return;
    }

    setSubmitting(true);
    const normalizedEmail = email.trim().toLowerCase();
    const { error: signUpError } = await supabase.auth.signUp({
      email: normalizedEmail,
      password,
      options: {
        data: {
          full_name: fullName.trim(),
          app_role: "job_seeker",
        },
      },
    });

    if (signUpError) {
      setError(signUpError.message);
      setSubmitting(false);
      return;
    }

    const { error: signInError } = await signIn(normalizedEmail, password);
    if (signInError) {
      setSuccess("Account created. Sign in with your new credentials.");
      setMode("signin");
      setSubmitting(false);
      return;
    }

    const { data: latest } = await supabase
      .from("job_seekers")
      .select("id")
      .order("id", { ascending: false })
      .limit(1)
      .maybeSingle();
    const nextId = (latest?.id ?? 0) + 1;
    const [name, ...rest] = fullName.trim().split(" ");
    const surname = rest.join(" ") || "N/A";
    await supabase.from("job_seekers").insert({
      id: nextId,
      name,
      surname,
      id_number: idNumber.trim(),
      email: normalizedEmail,
      phone: phone.trim(),
      skills: skills.trim() || "Not specified",
      education: education.trim() || "Not specified",
      status: "active",
    });

    setSuccess("Account created and signed in.");
    setSubmitting(false);
  };

  const fillCredentials = (nextEmail: string, nextPassword: string) => {
    setEmail(nextEmail);
    setPassword(nextPassword);
    setError("");
    setSuccess("");
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-background p-4">
      <div className="w-full max-w-md space-y-6">
        <div className="text-center space-y-2">
          <div className="w-16 h-16 rounded-2xl hero-gradient flex items-center justify-center mx-auto">
            <Shield className="w-8 h-8 text-primary-foreground" />
          </div>
          <h1 className="text-2xl font-bold text-foreground tracking-tight">JERMS</h1>
          <p className="text-sm text-muted-foreground">Jobs & Economic Resilience Management System</p>
        </div>

        <div className="grid grid-cols-2 rounded-lg border p-1">
          <Button type="button" variant={mode === "signin" ? "default" : "ghost"} onClick={() => setMode("signin")}>
            Sign In
          </Button>
          <Button type="button" variant={mode === "signup" ? "default" : "ghost"} onClick={() => setMode("signup")}>
            Create Account
          </Button>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="text-lg">{mode === "signin" ? "Sign In" : "Create Account"}</CardTitle>
            <CardDescription>
              {mode === "signin" ? "Enter your credentials to access the system" : "Create a new job seeker account"}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={mode === "signin" ? handleSignIn : handleCreateAccount} className="space-y-4">
              {mode === "signup" && (
                <>
                  <div className="space-y-2">
                    <Label htmlFor="fullName">Full Name</Label>
                    <Input id="fullName" value={fullName} onChange={(e) => setFullName(e.target.value)} required />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="phone">Phone (10 digits)</Label>
                    <Input id="phone" value={phone} onChange={(e) => setPhone(e.target.value)} required />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="idNumber">ID Number (13 digits)</Label>
                    <Input id="idNumber" value={idNumber} onChange={(e) => setIdNumber(e.target.value)} required />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="skills">Skills</Label>
                    <Input id="skills" value={skills} onChange={(e) => setSkills(e.target.value)} />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="education">Education</Label>
                    <Input id="education" value={education} onChange={(e) => setEducation(e.target.value)} />
                  </div>
                </>
              )}

              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
              </div>
              <div className="space-y-2">
                <Label htmlFor="password">Password</Label>
                <Input
                  id="password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="********"
                  required
                  minLength={8}
                />
              </div>
              {error && <p className="text-sm text-destructive">{error}</p>}
              {success && <p className="text-sm text-green-600">{success}</p>}
              <Button type="submit" className="w-full" disabled={submitting}>
                {submitting ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <LogIn className="w-4 h-4 mr-2" />}
                {mode === "signin" ? "Sign In" : "Create Account"}
              </Button>
            </form>
          </CardContent>
        </Card>

        {mode === "signin" && (
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm">Quick Login (Test Accounts)</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              {testAccounts.map((acc) => (
                <button
                  key={acc.email}
                  onClick={() => fillCredentials(acc.email, acc.password)}
                  className="w-full text-left px-3 py-2 rounded-lg border border-border hover:bg-accent transition-colors text-sm flex justify-between items-center"
                >
                  <span className="text-foreground truncate">{acc.email}</span>
                  <span
                    className={`text-xs px-2 py-0.5 rounded-full ${
                      acc.role === "Admin" ? "bg-primary/10 text-primary" : "bg-secondary text-secondary-foreground"
                    }`}
                  >
                    {acc.role}
                  </span>
                </button>
              ))}
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
