import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import {
  type Application,
  type Employer,
  type Enrollment,
  type JobSeeker,
  type JobPosting,
  type TrainingProgram,
} from "@/data/mockData";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";

type ApplicationStatus = Application["status"];
type JobStatus = JobPosting["status"];

interface NewJobInput {
  employerId: number;
  jobTitle: string;
  description: string;
  location: string;
  closingDate: string;
}

interface RecruitmentContextType {
  employers: Employer[];
  jobSeekers: JobSeeker[];
  jobPostings: JobPosting[];
  applications: Application[];
  trainingPrograms: TrainingProgram[];
  enrollments: Enrollment[];
  currentJobSeekerId: number | null;
  loading: boolean;
  addJob: (job: NewJobInput) => Promise<{ ok: boolean; message?: string }>;
  deleteJob: (jobId: number) => Promise<void>;
  updateJobStatus: (jobId: number, status: JobStatus) => Promise<void>;
  applyToJob: (jobId: number) => Promise<{ ok: boolean; message?: string }>;
  updateApplicationStatus: (applicationId: number, status: ApplicationStatus) => Promise<void>;
  deleteApplication: (applicationId: number) => Promise<void>;
}

const RecruitmentContext = createContext<RecruitmentContextType | undefined>(undefined);

export function RecruitmentProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [employers, setEmployers] = useState<Employer[]>([]);
  const [jobSeekers, setJobSeekers] = useState<JobSeeker[]>([]);
  const [jobPostings, setJobPostings] = useState<JobPosting[]>([]);
  const [applications, setApplications] = useState<Application[]>([]);
  const [trainingPrograms, setTrainingPrograms] = useState<TrainingProgram[]>([]);
  const [enrollments, setEnrollments] = useState<Enrollment[]>([]);

  const currentJobSeekerId = useMemo(() => {
    if (!user?.email) return null;
    const seeker = jobSeekers.find((item) => item.email.toLowerCase() === user.email?.toLowerCase());
    return seeker?.id ?? null;
  }, [user?.email]);

  const loadRecruitmentData = async () => {
    const [employersResult, seekersResult, jobsResult, applicationsResult, trainingResult, enrollmentsResult] = await Promise.all([
      supabase.from("employers").select("*").order("id", { ascending: true }),
      supabase.from("job_seekers").select("*").order("id", { ascending: true }),
      supabase.from("job_postings").select("*").order("id", { ascending: true }),
      supabase.from("applications").select("*").order("id", { ascending: true }),
      supabase.from("training_programs").select("*").order("id", { ascending: true }),
      supabase.from("enrollments").select("*").order("id", { ascending: true }),
    ]);

    if (employersResult.error || seekersResult.error || jobsResult.error || applicationsResult.error || trainingResult.error || enrollmentsResult.error) {
      console.error(
        "Failed to load recruitment data",
        employersResult.error?.message ??
          seekersResult.error?.message ??
          jobsResult.error?.message ??
          applicationsResult.error?.message ??
          trainingResult.error?.message ??
          enrollmentsResult.error?.message,
      );
      return;
    }

    const nextEmployers: Employer[] = (employersResult.data ?? []).map((row) => ({
      id: Number(row.id),
      companyName: row.company_name,
      contactPerson: row.contact_person,
      email: row.email,
      phone: row.phone,
    }));

    const nextJobSeekers: JobSeeker[] = (seekersResult.data ?? []).map((row) => ({
      id: Number(row.id),
      name: row.name,
      surname: row.surname,
      idNumber: row.id_number,
      email: row.email,
      phone: row.phone,
      skills: row.skills,
      education: row.education,
      status: row.status as JobSeeker["status"],
    }));

    const jobs: JobPosting[] = (jobsResult.data ?? []).map((row) => ({
      id: Number(row.id),
      employerId: Number(row.employer_id),
      jobTitle: row.job_title,
      description: row.description,
      location: row.location,
      closingDate: row.closing_date,
      status: row.status as JobStatus,
    }));

    const nextApplications: Application[] = (applicationsResult.data ?? []).map((row) => ({
      id: Number(row.id),
      jobId: Number(row.job_id),
      jobSeekerId: Number(row.job_seeker_id),
      applicationDate: row.application_date,
      status: row.status as ApplicationStatus,
    }));

    const nextTrainingPrograms: TrainingProgram[] = (trainingResult.data ?? []).map((row) => ({
      id: Number(row.id),
      providerName: row.provider_name,
      programName: row.program_name,
      duration: Number(row.duration),
      eligibility: row.eligibility,
    }));

    const nextEnrollments: Enrollment[] = (enrollmentsResult.data ?? []).map((row) => ({
      id: Number(row.id),
      programId: Number(row.program_id),
      jobSeekerId: Number(row.job_seeker_id),
      enrollmentDate: row.enrollment_date,
      status: row.status as Enrollment["status"],
    }));

    setEmployers(nextEmployers);
    setJobSeekers(nextJobSeekers);
    setJobPostings(jobs);
    setApplications(nextApplications);
    setTrainingPrograms(nextTrainingPrograms);
    setEnrollments(nextEnrollments);
  };

  useEffect(() => {
    loadRecruitmentData().finally(() => setLoading(false));
  }, []);

  const addJob = async (job: NewJobInput) => {
    const nextId = jobPostings.length ? Math.max(...jobPostings.map((item) => item.id)) + 1 : 1;
    const { error } = await supabase.from("job_postings").insert({
      id: nextId,
      employer_id: job.employerId,
      job_title: job.jobTitle,
      description: job.description,
      location: job.location,
      closing_date: job.closingDate,
      status: "open",
    });
    if (error) {
      return { ok: false, message: error.message };
    }
    await loadRecruitmentData();
    return { ok: true };
  };

  const deleteJob = async (jobId: number) => {
    const { error } = await supabase.from("job_postings").delete().eq("id", jobId);
    if (error) {
      console.error("Failed to delete job", error.message);
      return;
    }
    await loadRecruitmentData();
  };

  const updateJobStatus = async (jobId: number, status: JobStatus) => {
    const { error } = await supabase.from("job_postings").update({ status }).eq("id", jobId);
    if (error) {
      console.error("Failed to update job status", error.message);
      return;
    }
    await loadRecruitmentData();
  };

  const applyToJob = async (jobId: number) => {
    if (!currentJobSeekerId) {
      return { ok: false, message: "No linked job seeker profile for this account." };
    }

    const selectedJob = jobPostings.find((job) => job.id === jobId);
    if (!selectedJob || selectedJob.status !== "open") {
      return { ok: false, message: "Only open jobs can be applied for." };
    }

    const alreadyApplied = applications.some(
      (item) => item.jobId === jobId && item.jobSeekerId === currentJobSeekerId,
    );
    if (alreadyApplied) {
      return { ok: false, message: "You have already applied for this job." };
    }

    const today = new Date().toISOString().slice(0, 10);
    const nextId = applications.length ? Math.max(...applications.map((item) => item.id)) + 1 : 1;
    const { error } = await supabase.from("applications").insert({
      id: nextId,
      job_id: jobId,
      job_seeker_id: currentJobSeekerId,
      application_date: today,
      status: "pending",
    });
    if (error) {
      return { ok: false, message: error.message };
    }

    await loadRecruitmentData();
    return { ok: true };
  };

  const updateApplicationStatus = async (applicationId: number, status: ApplicationStatus) => {
    const { error } = await supabase.from("applications").update({ status }).eq("id", applicationId);
    if (error) {
      console.error("Failed to update application status", error.message);
      return;
    }
    await loadRecruitmentData();
  };

  const deleteApplication = async (applicationId: number) => {
    const { error } = await supabase.from("applications").delete().eq("id", applicationId);
    if (error) {
      console.error("Failed to delete application", error.message);
      return;
    }
    await loadRecruitmentData();
  };

  return (
    <RecruitmentContext.Provider
      value={{
        employers,
        jobSeekers,
        jobPostings,
        applications,
        trainingPrograms,
        enrollments,
        currentJobSeekerId,
        loading,
        addJob,
        deleteJob,
        updateJobStatus,
        applyToJob,
        updateApplicationStatus,
        deleteApplication,
      }}
    >
      {children}
    </RecruitmentContext.Provider>
  );
}

export function useRecruitment() {
  const context = useContext(RecruitmentContext);
  if (!context) throw new Error("useRecruitment must be used within RecruitmentProvider");
  return context;
}
