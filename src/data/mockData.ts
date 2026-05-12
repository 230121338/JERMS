export interface JobSeeker {
  id: number;
  name: string;
  surname: string;
  idNumber: string;
  email: string;
  phone: string;
  skills: string;
  education: string;
  status: "active" | "inactive";
}

export interface Employer {
  id: number;
  companyName: string;
  contactPerson: string;
  email: string;
  phone: string;
}

export interface JobPosting {
  id: number;
  employerId: number;
  jobTitle: string;
  description: string;
  location: string;
  closingDate: string;
  status: "open" | "closed";
}

export interface Application {
  id: number;
  jobId: number;
  jobSeekerId: number;
  applicationDate: string;
  status: "pending" | "shortlisted" | "accepted" | "rejected";
}

export interface TrainingProgram {
  id: number;
  providerName: string;
  programName: string;
  duration: number;
  eligibility: string;
}

export interface Enrollment {
  id: number;
  programId: number;
  jobSeekerId: number;
  enrollmentDate: string;
  status: "pending" | "confirmed" | "completed" | "declined";
}

export const jobSeekers: JobSeeker[] = [
  { id: 1, name: "Alice", surname: "Mokoena", idNumber: "9001011234089", email: "alice.mokoena@email.com", phone: "0821111111", skills: "Java, SQL, HTML", education: "BSc Computer Science", status: "active" },
  { id: 2, name: "Brian", surname: "Nkosi", idNumber: "8805055674089", email: "brian.nkosi@email.com", phone: "0832222222", skills: "Project Management, MS Office", education: "MBA", status: "active" },
  { id: 3, name: "Cynthia", surname: "Pillay", idNumber: "9207073456089", email: "cynthia.pillay@email.com", phone: "0843333333", skills: "Python, Data Analysis", education: "MSc Statistics", status: "active" },
  { id: 4, name: "David", surname: "Smith", idNumber: "9509097890089", email: "david.smith@email.com", phone: "0854444444", skills: "Networking, Security", education: "Diploma IT", status: "active" },
  { id: 5, name: "Emily", surname: "Naidoo", idNumber: "8703034567089", email: "emily.naidoo@email.com", phone: "0865555555", skills: "Teaching, Curriculum Design", education: "BEd Education", status: "inactive" },
];

export const employers: Employer[] = [
  { id: 1, companyName: "TechVentures SA", contactPerson: "John Mahlangu", email: "hr@techventures.co.za", phone: "0117778888" },
  { id: 2, companyName: "GreenBuild Construction", contactPerson: "Sarah Botha", email: "recruit@greenbuild.co.za", phone: "0128889999" },
  { id: 3, companyName: "DataPulse Analytics", contactPerson: "Raj Patel", email: "jobs@datapulse.co.za", phone: "0219991111" },
];

export const jobPostings: JobPosting[] = [
  { id: 1, employerId: 1, jobTitle: "Junior Java Developer", description: "Develop and maintain Java-based applications", location: "Johannesburg", closingDate: "2026-05-15", status: "open" },
  { id: 2, employerId: 1, jobTitle: "IT Support Technician", description: "Provide technical support and maintain network infrastructure", location: "Pretoria", closingDate: "2026-04-30", status: "open" },
  { id: 3, employerId: 2, jobTitle: "Project Coordinator", description: "Coordinate construction project activities and reporting", location: "Durban", closingDate: "2026-04-20", status: "open" },
  { id: 4, employerId: 3, jobTitle: "Data Analyst Intern", description: "Assist with data collection, cleaning and analysis", location: "Cape Town", closingDate: "2026-03-30", status: "closed" },
];

export const applications: Application[] = [
  { id: 1, jobId: 1, jobSeekerId: 1, applicationDate: "2026-03-10", status: "shortlisted" },
  { id: 2, jobId: 1, jobSeekerId: 3, applicationDate: "2026-03-12", status: "pending" },
  { id: 3, jobId: 3, jobSeekerId: 2, applicationDate: "2026-03-15", status: "accepted" },
  { id: 4, jobId: 4, jobSeekerId: 3, applicationDate: "2026-03-08", status: "rejected" },
  { id: 5, jobId: 2, jobSeekerId: 4, applicationDate: "2026-03-20", status: "pending" },
];

export const trainingPrograms: TrainingProgram[] = [
  { id: 1, providerName: "Digital Skills Academy", programName: "Full Stack Web Development", duration: 12, eligibility: "Grade 12 with Mathematics" },
  { id: 2, providerName: "SA Business Institute", programName: "Project Management Fundamentals", duration: 6, eligibility: "Any tertiary qualification" },
  { id: 3, providerName: "CyberShield Training", programName: "Cybersecurity Essentials", duration: 8, eligibility: "IT background preferred" },
  { id: 4, providerName: "GreenTech Academy", programName: "Renewable Energy Technician", duration: 10, eligibility: "Grade 12 with Physical Science" },
];

export const enrollments: Enrollment[] = [
  { id: 1, programId: 1, jobSeekerId: 1, enrollmentDate: "2026-03-01", status: "confirmed" },
  { id: 2, programId: 2, jobSeekerId: 2, enrollmentDate: "2026-03-05", status: "completed" },
  { id: 3, programId: 3, jobSeekerId: 4, enrollmentDate: "2026-03-10", status: "pending" },
  { id: 4, programId: 4, jobSeekerId: 5, enrollmentDate: "2026-03-12", status: "declined" },
];
