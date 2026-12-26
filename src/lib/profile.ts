import { projects } from "./projects";

export const siteUrl = "https://omarrez2.github.io";

export const contact = {
  email: "orezk337@gmail.com",
  phone: "+20 100 212 7404",
  phoneHref: "tel:+201002127404",
  whatsapp: `https://wa.me/201002127404?text=${encodeURIComponent("Hello Omar, I visited your portfolio and would like to talk.")}`,
  location: "Cairo, Egypt",
  linkedin: "https://www.linkedin.com/in/omar-rezk-70868b211/",
  github: "https://github.com/OmarRez2",
  kaggle: "https://www.kaggle.com/omarrezk",
  facebook: "https://www.facebook.com/profile.php?id=100007444755586",
  instagram: "https://www.instagram.com/3omar_rez2/",
};

/** The URL is linked from GitHub and old applications, so the file name never changes. */
export const cv = { href: "/documents/Omar-Mahmoud-Sophy-Rezk-CV.pdf", download: "Omar-Rezk-CV.pdf" };

export const roles = "Data Analyst, BI Analyst and Power BI Developer";

// eYouth's final 2026 impact card. Session dates are distinct from employment dates.
export const teachingImpact = {
  id: "eyouth-deci-2026",
  report: "https://eyouth-impact-2026.pages.dev/r/Qvo5bHHDEc7wt_v1",
  students: "168",
  sessions: "26",
  rating: "4.73/5",
};

export type Experience = {
  role: string;
  company: string;
  companyUrl?: string;
  period: string;
  location?: string;
  track: "Analytics" | "Teaching" | "AI evaluation";
  summary: string;
  highlights: string[];
  impact?: typeof teachingImpact;
};

export const experiences: Experience[] = [
  {
    role: "Marketing Data Analyst",
    company: "Al Farouk Educational Services",
    companyUrl: "https://www.linkedin.com/company/al-faroukedu/",
    period: "Sep 2026 to present",
    track: "Analytics",
    summary: "I manage the marketing database in Supabase (PostgreSQL) and build Python pipelines for campaign analysis. I automate checks for weekly and monthly management reports.",
    highlights: [
      "Maintain SQL tables and views. My Python ETL pipeline extracts, cleans, transforms and validates social media exports before loading them into a consistent history.",
      "Analyse course launches using SQL and statistics. I track click-through rates and flag periods that cannot be compared fairly.",
      "Built an interactive dashboard in Arabic and English using React, TypeScript and Supabase so managers can follow campaign KPIs.",
      "Reconcile report figures with source files and present findings and recommendations to management to guide campaign decisions.",
    ],
  },
  {
    role: "Data Analysis Instructor",
    company: "eYouth",
    impact: teachingImpact,
    period: "Apr 2026 to present",
    location: "Cairo, Egypt",
    track: "Teaching",
    summary: "I teach data cleaning, exploratory analysis, SQL, Power BI, KPI reporting and dashboard development through hands-on projects.",
    highlights: [
      "Guide learners through practical datasets with career readiness in mind.",
      "Write exercises and learning materials, assess work, and give specific feedback on methods, insights and visuals.",
    ],
  },
  {
    role: "Programming Instructor",
    company: "Almentor",
    period: "Oct 2023 to Aug 2025",
    location: "Cairo, Egypt",
    track: "Teaching",
    summary: "I taught Python, data science, AI fundamentals and analytical problem-solving to more than 100 learners through the DECI Initiative.",
    highlights: [
      "Covered data structures, data analysis, visualization and machine learning fundamentals with Python.",
      "Wrote hands-on exercises and ran technical workshops on Python-based datasets.",
    ],
  },
  {
    role: "AI Model Trainer",
    company: "Alignerr",
    period: "2023 to 2026",
    location: "Remote",
    track: "AI evaluation",
    summary: "I evaluated model outputs for accuracy, reasoning quality, instruction following and consistency across coding and NLP tasks.",
    highlights: [
      "Identified errors, recurring quality issues and improvement opportunities.",
      "Contributed to quality standards, annotation guidelines and evaluation workflows.",
    ],
  },
  {
    role: "AI Model Trainer",
    company: "Outlier",
    period: "2023 to 2026",
    location: "Remote",
    track: "AI evaluation",
    summary: "I reviewed AI-generated responses through prompt testing, comparison and structured feedback.",
    highlights: ["Checked responses for correctness, coherence, safety and alignment with task requirements."],
  },
];

export const education = {
  degree: "B.Sc. in Computers and Artificial Intelligence",
  school: "Benha University",
  period: "2019 to 2023",
  detail: "Graduation project grade: A+",
};

export type Certificate = {
  id?: string;
  report?: string;
  title: string;
  issuer: string;
  date: string;
  detail: string;
  group: "Data and AI" | "Development" | "Recognition";
  project?: string;
  image?: { src: string; original: string; width: number; height: number };
};

const scan = (name: string, width: number, height: number, ext = "jpg") => ({
  src: `/images/certificates/${name}.webp`,
  original: `/images/certificates/${name}.${ext}`,
  width,
  height,
});

export const certificates: Certificate[] = [
  {
    title: "Professional Data Analyst Track",
    issuer: "Digital Egypt Pioneers Initiative (DEPI), Ministry of Communications and Information Technology",
    date: "Completed 2026",
    project: "meridian-supply-chain-intelligence",
    detail: "214 hours: 160 of technical training in Python, SQL, Excel and Power BI, 36 of soft skills and freelancing, and 18 of English. Wide World Importers was my team's graduation project.",
    group: "Data and AI",
  },
  {
    id: teachingImpact.id,
    report: teachingImpact.report,
    title: "DECI 2026 teaching and mentoring",
    issuer: "eYouth · Certificate of Appreciation",
    date: "19 December 2026",
    detail: "For teaching and mentoring students in the Digital Egypt Cubs Initiative (DECI) 2026. Certificate ID EY-DECI26-0022.",
    group: "Recognition",
    image: scan(teachingImpact.id, 1800, 1274, "pdf"),
  },
  {
    title: "SQL Masterclass, Advanced Level",
    issuer: "Almentor",
    date: "April 2025",
    detail: "Advanced SQL course. Credential ID vdkebl3jgw.",
    group: "Data and AI",
    image: scan("almentor-sql-masterclass", 1185, 829),
  },
  {
    title: "Artificial Intelligence",
    issuer: "Samsung Innovation Campus",
    date: "July to October 2023",
    detail: "Hands-on data science and AI training with Python and machine learning fundamentals.",
    group: "Data and AI",
    image: scan("samsung-ai", 1320, 946),
  },
  {
    title: "Data Analysis Track",
    issuer: "IEEE Egypt, Volunteers Empowerment Program",
    date: "2023",
    detail: "Certificate of attendance for the program's data analysis track.",
    group: "Data and AI",
    image: scan("ieee-data-analysis", 1320, 928),
  },
  {
    title: "HCIA-AI Learning Course",
    issuer: "Huawei and ICT Talent Bank, with the Ministry of Youth and Sports",
    date: "Undated certificate",
    detail: "Huawei's artificial intelligence learning course. This is a course certificate, not the HCIA exam.",
    group: "Data and AI",
    image: scan("huawei-hcia-ai", 1320, 898, "jpeg"),
  },
  {
    title: "Web Development Using Python",
    issuer: "Information Technology Institute (ITI)",
    date: "September to October 2022",
    detail: "150 hours of HTML, CSS, JavaScript, PostgreSQL, Python and Django.",
    group: "Development",
    image: scan("iti-python-web-development", 1218, 1600),
  },
  {
    title: "UI/UX (Front-End) Developer Track",
    issuer: "Information Technology Institute (ITI), Tech-Leaps",
    date: "August to October 2022",
    detail: "Online track on building user interfaces for the web.",
    group: "Development",
    image: scan("iti-ui-ux-front-end", 1278, 879),
  },
  {
    title: "Codeavour 6.0 judge",
    issuer: "Codeavour Egypt",
    date: "February 2025",
    detail: "Recognition for judging young innovators' projects.",
    group: "Recognition",
    image: scan("codeavour-judge", 1800, 1280),
  },
  {
    title: "Digital Cubs of Egypt trainer",
    issuer: "Almentor",
    date: "September 2024",
    detail: "Certificate of appreciation for training learners in the initiative.",
    group: "Recognition",
    image: scan("almentor-digital-cubs-trainer", 1320, 783),
  },
];

const FIN = "finsight-finance-analysis";
const WWI = "meridian-supply-chain-intelligence";
const SAL = "sales-intelligence-hub";
const UBR = "uber-trips-analytics";
const BNK = "bank-loan-analysis";
const PIZ = "pizza-sales-performance";
const all = projects.map((project) => project.slug);

/** Skills a visitor can check in a public project. `projects` holds case study slugs. */
export const skillGroups: {
  title: string;
  example: string;
  contribution: string;
  tools?: string;
  skills: { name: string; projects: string[] }[];
}[] = [
  {
    title: "Analysis",
    example: WWI,
    contribution: "I connected our team’s SQL Server warehouse to Power BI and documented how we checked invoice totals and report measures.",
    skills: [
      { name: "KPI definition and reporting", projects: all },
      { name: "Data cleaning and validation", projects: [WWI, FIN, UBR, SAL] },
      { name: "Data-quality auditing", projects: [WWI, FIN, UBR] },
      { name: "Trend and period analysis", projects: [WWI, FIN, BNK, PIZ] },
      { name: "Exploratory analysis", projects: [FIN, SAL] },
    ],
  },
  {
    title: "Power BI",
    example: FIN,
    contribution: "I built the model and DAX measures behind the transaction report, including year-on-year comparisons.",
    skills: [
      { name: "Report design", projects: [FIN, UBR, BNK, SAL, PIZ] },
      { name: "DAX measures", projects: [FIN, UBR, BNK, SAL, PIZ] },
      { name: "Data modeling", projects: [FIN, UBR, SAL] },
      { name: "Power Query (M)", projects: [FIN, UBR] },
      { name: "Page navigation", projects: [UBR, BNK, SAL, PIZ] },
      { name: "Drill-through pages", projects: [FIN, UBR] },
      { name: "PBIP and TMDL in Git", projects: [FIN, UBR] },
      { name: "Time intelligence", projects: [FIN] },
      { name: "Field parameters", projects: [FIN] },
    ],
  },
  {
    title: "SQL & data",
    example: UBR,
    contribution: "I wrote SQL Server queries to compare demand by weekday, accounting for how often each day appeared in the data.",
    tools: "I’ve worked with Supabase (PostgreSQL) at Al Farouk, managing SQL tables and views for recurring reports.",
    skills: [
      { name: "SQL Server and T-SQL", projects: [WWI, UBR, BNK, SAL, PIZ] },
      { name: "KPI views", projects: [FIN, UBR, SAL] },
      { name: "Warehouse integration and reconciliation", projects: [WWI] },
      { name: "SQLite", projects: [FIN, UBR] },
      { name: "Indexing", projects: [UBR] },
    ],
  },
  {
    title: "Python & tools",
    example: SAL,
    contribution: "I used Python and Excel to clean and explore the sales data before building the Power BI report.",
    skills: [
      { name: "Pandas and Jupyter", projects: [WWI, FIN, SAL] },
      { name: "Python scripting and automation", projects: [WWI, UBR] },
      { name: "Excel", projects: [BNK, SAL, PIZ] },
      { name: "Git and GitHub", projects: all },
      { name: "TypeScript and D3", projects: [WWI] },
    ],
  },
];

/** Listed on the CV or used at work, without a public project to inspect. */
export const otherSkills: { name: string; source: string }[] = [
  { name: "Statistical analysis", source: "current marketing analytics role" },
  { name: "Power BI Service and row-level security", source: "CV" },
  { name: "Supabase and PostgreSQL", source: "marketing database at Al Farouk" },
  { name: "Python ETL and automated reporting", source: "weekly and monthly reporting at Al Farouk" },
  { name: "MySQL", source: "CV" },
  { name: "Tableau, Power Automate and PivotTables", source: "CV" },
  { name: "Scikit-learn", source: "Tesla stock notebook on Kaggle" },
  { name: "TensorFlow, classification and NLP", source: "CV and Samsung Innovation Campus" },
  { name: "LLM evaluation and RLHF", source: "Alignerr and Outlier roles" },
];
