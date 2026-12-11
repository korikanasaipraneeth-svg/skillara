export interface JobItem {
  id: string;
  title: string;
  company: string;
  companyInitial: string;
  location: string;
  type: 'Full-Time' | 'Remote' | 'Hybrid';
  category: 'Design' | 'Engineering' | 'Product' | 'Data & AI';
  salary: string;
  posted: string;
  image?: string;
  tags: string[];
  featured?: boolean;
  description: string;
  requirements: string[];
}

export interface CategoryItem {
  id: string;
  name: string;
  count: string;
  filterKey: 'All' | 'Design' | 'Engineering' | 'Product' | 'Data & AI';
}

export interface ResourceItem {
  id: string;
  tag: string;
  readTime: string;
  title: string;
  excerpt: string;
  accentBg: string;
}

export interface TestimonialItem {
  id: string;
  name: string;
  role: string;
  company: string;
  quote: string;
  initials: string;
}

export const HIRING_COMPANIES = [
  // Tier 1 – Top Global Tech Companies
  { name: 'Google', badge: 'G', bg: '#fef2f2', fg: '#b91c1c' },
  { name: 'Microsoft', badge: 'M', bg: '#eff6ff', fg: '#1d4ed8' },
  { name: 'Amazon', badge: 'A', bg: '#fffbeb', fg: '#b45309' },
  { name: 'Apple', badge: 'A', bg: '#f5f5f4', fg: '#1c1917' },
  { name: 'Meta', badge: '∞', bg: '#eef2ff', fg: '#4338ca' },
  { name: 'Adobe', badge: 'A', bg: '#fff1f2', fg: '#be123c' },
  { name: 'NVIDIA', badge: 'N', bg: '#f0fdf4', fg: '#15803d' },
  { name: 'Salesforce', badge: 'S', bg: '#ecfeff', fg: '#0e7490' },
  // Tier 2 – Strong Product & IT Companies
  { name: 'Flipkart', badge: 'F', bg: '#eff6ff', fg: '#1d4ed8' },
  { name: 'Razorpay', badge: 'R', bg: '#eef2ff', fg: '#3730a3' },
  { name: 'PhonePe', badge: 'P', bg: '#f5f3ff', fg: '#6d28d9' },
  { name: 'Atlassian', badge: 'A', bg: '#eff6ff', fg: '#0369a1' },
  { name: 'ServiceNow', badge: 'S', bg: '#f0fdf4', fg: '#166534' },
  { name: 'Persistent Systems', badge: 'P', bg: '#fff7ed', fg: '#c2410c' },
  { name: 'Coforge', badge: 'C', bg: '#fef2f2', fg: '#991b1b' },
  { name: 'LTIMindtree', badge: 'L', bg: '#eff6ff', fg: '#1e40af' },
  // Tier 3 – IT Services & Mid-size Companies
  { name: 'TCS', badge: 'T', bg: '#eff6ff', fg: '#1e40af' },
  { name: 'Infosys', badge: 'I', bg: '#f0f9ff', fg: '#0369a1' },
  { name: 'Wipro', badge: 'W', bg: '#f5f3ff', fg: '#5b21b6' },
  { name: 'HCLTech', badge: 'H', bg: '#eff6ff', fg: '#1d4ed8' },
  { name: 'Tech Mahindra', badge: 'T', bg: '#fef2f2', fg: '#b91c1c' },
  { name: 'Accenture', badge: '>', bg: '#f5f3ff', fg: '#6d28d9' },
  { name: 'Cognizant', badge: 'C', bg: '#ecfeff', fg: '#0e7490' },
  { name: 'Hexaware', badge: 'H', bg: '#eef2ff', fg: '#4338ca' },
  // Global Enterprise & Semiconductor
  { name: 'IBM', badge: 'I', bg: '#eff6ff', fg: '#1d4ed8' },
  { name: 'Oracle', badge: 'O', bg: '#fef2f2', fg: '#dc2626' },
  { name: 'SAP', badge: 'S', bg: '#f0f9ff', fg: '#0369a1' },
  { name: 'Capgemini', badge: 'C', bg: '#eff6ff', fg: '#0284c7' },
  { name: 'Cisco', badge: 'C', bg: '#ecfeff', fg: '#0e7490' },
  { name: 'Intel', badge: 'I', bg: '#eff6ff', fg: '#1e40af' },
  { name: 'Qualcomm', badge: 'Q', bg: '#eef2ff', fg: '#3730a3' },
  { name: 'Dell Technologies', badge: 'D', bg: '#f0f9ff', fg: '#0369a1' },
  { name: 'Samsung R&D', badge: 'S', bg: '#eff6ff', fg: '#1d4ed8' },
  { name: 'Deloitte USI', badge: 'D', bg: '#f0fdf4', fg: '#15803d' },
  { name: 'NTT DATA', badge: 'N', bg: '#eff6ff', fg: '#1e40af' },
  { name: 'Fujitsu', badge: 'F', bg: '#fef2f2', fg: '#b91c1c' },
  { name: 'DXC Technology', badge: 'D', bg: '#f5f3ff', fg: '#6d28d9' },
  { name: 'EPAM Systems', badge: 'E', bg: '#ecfeff', fg: '#0e7490' },
  { name: 'Publicis Sapient', badge: 'P', bg: '#fff1f2', fg: '#be123c' },
  // Strong IT, Engineering & Analytics
  { name: 'GlobalLogic', badge: 'G', bg: '#fff7ed', fg: '#c2410c' },
  { name: 'Thoughtworks', badge: 'T', bg: '#f5f5f4', fg: '#1c1917' },
  { name: 'Nagarro', badge: 'N', bg: '#f0fdf4', fg: '#15803d' },
  { name: 'UST', badge: 'U', bg: '#eff6ff', fg: '#1d4ed8' },
  { name: 'Virtusa', badge: 'V', bg: '#fef2f2', fg: '#b91c1c' },
  { name: 'Genpact', badge: 'G', bg: '#fff1f2', fg: '#be123c' },
  { name: 'Sutherland', badge: 'S', bg: '#eef2ff', fg: '#4338ca' },
  { name: 'Amdocs', badge: 'A', bg: '#fffbeb', fg: '#b45309' },
  { name: 'L&T Technology Services', badge: 'L', bg: '#eff6ff', fg: '#1e40af' },
  { name: 'Tata Elxsi', badge: 'T', bg: '#f0f9ff', fg: '#0369a1' },
  { name: 'KPIT Technologies', badge: 'K', bg: '#f0fdf4', fg: '#166534' },
  { name: 'Mastek', badge: 'M', bg: '#eff6ff', fg: '#1d4ed8' },
  { name: 'Happiest Minds', badge: 'H', bg: '#fffbeb', fg: '#b45309' },
  { name: 'Fractal Analytics', badge: 'F', bg: '#eef2ff', fg: '#3730a3' },
  { name: 'Tiger Analytics', badge: 'T', bg: '#fff7ed', fg: '#c2410c' },
  { name: 'Mu Sigma', badge: 'M', bg: '#fef2f2', fg: '#991b1b' },
  { name: 'EXL', badge: 'E', bg: '#fff7ed', fg: '#c2410c' },
  { name: 'WNS', badge: 'W', bg: '#eff6ff', fg: '#1e40af' },
  { name: 'eClerx', badge: 'E', bg: '#f5f3ff', fg: '#6d28d9' },
  { name: 'Optum', badge: 'O', bg: '#fff7ed', fg: '#c2410c' },
  // Growing Software & Technology Companies
  { name: 'Newgen Software', badge: 'N', bg: '#eff6ff', fg: '#1d4ed8' },
  { name: 'Intellect Design Arena', badge: 'I', bg: '#eef2ff', fg: '#4338ca' },
  { name: 'Sonata Software', badge: 'S', bg: '#f0f9ff', fg: '#0369a1' },
  { name: 'Nucleus Software', badge: 'N', bg: '#eff6ff', fg: '#1e40af' },
  { name: 'Trianz', badge: 'T', bg: '#ecfeff', fg: '#0e7490' },
  { name: 'HTC Global Services', badge: 'H', bg: '#fef2f2', fg: '#b91c1c' },
  { name: 'Mastech Digital', badge: 'M', bg: '#f0f9ff', fg: '#0369a1' },
  { name: 'Avenga', badge: 'A', bg: '#f5f3ff', fg: '#6d28d9' },
  { name: 'iMerit', badge: 'I', bg: '#f0fdf4', fg: '#15803d' },
  { name: 'Nous Infosystems', badge: 'N', bg: '#eff6ff', fg: '#1d4ed8' },
  { name: 'NetSmartz', badge: 'N', bg: '#fffbeb', fg: '#b45309' },
  { name: 'Jade Global', badge: 'J', bg: '#f0fdf4', fg: '#166534' },
  { name: 'Kyndryl', badge: 'K', bg: '#fef2f2', fg: '#dc2626' },
  { name: 'Unisys', badge: 'U', bg: '#ecfeff', fg: '#0e7490' },
  { name: 'Eviden', badge: 'E', bg: '#fff7ed', fg: '#c2410c' },
];

export const TRENDING_SKILLS = [
  'UI/UX Design',
  'React & Next.js',
  'Product Strategy',
  'Data Science',
];

export const JOB_CATEGORIES: CategoryItem[] = [
  { id: 'all', name: 'All Roles', count: '1,240+ roles', filterKey: 'All' },
  { id: 'design', name: 'Design', count: '280+ roles', filterKey: 'Design' },
  { id: 'engineering', name: 'Engineering', count: '520+ roles', filterKey: 'Engineering' },
  { id: 'product', name: 'Product', count: '190+ roles', filterKey: 'Product' },
  { id: 'data', name: 'Data & AI', count: '250+ roles', filterKey: 'Data & AI' },
];

export const JOBS_DATA: JobItem[] = [
  {
    id: 'job-1',
    image: 'https://images.unsplash.com/photo-1561070791-2526d30994b5?auto=format&fit=crop&w=900&q=80',
    title: 'Senior Product Designer',
    company: 'Google',
    companyInitial: 'G',
    location: 'Bengaluru / Hybrid',
    type: 'Hybrid',
    category: 'Design',
    salary: '₹32L – ₹46L',
    posted: '2d ago',
    tags: ['Design Systems', 'Figma', 'User Research'],
    featured: true,
    description:
      'Lead end-to-end product design for next-generation workspace tools, shaping intuitive workflows and cohesive design systems.',
    requirements: [
      '5+ years of product design experience across web and mobile.',
      'Strong portfolio demonstrating systems thinking and craft.',
      'Experience partnering closely with engineering and product leads.',
    ],
  },
  {
    id: 'job-2',
    image: 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&w=900&q=80',
    title: 'Staff Frontend Engineer',
    company: 'Microsoft',
    companyInitial: 'M',
    location: 'Hyderabad / Remote',
    type: 'Remote',
    category: 'Engineering',
    salary: '₹38L – ₹54L',
    posted: '1d ago',
    tags: ['React', 'TypeScript', 'Performance'],
    featured: true,
    description:
      'Architect high-performance web applications with React and TypeScript, mentoring engineers and elevating frontend standards.',
    requirements: [
      '6+ years building complex, accessible React/TypeScript applications.',
      'Deep understanding of browser rendering, state, and bundle optimization.',
      'Track record of leading cross-team technical initiatives.',
    ],
  },
  {
    id: 'job-3',
    image: 'https://images.unsplash.com/photo-1552664730-d307ca884978?auto=format&fit=crop&w=900&q=80',
    title: 'Product Manager, Growth',
    company: 'Amazon',
    companyInitial: 'A',
    location: 'Bengaluru',
    type: 'Full-Time',
    category: 'Product',
    salary: '₹28L – ₹42L',
    posted: '3d ago',
    tags: ['Experimentation', 'Analytics', 'B2C'],
    description:
      'Own activation and retention funnels for millions of learners and professionals, turning data insights into high-impact launches.',
    requirements: [
      '4+ years in product management with measurable growth outcomes.',
      'Fluency in A/B testing, SQL, and funnel diagnostics.',
      'Clear written communication and customer obsession.',
    ],
  },
  {
    id: 'job-4',
    image: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=900&q=80',
    title: 'Applied Data Scientist',
    company: 'Meta',
    companyInitial: 'M',
    location: 'Remote',
    type: 'Remote',
    category: 'Data & AI',
    salary: '₹35L – ₹50L',
    posted: '4d ago',
    tags: ['Python', 'LLMs', 'Ranking'],
    description:
      'Build intelligent job-matching and recommendation models that connect candidates with meaningful career opportunities.',
    requirements: [
      'MS/PhD or 4+ years in applied machine learning and NLP.',
      'Production experience with Python, PyTorch, and ranking systems.',
      'Passion for fairness and interpretability in AI.',
    ],
  },
  {
    id: 'job-5',
    image: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&w=900&q=80',
    title: 'Cloud Solutions Architect',
    company: 'TATA',
    companyInitial: 'T',
    location: 'Mumbai / Hybrid',
    type: 'Hybrid',
    category: 'Engineering',
    salary: '₹26L – ₹38L',
    posted: '5d ago',
    tags: ['AWS', 'Kubernetes', 'Security'],
    description:
      'Design resilient, cloud-native enterprise architectures for global clients undergoing digital transformation.',
    requirements: [
      '5+ years designing distributed cloud systems on AWS or Azure.',
      'Hands-on expertise with Kubernetes, Terraform, and zero-trust security.',
      'Strong client-facing consulting skills.',
    ],
  },
  {
    id: 'job-6',
    image: 'https://images.unsplash.com/photo-1531403009284-440f080d1e12?auto=format&fit=crop&w=900&q=80',
    title: 'UX Research Lead',
    company: 'Infosys',
    companyInitial: 'I',
    location: 'Pune / Hybrid',
    type: 'Hybrid',
    category: 'Design',
    salary: '₹24L – ₹34L',
    posted: '1w ago',
    tags: ['Qualitative', 'Usability', 'Strategy'],
    description:
      'Guide foundational user research across enterprise and consumer platforms, translating human insights into product direction.',
    requirements: [
      '5+ years leading mixed-methods UX research.',
      'Experience synthesizing insights for executive stakeholders.',
      'Empathetic, rigorous, and collaborative approach.',
    ],
  },
];

export const CAREER_RESOURCES: ResourceItem[] = [
  {
    id: 'res-1',
    tag: 'PORTFOLIO CRAFT',
    readTime: '6 min read',
    title: 'How to Turn Your Career Story Into a Memorable Portfolio',
    excerpt:
      'Frame your projects around decisions, constraints, and real outcomes so hiring teams remember your craft.',
    accentBg: 'bg-[#fffbff]',
  },
  {
    id: 'res-2',
    tag: 'RESUME STRATEGY',
    readTime: '4 min read',
    title: 'Writing a Resume That Reads Like an Editorial Portfolio',
    excerpt:
      'Replace generic bullet lists with crisp, scannable impact statements tailored to modern hiring managers.',
    accentBg: 'bg-[#f5f3ff]',
  },
  {
    id: 'res-3',
    tag: 'CAREER TRANSITION',
    readTime: '8 min read',
    title: 'The 30-Day Skill Journal for Switching Into Product & AI',
    excerpt:
      'A structured weekly cadence for building proof-of-work projects and connecting with mentors.',
    accentBg: 'bg-[#fffbff]',
  },
  {
    id: 'res-4',
    tag: 'OFFER NEGOTIATION',
    readTime: '5 min read',
    title: 'Negotiating Your Offer With Clarity and Confidence',
    excerpt:
      'Practical scripts and benchmarks to evaluate total compensation, equity, and growth trajectory.',
    accentBg: 'bg-[#f5f3ff]',
  },
];

export const TESTIMONIALS: TestimonialItem[] = [
  {
    id: 't-1',
    name: 'Aarav Mehta',
    role: 'Senior Product Designer',
    company: 'Google',
    initials: 'AM',
    quote:
      'Skillora felt like a calm, curated journal rather than a noisy job board. I found my current role in two weeks.',
  },
  {
    id: 't-2',
    name: 'Priya Nair',
    role: 'Staff Frontend Engineer',
    company: 'Microsoft',
    initials: 'PN',
    quote:
      'The one-click tailored application and transparent salary ranges saved me hours of guesswork.',
  },
  {
    id: 't-3',
    name: 'Rohan Kulkarni',
    role: 'Engineering Manager',
    company: 'Amazon',
    initials: 'RK',
    quote:
      'As a hiring lead, the quality of candidate profiles on Skillora is consistently thoughtful and well-prepared.',
  },
];
