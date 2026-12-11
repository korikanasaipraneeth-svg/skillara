import * as pdfjsLib from 'pdfjs-dist';

pdfjsLib.GlobalWorkerOptions.workerSrc = new URL(
  'pdfjs-dist/build/pdf.worker.min.mjs',
  import.meta.url
).toString();

export async function extractTextFromResumeFile(file: File): Promise<string> {
  const name = file.name.toLowerCase();
  if (name.endsWith('.pdf') || file.type === 'application/pdf') {
    const buffer = await file.arrayBuffer();
    const pdf = await pdfjsLib.getDocument({ data: buffer }).promise;
    const pages: string[] = [];
    for (let i = 1; i <= pdf.numPages; i++) {
      const page = await pdf.getPage(i);
      const content = await page.getTextContent();
      const pageText = content.items
        .map((item) => ('str' in item ? item.str : ''))
        .join(' ');
      pages.push(pageText);
    }
    return pages.join('\n').trim();
  }
  return (await file.text()).trim();
}

export const TECH_SKILLS = [
  'python', 'java', 'c++', 'c#', 'golang', 'go', 'rust', 'javascript', 'typescript', 'php', 'ruby', 'swift', 'kotlin', 'scala',
  'flask', 'django', 'fastapi', 'spring boot', 'spring', 'hibernate', 'express', 'nestjs', 'react', 'react.js', 'angular', 'vue', 'vue.js',
  'next.js', 'node.js', 'bootstrap', 'tailwind css', 'jquery', 'asp.net', 'laravel',
  'aws', 'amazon web services', 'azure', 'google cloud', 'gcp', 'docker', 'kubernetes', 'k8s', 'terraform', 'ansible', 'jenkins',
  'ci/cd', 'github actions', 'gitlab', 'linux', 'unix', 'bash', 'powershell', 'helm', 'nginx', 'apache',
  'sql', 'mysql', 'postgresql', 'postgres', 'sqlite', 'mongodb', 'redis', 'elasticsearch', 'cassandra', 'oracle', 'mariadb', 'dynamodb',
  'rest api', 'restful api', 'graphql', 'microservices', 'grpc', 'soap', 'kafka', 'rabbitmq', 'celery', 'event-driven architecture',
  'machine learning', 'deep learning', 'nlp', 'computer vision', 'tensorflow', 'pytorch', 'scikit-learn', 'sklearn', 'pandas', 'numpy',
  'data science', 'tableau', 'power bi', 'spark', 'hadoop', 'airflow', 'llm', 'genai', 'generative ai', 'transformers', 'langchain',
  'git', 'github', 'jira', 'confluence', 'agile', 'scrum', 'kanban', 'postman', 'swagger', 'junit', 'pytest', 'selenium',
];

export const SOFT_SKILLS = [
  'leadership', 'team management', 'communication', 'problem solving', 'critical thinking',
  'adaptability', 'collaboration', 'time management', 'conflict resolution', 'negotiation',
  'stakeholder management', 'mentorship', 'presentation', 'analytical thinking',
];

export const DEGREES = [
  'b.tech', 'btech', 'b.e.', 'm.tech', 'mtech', 'm.s.', 'b.sc', 'bsc', 'm.sc', 'msc',
  'bca', 'mca', 'bba', 'mba', 'ph.d', 'phd', 'bachelor of technology', 'master of technology',
  'bachelor of engineering', 'master of computer applications', 'bachelor of science', 'master of science',
  'diploma in engineering', 'associate degree',
];

export const LOCATIONS = [
  'bangalore', 'bengaluru', 'hyderabad', 'pune', 'mumbai', 'delhi', 'noida', 'gurgaon', 'gurugram',
  'chennai', 'kolkata', 'ahmedabad', 'kochi', 'coimbatore', 'chandigarh', 'jaipur', 'remote',
  'san francisco', 'new york', 'london', 'singapore', 'dubai', 'austin', 'seattle',
];

export interface ResumeScanResult {
  valid: boolean;
  message: string;
  atsScore: number;
  techSkills: string[];
  softSkills: string[];
  degrees: string[];
  locations: string[];
  hasContact: boolean;
  hasExperience: boolean;
  hasEducation: boolean;
  hasSkills: boolean;
}

export function scanResumeText(rawText: string): ResumeScanResult {
  const clean = (rawText || '').trim();
  if (clean.length < 80) {
    return {
      valid: false,
      message: 'Insufficient readable text found. Paste resume text or upload a text-readable PDF/DOCX/TXT resume.',
      atsScore: 0,
      techSkills: [],
      softSkills: [],
      degrees: [],
      locations: [],
      hasContact: false,
      hasExperience: false,
      hasEducation: false,
      hasSkills: false,
    };
  }

  const lower = clean.toLowerCase();
  const hasContact =
    /[a-zA-Z0-9_.+-]+@[a-zA-Z0-9-]+\.[a-zA-Z0-9-.]+/.test(clean) ||
    /(?:\+?\d{1,3}[-\s.]?)?\(?\d{3,5}\)?[-\s.]?\d{3,5}/.test(clean);

  const hasExperience = ['experience', 'work history', 'employment', 'responsibilities', 'worked at', 'designation', 'job title'].some((w) =>
    lower.includes(w)
  );
  const hasEducation = ['education', 'academic', 'university', 'college', 'degree', 'b.tech', 'btech', 'b.e.', 'm.tech', 'mca', 'bca', 'bachelor', 'master', 'qualification'].some((w) =>
    lower.includes(w)
  );
  const hasSkills = ['skills', 'technical skills', 'core competencies', 'technologies', 'proficiencies', 'frameworks'].some((w) =>
    lower.includes(w)
  );

  const escapeReg = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const techSkills = TECH_SKILLS.filter((s) => new RegExp(`\\b${escapeReg(s)}\\b`, 'i').test(lower));
  const softSkills = SOFT_SKILLS.filter((s) => new RegExp(`\\b${escapeReg(s)}\\b`, 'i').test(lower));
  const degrees = DEGREES.filter((d) => new RegExp(`\\b${escapeReg(d)}\\b`, 'i').test(lower));
  const locations = LOCATIONS.filter((l) => new RegExp(`\\b${escapeReg(l)}\\b`, 'i').test(lower));

  const categoryCount = [hasContact, hasExperience, hasEducation, hasSkills].filter(Boolean).length;
  if (categoryCount < 2) {
    return {
      valid: false,
      message: 'Document does not match standard resume structure (missing Contact, Experience, Education, or Skills sections).',
      atsScore: 20,
      techSkills,
      softSkills,
      degrees,
      locations,
      hasContact,
      hasExperience,
      hasEducation,
      hasSkills,
    };
  }

  let atsScore = 35;
  if (hasContact) atsScore += 15;
  if (hasExperience) atsScore += 15;
  if (hasEducation) atsScore += 15;
  if (hasSkills) atsScore += 10;
  atsScore += Math.min(10, techSkills.length * 2);

  return {
    valid: true,
    message: 'Resume validated and scanned successfully.',
    atsScore: Math.min(100, atsScore),
    techSkills,
    softSkills,
    degrees,
    locations,
    hasContact,
    hasExperience,
    hasEducation,
    hasSkills,
  };
}
