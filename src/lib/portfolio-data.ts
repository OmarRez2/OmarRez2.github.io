/** A file or page a reviewer can open, and what it proves. */
export type Evidence = { label: string; href: string; shows: string };
/** One page or view of a report, shown in the dashboard viewer. */
export type ReportView = { src: string; label: string; width: number; height: number };
export type MetricDefinition = { name: string; definition: string };

export type Project = {
  slug: string;
  title: string;
  shortTitle: string;
  domain: string;
  eyebrow: string;
  /** The business question the analysis answers. */
  question: string;
  /** What Omar personally did. For team work, names the team and the role. */
  role: string;
  team?: string;
  /** One-sentence supported finding; every figure also appears in stats, outcomes or buildHighlights. */
  headline: string;
  scale: string;
  reportPages?: number;
  description: string;
  overview: string;
  /** Report views; the first is the hero and card image. */
  views: ReportView[];
  github: string;
  liveUrl?: string;
  year: string;
  featured: boolean;
  tech: string[];
  stats: { value: string; label: string }[];
  statsNote?: string;
  challenge: string;
  approach: string[];
  /** Findings from the analysis. These are not outcomes a business achieved. */
  outcomes: string[];
  recommendations: string[];
  /** Technical details verified against the project repository. */
  buildHighlights: string[];
  metrics: MetricDefinition[];
  evidence: Evidence[];
};

const gh = (repo: string, path = "") =>
  `https://github.com/OmarRez2/${repo}${path ? `/blob/main/${path.split("/").map(encodeURIComponent).join("/")}` : ""}`;

export const projects: Project[] = [
  {
    slug: "finsight-finance-analysis",
    title: "FinSight — Finance Analysis",
    shortTitle: "FinSight",
    domain: "Finance",
    eyebrow: "Financial transaction analytics",
    question:
      "Which customer segments, locations, and payment statuses drive transaction activity, and which records need review before anyone trusts the totals?",
    role: "Solo project. I cleaned and audited the data in a Python notebook, wrote the SQLite KPI views, and built the Power BI model, DAX measures, and three report pages.",
    headline: "85.74% of 50,000 cleaned transactions succeeded, with 9,333 date exceptions flagged for review rather than deleted.",
    scale: "50,000 transactions · 5,000 customers",
    reportPages: 3,
    description:
      "A three-page Power BI report on transactions and customer segments, backed by a reproducible Python audit and SQLite KPI views.",
    overview:
      "FinSight brings transaction activity, customer segments, locations, and payment statuses into one analytical view. The Power BI report has Landing, Overview Analysis, and Transactions pages. A separate Jupyter workflow documents the cleaning decisions, quality checks, and reusable SQL calculations for January 2023 to April 2026.",
    views: [
      { src: "/images/projects/finsight-overview.webp", label: "Overview Analysis", width: 1429, height: 805 },
      { src: "/images/projects/finsight-transactions.webp", label: "Transactions", width: 1422, height: 800 },
      { src: "/images/projects/finsight-landing.webp", label: "Landing", width: 1505, height: 835 },
    ],
    github: gh("Power-BI-Finance-Analysis"),
    year: "2026",
    featured: true,
    tech: ["Power BI", "DAX", "Power Query", "Python", "Pandas", "SQL", "SQLite", "Jupyter", "PBIP", "TMDL"],
    stats: [
      { value: "50,000", label: "Unique transactions" },
      { value: "5,000", label: "Customers in source data" },
      { value: "INR 455.39M", label: "Signed transaction volume" },
      { value: "85.74%", label: "Successful transactions" },
    ],
    statsNote:
      "KPIs come from the notebook-cleaned dataset (January 2023–April 2026, all transaction statuses). Transaction volume is not bank revenue. The Power BI screenshots use a different cleaning policy (absolute amounts, imputed missing fees), so their totals differ from the notebook.",
    challenge:
      "Duplicate records, missing fees, negative amounts, and transactions dated before customer registration each needed an explicit cleaning decision before the financial activity could be interpreted.",
    approach: [
      "Modeled customers, transactions, and a calendar in Power BI, with DAX KPIs and interactive filters for exploring transactions.",
      "Built a separate Python notebook that parses dates, reviews duplicate transaction IDs, and audits missing fees, negative values, and customer relationships.",
      "Created SQLite views for KPI summaries, monthly trends, statuses, segments, locations, transaction types, and quality checks.",
    ],
    outcomes: [
      "Established a notebook baseline of 50,000 unique transactions after a reviewed deduplication.",
      "Measured 42,869 successful transactions, 85.74% of the cleaned transaction count.",
      "Flagged 9,333 transactions dated before customer registration for business review, and kept 8 negative amounts and 23 missing fees as recorded.",
    ],
    recommendations: [
      "Agree on one policy for negative amounts and unknown fees before comparing Power BI totals with notebook results.",
      "Compare equivalent month windows across years, because the dataset ends in April 2026.",
      "Review registration-date exceptions with the data owner, and investigate unsuccessful transactions by segment and channel. Treat recorded fraud flags as signals that need validation.",
    ],
    buildHighlights: [
      "22 DAX measures, including prior-year and year-over-year comparisons built with SAMEPERIODLASTYEAR over a calendar table.",
      "A field parameter lets report users switch the metric shown in the main visuals.",
      "Saved as a Power BI Project (PBIP) with a TMDL semantic model, so report and model changes can be reviewed in Git.",
      "The notebook removes 68 excess exact-duplicate rows (50,069 raw rows to 50,000), resolves one inspected duplicate ID, and confirms there are no orphan customer keys.",
    ],
    metrics: [
      { name: "Success rate", definition: "Successful transactions ÷ all transactions, across every status (Success, Failed, Pending). Defined as success_rate_pct in v_kpi_overview." },
      { name: "Signed transaction volume", definition: "SUM(amount) with negative amounts kept as recorded. It measures activity, not revenue." },
      { name: "Missing fees", definition: "Counted, not imputed, in the notebook (23 rows). The Power BI report imputes them, which is why its totals differ." },
    ],
    evidence: [
      { label: "Finance_Analysis.ipynb", href: gh("Power-BI-Finance-Analysis", "analysis/Finance_Analysis.ipynb"), shows: "Cleaning run with printed results: 50,069 raw rows, 68 excess duplicates removed, 9,333 pre-registration dates flagged." },
      { label: "sql/views.sql", href: gh("Power-BI-Finance-Analysis", "analysis/sql/views.sql"), shows: "v_kpi_overview defines the success rate; seven more views cover trends, segments, channels and risk." },
      { label: "PBIP semantic model", href: "https://github.com/OmarRez2/Power-BI-Finance-Analysis/tree/main/FINANACE%20ANALYSIS%20PROJECT.SemanticModel", shows: "TMDL tables, relationships and the 22 DAX measures as reviewable text." },
      { label: "Power Query scripts", href: "https://github.com/OmarRez2/Power-BI-Finance-Analysis/tree/main/analysis/power_query", shows: "M code for the transactions, customers and date-audit tables." },
    ],
  },
  {
    slug: "meridian-supply-chain-intelligence",
    title: "Wide World Importers | Supply Chain Analytics",
    shortTitle: "Wide World Importers",
    domain: "Supply chain",
    eyebrow: "DEPI Graduation Project · Team Lead",
    question:
      "Where does Wide World Importers make and lose money across sales, orders, purchasing, and inventory, and which numbers can the business trust?",
    role: "I led the six-person DEPI team, contributed the Python cleaning workflow, integrated the SQL Server warehouse with the team's Power BI report, and built the Meridian web demo. Ahmed Saleh Abdelzaher supplied the adopted warehouse and Power BI report. The project plan assigned KPI design, DAX measures, and report interactions to Samir Magdy Yacoub.",
    team: "Six-person DEPI team",
    headline: "Four Halloween mask sizes account for 85.6% of negative recorded profit, while 2015 revenue grew 8.14% and recorded profit 8.58%.",
    scale: "41 months · 663 customers · 12 source tables",
    description:
      "A team supply-chain analysis of Microsoft's Wide World Importers data, published as a bilingual analytics site with reconciled KPIs, metric definitions, and stated limits.",
    overview:
      "The team moved Wide World Importers data from read-only source exports into a layered SQL Server warehouse, a Power BI semantic model, and an insights brief. I led the integration and built the public site, which recomputes 13 benchmark values with the same code the charts use and refuses to show a dataset that fails validation.",
    views: [
      { src: "/images/projects/meridian-observatory.webp", label: "Observatory · Sales", width: 1440, height: 900 },
      { src: "/images/projects/meridian-sales-charts.webp", label: "Revenue, margin and loss", width: 1440, height: 900 },
      { src: "/images/projects/meridian-purchasing.webp", label: "Purchasing", width: 1440, height: 900 },
    ],
    github: "https://github.com/OmarRez2/wide-world-importers-supply-chain-analytics",
    liveUrl: "https://omarrez2.github.io/meridian-intelligence/",
    year: "2026",
    featured: true,
    tech: ["SQL Server", "T-SQL", "Python", "Pandas", "ETL", "Power BI", "Data modeling", "TypeScript", "D3"],
    stats: [
      { value: "$172.26M", label: "Net revenue, Jan 2013–May 2016" },
      { value: "49.8%", label: "Gross margin on recorded profit" },
      { value: "13", label: "Benchmarks recomputed on load" },
      { value: "25,949", label: "Purchased outers not yet received" },
    ],
    statsNote:
      "Figures come from the source-reconciled dataset shipped with the site. The team's findings are reconciled in SQL but still await formal approval, and 2016 is a partial year (last invoice 31 May 2016). Inventory is a single snapshot, not a time series.",
    challenge:
      "Sixteen source tables, five workstreams, and two kinds of output (a Power BI report and a public site) had to agree on one set of numbers, with every metric definition and source gap visible.",
    approach: [
      "Exported the 16 source tables with a full data dictionary and kept an independent cleaning pass as a cross-check.",
      "Ran the controlled ETL integration into the team's layered warehouse: 31 tables round-tripped, 18 Gold views, and 12 reconciliations against the source.",
      "Integrated the team's warehouse and Power BI report and built the public site, which validates its aggregate dataset against SQL benchmarks before displaying metrics.",
    ],
    outcomes: [
      "Four light-brown Halloween zombie mask sizes account for 274,500 of 320,493.55 in negative recorded profit (85.6%).",
      "360,276 of 9,310,904 ordered units were never picked (3.87%), but only 1.36% of order lines were affected.",
      "Fabrikam and Litware account for all 25,949 purchased outers not yet received.",
      "From 2014 to 2015, net revenue rose 8.14% and recorded profit 8.58%, so margin moved from 49.73% to 49.93%.",
    ],
    recommendations: [
      "Review prices and costs on the four mask items. Loss-line totals exclude profitable sales of the same products, so they cannot establish the cause.",
      "Investigate the short order lines by product before changing replenishment rules.",
      "Review the open purchase lines with purchasing. An open quantity alone does not prove late delivery.",
    ],
    buildHighlights: [
      "Submitted Power BI model: six fact tables with complete, unique fact keys; all 32 relationship endpoint checks found no unmatched nonblank values.",
      "validate.ts rejects malformed, duplicate, or unreconciled data and never falls back to demo values.",
      "Bilingual (English and Arabic, right-to-left) site with light and dark themes, reduced-motion support, and keyboard checks.",
      "Submitted Power BI report: eight pages and 71 DAX measures. All 213 release-baseline comparisons passed across three filter contexts; seven measures also reconciled independently to CSV calculations.",
    ],
    metrics: [
      { name: "Net revenue", definition: "Quantity × unit price on invoice lines." },
      { name: "Recorded profit", definition: "Line profit as recorded on invoice lines. Loss lines are kept, not netted out." },
      { name: "Unpicked units", definition: "Ordered quantity minus picked quantity. Picking is a warehouse event, so it is not a delivery measure." },
    ],
    evidence: [
      { label: "Power BI release validation", href: gh("wide-world-importers-supply-chain-analytics", "07_Testing_and_Validation/TEST_PLAN_AND_RESULTS.md"), shows: "The submitted report, model checks, and independent CSV reconciliation." },
      { label: "Website source code", href: "https://github.com/OmarRez2/meridian-intelligence", shows: "The separate GitHub repository for the Meridian web demo." },
      { label: "Live Observatory", href: "https://omarrez2.github.io/meridian-intelligence/#/observatory", shows: "Filters, drill-downs and a definition for every metric, on the reconciled dataset." },
      { label: "Team page: my role", href: "https://omarrez2.github.io/meridian-intelligence/#/team", shows: "The six members, their roles, and what each person delivered." },
      { label: "src/data/validate.ts", href: gh("meridian-intelligence", "src/data/validate.ts"), shows: "Schema, reference and coverage checks plus benchmark reconciliation before display." },
      { label: "Data architecture", href: gh("meridian-intelligence", "docs/data-architecture.md"), shows: "Grain of each table, metric rules, and the known source gaps." },
    ],
  },
  {
    slug: "sales-intelligence-hub",
    title: "Sales Intelligence Hub",
    shortTitle: "Sales Hub",
    domain: "Sales",
    eyebrow: "End-to-end sales analytics",
    question: "Where is profitable growth coming from, and which markets, categories, and customers deserve attention next?",
    role: "Solo project. I cleaned and explored the data in Python and Excel, wrote the SQL Server KPI queries, and designed the four-page Power BI report.",
    headline: "The West region and Technology category lead $1.12M in sales at a 35.17% profit margin.",
    scale: "488 orders · 366 customers · 40 states",
    reportPages: 4,
    description:
      "A complete sales analytics workflow across Python, SQL, Excel, and a four-page Power BI report.",
    overview:
      "The project turns transactional sales data into a validated reporting model and an executive report. It answers where growth comes from, what drives margin, which customers matter most, and where operations need attention.",
    views: [
      { src: "/images/projects/sales-overview.webp", label: "Executive Overview", width: 1439, height: 808 },
      { src: "/images/projects/sales-product-customer.webp", label: "Product & Customer", width: 1449, height: 807 },
      { src: "/images/projects/sales-regional.webp", label: "Regional & Operations", width: 1438, height: 808 },
    ],
    github: gh("Sales-Intelligence-Hub"),
    year: "2026",
    featured: true,
    tech: ["Power BI", "DAX", "Python", "Pandas", "SQL Server", "T-SQL", "Excel", "Power Query"],
    stats: [
      { value: "$1.12M", label: "Total sales" },
      { value: "$392.7K", label: "Net profit" },
      { value: "35.17%", label: "Profit margin" },
      { value: "488", label: "Orders" },
    ],
    challenge:
      "Management needed one trustworthy view of sales, profitability, customer behavior, regional performance, and fulfilment efficiency.",
    approach: [
      "Cleaned, validated, and explored the raw transactions with Python and Excel.",
      "Wrote reusable SQL KPI queries for the reporting layer.",
      "Designed a Power BI model with DAX measures, navigation, and drill-through for executive storytelling.",
    ],
    outcomes: [
      "The West is the leading region, with $341.2K in sales.",
      "Technology is the top category, with $462.9K in sales.",
      "California is the highest-performing state, with $200.6K in sales.",
    ],
    recommendations: [
      "Track sales and margin together, especially in the leading West region and Technology category, so growth quality stays visible.",
      "Use state-level exceptions to investigate underperforming markets before they become a regional issue.",
      "Monitor fulfilment time by region and product group so operational friction does not erode customer performance.",
    ],
    buildHighlights: [
      "A Jupyter notebook cleans, validates, and explores the raw workbook with Pandas, NumPy, Matplotlib, and Seaborn.",
      "SQL Server KPI queries feed the reporting layer, alongside an exported Excel analysis report.",
      "Four report pages (Landing, Executive Overview, Product & Customer, and Regional & Operations) with slicers, navigation, and drill-through.",
      "Coverage includes 3,831 units sold and a 4.01-day average shipping duration across 40 states.",
    ],
    metrics: [
      { name: "Profit margin", definition: "SUM(NetProfit) × 100 ÷ SUM(TotalSalesAmount), computed over all orders (query 06 in Sales Analysis.sql)." },
    ],
    evidence: [
      { label: "Sales.ipynb", href: gh("Sales-Intelligence-Hub", "Sales.ipynb"), shows: "Cleaning, validation and exploratory charts in Pandas, Matplotlib and Seaborn." },
      { label: "Sales Analysis.sql", href: gh("Sales-Intelligence-Hub", "Sales Analysis.sql"), shows: "KPI queries, including the profit-margin definition." },
      { label: "Sales_Analysis_Report.xlsx", href: gh("Sales-Intelligence-Hub", "Sales_Analysis_Report.xlsx"), shows: "The Excel analysis report exported from the workflow." },
      { label: "Power BI report (.pbix)", href: gh("Sales-Intelligence-Hub", "Sales_Intelligence_Dashboard.pbix"), shows: "The four-page report file, ready to open in Power BI Desktop." },
    ],
  },
  {
    slug: "uber-trips-analytics",
    title: "Uber Trips Analytics",
    shortTitle: "Uber Trips",
    domain: "Transportation",
    eyebrow: "Transportation analytics",
    question: "When and where is demand highest, which vehicles carry it, and how efficient are valid trips once bad records are excluded?",
    role: "Solo project. I wrote the SQL Server setup and analysis queries, the Python import and audit scripts, and the five-page Power BI report.",
    headline: "UberX led demand with 38,744 bookings, and validated trips averaged $4.43 in fare per mile.",
    scale: "103,728 trip records",
    reportPages: 5,
    description:
      "A five-page Power BI and SQL analysis of demand, revenue, routes, time behavior, and trip quality.",
    overview:
      "This project turns more than one hundred thousand trip records into an interactive operational view. The model supports demand planning, vehicle analysis, location decisions, and efficiency monitoring across the trip lifecycle.",
    views: [{ src: "/images/projects/uber-overview.webp", label: "Overview", width: 1447, height: 812 }],
    github: gh("Uber"),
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
    challenge:
      "The trip data was detailed but hard to turn into clear decisions about demand, locations, vehicles, revenue, and data quality.",
    approach: [
      "Profiled and audited trip-level data with Python and reproducible query outputs.",
      "Built a reusable SQL Server layer with analytical queries and indexes on common filter columns.",
      "Built Overview, Time Analysis, Details, Trip Snapshot, and Guide pages in Power BI.",
    ],
    outcomes: [
      "UberX is the leading vehicle type, with 38,744 bookings.",
      "June 26 is the highest-demand day, with 4,947 bookings.",
      "Penn Station/Madison Sq West is the busiest pickup location, with 4,475 trips.",
      "Valid trips average $4.43 per mile and $1.04 per minute.",
    ],
    recommendations: [
      "Align vehicle availability with the highest-demand days and the busiest pickup and drop-off locations.",
      "Use UberX as a capacity-planning benchmark while comparing booking value and efficiency across vehicle types.",
      "Track distance and duration exceptions so route or data-quality issues surface before they distort operational KPIs.",
    ],
    buildHighlights: [
      "A SQL Server setup script creates the trip and location tables, five indexes on common filter columns, and reporting views.",
      "Python scripts prepare the SQL Server import and rebuild a SQLite audit database with exported query results.",
      "Duration and speed checks keep 103,438 valid trips (15.08 mph average) for the efficiency metrics.",
      "Source-controlled PBIP/TMDL model with dynamic title measures for the report's slicers and grids.",
    ],
    metrics: [
      { name: "Fare per mile", definition: "Average of each trip's fare ÷ distance, over trips lasting more than 0 and at most 240 minutes with speed at or below 100 mph (103,438 trips)." },
      { name: "Booking value vs. fare", definition: "Booking value includes surge ($1.55M); fare-only is $1.35M. Both are kept until the business confirms one." },
    ],
    evidence: [
      { label: "Uber_Insights_Queries_SQLServer.sql", href: gh("Uber", "Uber_Insights_Queries_SQLServer.sql"), shows: "17 queries, including the quality checks (query 3) and the clean efficiency metrics (query 17)." },
      { label: "Query 17 result", href: gh("Uber", "Uber_Query_Results/Query_17.csv"), shows: "103,438 valid trips, $4.43 per mile, $1.04 per minute, 15.08 mph." },
      { label: "Setup_Uber_SQLServer.sql", href: gh("Uber", "Setup_Uber_SQLServer.sql"), shows: "Tables, indexes and reporting views." },
      { label: "build_uber_analysis_db.py", href: gh("Uber", "build_uber_analysis_db.py"), shows: "Rebuilds the SQLite audit database and exports every query result." },
    ],
  },
  {
    slug: "bank-loan-analysis",
    title: "Bank Loan Portfolio Analysis",
    shortTitle: "Bank Loan",
    domain: "Lending",
    eyebrow: "Risk & portfolio reporting",
    question: "Is the loan portfolio growing in a healthy way, and which borrower segments carry the charged-off risk?",
    role: "Solo project. I wrote the T-SQL KPI queries and designed the three-page Power BI report and its custom theme.",
    headline: "86.18% of 38,576 applications are good loans, while 5,333 charged-off loans stay visible beside the growth KPIs.",
    scale: "38,576 loan applications",
    reportPages: 3,
    description:
      "A three-page lending report on applications, funding, repayment, loan quality, and borrower risk.",
    overview:
      "The report gives decision-makers a focused view of portfolio health, month-to-date movement, borrower segments, and loan status. It combines executive KPIs with detailed drill-down across 38,576 records.",
    views: [{ src: "/images/projects/bank-loan-overview.webp", label: "Summary", width: 1936, height: 1048 }],
    github: gh("Bank-Loan"),
    year: "2026",
    featured: false,
    tech: ["Power BI", "DAX", "SQL Server", "T-SQL", "Excel", "Power Query"],
    stats: [
      { value: "38,576", label: "Applications" },
      { value: "$435.76M", label: "Funded amount" },
      { value: "86.18%", label: "Good-loan share" },
      { value: "12.05%", label: "Avg. interest" },
    ],
    challenge:
      "Portfolio performance had to be summarized without hiding the split between healthy, current, and charged-off loans.",
    approach: [
      "Prepared and validated loan-level records for consistent analysis.",
      "Wrote T-SQL calculations for total, month-to-date, and month-over-month KPIs.",
      "Designed a custom Power BI theme and three-page navigation for summary, trends, and details.",
    ],
    outcomes: [
      "33,243 applications are classified as good loans and 5,333 as charged off.",
      "Good-loan funding is approximately $370.2M.",
      "The report supports analysis by state, grade, purpose, term, employment, and home ownership.",
    ],
    recommendations: [
      "Keep the good- versus bad-loan split beside growth KPIs so expansion never hides risk.",
      "Investigate charged-off applications by grade, purpose, and term to find segments that need tighter review rules.",
      "Compare month-over-month repayment and funding by risk tier to support earlier intervention.",
    ],
    buildHighlights: [
      "T-SQL queries reproduce total, month-to-date, and previous-month KPIs anchored to the latest issue date.",
      "A custom JSON Power BI theme and three-page navigation: Summary, Overview, and Details.",
      "Tracks $473.07M received against $435.76M funded, with a 13.33% average debt-to-income ratio.",
    ],
    metrics: [
      { name: "Month-to-date (MTD)", definition: "The calendar month of the latest issue_date in the data, not today's date; previous-month KPIs use the month before it." },
    ],
    evidence: [
      { label: "Bank Loan.sql", href: gh("Bank-Loan", "Bank Loan.sql"), shows: "Total, MTD and previous-month KPI queries anchored to MAX(issue_date)." },
      { label: "Power BI report (.pbix)", href: gh("Bank-Loan", "Bank Loan.pbix"), shows: "The three-page report with its custom theme." },
    ],
  },
  {
    slug: "pizza-sales-performance",
    title: "Pizza Sales Performance",
    shortTitle: "Pizza Sales",
    domain: "Retail",
    eyebrow: "Retail performance",
    question: "What sells, when does demand peak, and which products underperform?",
    role: "Solo project. I wrote the SQL KPI and ranking queries and built the Power BI report.",
    headline: "Friday is the peak day with 3,538 orders, and Large pizzas bring in about $375.3K of $817.86K revenue.",
    scale: "48,620 order lines · 21,350 orders",
    description:
      "A Power BI and SQL analysis of revenue, orders, product mix, demand patterns, and best- and worst-selling products.",
    overview:
      "The report turns order-line data into a clear view of demand, basket behavior, product performance, and time patterns: what sells, when demand peaks, and where the menu underperforms.",
    views: [{ src: "/images/projects/pizza-sales-overview.webp", label: "Overview", width: 1401, height: 804 }],
    github: gh("Pizza-Sales-Project"),
    year: "2026",
    featured: false,
    tech: ["Power BI", "DAX", "SQL Server", "T-SQL", "Excel"],
    stats: [
      { value: "$817.86K", label: "Revenue" },
      { value: "21,350", label: "Orders" },
      { value: "49,574", label: "Pizzas sold" },
      { value: "$38.31", label: "Avg. order" },
    ],
    challenge:
      "Transaction-level sales data needed to become a practical view of category, size, product, and demand performance.",
    approach: [
      "Cleaned and validated 48,620 transaction lines.",
      "Wrote SQL calculations for KPIs, time trends, categories, sizes, and rankings.",
      "Designed interactive Power BI filters for category, size, and time period.",
    ],
    outcomes: [
      "Friday is the busiest day, with 3,538 orders.",
      "Large is the highest-revenue size, at roughly $375.3K.",
      "Thai Chicken Pizza ranks first by revenue, at $43,434.25.",
    ],
    recommendations: [
      "Plan staffing and ingredients around Friday peaks to protect service quality and prevent stock-outs.",
      "Feature high-value Large pizzas and top sellers in bundles, and monitor the effect on average order value.",
      "Review consistently weak products for pricing, placement, or retirement after checking their contribution margin.",
    ],
    buildHighlights: [
      "SQL queries cover headline KPIs, daily and monthly trends, category and size share, and best- and worst-selling products.",
      "The Classic category led both revenue (about $220.1K) and volume (14,888 pizzas).",
      "The average basket holds 2.32 pizzas per order.",
    ],
    metrics: [
      { name: "Average order value", definition: "SUM(total_price) ÷ COUNT(DISTINCT order_id), as in Pizza Sales.sql ($817.86K ÷ 21,350 = $38.31)." },
    ],
    evidence: [
      { label: "Pizza Sales.sql", href: gh("Pizza-Sales-Project", "Pizza Sales.sql"), shows: "KPI, trend, share and best/worst-seller queries." },
      { label: "Power BI report (.pbix)", href: gh("Pizza-Sales-Project", "Pizza Sales.pbix"), shows: "The interactive report file." },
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

const FIN = "finsight-finance-analysis";
const MER = "meridian-supply-chain-intelligence";
const SAL = "sales-intelligence-hub";
const UBR = "uber-trips-analytics";
const BNK = "bank-loan-analysis";
const PIZ = "pizza-sales-performance";
const soloPowerBI = [FIN, SAL, UBR, BNK, PIZ];

export const skillGroups: SkillGroup[] = [
  {
    title: "Analysis & reporting",
    summary: "Turning raw records into trusted KPIs, trends, and recommendations.",
    skills: [
      { name: "Data cleaning & validation", projects: [FIN, MER, SAL, UBR] },
      { name: "KPI definition & reporting", projects: [FIN, MER, SAL, UBR, BNK, PIZ] },
      { name: "Data-quality auditing", projects: [FIN, MER, UBR] },
      { name: "Trend & period analysis", projects: [FIN, MER, BNK, PIZ] },
      { name: "Exploratory data analysis", projects: [SAL, FIN], source: "Kaggle notebooks" },
      { name: "Business recommendations", projects: [FIN, MER, SAL, UBR, BNK, PIZ] },
      { name: "Statistical analysis", source: "Marketing Data Analyst role" },
    ],
  },
  {
    title: "Power BI development",
    summary: "Semantic models, DAX, and reports people can navigate.",
    skills: [
      { name: "Data modeling", projects: [MER, FIN, SAL, UBR] },
      { name: "DAX measures", projects: soloPowerBI },
      { name: "Power Query (M)", projects: [FIN, SAL, BNK] },
      { name: "Navigation & drill-through", projects: [SAL, UBR, BNK] },
      { name: "PBIP & TMDL in Git", projects: [FIN, UBR] },
      { name: "Time intelligence (YoY)", projects: [FIN] },
      { name: "Field parameters", projects: [FIN] },
      { name: "Dynamic titles", projects: [UBR] },
      { name: "Custom report themes", projects: [BNK] },
      { name: "Power BI Service", source: "CV" },
      { name: "Row-level security (RLS)", source: "CV" },
    ],
  },
  {
    title: "SQL & data engineering",
    summary: "Query layers and pipelines that make KPIs reproducible outside the report.",
    skills: [
      { name: "SQL Server & T-SQL", projects: [MER, SAL, UBR, BNK, PIZ] },
      { name: "Views for KPI layers", projects: [FIN, MER, UBR] },
      { name: "ETL & source reconciliation", projects: [MER] },
      { name: "SQLite", projects: [FIN, UBR] },
      { name: "Indexing", projects: [UBR] },
      { name: "Joins, CTEs & aggregations", source: "CV · Almentor SQL Masterclass" },
      { name: "PostgreSQL & MySQL", source: "CV" },
    ],
  },
  {
    title: "Python analytics",
    summary: "Reproducible cleaning, auditing, and exploration in notebooks and scripts.",
    skills: [
      { name: "Pandas", projects: [FIN, SAL, MER] },
      { name: "Jupyter", projects: [FIN, SAL] },
      { name: "Python scripting", projects: [UBR, MER] },
      { name: "Matplotlib & Seaborn", projects: [SAL], source: "Kaggle notebooks" },
      { name: "Scikit-learn", source: "Tesla stock notebook (Kaggle)" },
    ],
  },
  {
    title: "Tools & delivery",
    summary: "The everyday tools around the analysis.",
    skills: [
      { name: "Git & GitHub", projects: [FIN, MER, SAL, UBR, BNK, PIZ] },
      { name: "Excel", projects: [SAL, BNK, PIZ] },
      { name: "TypeScript & D3 (analytics web apps)", projects: [MER] },
      { name: "PivotTables", source: "CV" },
      { name: "Tableau", source: "CV" },
      { name: "Power Automate", source: "CV" },
    ],
  },
  {
    title: "Leadership & communication",
    summary: "Leading delivery and explaining technical ideas clearly.",
    skills: [
      { name: "Team technical leadership", projects: [MER] },
      { name: "Technical training", source: "Almentor and eYouth roles" },
      { name: "LLM evaluation & RLHF", source: "Alignerr and Outlier roles" },
      { name: "Structured written feedback", source: "Instructor and AI trainer roles" },
      { name: "Classification, NLP & TensorFlow", source: "CV · Samsung Innovation Campus" },
    ],
  },
];

/** Home-page proof points: each skill links to the exact artifact that shows it. */
export const proofPoints: { skill: string; proof: string; project: string; href: string }[] = [
  { skill: "Data cleaning & auditing", proof: "Notebook removes 68 duplicate rows and flags 9,333 date exceptions", project: FIN, href: "https://github.com/OmarRez2/Power-BI-Finance-Analysis/blob/main/analysis/Finance_Analysis.ipynb" },
  { skill: "SQL KPI layers", proof: "v_kpi_overview defines the success rate across all statuses", project: FIN, href: "https://github.com/OmarRez2/Power-BI-Finance-Analysis/blob/main/analysis/sql/views.sql" },
  { skill: "Data modeling & ETL", proof: "Six fact tables validated in the submitted Power BI model", project: MER, href: gh("wide-world-importers-supply-chain-analytics", "07_Testing_and_Validation/TEST_PLAN_AND_RESULTS.md") },
  { skill: "Power BI & DAX", proof: "22 measures with YoY time intelligence, saved as PBIP/TMDL", project: FIN, href: "https://github.com/OmarRez2/Power-BI-Finance-Analysis/tree/main/FINANACE%20ANALYSIS%20PROJECT.SemanticModel" },
  { skill: "Data-quality rules", proof: "Duration and speed checks keep 103,438 valid trips", project: UBR, href: "https://github.com/OmarRez2/Uber/blob/main/Uber_Insights_Queries_SQLServer.sql" },
  { skill: "Python EDA", proof: "Pandas, Matplotlib and Seaborn exploration of 488 orders", project: SAL, href: "https://github.com/OmarRez2/Sales-Intelligence-Hub/blob/main/Sales.ipynb" },
];

export function projectBySlug(slug: string) {
  return projects.find((project) => project.slug === slug);
}
