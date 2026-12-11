export type UserRole = 'candidate' | 'company' | 'admin';
export type CompanySubRole = 'Owner' | 'Recruiter' | 'Hiring Manager' | 'Interviewer';
export type AccountStatus = 'active' | 'suspended';

export interface UserAccount {
  id: string;
  name: string;
  email: string;
  passwordHash: string;
  role: UserRole;
  status: AccountStatus;
  companyId?: string;
  companySubRole?: CompanySubRole;
  avatar?: string;
  createdAt: string;
  lastLoginAt: string;
}

export interface EducationItem {
  id: string;
  institution: string;
  degree: string;
  field: string;
  startYear: string;
  endYear: string;
  grade?: string;
}

export interface ExperienceItem {
  id: string;
  company: string;
  role: string;
  startDate: string;
  endDate: string;
  current: boolean;
  description: string;
}

export interface ProjectItem {
  id: string;
  title: string;
  description: string;
  techStack: string[];
  link?: string;
}

export interface CandidateProfile {
  userId: string;
  headline: string;
  phone: string;
  location: string;
  dateOfBirth?: string;
  gender?: string;
  avatarUrl?: string;
  bannerUrl?: string;
  bio: string;
  skills: string[];
  softSkills?: string[];
  hobbies?: string[];
  languages?: string[];
  education: EducationItem[];
  experience: ExperienceItem[];
  projects: ProjectItem[];
  certifications: string[];
  achievements: string[];
  portfolioUrl: string;
  githubUrl: string;
  linkedinUrl: string;
  visibility: 'public' | 'recruiters' | 'private';
  notificationPrefs: {
    applicationUpdates: boolean;
    jobAlerts: boolean;
    interviewReminders: boolean;
    recruiterMessages: boolean;
    codingReminders: boolean;
  };
  codingStreak: number;
  codingSolved: number;
  updatedAt: string;
}

export type ResumeTemplateId = 'Professional' | 'Editorial' | 'Modern' | 'Minimal' | 'ATS-Friendly';

export interface GeneratedResumeContent {
  fullName: string;
  email: string;
  phone: string;
  location: string;
  headline: string;
  summary: string;
  skills: string[];
  softSkills?: string[];
  hobbies?: string[];
  languages?: string[];
  education: EducationItem[];
  experience: ExperienceItem[];
  projects: ProjectItem[];
  certifications: string[];
  achievements: string[];
  links: {
    portfolio?: string;
    linkedin?: string;
    github?: string;
  };
  hiddenSections?: string[];
}

export interface ResumeDoc {
  id: string;
  candidateId: string;
  title: string;
  template: ResumeTemplateId;
  isDefault: boolean;
  summary: string;
  skills: string[];
  experienceCount: number;
  educationCount: number;
  version?: number;
  content?: GeneratedResumeContent;
  updatedAt: string;
}

export type CompanyVerificationStatus = 'verified' | 'pending' | 'rejected' | 'info_requested';

export interface CompanyProfile {
  id: string;
  name: string;
  logoUrl?: string;
  tagline: string;
  description: string;
  website: string;
  industry: string;
  size: string;
  locations: string[];
  contactEmail: string;
  contactPhone: string;
  registrationNumber: string;
  verificationDocs: string[];
  verificationStatus: CompanyVerificationStatus;
  verificationNotes?: string;
  subscriptionPlanId: string;
  createdAt: string;
}

export interface CompanyMember {
  id: string;
  companyId: string;
  userId: string;
  name: string;
  email: string;
  subRole: CompanySubRole;
  status: 'active' | 'inactive';
  invitedAt: string;
}

export type JobStatus = 'draft' | 'pending_approval' | 'published' | 'paused' | 'closed' | 'rejected' | 'archived';

export interface JobPosting {
  id: string;
  companyId: string;
  companyName: string;
  title: string;
  category: 'Engineering' | 'Design' | 'Product' | 'Data' | 'Marketing' | 'Operations';
  employmentType: 'Full-time' | 'Internship' | 'Contract' | 'Part-time';
  location: string;
  workMode: 'Remote' | 'Hybrid' | 'On-site';
  salaryOrStipend: string;
  experience: string;
  eligibility: string;
  qualifications: string;
  description: string;
  responsibilities: string[];
  skills: string[];
  vacancies: number;
  deadline: string;
  status: JobStatus;
  moderationNote?: string;
  reportedCount?: number;
  createdAt: string;
  updatedAt: string;
}

export type ApplicationStatus =
  | 'Applied'
  | 'Under Review'
  | 'Shortlisted'
  | 'Interview Scheduled'
  | 'Interview Completed'
  | 'Selected'
  | 'Offer'
  | 'Hired'
  | 'Rejected'
  | 'Withdrawn';

export interface ApplicationStatusHistory {
  status: ApplicationStatus;
  changedBy: string;
  note?: string;
  timestamp: string;
}

export interface ApplicationRecord {
  id: string;
  jobId: string;
  jobTitle: string;
  companyId: string;
  companyName: string;
  candidateId: string;
  candidateName: string;
  candidateEmail: string;
  resumeId: string;
  resumeTitle: string;
  resumeSnapshotSummary: string;
  coverNote: string;
  status: ApplicationStatus;
  history: ApplicationStatusHistory[];
  appliedAt: string;
  updatedAt: string;
}

export interface InterviewFeedback {
  id: string;
  interviewerId: string;
  interviewerName: string;
  rating: number; // 1-5
  recommendation: 'Strong Hire' | 'Hire' | 'Hold' | 'No Hire';
  comments: string;
  submittedAt: string;
}

export interface InterviewRecord {
  id: string;
  applicationId: string;
  jobId: string;
  jobTitle: string;
  companyId: string;
  companyName: string;
  candidateId: string;
  candidateName: string;
  interviewType: 'Technical' | 'System Design' | 'HR / Culture' | 'Final Panel';
  scheduledDate: string;
  scheduledTime: string;
  meetingLink: string;
  interviewerIds: string[];
  interviewerNames: string[];
  status: 'Scheduled' | 'Completed' | 'Cancelled';
  feedback: InterviewFeedback[];
}

export interface OfferRecord {
  id: string;
  applicationId: string;
  jobId: string;
  jobTitle: string;
  companyId: string;
  companyName: string;
  candidateId: string;
  candidateName: string;
  compensation: string;
  joiningDate: string;
  status: 'Pending' | 'Accepted' | 'Declined';
  createdAt: string;
}

export interface ChatMessage {
  id: string;
  senderId: string;
  senderName: string;
  senderRole: UserRole;
  text: string;
  attachmentName?: string;
  timestamp: string;
}

export interface MessageThread {
  id: string;
  participantIds: string[];
  candidateId: string;
  candidateName: string;
  companyId: string;
  companyName: string;
  jobTitle?: string;
  unreadForCandidate: number;
  unreadForCompany: number;
  messages: ChatMessage[];
  updatedAt: string;
}

export interface NotificationItem {
  id: string;
  userId: string;
  type: 'application' | 'job_alert' | 'interview' | 'message' | 'coding' | 'system';
  title: string;
  body: string;
  linkPage: string;
  read: boolean;
  createdAt: string;
}

export interface AssessmentItem {
  id: string;
  title: string;
  category: 'DSA' | 'Frontend' | 'Backend' | 'System Design' | 'SQL';
  difficulty: 'Easy' | 'Medium' | 'Hard';
  durationMinutes: number;
  isProblemOfTheDay?: boolean;
  prompt: string;
  starterCode: string;
  active: boolean;
  createdAt: string;
}

export interface CodingSubmission {
  id: string;
  assessmentId: string;
  assessmentTitle: string;
  candidateId: string;
  candidateName: string;
  language: 'TypeScript' | 'Python' | 'Java' | 'C++';
  code: string;
  score: number;
  status: 'Passed' | 'Partial' | 'Failed';
  submittedAt: string;
}

export interface ExternalConnection {
  id: string;
  candidateId: string;
  provider: 'GitHub' | 'LinkedIn' | 'LeetCode';
  username: string;
  profileUrl: string;
  connected: boolean;
  statsSummary: string;
  lastSyncedAt: string;
}

export interface SubscriptionPlan {
  id: string;
  name: string;
  priceMonthly: number;
  jobLimit: number;
  teamLimit: number;
  features: string[];
}

export interface PaymentRecord {
  id: string;
  companyId: string;
  companyName: string;
  planId: string;
  planName: string;
  amount: number;
  status: 'Paid' | 'Refunded' | 'Pending';
  invoiceNumber: string;
  paidAt: string;
}

export interface SupportTicket {
  id: string;
  userId: string;
  userName: string;
  userRole: UserRole;
  subject: string;
  description: string;
  status: 'Open' | 'In Progress' | 'Resolved';
  createdAt: string;
}

export interface AnnouncementItem {
  id: string;
  title: string;
  message: string;
  targetRole: 'all' | UserRole;
  createdBy: string;
  createdAt: string;
}

export interface AuditLogEntry {
  id: string;
  actorId: string;
  actorName: string;
  actorRole: UserRole;
  action: string;
  targetType: string;
  targetId: string;
  details: string;
  timestamp: string;
}
