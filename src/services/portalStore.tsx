import React, { createContext, useContext, useEffect, useMemo, useRef, useState } from 'react';
import {
  AccountStatus,
  AnnouncementItem,
  ApplicationRecord,
  ApplicationStatus,
  AssessmentItem,
  AuditLogEntry,
  CandidateProfile,
  CodingSubmission,
  CompanyMember,
  CompanyProfile,
  CompanySubRole,
  CompanyVerificationStatus,
  ExternalConnection,
  InterviewFeedback,
  InterviewRecord,
  JobPosting,
  JobStatus,
  MessageThread,
  NotificationItem,
  OfferRecord,
  PaymentRecord,
  ResumeDoc,
  SubscriptionPlan,
  SupportTicket,
  UserAccount,
  UserRole,
} from '../types/dashboard';

// Simple deterministic hash for demo/dev auth (never store plaintext passwords)
export function hashPassword(raw: string): string {
  let h = 2166136261;
  for (let i = 0; i < raw.length; i++) {
    h ^= raw.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return `fnv1a_${(h >>> 0).toString(16)}`;
}

export interface PortalDatabase {
  users: UserAccount[];
  candidateProfiles: CandidateProfile[];
  resumes: ResumeDoc[];
  companies: CompanyProfile[];
  companyMembers: CompanyMember[];
  jobs: JobPosting[];
  savedJobs: Record<string, string[]>; // userId -> jobId[]
  applications: ApplicationRecord[];
  interviews: InterviewRecord[];
  offers: OfferRecord[];
  threads: MessageThread[];
  notifications: NotificationItem[];
  assessments: AssessmentItem[];
  submissions: CodingSubmission[];
  connections: ExternalConnection[];
  plans: SubscriptionPlan[];
  payments: PaymentRecord[];
  tickets: SupportTicket[];
  announcements: AnnouncementItem[];
  auditLogs: AuditLogEntry[];
}

const DB_STORAGE_KEY = 'anusri_portal_db_v1';
const SESSION_STORAGE_KEY = 'anusri_session_v1';
const SYNC_CHANNEL_NAME = 'anusri_portal_sync_v1';

const nowIso = () => new Date().toISOString();

function createSeedDatabase(): PortalDatabase {
  const users: UserAccount[] = [
    {
      id: 'usr_cand_1',
      name: 'Aarav Sharma',
      email: 'candidate@anusri.dev',
      passwordHash: hashPassword('AnusriCandidate#2026'),
      role: 'candidate',
      status: 'active',
      createdAt: '2026-09-10T09:00:00Z',
      lastLoginAt: '2026-12-09T14:20:00Z',
    },
    {
      id: 'usr_cand_2',
      name: 'Diya Menon',
      email: 'diya.menon@example.com',
      passwordHash: hashPassword('DiyaPass#2026'),
      role: 'candidate',
      status: 'active',
      createdAt: '2026-10-02T11:30:00Z',
      lastLoginAt: '2026-12-08T16:10:00Z',
    },
    {
      id: 'usr_comp_1',
      name: 'Meera Nair',
      email: 'company@anusri.dev',
      passwordHash: hashPassword('AnusriCompany#2026'),
      role: 'company',
      status: 'active',
      companyId: 'comp_1',
      companySubRole: 'Owner',
      createdAt: '2026-08-15T10:00:00Z',
      lastLoginAt: '2026-12-09T11:00:00Z',
    },
    {
      id: 'usr_comp_2',
      name: 'Vikramaditya Rao',
      email: 'vikram@kathastudio.dev',
      passwordHash: hashPassword('VikramPass#2026'),
      role: 'company',
      status: 'active',
      companyId: 'comp_1',
      companySubRole: 'Recruiter',
      createdAt: '2026-09-01T10:00:00Z',
      lastLoginAt: '2026-12-09T09:45:00Z',
    },
    {
      id: 'usr_admin_1',
      name: 'Rohan Kulkarni',
      email: 'admin@anusri.dev',
      passwordHash: hashPassword('AnusriAdmin#2026'),
      role: 'admin',
      status: 'active',
      createdAt: '2026-08-01T08:00:00Z',
      lastLoginAt: '2026-12-10T07:30:00Z',
    },
  ];

  const candidateProfiles: CandidateProfile[] = [
    {
      userId: 'usr_cand_1',
      headline: 'Full-Stack Product Engineer · React, TypeScript & Node.js',
      phone: '+91 98765 43210',
      location: 'Bengaluru, India',
      bio: 'Product-minded engineer with 3+ years of experience crafting accessible, high-performance web applications and design systems.',
      skills: ['React', 'TypeScript', 'Node.js', 'Tailwind CSS', 'PostgreSQL', 'GraphQL'],
      education: [
        {
          id: 'edu_1',
          institution: 'IIIT Hyderabad',
          degree: 'B.Tech',
          field: 'Computer Science & Engineering',
          startYear: '2019',
          endYear: '2023',
          grade: '8.9 CGPA',
        },
      ],
      experience: [
        {
          id: 'exp_1',
          company: 'Verve Systems',
          role: 'Software Engineer',
          startDate: '2023-07',
          endDate: 'Present',
          current: true,
          description: 'Built core customer analytics dashboard, reduced bundle size by 28%, and mentored 2 interns.',
        },
      ],
      projects: [
        {
          id: 'proj_1',
          title: 'PulseBoard Analytics',
          description: 'Real-time event telemetry dashboard with role-based access and CSV export.',
          techStack: ['React', 'TypeScript', 'Tailwind CSS'],
          link: 'https://github.com/aarav/pulseboard',
        },
      ],
      certifications: ['AWS Certified Developer – Associate'],
      achievements: ['Smart India Hackathon Finalist 2022', 'Top 5% LeetCode Weekly Contest'],
      portfolioUrl: 'https://aaravsharma.dev',
      githubUrl: 'https://github.com/aaravsharma',
      linkedinUrl: 'https://linkedin.com/in/aaravsharma',
      visibility: 'recruiters',
      notificationPrefs: {
        applicationUpdates: true,
        jobAlerts: true,
        interviewReminders: true,
        recruiterMessages: true,
        codingReminders: true,
      },
      codingStreak: 12,
      codingSolved: 48,
      updatedAt: '2026-12-08T10:00:00Z',
    },
    {
      userId: 'usr_cand_2',
      headline: 'UI/UX Designer & Design Systems Specialist',
      phone: '+91 98111 22334',
      location: 'Mumbai, India',
      bio: 'Crafting editorial-grade digital products and scalable component libraries.',
      skills: ['Figma', 'Design Systems', 'React', 'Prototyping', 'Accessibility'],
      education: [
        {
          id: 'edu_2',
          institution: 'NID Ahmedabad',
          degree: 'B.Des',
          field: 'Interaction Design',
          startYear: '2020',
          endYear: '2024',
          grade: '9.1 CGPA',
        },
      ],
      experience: [],
      projects: [],
      certifications: ['Google UX Design Certificate'],
      achievements: ['Behance Featured Interaction 2024'],
      portfolioUrl: 'https://diyamenon.design',
      githubUrl: 'https://github.com/diyamenon',
      linkedinUrl: 'https://linkedin.com/in/diyamenon',
      visibility: 'public',
      notificationPrefs: {
        applicationUpdates: true,
        jobAlerts: true,
        interviewReminders: true,
        recruiterMessages: true,
        codingReminders: false,
      },
      codingStreak: 3,
      codingSolved: 11,
      updatedAt: '2026-12-05T10:00:00Z',
    },
  ];

  const resumes: ResumeDoc[] = [
    {
      id: 'res_1',
      candidateId: 'usr_cand_1',
      title: 'Aarav_Sharma_FullStack_2026.pdf',
      template: 'Editorial',
      isDefault: true,
      summary: 'Full-Stack Product Engineer with 3+ years building React, TypeScript, and Node.js applications.',
      skills: ['React', 'TypeScript', 'Node.js', 'Tailwind CSS', 'PostgreSQL'],
      experienceCount: 1,
      educationCount: 1,
      updatedAt: '2026-12-01T09:00:00Z',
    },
    {
      id: 'res_2',
      candidateId: 'usr_cand_1',
      title: 'Aarav_Sharma_Frontend_Focus.pdf',
      template: 'Minimal',
      isDefault: false,
      summary: 'Frontend specialist focused on design systems, accessibility, and motion.',
      skills: ['React', 'TypeScript', 'Tailwind CSS', 'Framer Motion'],
      experienceCount: 1,
      educationCount: 1,
      updatedAt: '2026-11-20T14:00:00Z',
    },
  ];

  const companies: CompanyProfile[] = [
    {
      id: 'comp_1',
      name: 'Katha Studio Labs',
      tagline: 'Editorial software for modern creators',
      description: 'We build thoughtful productivity, publishing, and collaboration tools used by 400k+ creators worldwide.',
      website: 'https://kathastudio.dev',
      industry: 'SaaS & Creator Economy',
      size: '51-200 employees',
      locations: ['Bengaluru', 'Remote'],
      contactEmail: 'hiring@kathastudio.dev',
      contactPhone: '+91 80 4123 9900',
      registrationNumber: 'CIN-U72900KA2021PTC148201',
      verificationDocs: ['Certificate_of_Incorporation.pdf', 'GST_Registration.pdf'],
      verificationStatus: 'verified',
      subscriptionPlanId: 'plan_growth',
      createdAt: '2026-08-15T10:00:00Z',
    },
    {
      id: 'comp_2',
      name: 'NavaFin Technologies',
      tagline: 'Transparent treasury infrastructure',
      description: 'Modern financial APIs and automated reconciliation for emerging-market enterprises.',
      website: 'https://navafin.io',
      industry: 'FinTech',
      size: '11-50 employees',
      locations: ['Mumbai', 'Hybrid'],
      contactEmail: 'talent@navafin.io',
      contactPhone: '+91 22 6611 4400',
      registrationNumber: 'CIN-U67190MH2023PTC391002',
      verificationDocs: ['Incorporation_Doc.pdf'],
      verificationStatus: 'pending',
      subscriptionPlanId: 'plan_starter',
      createdAt: '2026-11-28T12:00:00Z',
    },
  ];

  const companyMembers: CompanyMember[] = [
    {
      id: 'cm_1',
      companyId: 'comp_1',
      userId: 'usr_comp_1',
      name: 'Meera Nair',
      email: 'company@anusri.dev',
      subRole: 'Owner',
      status: 'active',
      invitedAt: '2026-08-15T10:00:00Z',
    },
    {
      id: 'cm_2',
      companyId: 'comp_1',
      userId: 'usr_comp_2',
      name: 'Vikramaditya Rao',
      email: 'vikram@kathastudio.dev',
      subRole: 'Recruiter',
      status: 'active',
      invitedAt: '2026-09-01T10:00:00Z',
    },
  ];

  const jobs: JobPosting[] = [
    {
      id: 'job_1',
      companyId: 'comp_1',
      companyName: 'Katha Studio Labs',
      title: 'Senior Frontend Engineer (Design Systems)',
      category: 'Engineering',
      employmentType: 'Full-time',
      location: 'Bengaluru',
      workMode: 'Hybrid',
      salaryOrStipend: '₹24L – ₹32L / yr',
      experience: '3–5 years',
      eligibility: 'B.Tech / B.E. or equivalent practical experience',
      qualifications: 'Strong mastery of React 18, TypeScript, and accessible UI architecture.',
      description: 'Lead the architecture of our editorial component library and interactive workspace.',
      responsibilities: [
        'Architect reusable, accessible React + TypeScript components',
        'Collaborate closely with product designers on motion and typography',
        'Optimize rendering performance and bundle size',
      ],
      skills: ['React', 'TypeScript', 'Tailwind CSS', 'Accessibility'],
      vacancies: 2,
      deadline: '2027-01-31',
      status: 'published',
      createdAt: '2026-11-20T09:00:00Z',
      updatedAt: '2026-11-22T10:00:00Z',
    },
    {
      id: 'job_2',
      companyId: 'comp_1',
      companyName: 'Katha Studio Labs',
      title: 'Product Engineering Intern',
      category: 'Engineering',
      employmentType: 'Internship',
      location: 'Remote',
      workMode: 'Remote',
      salaryOrStipend: '₹45,000 / mo',
      experience: '0–1 years',
      eligibility: 'Final year CS/IT students or recent graduates',
      qualifications: 'Solid fundamentals in JavaScript/TypeScript and web APIs.',
      description: 'Work alongside senior engineers to ship real user-facing features.',
      responsibilities: [
        'Build and test frontend features in React',
        'Participate in code reviews and sprint planning',
      ],
      skills: ['React', 'TypeScript', 'Git'],
      vacancies: 3,
      deadline: '2027-01-15',
      status: 'published',
      createdAt: '2026-11-25T09:00:00Z',
      updatedAt: '2026-11-26T10:00:00Z',
    },
    {
      id: 'job_3',
      companyId: 'comp_1',
      companyName: 'Katha Studio Labs',
      title: 'Staff Backend Engineer (Distributed Systems)',
      category: 'Engineering',
      employmentType: 'Full-time',
      location: 'Bengaluru',
      workMode: 'Hybrid',
      salaryOrStipend: '₹38L – ₹48L / yr',
      experience: '5+ years',
      eligibility: '5+ years in backend distributed systems',
      qualifications: 'Go or Node.js, PostgreSQL, Redis, event-driven architecture.',
      description: 'Scale our real-time collaboration engine and multi-tenant data pipeline.',
      responsibilities: ['Design fault-tolerant APIs', 'Mentor backend engineers'],
      skills: ['Node.js', 'PostgreSQL', 'Redis'],
      vacancies: 1,
      deadline: '2027-02-15',
      status: 'pending_approval',
      createdAt: '2026-12-08T11:00:00Z',
      updatedAt: '2026-12-08T11:00:00Z',
    },
    {
      id: 'job_4',
      companyId: 'comp_2',
      companyName: 'NavaFin Technologies',
      title: 'Product Designer',
      category: 'Design',
      employmentType: 'Full-time',
      location: 'Mumbai',
      workMode: 'Hybrid',
      salaryOrStipend: '₹18L – ₹25L / yr',
      experience: '2–4 years',
      eligibility: 'Portfolio demonstrating B2B SaaS or FinTech workflows',
      qualifications: 'Figma mastery, systems thinking, user research.',
      description: 'Design intuitive treasury dashboards and reconciliation flows.',
      responsibilities: ['Own end-to-end product design', 'Maintain Figma token library'],
      skills: ['Figma', 'Design Systems', 'Prototyping'],
      vacancies: 1,
      deadline: '2027-01-25',
      status: 'published',
      createdAt: '2026-12-01T10:00:00Z',
      updatedAt: '2026-12-02T10:00:00Z',
    },
  ];

  const applications: ApplicationRecord[] = [
    {
      id: 'app_1',
      jobId: 'job_1',
      jobTitle: 'Senior Frontend Engineer (Design Systems)',
      companyId: 'comp_1',
      companyName: 'Katha Studio Labs',
      candidateId: 'usr_cand_1',
      candidateName: 'Aarav Sharma',
      candidateEmail: 'candidate@anusri.dev',
      resumeId: 'res_1',
      resumeTitle: 'Aarav_Sharma_FullStack_2026.pdf',
      resumeSnapshotSummary: 'Full-Stack Product Engineer with 3+ years building React, TypeScript, and Node.js applications.',
      coverNote: 'Excited to bring my design-system and performance optimization experience to Katha Studio Labs.',
      status: 'Interview Scheduled',
      history: [
        { status: 'Applied', changedBy: 'Aarav Sharma', timestamp: '2026-12-01T10:00:00Z' },
        { status: 'Shortlisted', changedBy: 'Meera Nair', note: 'Strong React + TypeScript portfolio', timestamp: '2026-12-03T14:00:00Z' },
        { status: 'Interview Scheduled', changedBy: 'Meera Nair', note: 'Technical round scheduled', timestamp: '2026-12-05T09:30:00Z' },
      ],
      appliedAt: '2026-12-01T10:00:00Z',
      updatedAt: '2026-12-05T09:30:00Z',
    },
    {
      id: 'app_2',
      jobId: 'job_4',
      jobTitle: 'Product Designer',
      companyId: 'comp_2',
      companyName: 'NavaFin Technologies',
      candidateId: 'usr_cand_2',
      candidateName: 'Diya Menon',
      candidateEmail: 'diya.menon@example.com',
      resumeId: 'res_1',
      resumeTitle: 'Diya_Menon_UX_2026.pdf',
      resumeSnapshotSummary: 'UI/UX Designer & Design Systems Specialist.',
      coverNote: 'Looking forward to contributing to NavaFin.',
      status: 'Under Review',
      history: [
        { status: 'Applied', changedBy: 'Diya Menon', timestamp: '2026-12-04T11:00:00Z' },
        { status: 'Under Review', changedBy: 'System', timestamp: '2026-12-04T12:00:00Z' },
      ],
      appliedAt: '2026-12-04T11:00:00Z',
      updatedAt: '2026-12-04T12:00:00Z',
    },
  ];

  const interviews: InterviewRecord[] = [
    {
      id: 'int_1',
      applicationId: 'app_1',
      jobId: 'job_1',
      jobTitle: 'Senior Frontend Engineer (Design Systems)',
      companyId: 'comp_1',
      companyName: 'Katha Studio Labs',
      candidateId: 'usr_cand_1',
      candidateName: 'Aarav Sharma',
      interviewType: 'Technical',
      scheduledDate: '2026-12-14',
      scheduledTime: '11:00 AM IST',
      meetingLink: 'https://meet.anusri.dev/katha-int-1',
      interviewerIds: ['usr_comp_1'],
      interviewerNames: ['Meera Nair'],
      status: 'Scheduled',
      feedback: [],
    },
  ];

  const offers: OfferRecord[] = [];

  const threads: MessageThread[] = [
    {
      id: 'thr_1',
      participantIds: ['usr_cand_1', 'usr_comp_1'],
      candidateId: 'usr_cand_1',
      candidateName: 'Aarav Sharma',
      companyId: 'comp_1',
      companyName: 'Katha Studio Labs',
      jobTitle: 'Senior Frontend Engineer (Design Systems)',
      unreadForCandidate: 1,
      unreadForCompany: 0,
      messages: [
        {
          id: 'msg_1',
          senderId: 'usr_comp_1',
          senderName: 'Meera Nair',
          senderRole: 'company',
          text: 'Hi Aarav! We loved your PulseBoard project and have scheduled your technical interview for Dec 14 at 11:00 AM IST.',
          timestamp: '2026-12-05T09:35:00Z',
        },
      ],
      updatedAt: '2026-12-05T09:35:00Z',
    },
  ];

  const notifications: NotificationItem[] = [
    {
      id: 'notif_1',
      userId: 'usr_cand_1',
      type: 'interview',
      title: 'Interview Scheduled: Katha Studio Labs',
      body: 'Technical interview for Senior Frontend Engineer on Dec 14 at 11:00 AM IST.',
      linkPage: 'applications',
      read: false,
      createdAt: '2026-12-05T09:35:00Z',
    },
    {
      id: 'notif_2',
      userId: 'usr_comp_1',
      type: 'application',
      title: 'Application Shortlisted',
      body: 'Aarav Sharma is scheduled for Technical interview on Dec 14.',
      linkPage: 'interviews',
      read: false,
      createdAt: '2026-12-05T09:35:00Z',
    },
    {
      id: 'notif_3',
      userId: 'usr_admin_1',
      type: 'system',
      title: 'Pending Job Approval',
      body: 'Katha Studio Labs submitted "Staff Backend Engineer" for moderation.',
      linkPage: 'jobs',
      read: false,
      createdAt: '2026-12-08T11:05:00Z',
    },
  ];

  const assessments: AssessmentItem[] = [
    {
      id: 'asm_1',
      title: 'Balanced Brackets & Undo Stack',
      category: 'DSA',
      difficulty: 'Medium',
      durationMinutes: 30,
      isProblemOfTheDay: true,
      prompt: 'Given a string containing (), {}, and [], determine if the input string is valid and return the minimum number of operations to balance it if not.',
      starterCode: 'function minOperationsToBalance(s: string): number {\n  // Write your solution here\n  return 0;\n}',
      active: true,
      createdAt: '2026-12-01T00:00:00Z',
    },
    {
      id: 'asm_2',
      title: 'Accessible Debounced Search Hook',
      category: 'Frontend',
      difficulty: 'Easy',
      durationMinutes: 25,
      isProblemOfTheDay: false,
      prompt: 'Implement a custom React hook `useDebouncedValue<T>(value: T, delayMs: number): T` that cleans up pending timers.',
      starterCode: 'export function useDebouncedValue<T>(value: T, delayMs: number): T {\n  // Implement hook\n  return value;\n}',
      active: true,
      createdAt: '2026-11-20T00:00:00Z',
    },
  ];

  const submissions: CodingSubmission[] = [
    {
      id: 'sub_1',
      assessmentId: 'asm_2',
      assessmentTitle: 'Accessible Debounced Search Hook',
      candidateId: 'usr_cand_1',
      candidateName: 'Aarav Sharma',
      language: 'TypeScript',
      code: 'export function useDebouncedValue(value, delayMs) { /* passed */ return value; }',
      score: 100,
      status: 'Passed',
      submittedAt: '2026-12-07T18:10:00Z',
    },
  ];

  const connections: ExternalConnection[] = [
    {
      id: 'conn_1',
      candidateId: 'usr_cand_1',
      provider: 'GitHub',
      username: 'aaravsharma',
      profileUrl: 'https://github.com/aaravsharma',
      connected: true,
      statsSummary: '34 public repos · 412 contributions this year',
      lastSyncedAt: '2026-12-09T08:00:00Z',
    },
    {
      id: 'conn_2',
      candidateId: 'usr_cand_1',
      provider: 'LinkedIn',
      username: 'aaravsharma',
      profileUrl: 'https://linkedin.com/in/aaravsharma',
      connected: true,
      statsSummary: 'Verified work history & 500+ connections',
      lastSyncedAt: '2026-12-08T12:00:00Z',
    },
    {
      id: 'conn_3',
      candidateId: 'usr_cand_1',
      provider: 'LeetCode',
      username: 'aarav_codes',
      profileUrl: 'https://leetcode.com/aarav_codes',
      connected: false,
      statsSummary: 'Not connected',
      lastSyncedAt: '',
    },
  ];

  const plans: SubscriptionPlan[] = [
    {
      id: 'plan_starter',
      name: 'Starter',
      priceMonthly: 0,
      jobLimit: 2,
      teamLimit: 2,
      features: ['Up to 2 active jobs', '2 team members', 'Standard applicant tracking'],
    },
    {
      id: 'plan_growth',
      name: 'Growth',
      priceMonthly: 4999,
      jobLimit: 15,
      teamLimit: 10,
      features: ['Up to 15 active jobs', '10 team members', 'Interview scheduling & analytics', 'Priority moderation'],
    },
    {
      id: 'plan_enterprise',
      name: 'Enterprise',
      priceMonthly: 14999,
      jobLimit: 100,
      teamLimit: 50,
      features: ['Unlimited active jobs', '50 team members', 'Dedicated account support', 'Custom assessments'],
    },
  ];

  const payments: PaymentRecord[] = [
    {
      id: 'pay_1',
      companyId: 'comp_1',
      companyName: 'Katha Studio Labs',
      planId: 'plan_growth',
      planName: 'Growth',
      amount: 4999,
      status: 'Paid',
      invoiceNumber: 'INV-ANUSRI-2026-0041',
      paidAt: '2026-12-01T00:00:00Z',
    },
  ];

  const tickets: SupportTicket[] = [
    {
      id: 'tkt_1',
      userId: 'usr_comp_1',
      userName: 'Meera Nair',
      userRole: 'company',
      subject: 'Requesting expedited review for Staff Backend Engineer',
      description: 'We have an urgent Q1 hiring deadline and would appreciate a quick review.',
      status: 'Open',
      createdAt: '2026-12-08T12:00:00Z',
    },
  ];

  const announcements: AnnouncementItem[] = [
    {
      id: 'ann_1',
      title: 'Winter 2026 Campus & Early-Career Drive',
      message: 'Verified companies can now tag internships for the Winter 2026 cohort.',
      targetRole: 'all',
      createdBy: 'Rohan Kulkarni',
      createdAt: '2026-12-01T09:00:00Z',
    },
  ];

  const auditLogs: AuditLogEntry[] = [
    {
      id: 'aud_1',
      actorId: 'usr_admin_1',
      actorName: 'Rohan Kulkarni',
      actorRole: 'admin',
      action: 'COMPANY_VERIFIED',
      targetType: 'company',
      targetId: 'comp_1',
      details: 'Verified Katha Studio Labs registration documents.',
      timestamp: '2026-11-18T15:00:00Z',
    },
  ];

  return {
    users,
    candidateProfiles,
    resumes,
    companies,
    companyMembers,
    jobs,
    savedJobs: { usr_cand_1: ['job_4'] },
    applications,
    interviews,
    offers,
    threads,
    notifications,
    assessments,
    submissions,
    connections,
    plans,
    payments,
    tickets,
    announcements,
    auditLogs,
  };
}

interface ActionResult<T = void> {
  ok: boolean;
  error?: string;
  data?: T;
}

interface PortalContextValue {
  db: PortalDatabase;
  currentUser: UserAccount | null;
  login: (email: string, password: string) => ActionResult<UserAccount>;
  register: (payload: {
    name: string;
    email: string;
    password: string;
    role: 'candidate' | 'company';
    companyName?: string;
    headline?: string;
  }) => ActionResult<UserAccount>;
  logout: () => void;
  updateCandidateProfile: (profile: Partial<CandidateProfile>) => ActionResult;
  saveResume: (resume: Omit<ResumeDoc, 'id' | 'candidateId' | 'updatedAt'> & { id?: string }) => ActionResult;
  setDefaultResume: (resumeId: string) => ActionResult;
  deleteResume: (resumeId: string) => ActionResult;
  toggleSaveJob: (jobId: string) => ActionResult;
  applyToJob: (jobId: string, resumeId: string, coverNote: string) => ActionResult;
  withdrawApplication: (applicationId: string) => ActionResult;
  submitCodingAssessment: (assessmentId: string, language: CodingSubmission['language'], code: string) => ActionResult<CodingSubmission>;
  toggleExternalConnection: (provider: ExternalConnection['provider'], username: string) => ActionResult;
  sendMessage: (threadId: string, text: string, attachmentName?: string) => ActionResult;
  startOrGetThread: (candidateId: string, companyId: string, jobTitle?: string) => ActionResult<MessageThread>;
  markNotificationRead: (notifId: string) => void;
  markAllNotificationsRead: () => void;
  // Company actions
  updateCompanyProfile: (updates: Partial<CompanyProfile>) => ActionResult;
  createOrUpdateJob: (job: Partial<JobPosting> & { id?: string }) => ActionResult<JobPosting>;
  changeJobStatus: (jobId: string, status: JobStatus) => ActionResult;
  updateApplicationStatus: (applicationId: string, status: ApplicationStatus, note?: string) => ActionResult;
  scheduleInterview: (payload: {
    applicationId: string;
    interviewType: InterviewRecord['interviewType'];
    scheduledDate: string;
    scheduledTime: string;
    meetingLink: string;
    interviewerIds: string[];
  }) => ActionResult;
  submitInterviewFeedback: (interviewId: string, feedback: Omit<InterviewFeedback, 'id' | 'interviewerId' | 'interviewerName' | 'submittedAt'>) => ActionResult;
  createOffer: (applicationId: string, compensation: string, joiningDate: string) => ActionResult;
  respondToOffer: (offerId: string, status: 'Accepted' | 'Declined') => ActionResult;
  inviteCompanyMember: (name: string, email: string, subRole: CompanySubRole) => ActionResult;
  updateCompanyMemberRole: (memberId: string, subRole: CompanySubRole, status: 'active' | 'inactive') => ActionResult;
  // Admin actions
  adminSetUserStatus: (userId: string, status: AccountStatus) => ActionResult;
  adminSetUserRole: (userId: string, role: UserRole) => ActionResult;
  adminVerifyCompany: (companyId: string, status: CompanyVerificationStatus, notes?: string) => ActionResult;
  adminModerateJob: (jobId: string, status: JobStatus, note?: string) => ActionResult;
  adminSaveAssessment: (assessment: Partial<AssessmentItem> & { id?: string }) => ActionResult;
  adminCreateAnnouncement: (title: string, message: string, targetRole: 'all' | UserRole) => ActionResult;
  adminUpdateTicketStatus: (ticketId: string, status: SupportTicket['status']) => ActionResult;
  adminUpdatePaymentStatus: (paymentId: string, status: PaymentRecord['status']) => ActionResult;
  createSupportTicket: (subject: string, description: string) => ActionResult;
  updatePassword: (currentPassword: string, newPassword: string) => ActionResult;
  resetDemoDatabase: () => void;
}

const PortalContext = createContext<PortalContextValue | null>(null);

export function PortalProvider({ children }: { children: React.ReactNode }) {
  const [db, setDb] = useState<PortalDatabase>(() => {
    try {
      const raw = localStorage.getItem(DB_STORAGE_KEY);
      if (raw) return JSON.parse(raw) as PortalDatabase;
    } catch {
      // fallback to seed
    }
    return createSeedDatabase();
  });

  const [sessionUserId, setSessionUserId] = useState<string | null>(() => {
    try {
      return localStorage.getItem(SESSION_STORAGE_KEY);
    } catch {
      return null;
    }
  });

  const isRemoteSyncRef = useRef(false);
  const channelRef = useRef<BroadcastChannel | null>(null);

  useEffect(() => {
    if (typeof BroadcastChannel !== 'undefined') {
      channelRef.current = new BroadcastChannel(SYNC_CHANNEL_NAME);
      channelRef.current.onmessage = (event) => {
        const payload = event.data as { type?: string; db?: PortalDatabase; sessionUserId?: string | null };
        if (payload?.type === 'DB_SYNC' && payload.db) {
          isRemoteSyncRef.current = true;
          setDb(payload.db);
        } else if (payload?.type === 'SESSION_SYNC') {
          setSessionUserId(payload.sessionUserId ?? null);
        }
      };
    }

    const handleStorage = (e: StorageEvent) => {
      if (e.key === DB_STORAGE_KEY && e.newValue) {
        try {
          const nextDb = JSON.parse(e.newValue) as PortalDatabase;
          isRemoteSyncRef.current = true;
          setDb(nextDb);
        } catch {
          // ignore malformed storage payload
        }
      } else if (e.key === SESSION_STORAGE_KEY) {
        setSessionUserId(e.newValue);
      }
    };

    window.addEventListener('storage', handleStorage);
    return () => {
      window.removeEventListener('storage', handleStorage);
      channelRef.current?.close();
      channelRef.current = null;
    };
  }, []);

  useEffect(() => {
    if (isRemoteSyncRef.current) {
      isRemoteSyncRef.current = false;
      return;
    }
    try {
      localStorage.setItem(DB_STORAGE_KEY, JSON.stringify(db));
      channelRef.current?.postMessage({ type: 'DB_SYNC', db });
    } catch {
      // ignore storage quota errors
    }
  }, [db]);

  useEffect(() => {
    try {
      if (sessionUserId) {
        localStorage.setItem(SESSION_STORAGE_KEY, sessionUserId);
      } else {
        localStorage.removeItem(SESSION_STORAGE_KEY);
      }
      channelRef.current?.postMessage({ type: 'SESSION_SYNC', sessionUserId });
    } catch {
      // ignore
    }
  }, [sessionUserId]);

  const currentUser = useMemo(
    () => db.users.find((u) => u.id === sessionUserId) ?? null,
    [db.users, sessionUserId]
  );

  const appendAudit = (
    prev: PortalDatabase,
    actor: UserAccount,
    action: string,
    targetType: string,
    targetId: string,
    details: string
  ): AuditLogEntry[] => [
    {
      id: `aud_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      actorId: actor.id,
      actorName: actor.name,
      actorRole: actor.role,
      action,
      targetType,
      targetId,
      details,
      timestamp: nowIso(),
    },
    ...prev.auditLogs,
  ];

  const requireActiveUser = (): { ok: true; user: UserAccount } | { ok: false; error: string } => {
    if (!currentUser) return { ok: false, error: 'Authentication required.' };
    if (currentUser.status === 'suspended') {
      return { ok: false, error: 'Your account is suspended. Contact platform support.' };
    }
    return { ok: true, user: currentUser };
  };

  const login = (email: string, password: string): ActionResult<UserAccount> => {
    const normalized = email.trim().toLowerCase();
    const user = db.users.find((u) => u.email.toLowerCase() === normalized);
    if (!user) return { ok: false, error: 'Invalid email or password.' };
    if (user.passwordHash !== hashPassword(password)) {
      return { ok: false, error: 'Invalid email or password.' };
    }
    if (user.status === 'suspended') {
      return { ok: false, error: 'This account has been suspended by an administrator.' };
    }
    setDb((prev) => ({
      ...prev,
      users: prev.users.map((u) => (u.id === user.id ? { ...u, lastLoginAt: nowIso() } : u)),
    }));
    setSessionUserId(user.id);
    return { ok: true, data: user };
  };

  const register: PortalContextValue['register'] = ({ name, email, password, role, companyName, headline }) => {
    const normalized = email.trim().toLowerCase();
    if (db.users.some((u) => u.email.toLowerCase() === normalized)) {
      return { ok: false, error: 'An account with this email already exists.' };
    }
    const userId = `usr_${Date.now()}`;
    let companyId: string | undefined;

    const newUser: UserAccount = {
      id: userId,
      name: name.trim(),
      email: normalized,
      passwordHash: hashPassword(password),
      role,
      status: 'active',
      companyId: role === 'company' ? `comp_${Date.now()}` : undefined,
      companySubRole: role === 'company' ? 'Owner' : undefined,
      createdAt: nowIso(),
      lastLoginAt: nowIso(),
    };
    companyId = newUser.companyId;

    setDb((prev) => {
      const next = { ...prev, users: [...prev.users, newUser] };
      if (role === 'candidate') {
        next.candidateProfiles = [
          ...prev.candidateProfiles,
          {
            userId,
            headline: headline?.trim() || 'Aspiring Software & Product Builder',
            phone: '',
            location: 'India',
            bio: '',
            skills: [],
            education: [],
            experience: [],
            projects: [],
            certifications: [],
            achievements: [],
            portfolioUrl: '',
            githubUrl: '',
            linkedinUrl: '',
            visibility: 'recruiters',
            notificationPrefs: {
              applicationUpdates: true,
              jobAlerts: true,
              interviewReminders: true,
              recruiterMessages: true,
              codingReminders: true,
            },
            codingStreak: 0,
            codingSolved: 0,
            updatedAt: nowIso(),
          },
        ];
      } else if (role === 'company' && companyId) {
        const comp: CompanyProfile = {
          id: companyId,
          name: companyName?.trim() || `${name.trim()}'s Company`,
          tagline: 'Hiring on ANUSRI',
          description: '',
          website: '',
          industry: 'Technology',
          size: '1-10 employees',
          locations: ['Remote'],
          contactEmail: normalized,
          contactPhone: '',
          registrationNumber: '',
          verificationDocs: [],
          verificationStatus: 'pending',
          subscriptionPlanId: 'plan_starter',
          createdAt: nowIso(),
        };
        next.companies = [...prev.companies, comp];
        next.companyMembers = [
          ...prev.companyMembers,
          {
            id: `cm_${Date.now()}`,
            companyId,
            userId,
            name: newUser.name,
            email: normalized,
            subRole: 'Owner',
            status: 'active',
            invitedAt: nowIso(),
          },
        ];
      }
      return next;
    });

    setSessionUserId(userId);
    return { ok: true, data: newUser };
  };

  const logout = () => setSessionUserId(null);

  const updateCandidateProfile: PortalContextValue['updateCandidateProfile'] = (updates) => {
    const auth = requireActiveUser();
    if (!auth.ok) return auth;
    if (auth.user.role !== 'candidate') return { ok: false, error: 'Forbidden.' };
    setDb((prev) => ({
      ...prev,
      candidateProfiles: prev.candidateProfiles.map((p) =>
        p.userId === auth.user.id ? { ...p, ...updates, updatedAt: nowIso() } : p
      ),
    }));
    return { ok: true };
  };

  const saveResume: PortalContextValue['saveResume'] = (resume) => {
    const auth = requireActiveUser();
    if (!auth.ok) return auth;
    if (auth.user.role !== 'candidate') return { ok: false, error: 'Forbidden.' };
    setDb((prev) => {
      const existing = resume.id ? prev.resumes.find((r) => r.id === resume.id && r.candidateId === auth.user.id) : null;
      let nextResumes = prev.resumes;
      if (resume.isDefault) {
        nextResumes = nextResumes.map((r) => (r.candidateId === auth.user.id ? { ...r, isDefault: false } : r));
      }
      if (existing) {
        nextResumes = nextResumes.map((r) =>
          r.id === existing.id ? { ...r, ...resume, updatedAt: nowIso() } : r
        );
      } else {
        const newDoc: ResumeDoc = {
          ...resume,
          id: `res_${Date.now()}`,
          candidateId: auth.user.id,
          updatedAt: nowIso(),
        };
        nextResumes = [newDoc, ...nextResumes];
      }
      return { ...prev, resumes: nextResumes };
    });
    return { ok: true };
  };

  const setDefaultResume = (resumeId: string): ActionResult => {
    const auth = requireActiveUser();
    if (!auth.ok) return auth;
    setDb((prev) => ({
      ...prev,
      resumes: prev.resumes.map((r) =>
        r.candidateId === auth.user.id ? { ...r, isDefault: r.id === resumeId } : r
      ),
    }));
    return { ok: true };
  };

  const deleteResume = (resumeId: string): ActionResult => {
    const auth = requireActiveUser();
    if (!auth.ok) return auth;
    setDb((prev) => ({
      ...prev,
      resumes: prev.resumes.filter((r) => !(r.id === resumeId && r.candidateId === auth.user.id)),
    }));
    return { ok: true };
  };

  const toggleSaveJob = (jobId: string): ActionResult => {
    const auth = requireActiveUser();
    if (!auth.ok) return auth;
    setDb((prev) => {
      const current = prev.savedJobs[auth.user.id] ?? [];
      const next = current.includes(jobId) ? current.filter((id) => id !== jobId) : [...current, jobId];
      return { ...prev, savedJobs: { ...prev.savedJobs, [auth.user.id]: next } };
    });
    return { ok: true };
  };

  const applyToJob = (jobId: string, resumeId: string, coverNote: string): ActionResult => {
    const auth = requireActiveUser();
    if (!auth.ok) return auth;
    if (auth.user.role !== 'candidate') return { ok: false, error: 'Only candidates can apply.' };
    const job = db.jobs.find((j) => j.id === jobId && j.status === 'published');
    if (!job) return { ok: false, error: 'Job is not available for applications.' };
    if (db.applications.some((a) => a.jobId === jobId && a.candidateId === auth.user.id && a.status !== 'Withdrawn')) {
      return { ok: false, error: 'You have already applied to this position.' };
    }
    const resume = db.resumes.find((r) => r.id === resumeId && r.candidateId === auth.user.id);
    if (!resume) return { ok: false, error: 'Please select a valid resume.' };

    const appId = `app_${Date.now()}`;
    const newApp: ApplicationRecord = {
      id: appId,
      jobId: job.id,
      jobTitle: job.title,
      companyId: job.companyId,
      companyName: job.companyName,
      candidateId: auth.user.id,
      candidateName: auth.user.name,
      candidateEmail: auth.user.email,
      resumeId: resume.id,
      resumeTitle: resume.title,
      resumeSnapshotSummary: resume.summary,
      coverNote: coverNote.trim(),
      status: 'Applied',
      history: [{ status: 'Applied', changedBy: auth.user.name, timestamp: nowIso() }],
      appliedAt: nowIso(),
      updatedAt: nowIso(),
    };

    const companyOwners = db.users.filter((u) => u.companyId === job.companyId);
    const newNotifs: NotificationItem[] = companyOwners.map((owner) => ({
      id: `notif_${Date.now()}_${owner.id}`,
      userId: owner.id,
      type: 'application',
      title: `New Application: ${job.title}`,
      body: `${auth.user.name} applied with ${resume.title}.`,
      linkPage: 'applicants',
      read: false,
      createdAt: nowIso(),
    }));

    setDb((prev) => ({
      ...prev,
      applications: [newApp, ...prev.applications],
      notifications: [...newNotifs, ...prev.notifications],
    }));
    return { ok: true };
  };

  const withdrawApplication = (applicationId: string): ActionResult => {
    const auth = requireActiveUser();
    if (!auth.ok) return auth;
    setDb((prev) => ({
      ...prev,
      applications: prev.applications.map((a) =>
        a.id === applicationId && a.candidateId === auth.user.id
          ? {
              ...a,
              status: 'Withdrawn',
              updatedAt: nowIso(),
              history: [...a.history, { status: 'Withdrawn', changedBy: auth.user.name, timestamp: nowIso() }],
            }
          : a
      ),
    }));
    return { ok: true };
  };

  const submitCodingAssessment = (
    assessmentId: string,
    language: CodingSubmission['language'],
    code: string
  ): ActionResult<CodingSubmission> => {
    const auth = requireActiveUser();
    if (!auth.ok) return auth;
    const assessment = db.assessments.find((a) => a.id === assessmentId);
    if (!assessment) return { ok: false, error: 'Assessment not found.' };
    const passed = code.trim().length > 25;
    const sub: CodingSubmission = {
      id: `sub_${Date.now()}`,
      assessmentId,
      assessmentTitle: assessment.title,
      candidateId: auth.user.id,
      candidateName: auth.user.name,
      language,
      code,
      score: passed ? 100 : 40,
      status: passed ? 'Passed' : 'Partial',
      submittedAt: nowIso(),
    };
    setDb((prev) => ({
      ...prev,
      submissions: [sub, ...prev.submissions],
      candidateProfiles: prev.candidateProfiles.map((p) =>
        p.userId === auth.user.id
          ? {
              ...p,
              codingSolved: passed ? p.codingSolved + 1 : p.codingSolved,
              codingStreak: passed ? p.codingStreak + 1 : p.codingStreak,
            }
          : p
      ),
    }));
    return { ok: true, data: sub };
  };

  const toggleExternalConnection = (provider: ExternalConnection['provider'], username: string): ActionResult => {
    const auth = requireActiveUser();
    if (!auth.ok) return auth;
    setDb((prev) => {
      const existing = prev.connections.find((c) => c.candidateId === auth.user.id && c.provider === provider);
      if (existing) {
        return {
          ...prev,
          connections: prev.connections.map((c) =>
            c.id === existing.id
              ? {
                  ...c,
                  connected: !c.connected,
                  username: username || c.username,
                  statsSummary: !c.connected ? `Connected as @${username || c.username}` : 'Not connected',
                  lastSyncedAt: nowIso(),
                }
              : c
          ),
        };
      }
      return {
        ...prev,
        connections: [
          ...prev.connections,
          {
            id: `conn_${Date.now()}`,
            candidateId: auth.user.id,
            provider,
            username,
            profileUrl: `https://${provider.toLowerCase()}.com/${username}`,
            connected: true,
            statsSummary: `Connected as @${username}`,
            lastSyncedAt: nowIso(),
          },
        ],
      };
    });
    return { ok: true };
  };

  const sendMessage = (threadId: string, text: string, attachmentName?: string): ActionResult => {
    const auth = requireActiveUser();
    if (!auth.ok) return auth;
    if (!text.trim()) return { ok: false, error: 'Message cannot be empty.' };
    setDb((prev) => ({
      ...prev,
      threads: prev.threads.map((t) =>
        t.id === threadId
          ? {
              ...t,
              unreadForCandidate: auth.user.role === 'company' ? t.unreadForCandidate + 1 : 0,
              unreadForCompany: auth.user.role === 'candidate' ? t.unreadForCompany + 1 : 0,
              updatedAt: nowIso(),
              messages: [
                ...t.messages,
                {
                  id: `msg_${Date.now()}`,
                  senderId: auth.user.id,
                  senderName: auth.user.name,
                  senderRole: auth.user.role,
                  text: text.trim(),
                  attachmentName,
                  timestamp: nowIso(),
                },
              ],
            }
          : t
      ),
    }));
    return { ok: true };
  };

  const startOrGetThread = (candidateId: string, companyId: string, jobTitle?: string): ActionResult<MessageThread> => {
    const auth = requireActiveUser();
    if (!auth.ok) return auth;
    const existing = db.threads.find((t) => t.candidateId === candidateId && t.companyId === companyId);
    if (existing) return { ok: true, data: existing };
    const cand = db.users.find((u) => u.id === candidateId);
    const comp = db.companies.find((c) => c.id === companyId);
    if (!cand || !comp) return { ok: false, error: 'Participant not found.' };
    const newThread: MessageThread = {
      id: `thr_${Date.now()}`,
      participantIds: [candidateId, auth.user.id],
      candidateId,
      candidateName: cand.name,
      companyId,
      companyName: comp.name,
      jobTitle,
      unreadForCandidate: 0,
      unreadForCompany: 0,
      messages: [],
      updatedAt: nowIso(),
    };
    setDb((prev) => ({ ...prev, threads: [newThread, ...prev.threads] }));
    return { ok: true, data: newThread };
  };

  const markNotificationRead = (notifId: string) => {
    setDb((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => (n.id === notifId ? { ...n, read: true } : n)),
    }));
  };

  const markAllNotificationsRead = () => {
    if (!currentUser) return;
    setDb((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => (n.userId === currentUser.id ? { ...n, read: true } : n)),
    }));
  };

  const updateCompanyProfile: PortalContextValue['updateCompanyProfile'] = (updates) => {
    const auth = requireActiveUser();
    if (!auth.ok) return auth;
    if (auth.user.role !== 'company' || !auth.user.companyId) return { ok: false, error: 'Forbidden.' };
    if (auth.user.companySubRole === 'Interviewer') return { ok: false, error: 'Insufficient permissions.' };
    setDb((prev) => ({
      ...prev,
      companies: prev.companies.map((c) => (c.id === auth.user.companyId ? { ...c, ...updates } : c)),
    }));
    return { ok: true };
  };

  const createOrUpdateJob: PortalContextValue['createOrUpdateJob'] = (jobInput) => {
    const auth = requireActiveUser();
    if (!auth.ok) return auth;
    if (auth.user.role !== 'company' || !auth.user.companyId) return { ok: false, error: 'Forbidden.' };
    if (auth.user.companySubRole === 'Interviewer' || auth.user.companySubRole === 'Hiring Manager') {
      return { ok: false, error: 'Only Owners and Recruiters can manage job postings.' };
    }
    const comp = db.companies.find((c) => c.id === auth.user.companyId);
    if (!comp) return { ok: false, error: 'Company not found.' };

    let savedJob: JobPosting;
    if (jobInput.id) {
      const existing = db.jobs.find((j) => j.id === jobInput.id && j.companyId === comp.id);
      if (!existing) return { ok: false, error: 'Job not found.' };
      savedJob = { ...existing, ...jobInput, updatedAt: nowIso() } as JobPosting;
      setDb((prev) => ({
        ...prev,
        jobs: prev.jobs.map((j) => (j.id === savedJob.id ? savedJob : j)),
      }));
    } else {
      savedJob = {
        id: `job_${Date.now()}`,
        companyId: comp.id,
        companyName: comp.name,
        title: jobInput.title || 'Untitled Role',
        category: jobInput.category || 'Engineering',
        employmentType: jobInput.employmentType || 'Full-time',
        location: jobInput.location || 'Remote',
        workMode: jobInput.workMode || 'Remote',
        salaryOrStipend: jobInput.salaryOrStipend || 'Competitive',
        experience: jobInput.experience || '1–3 years',
        eligibility: jobInput.eligibility || 'Open to all qualified applicants',
        qualifications: jobInput.qualifications || '',
        description: jobInput.description || '',
        responsibilities: jobInput.responsibilities || [],
        skills: jobInput.skills || [],
        vacancies: jobInput.vacancies || 1,
        deadline: jobInput.deadline || '2027-02-28',
        status: jobInput.status || 'draft',
        createdAt: nowIso(),
        updatedAt: nowIso(),
      };
      setDb((prev) => ({ ...prev, jobs: [savedJob, ...prev.jobs] }));
    }
    return { ok: true, data: savedJob };
  };

  const changeJobStatus = (jobId: string, status: JobStatus): ActionResult => {
    const auth = requireActiveUser();
    if (!auth.ok) return auth;
    if (auth.user.role !== 'company') return { ok: false, error: 'Forbidden.' };
    const job = db.jobs.find((j) => j.id === jobId && j.companyId === auth.user.companyId);
    if (!job) return { ok: false, error: 'Job not found.' };

    setDb((prev) => {
      const admins = prev.users.filter((u) => u.role === 'admin');
      const notifs: NotificationItem[] =
        status === 'pending_approval'
          ? admins.map((adm) => ({
              id: `notif_${Date.now()}_${adm.id}`,
              userId: adm.id,
              type: 'system',
              title: 'Job Submitted for Approval',
              body: `${job.companyName} submitted "${job.title}".`,
              linkPage: 'jobs',
              read: false,
              createdAt: nowIso(),
            }))
          : [];
      return {
        ...prev,
        jobs: prev.jobs.map((j) => (j.id === jobId ? { ...j, status, updatedAt: nowIso() } : j)),
        notifications: [...notifs, ...prev.notifications],
      };
    });
    return { ok: true };
  };

  const updateApplicationStatus = (applicationId: string, status: ApplicationStatus, note?: string): ActionResult => {
    const auth = requireActiveUser();
    if (!auth.ok) return auth;
    if (auth.user.role !== 'company') return { ok: false, error: 'Forbidden.' };
    const app = db.applications.find((a) => a.id === applicationId && a.companyId === auth.user.companyId);
    if (!app) return { ok: false, error: 'Application not found.' };

    setDb((prev) => ({
      ...prev,
      applications: prev.applications.map((a) =>
        a.id === applicationId
          ? {
              ...a,
              status,
              updatedAt: nowIso(),
              history: [...a.history, { status, changedBy: auth.user.name, note, timestamp: nowIso() }],
            }
          : a
      ),
      notifications: [
        {
          id: `notif_${Date.now()}`,
          userId: app.candidateId,
          type: 'application',
          title: `Application ${status}: ${app.jobTitle}`,
          body: `${app.companyName} updated your application status to ${status}.`,
          linkPage: 'applications',
          read: false,
          createdAt: nowIso(),
        },
        ...prev.notifications,
      ],
    }));
    return { ok: true };
  };

  const scheduleInterview: PortalContextValue['scheduleInterview'] = (payload) => {
    const auth = requireActiveUser();
    if (!auth.ok) return auth;
    if (auth.user.role !== 'company') return { ok: false, error: 'Forbidden.' };
    const app = db.applications.find((a) => a.id === payload.applicationId && a.companyId === auth.user.companyId);
    if (!app) return { ok: false, error: 'Application not found.' };

    const interviewerNames = db.users
      .filter((u) => payload.interviewerIds.includes(u.id))
      .map((u) => u.name);

    const newInt: InterviewRecord = {
      id: `int_${Date.now()}`,
      applicationId: app.id,
      jobId: app.jobId,
      jobTitle: app.jobTitle,
      companyId: app.companyId,
      companyName: app.companyName,
      candidateId: app.candidateId,
      candidateName: app.candidateName,
      interviewType: payload.interviewType,
      scheduledDate: payload.scheduledDate,
      scheduledTime: payload.scheduledTime,
      meetingLink: payload.meetingLink || `https://meet.anusri.dev/${Date.now()}`,
      interviewerIds: payload.interviewerIds,
      interviewerNames: interviewerNames.length ? interviewerNames : [auth.user.name],
      status: 'Scheduled',
      feedback: [],
    };

    setDb((prev) => ({
      ...prev,
      interviews: [newInt, ...prev.interviews],
      applications: prev.applications.map((a) =>
        a.id === app.id
          ? {
              ...a,
              status: 'Interview Scheduled',
              updatedAt: nowIso(),
              history: [
                ...a.history,
                {
                  status: 'Interview Scheduled',
                  changedBy: auth.user.name,
                  note: `${payload.interviewType} on ${payload.scheduledDate} at ${payload.scheduledTime}`,
                  timestamp: nowIso(),
                },
              ],
            }
          : a
      ),
      notifications: [
        {
          id: `notif_${Date.now()}`,
          userId: app.candidateId,
          type: 'interview',
          title: `Interview Scheduled: ${app.companyName}`,
          body: `${payload.interviewType} round on ${payload.scheduledDate} at ${payload.scheduledTime}.`,
          linkPage: 'applications',
          read: false,
          createdAt: nowIso(),
        },
        ...prev.notifications,
      ],
    }));
    return { ok: true };
  };

  const submitInterviewFeedback: PortalContextValue['submitInterviewFeedback'] = (interviewId, fb) => {
    const auth = requireActiveUser();
    if (!auth.ok) return auth;
    if (auth.user.role !== 'company') return { ok: false, error: 'Forbidden.' };
    setDb((prev) => ({
      ...prev,
      interviews: prev.interviews.map((i) =>
        i.id === interviewId && i.companyId === auth.user.companyId
          ? {
              ...i,
              status: 'Completed',
              feedback: [
                ...i.feedback,
                {
                  ...fb,
                  id: `fb_${Date.now()}`,
                  interviewerId: auth.user.id,
                  interviewerName: auth.user.name,
                  submittedAt: nowIso(),
                },
              ],
            }
          : i
      ),
    }));
    return { ok: true };
  };

  const createOffer = (applicationId: string, compensation: string, joiningDate: string): ActionResult => {
    const auth = requireActiveUser();
    if (!auth.ok) return auth;
    if (auth.user.role !== 'company') return { ok: false, error: 'Forbidden.' };
    const app = db.applications.find((a) => a.id === applicationId && a.companyId === auth.user.companyId);
    if (!app) return { ok: false, error: 'Application not found.' };

    const offer: OfferRecord = {
      id: `off_${Date.now()}`,
      applicationId: app.id,
      jobId: app.jobId,
      jobTitle: app.jobTitle,
      companyId: app.companyId,
      companyName: app.companyName,
      candidateId: app.candidateId,
      candidateName: app.candidateName,
      compensation,
      joiningDate,
      status: 'Pending',
      createdAt: nowIso(),
    };

    setDb((prev) => ({
      ...prev,
      offers: [offer, ...prev.offers],
      applications: prev.applications.map((a) =>
        a.id === app.id
          ? {
              ...a,
              status: 'Offer',
              updatedAt: nowIso(),
              history: [...a.history, { status: 'Offer', changedBy: auth.user.name, note: compensation, timestamp: nowIso() }],
            }
          : a
      ),
      notifications: [
        {
          id: `notif_${Date.now()}`,
          userId: app.candidateId,
          type: 'application',
          title: `Offer Received from ${app.companyName}!`,
          body: `You received an offer for ${app.jobTitle} (${compensation}).`,
          linkPage: 'applications',
          read: false,
          createdAt: nowIso(),
        },
        ...prev.notifications,
      ],
    }));
    return { ok: true };
  };

  const respondToOffer = (offerId: string, status: 'Accepted' | 'Declined'): ActionResult => {
    const auth = requireActiveUser();
    if (!auth.ok) return auth;
    const offer = db.offers.find((o) => o.id === offerId && o.candidateId === auth.user.id);
    if (!offer) return { ok: false, error: 'Offer not found.' };
    setDb((prev) => ({
      ...prev,
      offers: prev.offers.map((o) => (o.id === offerId ? { ...o, status } : o)),
      applications: prev.applications.map((a) =>
        a.id === offer.applicationId
          ? {
              ...a,
              status: status === 'Accepted' ? 'Hired' : a.status,
              updatedAt: nowIso(),
              history: [
                ...a.history,
                { status: status === 'Accepted' ? 'Hired' : a.status, changedBy: auth.user.name, note: `Offer ${status}`, timestamp: nowIso() },
              ],
            }
          : a
      ),
    }));
    return { ok: true };
  };

  const inviteCompanyMember = (name: string, email: string, subRole: CompanySubRole): ActionResult => {
    const auth = requireActiveUser();
    if (!auth.ok) return auth;
    if (auth.user.role !== 'company' || auth.user.companySubRole !== 'Owner' || !auth.user.companyId) {
      return { ok: false, error: 'Only Company Owners can invite team members.' };
    }
    const newMember: CompanyMember = {
      id: `cm_${Date.now()}`,
      companyId: auth.user.companyId,
      userId: `usr_invited_${Date.now()}`,
      name: name.trim(),
      email: email.trim().toLowerCase(),
      subRole,
      status: 'active',
      invitedAt: nowIso(),
    };
    setDb((prev) => ({ ...prev, companyMembers: [...prev.companyMembers, newMember] }));
    return { ok: true };
  };

  const updateCompanyMemberRole = (memberId: string, subRole: CompanySubRole, status: 'active' | 'inactive'): ActionResult => {
    const auth = requireActiveUser();
    if (!auth.ok) return auth;
    if (auth.user.role !== 'company' || auth.user.companySubRole !== 'Owner') {
      return { ok: false, error: 'Only Company Owners can manage team roles.' };
    }
    setDb((prev) => ({
      ...prev,
      companyMembers: prev.companyMembers.map((m) =>
        m.id === memberId && m.companyId === auth.user.companyId ? { ...m, subRole, status } : m
      ),
    }));
    return { ok: true };
  };

  const adminSetUserStatus = (userId: string, status: AccountStatus): ActionResult => {
    const auth = requireActiveUser();
    if (!auth.ok || auth.user.role !== 'admin') return { ok: false, error: 'Admin access required.' };
    setDb((prev) => ({
      ...prev,
      users: prev.users.map((u) => (u.id === userId ? { ...u, status } : u)),
      auditLogs: appendAudit(prev, auth.user, `USER_${status.toUpperCase()}`, 'user', userId, `Set user status to ${status}`),
    }));
    return { ok: true };
  };

  const adminSetUserRole = (userId: string, role: UserRole): ActionResult => {
    const auth = requireActiveUser();
    if (!auth.ok || auth.user.role !== 'admin') return { ok: false, error: 'Admin access required.' };
    setDb((prev) => ({
      ...prev,
      users: prev.users.map((u) => (u.id === userId ? { ...u, role } : u)),
      auditLogs: appendAudit(prev, auth.user, 'USER_ROLE_CHANGED', 'user', userId, `Changed role to ${role}`),
    }));
    return { ok: true };
  };

  const adminVerifyCompany = (companyId: string, status: CompanyVerificationStatus, notes?: string): ActionResult => {
    const auth = requireActiveUser();
    if (!auth.ok || auth.user.role !== 'admin') return { ok: false, error: 'Admin access required.' };
    setDb((prev) => ({
      ...prev,
      companies: prev.companies.map((c) =>
        c.id === companyId ? { ...c, verificationStatus: status, verificationNotes: notes } : c
      ),
      auditLogs: appendAudit(prev, auth.user, `COMPANY_${status.toUpperCase()}`, 'company', companyId, notes || `Status: ${status}`),
    }));
    return { ok: true };
  };

  const adminModerateJob = (jobId: string, status: JobStatus, note?: string): ActionResult => {
    const auth = requireActiveUser();
    if (!auth.ok || auth.user.role !== 'admin') return { ok: false, error: 'Admin access required.' };
    const job = db.jobs.find((j) => j.id === jobId);
    if (!job) return { ok: false, error: 'Job not found.' };
    const companyUsers = db.users.filter((u) => u.companyId === job.companyId);

    setDb((prev) => ({
      ...prev,
      jobs: prev.jobs.map((j) => (j.id === jobId ? { ...j, status, moderationNote: note, updatedAt: nowIso() } : j)),
      notifications: [
        ...companyUsers.map((u) => ({
          id: `notif_${Date.now()}_${u.id}`,
          userId: u.id,
          type: 'system' as const,
          title: `Job ${status === 'published' ? 'Approved & Published' : status}: ${job.title}`,
          body: note || `Admin updated job status to ${status}.`,
          linkPage: 'jobs',
          read: false,
          createdAt: nowIso(),
        })),
        ...prev.notifications,
      ],
      auditLogs: appendAudit(prev, auth.user, `JOB_${status.toUpperCase()}`, 'job', jobId, note || `Job "${job.title}" -> ${status}`),
    }));
    return { ok: true };
  };

  const adminSaveAssessment: PortalContextValue['adminSaveAssessment'] = (asm) => {
    const auth = requireActiveUser();
    if (!auth.ok || auth.user.role !== 'admin') return { ok: false, error: 'Admin access required.' };
    setDb((prev) => {
      if (asm.id) {
        return {
          ...prev,
          assessments: prev.assessments.map((a) => (a.id === asm.id ? { ...a, ...asm } : a)),
        };
      }
      const created: AssessmentItem = {
        id: `asm_${Date.now()}`,
        title: asm.title || 'New Assessment',
        category: asm.category || 'DSA',
        difficulty: asm.difficulty || 'Medium',
        durationMinutes: asm.durationMinutes || 30,
        isProblemOfTheDay: asm.isProblemOfTheDay || false,
        prompt: asm.prompt || '',
        starterCode: asm.starterCode || '// starter code',
        active: asm.active ?? true,
        createdAt: nowIso(),
      };
      return { ...prev, assessments: [created, ...prev.assessments] };
    });
    return { ok: true };
  };

  const adminCreateAnnouncement = (title: string, message: string, targetRole: 'all' | UserRole): ActionResult => {
    const auth = requireActiveUser();
    if (!auth.ok || auth.user.role !== 'admin') return { ok: false, error: 'Admin access required.' };
    const ann: AnnouncementItem = {
      id: `ann_${Date.now()}`,
      title,
      message,
      targetRole,
      createdBy: auth.user.name,
      createdAt: nowIso(),
    };
    setDb((prev) => ({
      ...prev,
      announcements: [ann, ...prev.announcements],
      auditLogs: appendAudit(prev, auth.user, 'ANNOUNCEMENT_PUBLISHED', 'announcement', ann.id, title),
    }));
    return { ok: true };
  };

  const adminUpdateTicketStatus = (ticketId: string, status: SupportTicket['status']): ActionResult => {
    const auth = requireActiveUser();
    if (!auth.ok || auth.user.role !== 'admin') return { ok: false, error: 'Admin access required.' };
    setDb((prev) => ({
      ...prev,
      tickets: prev.tickets.map((t) => (t.id === ticketId ? { ...t, status } : t)),
    }));
    return { ok: true };
  };

  const adminUpdatePaymentStatus = (paymentId: string, status: PaymentRecord['status']): ActionResult => {
    const auth = requireActiveUser();
    if (!auth.ok || auth.user.role !== 'admin') return { ok: false, error: 'Admin access required.' };
    setDb((prev) => ({
      ...prev,
      payments: prev.payments.map((p) => (p.id === paymentId ? { ...p, status } : p)),
      auditLogs: appendAudit(prev, auth.user, `PAYMENT_${status.toUpperCase()}`, 'payment', paymentId, `Payment marked ${status}`),
    }));
    return { ok: true };
  };

  const createSupportTicket = (subject: string, description: string): ActionResult => {
    const auth = requireActiveUser();
    if (!auth.ok) return auth;
    const tkt: SupportTicket = {
      id: `tkt_${Date.now()}`,
      userId: auth.user.id,
      userName: auth.user.name,
      userRole: auth.user.role,
      subject,
      description,
      status: 'Open',
      createdAt: nowIso(),
    };
    setDb((prev) => ({ ...prev, tickets: [tkt, ...prev.tickets] }));
    return { ok: true };
  };

  const updatePassword = (currentPassword: string, newPassword: string): ActionResult => {
    const auth = requireActiveUser();
    if (!auth.ok) return auth;
    if (auth.user.passwordHash !== hashPassword(currentPassword)) {
      return { ok: false, error: 'Current password is incorrect.' };
    }
    if (newPassword.length < 8) {
      return { ok: false, error: 'New password must be at least 8 characters.' };
    }
    setDb((prev) => ({
      ...prev,
      users: prev.users.map((u) => (u.id === auth.user.id ? { ...u, passwordHash: hashPassword(newPassword) } : u)),
    }));
    return { ok: true };
  };

  const resetDemoDatabase = () => {
    const fresh = createSeedDatabase();
    setDb(fresh);
  };

  return (
    <PortalContext.Provider
      value={{
        db,
        currentUser,
        login,
        register,
        logout,
        updateCandidateProfile,
        saveResume,
        setDefaultResume,
        deleteResume,
        toggleSaveJob,
        applyToJob,
        withdrawApplication,
        submitCodingAssessment,
        toggleExternalConnection,
        sendMessage,
        startOrGetThread,
        markNotificationRead,
        markAllNotificationsRead,
        updateCompanyProfile,
        createOrUpdateJob,
        changeJobStatus,
        updateApplicationStatus,
        scheduleInterview,
        submitInterviewFeedback,
        createOffer,
        respondToOffer,
        inviteCompanyMember,
        updateCompanyMemberRole,
        adminSetUserStatus,
        adminSetUserRole,
        adminVerifyCompany,
        adminModerateJob,
        adminSaveAssessment,
        adminCreateAnnouncement,
        adminUpdateTicketStatus,
        adminUpdatePaymentStatus,
        createSupportTicket,
        updatePassword,
        resetDemoDatabase,
      }}
    >
      {children}
    </PortalContext.Provider>
  );
}

export function usePortal() {
  const ctx = useContext(PortalContext);
  if (!ctx) throw new Error('usePortal must be used inside PortalProvider');
  return ctx;
}
