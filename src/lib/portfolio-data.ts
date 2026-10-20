export type Project = {
  slug: string;
  title: string;
  shortTitle: string;
  domain: string;
  /** One-sentence result shown on cards; every figure comes from the stats or outcomes below. */
  headline: string;
  scale: string;
  reportPages?: number;
  eyebrow: string;
  description: string;
  overview: string;
  image: string;
  gallery: string[];
  github: string;
  year: string;
  featured: boolean;
  tech: string[];
  stats: { value: string; label: string }[];
  statsNote?: string;
  decision: string;
  challenge: string;
  approach: string[];
  outcomes: string[];
  recommendations: string[];
  /** Technical details verified against the project repository. */
  buildHighlights: string[];
};

export const projects: Project[] = [
  {
    slug: "finsight-finance-analysis",
    title: "FinSight — Finance Analysis",
    shortTitle: "FinSight",
    domain: "Finance",
    headline: "85.74% of 50,000 cleaned transactions succeeded, with 9,333 date exceptions flagged for review rather than deleted.",
    scale: "50,000 transactions · 5,000 customers",
    reportPages: 3,
    eyebrow: "Financial transaction analytics",
    description:
      "A three-page Power BI report exploring transactions and customer segments, supported by a reproducible Python analysis and SQLite KPI views.",
    overview:
      "FinSight brings transaction activity, customer segments, locations, and payment statuses into one analytical view. The Power BI report includes Landing, Overview Analysis, and Transactions pages. A separate Jupyter workflow documents data cleaning, quality checks, and reusable SQL calculations across January 2023 to April 2026.",
    image: "/images/projects/finsight-overview.webp",
    gallery: [
      "/images/projects/finsight-overview.webp",
      "/images/projects/finsight-landing.webp",
      "/images/projects/finsight-transactions.webp",
    ],
    github: "https://github.com/OmarRez2/Power-BI-Finance-Analysis",
    year: "2026",
    featured: false,
    tech: ["Power BI", "DAX", "Power Query", "Python", "Pandas", "SQL", "SQLite", "Jupyter", "PBIP", "TMDL"],
    stats: [
      { value: "50,000", label: "Unique transactions" },
      { value: "5,000", label: "Customers in source data" },
      { value: "INR 455.39M", label: "Signed transaction volume" },
      { value: "85.74%", label: "Successful transactions" },
    ],
    statsNote:
      "KPIs are from the notebook-cleaned dataset for January 2023–April 2026, across all transaction statuses. Transaction volume is not bank revenue. Power BI screenshots use a separate cleaning policy: absolute amounts and imputed missing fees; the notebook preserves signed amounts and unknown fees, so totals differ.",
    decision:
      "Help teams explore transaction activity by customer segment, location, and status while keeping data-quality limitations visible.",
    challenge:
      "Duplicate records, missing fees, negative amounts, and transactions dated before customer registration required explicit cleaning decisions before interpreting financial activity.",
    approach: [
      "Modeled customers, transactions, and a calendar in Power BI, with DAX KPIs and interactive filters for transaction exploration.",
      "Built a separate Python notebook to parse dates, review duplicate transaction IDs, and audit missing fees, negative values, and customer relationships.",
      "Created SQLite views for KPI summaries, monthly trends, statuses, segments, locations, transaction types, and quality checks.",
    ],
    outcomes: [
      "Established a notebook baseline of 50,000 unique transactions after reviewed deduplication.",
      "Measured 42,869 successful transactions, representing 85.74% of the cleaned transaction count.",
      "Flagged 9,333 transactions dated before customer registration for business review, while preserving 8 negative amounts and 23 missing fees.",
    ],
    recommendations: [
      "Agree on a consistent policy for negative amounts and unknown fees before comparing Power BI totals with notebook results.",
      "Compare equivalent month windows across years because the dataset ends in April 2026.",
      "Review registration-date exceptions with the data owner and investigate unsuccessful transactions by segment and channel; treat recorded fraud flags as signals requiring validation.",
    ],
    buildHighlights: [
      "22 DAX measures, including prior-year and year-over-year comparisons built with SAMEPERIODLASTYEAR over a calendar table.",
      "A field parameter lets report users switch the metric shown in the main visuals.",
      "Saved as a Power BI Project (PBIP) with a TMDL semantic model, so report and model changes are reviewable in Git.",
      "The notebook removes 68 excess exact duplicate rows, resolves one inspected duplicate ID, and confirms there are no orphan customer keys.",
    ],
  },
  {
    slug: "sales-intelligence-hub",
    title: "Sales Intelligence Hub",
    shortTitle: "Sales Hub",
    domain: "Sales",
    headline: "The West region and Technology category lead $1.12M in sales delivered at a 35.17% profit margin.",
    scale: "488 orders · 366 customers · 40 states",
    reportPages: 4,
    eyebrow: "End-to-end analytics",
    description:
      "A complete sales analytics workflow spanning Python, SQL, Excel, and a four-page Power BI experience.",
    overview:
      "The project turns transactional sales data into a validated reporting model and an executive-ready decision system. It answers where growth comes from, what drives margin, which customers matter most, and where operational performance needs attention.",
    image: "/images/projects/sales-overview.webp",
    gallery: [
      "/images/projects/sales-overview.webp",
      "/images/projects/sales-product-customer.webp",
      "/images/projects/sales-regional.webp",
    ],
    github: "https://github.com/OmarRez2/Sales-Intelligence-Hub",
    year: "2026",
    featured: true,
    tech: ["Power BI", "DAX", "Python", "Pandas", "SQL Server", "T-SQL", "Excel", "Power Query"],
    stats: [
      { value: "$1.12M", label: "Total sales" },
      { value: "$392.7K", label: "Net profit" },
      { value: "35.17%", label: "Profit margin" },
      { value: "488", label: "Orders" },
    ],
    decision:
      "Show leadership where profitable growth is coming from and which markets, categories, and customers deserve attention next.",
    challenge:
      "Management needed one trustworthy view of sales, profitability, customer behavior, regional performance, and fulfilment efficiency.",
    approach: [
      "Cleaned, validated, and explored raw transactions with Python and Excel.",
      "Built reusable SQL views and KPI queries for the reporting layer.",
      "Designed a Power BI model with DAX measures, navigation, drill-through, and focused executive storytelling.",
    ],
    outcomes: [
      "Identified the West as the leading region with $341.2K in sales.",
      "Found Technology to be the top category with $462.9K in sales.",
      "Surfaced California as the highest-performing state with $200.6K in sales.",
    ],
    recommendations: [
      "Protect growth quality by tracking sales and margin together, especially in the leading West region and Technology category.",
      "Use state-level performance exceptions to investigate underperforming markets before they become a wider regional issue.",
      "Monitor fulfilment time by region and product group so operational friction does not weaken customer performance.",
    ],
    buildHighlights: [
      "A Jupyter notebook cleans, validates, and explores the raw workbook with Pandas, NumPy, Matplotlib, and Seaborn.",
      "SQL Server KPI views feed the reporting layer, alongside an exported Excel analysis report.",
      "Four report pages — Landing, Executive Overview, Product & Customer, and Regional & Operations — with slicers, navigation, and drill-through.",
      "Coverage includes 3,831 units sold and a 4.01-day average shipping duration across 40 states.",
    ],
  },
  {
    slug: "uber-trips-analytics",
    title: "Uber Trips Analytics",
    shortTitle: "Uber Trips",
    domain: "Transportation",
    headline: "UberX led demand with 38,744 bookings, and validated trips averaged $4.43 in fare per mile.",
    scale: "103,728 trip records",
    reportPages: 5,
    eyebrow: "Transportation intelligence",
    description:
      "A five-page Power BI and SQL solution analyzing demand, revenue, routes, time behavior, and trip quality.",
    overview:
      "This project transforms more than one hundred thousand trip records into an interactive operational view. The model supports demand planning, vehicle analysis, location decisions, and efficiency monitoring across the full trip lifecycle.",
    image: "/images/projects/uber-overview.webp",
    gallery: ["/images/projects/uber-overview.webp"],
    github: "https://github.com/OmarRez2/Uber",
    year: "2026",
    featured: true,
    tech: ["Power BI", "DAX", "SQL Server", "T-SQL", "Python", "SQLite", "PBIP", "TMDL"],
    stats: [
      { value: "103,728", label: "Bookings" },
      { value: "$1.55M", label: "Booking value" },
      { value: "349K mi", label: "Trip distance" },
      { value: "15.86 min", label: "Avg. duration" },
    ],
    statsNote:
      "Booking value includes surge charges; fare-only revenue is $1.35M. Both are shown because the final revenue definition should be confirmed with the data owner.",
    decision:
      "Help operations align vehicles and locations with demand while keeping route, time, and revenue efficiency visible.",
    challenge:
      "Trip data was detailed but difficult to translate into clear decisions about demand, locations, vehicles, revenue, and data quality.",
    approach: [
      "Profiled and audited trip-level data with Python and reproducible query outputs.",
      "Created a reusable SQL Server layer with analytical queries and performance-focused structures.",
      "Built Overview, Time Analysis, Details, Trip Snapshot, and Guide pages in Power BI.",
    ],
    outcomes: [
      "Identified UberX as the leading vehicle type with 38,744 bookings.",
      "Found June 26 to be the highest-demand day with 4,947 bookings.",
      "Ranked Penn Station/Madison Sq West as the busiest pickup location with 4,475 trips.",
      "Measured clean trip efficiency at $4.43 per mile and $1.04 per minute.",
    ],
    recommendations: [
      "Align vehicle availability with the highest-demand days and most active pickup and drop-off locations.",
      "Use UberX as a capacity-planning benchmark while comparing booking value and trip efficiency across vehicle types.",
      "Track distance and duration exceptions to surface route or data-quality issues before they distort operational KPIs.",
    ],
    buildHighlights: [
      "A SQL Server setup script creates the trip and location tables, five indexes on common filter columns, and reporting views.",
      "Python scripts prepare the SQL Server import and rebuild a SQLite audit database with exported query results.",
      "Duration and speed checks keep 103,438 valid trips (15.08 mph average) for the efficiency metrics.",
      "Source-controlled PBIP/TMDL model with dynamic title measures for the report's slicers and grids.",
    ],
  },
  {
    slug: "bank-loan-analysis",
    title: "Bank Loan Portfolio Analysis",
    shortTitle: "Bank Loan",
    domain: "Lending",
    headline: "86.18% of 38,576 applications are good loans, while 5,333 charged-off loans stay visible beside growth KPIs.",
    scale: "38,576 loan applications",
    reportPages: 3,
    eyebrow: "Risk & portfolio reporting",
    description:
      "A three-page lending portfolio report covering applications, funding, repayment, loan quality, and borrower risk.",
    overview:
      "The report gives decision-makers a focused view of portfolio health, month-to-date movement, borrower segmentation, and loan status. It combines executive KPIs with detailed drill-down analysis across 38,576 records.",
    image: "/images/projects/bank-loan-overview.webp",
    gallery: ["/images/projects/bank-loan-overview.webp"],
    github: "https://github.com/OmarRez2/Bank-Loan",
    year: "2026",
    featured: true,
    tech: ["Power BI", "DAX", "SQL Server", "T-SQL", "Excel", "Power Query"],
    stats: [
      { value: "38,576", label: "Applications" },
      { value: "$435.76M", label: "Funded amount" },
      { value: "86.18%", label: "Good-loan share" },
      { value: "12.05%", label: "Avg. interest" },
    ],
    decision:
      "Give portfolio leaders a fast, balanced view of lending growth, repayment health, and the segments driving credit risk.",
    challenge:
      "Portfolio performance needed to be summarized without hiding the risk split between healthy, current, and charged-off loans.",
    approach: [
      "Prepared and validated loan-level records for consistent analysis.",
      "Developed T-SQL calculations for total, MTD, and month-over-month KPIs.",
      "Designed a custom Power BI theme and three-page navigation for summary, trends, and details.",
    ],
    outcomes: [
      "Classified 33,243 applications as good loans and 5,333 as charged off.",
      "Tracked approximately $370.2M in good-loan funding.",
      "Enabled analysis by state, grade, purpose, term, employment, and home ownership.",
    ],
    recommendations: [
      "Keep the good- versus bad-loan split visible beside growth KPIs so portfolio expansion never hides risk deterioration.",
      "Investigate charged-off applications by grade, purpose, and term to identify segments that need tighter review rules.",
      "Compare month-over-month repayment and funding movement by risk tier to support earlier intervention.",
    ],
    buildHighlights: [
      "T-SQL queries reproduce total, month-to-date, and previous-month KPIs anchored to the latest issue date.",
      "A custom JSON Power BI theme and three-page navigation: Summary, Overview, and Details.",
      "Tracks $473.07M received against $435.76M funded, with a 13.33% average debt-to-income ratio.",
    ],
  },
  {
    slug: "pizza-sales-performance",
    title: "Pizza Sales Performance",
    shortTitle: "Pizza Sales",
    domain: "Retail",
    headline: "Friday is the peak day with 3,538 orders, and Large pizzas bring in about $375.3K of $817.86K revenue.",
    scale: "48,620 order lines · 21,350 orders",
    eyebrow: "Retail performance",
    description:
      "A Power BI and SQL analysis of revenue, orders, product mix, demand patterns, and best- and worst-selling products.",
    overview:
      "The dashboard converts granular order-line data into a clear view of demand, basket behavior, product performance, and time patterns. It helps operators understand what sells, when demand peaks, and where the menu is underperforming.",
    image: "/images/projects/pizza-sales-overview.webp",
    gallery: ["/images/projects/pizza-sales-overview.webp"],
    github: "https://github.com/OmarRez2/Pizza-Sales-Project",
    year: "2026",
    featured: false,
    tech: ["Power BI", "DAX", "SQL Server", "T-SQL", "Excel"],
    stats: [
      { value: "$817.86K", label: "Revenue" },
      { value: "21,350", label: "Orders" },
      { value: "49,574", label: "Pizzas sold" },
      { value: "$38.31", label: "Avg. order" },
    ],
    decision:
      "Translate product and time patterns into practical staffing, inventory, promotion, and menu decisions.",
    challenge:
      "Transaction-level sales data needed to become a practical view of category, size, product, and demand performance.",
    approach: [
      "Cleaned and validated 48,620 transaction lines.",
      "Built SQL calculations for KPIs, time trends, categories, sizes, and rankings.",
      "Designed interactive Power BI filters for category, size, and time-period exploration.",
    ],
    outcomes: [
      "Found Friday to be the busiest day with 3,538 orders.",
      "Identified Large pizzas as the highest-revenue size at roughly $375.3K.",
      "Ranked Thai Chicken Pizza first by revenue at $43,434.25.",
    ],
    recommendations: [
      "Plan staffing and ingredient availability around Friday demand peaks to protect service quality and prevent stock-outs.",
      "Feature high-value Large pizzas and top-selling products in bundles while monitoring the effect on average order value.",
      "Review consistently weak products for pricing, placement, or retirement after validating their contribution margin.",
    ],
    buildHighlights: [
      "SQL queries cover headline KPIs, daily and monthly trends, category and size share, and best- and worst-selling products.",
      "The Classic category led both revenue (about $220.1K) and volume (14,888 pizzas).",
      "The average basket holds 2.32 pizzas per order.",
    ],
  },
];

export type Experience = {
  role: string;
  company: string;
  companyUrl?: string;
  period: string;
  location: string;
  summary: string;
  highlights: string[];
};

export const experiences: Experience[] = [
  {
    role: "Marketing Data Analyst",
    company: "Al Farouk Educational Services",
    companyUrl: "https://www.linkedin.com/company/al-faroukedu/",
    period: "Sep 2026 - Present",
    location: "",
    summary:
      "Analyze marketing performance for educational course launches, tracking click-through rate (CTR) and related campaign KPIs. Query and prepare marketing data, apply statistical analysis, and translate findings into insights and recommendations for the marketing team.",
    highlights: [
      "Track CTR and campaign KPIs for educational course launches.",
      "Prepare marketing data with SQL and apply statistical analysis to identify performance trends.",
      "Present insights and recommendations that support campaign evaluation.",
    ],
  },
  {
    role: "Data Analysis Instructor",
    company: "eYouth",
    period: "Apr 2026 - Present",
    location: "Cairo, Egypt",
    summary:
      "Delivering practical training in data cleaning, exploratory analysis, SQL, Power BI, KPI reporting, and dashboard development.",
    highlights: [
      "Guide learners through hands-on datasets and projects focused on career readiness.",
      "Develop exercises and learning materials, assess learner work, and give actionable feedback on methods, insights, and visualizations.",
    ],
  },
  {
    role: "Programming Instructor",
    company: "Almentor",
    period: "Oct 2023 - Aug 2025",
    location: "Cairo, Egypt",
    summary:
      "Taught Python, data science, AI fundamentals, and analytical problem-solving to more than 100 learners through the DECI Initiative.",
    highlights: [
      "Covered data structures, data analysis, visualization, and machine learning fundamentals with Python.",
      "Developed hands-on exercises and facilitated technical workshops using Python-based datasets.",
    ],
  },
  {
    role: "AI Model Trainer",
    company: "Alignerr",
    period: "2023 - 2026",
    location: "Remote",
    summary:
      "Evaluated model outputs for accuracy, reasoning quality, instruction following, and consistency across coding and NLP tasks.",
    highlights: [
      "Identify errors, recurring quality issues, and improvement opportunities across coding, reasoning, and NLP tasks.",
      "Contribute to quality standards, annotation guidelines, and evaluation workflows.",
    ],
  },
  {
    role: "AI Model Trainer",
    company: "Outlier",
    period: "2023 - 2026",
    location: "Remote",
    summary:
      "Reviewed AI-generated responses and contributed to quality assurance through prompt testing, comparison, and structured feedback.",
    highlights: ["Reviewed responses for correctness, coherence, safety, and alignment with task requirements."],
  },
];

export type Certificate = {
  title: string;
  issuer: string;
  date: string;
  detail: string;
  type: "Professional track" | "Certification" | "Training" | "Recognition";
  image?: string;
};

export const certificates: Certificate[] = [
  {
    title: "Professional Data Analyst Track",
    issuer: "DEPI - MCIT",
    date: "2026 - In progress",
    detail: "214-hour program: 160 hours of technical training in Python, SQL, Excel, and Power BI, 36 hours of soft skills and freelancing, and 18 hours of English.",
    type: "Professional track",
  },
  {
    title: "SQL Masterclass - Advanced Level",
    issuer: "Almentor",
    date: "April 2025",
    detail: "Advanced SQL certification. Credential ID: vdkebl3jgw.",
    type: "Certification",
    image: "/images/certificates/almentor-sql-masterclass.jpg",
  },
  {
    title: "Artificial Intelligence",
    issuer: "Samsung Innovation Campus",
    date: "July - October 2023",
    detail: "Hands-on data science and AI training using Python and machine learning fundamentals.",
    type: "Certification",
    image: "/images/certificates/samsung-ai.jpg",
  },
  {
    title: "HCIA-AI Learning Course",
    issuer: "Huawei ICT Academy - ICT Talent Bank",
    date: "Completed",
    detail: "Huawei artificial intelligence learning course delivered with ICT Talent Bank and the Ministry of Youth and Sports.",
    type: "Training",
    image: "/images/certificates/huawei-hcia-ai.jpeg",
  },
  {
    title: "Web Development Using Python",
    issuer: "Information Technology Institute",
    date: "September - October 2022",
    detail: "150 hours covering HTML, CSS, JavaScript, PostgreSQL, Python, and Django.",
    type: "Training",
    image: "/images/certificates/iti-python-web-development.jpg",
  },
  {
    title: "UI/UX (Front-End) Developer Track",
    issuer: "Information Technology Institute - Tech-Leaps",
    date: "August - October 2022",
    detail: "Online front-end development track focused on user interface implementation and practical web experiences.",
    type: "Training",
    image: "/images/certificates/iti-ui-ux-front-end.jpg",
  },
  {
    title: "Data Analysis Track",
    issuer: "IEEE Egypt - VEP",
    date: "2023",
    detail: "Attendance and participation in the Volunteers Empowerment Program data analysis track.",
    type: "Training",
    image: "/images/certificates/ieee-data-analysis.jpg",
  },
  {
    title: "Codeavour 6.0 Judge Recognition",
    issuer: "Codeavour Egypt",
    date: "February 2025",
    detail: "Recognition for evaluating young innovators and providing structured technical feedback.",
    type: "Recognition",
    image: "/images/certificates/codeavour-judge.jpg",
  },
  {
    title: "Digital Cubs of Egypt Trainer Recognition",
    issuer: "Almentor",
    date: "September 2024",
    detail: "Certificate of appreciation for supporting learners as a trainer in the Digital Cubs of Egypt Initiative.",
    type: "Recognition",
    image: "/images/certificates/almentor-digital-cubs-trainer.jpg",
  },
];

/**
 * Each skill names where it can be verified: project slugs (linked case studies)
 * and/or a source such as the CV, a role, or a training program.
 */
export type Skill = { name: string; projects?: string[]; source?: string };
export type SkillGroup = { title: string; summary: string; skills: Skill[] };

const allProjects = projects.map((project) => project.slug);

export const skillGroups: SkillGroup[] = [
  {
    title: "Analysis & reporting",
    summary: "Turning raw records into trusted KPIs, trends, and recommendations.",
    skills: [
      { name: "Data cleaning & validation", projects: allProjects },
      { name: "KPI reporting", projects: allProjects },
      { name: "Trend & period analysis", projects: allProjects },
      { name: "Business recommendations", projects: allProjects },
      { name: "Exploratory data analysis", projects: ["sales-intelligence-hub", "finsight-finance-analysis"], source: "Kaggle notebooks" },
      { name: "Data-quality auditing", projects: ["finsight-finance-analysis", "uber-trips-analytics"] },
      { name: "Data storytelling", projects: ["sales-intelligence-hub"], source: "DEPI track" },
      { name: "Statistical analysis", source: "Marketing Data Analyst role" },
    ],
  },
  {
    title: "Power BI development",
    summary: "Semantic models, DAX, and report experiences people can navigate.",
    skills: [
      { name: "Power BI Desktop", projects: allProjects },
      { name: "DAX measures", projects: allProjects },
      { name: "Data modeling", projects: ["finsight-finance-analysis", "sales-intelligence-hub", "uber-trips-analytics"] },
      { name: "Power Query", projects: ["finsight-finance-analysis", "sales-intelligence-hub", "bank-loan-analysis"] },
      { name: "Navigation & drill-through", projects: ["sales-intelligence-hub", "uber-trips-analytics", "bank-loan-analysis"] },
      { name: "PBIP & TMDL", projects: ["uber-trips-analytics", "finsight-finance-analysis"] },
      { name: "Time intelligence (YoY)", projects: ["finsight-finance-analysis"] },
      { name: "Field parameters", projects: ["finsight-finance-analysis"] },
      { name: "Dynamic titles", projects: ["uber-trips-analytics"] },
      { name: "Custom report themes", projects: ["bank-loan-analysis"] },
      { name: "Power BI Service", source: "CV" },
      { name: "Row-level security (RLS)", source: "CV" },
    ],
  },
  {
    title: "SQL & databases",
    summary: "Reusable query layers that make KPIs reproducible outside the report.",
    skills: [
      { name: "SQL Server", projects: ["sales-intelligence-hub", "uber-trips-analytics", "bank-loan-analysis", "pizza-sales-performance"] },
      { name: "T-SQL", projects: ["uber-trips-analytics", "bank-loan-analysis", "pizza-sales-performance"] },
      { name: "Views for KPI layers", projects: ["sales-intelligence-hub", "finsight-finance-analysis", "uber-trips-analytics"] },
      { name: "SQLite", projects: ["finsight-finance-analysis", "uber-trips-analytics"] },
      { name: "Indexing", projects: ["uber-trips-analytics"] },
      { name: "Joins, CTEs & aggregations", source: "CV · Almentor SQL Masterclass" },
      { name: "PostgreSQL", source: "CV · ITI training" },
      { name: "MySQL", source: "CV" },
    ],
  },
  {
    title: "Python analytics",
    summary: "Reproducible cleaning, auditing, and exploration in notebooks and scripts.",
    skills: [
      { name: "Python", projects: ["finsight-finance-analysis", "sales-intelligence-hub", "uber-trips-analytics"] },
      { name: "Pandas", projects: ["sales-intelligence-hub", "finsight-finance-analysis"] },
      { name: "Jupyter", projects: ["finsight-finance-analysis", "sales-intelligence-hub"] },
      { name: "NumPy", projects: ["sales-intelligence-hub"] },
      { name: "Matplotlib & Seaborn", projects: ["sales-intelligence-hub"], source: "Kaggle notebooks" },
      { name: "Scikit-learn", source: "Tesla stock notebook (Kaggle)" },
    ],
  },
  {
    title: "Spreadsheets & tooling",
    summary: "The everyday tools around the analysis.",
    skills: [
      { name: "Git & GitHub", projects: allProjects },
      { name: "Excel", projects: ["sales-intelligence-hub", "bank-loan-analysis", "pizza-sales-performance"] },
      { name: "PivotTables", source: "CV" },
      { name: "Tableau", source: "CV" },
      { name: "Power Automate", source: "CV" },
    ],
  },
  {
    title: "AI, ML & communication",
    summary: "Model evaluation work and years of explaining technical ideas clearly.",
    skills: [
      { name: "Technical training", source: "Almentor and eYouth roles" },
      { name: "LLM evaluation & RLHF", source: "Alignerr and Outlier roles" },
      { name: "Prompt engineering", source: "Alignerr and Outlier roles" },
      { name: "Structured written feedback", source: "Instructor and AI trainer roles" },
      { name: "Regression models", source: "Tesla stock notebook (Kaggle)" },
      { name: "Classification, NLP & TensorFlow", source: "CV · Samsung Innovation Campus" },
    ],
  },
];

export function projectBySlug(slug: string) {
  return projects.find((project) => project.slug === slug);
}
