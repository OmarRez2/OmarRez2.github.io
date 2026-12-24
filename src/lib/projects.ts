/** A file or page a reviewer can open, and what it proves. */
export type Evidence = { label: string; href: string; shows: string };
/** One page or view of a report, shown in the dashboard viewer. */
export type ReportView = { src: string; label: string; width: number; height: number; note?: string };
export type MetricDefinition = { name: string; definition: string };
export type Snippet = { title: string; language: "SQL"; code: string; href: string; why: string };
export type ChartId = "wwi" | "finsight" | "uber" | "bank" | "sales" | "pizza";

export type Project = {
  slug: string;
  title: string;
  shortTitle: string;
  domain: string;
  /** The finding, written as a headline. scripts/verify-claims.py checks its numbers. */
  finding: string;
  /** Native chart that shows the finding (src/components/finding-chart.tsx). */
  chart: ChartId;
  chartTitle: string;
  chartSource: { label: string; href: string };
  /** The business question the analysis answers. */
  question: string;
  description: string;
  /** What Omar personally did. For team work, names the team and the role. */
  role: string;
  team?: { label: string; credits: { name: string; work: string }[]; note: string; href: string };
  scale: string;
  reportPages?: number;
  context: string;
  /** Report views; the first is the card and social image. */
  views: ReportView[];
  github: string;
  liveUrl?: string;
  /** Self-hosted silent walkthrough, separate from the web demo. */
  recording?: string;
  year: string;
  tech: string[];
  stats: { value: string; label: string }[];
  approach: string[];
  /** Findings from the analysis. These are not outcomes a business achieved. */
  findings: string[];
  recommendations: string[];
  /** Technical details verified against the project repository. */
  build: string[];
  snippet: Snippet;
  metrics: MetricDefinition[];
  limits: string[];
  evidence: Evidence[];
};

const gh = (repo: string, path = "") =>
  `https://github.com/OmarRez2/${repo}${path ? `/blob/main/${path.split("/").map(encodeURIComponent).join("/")}` : ""}`;
const tree = (repo: string, path: string) => gh(repo, path).replace("/blob/", "/tree/");

const WWI = "wide-world-importers-supply-chain-analytics";
const FIN = "Power-BI-Finance-Analysis";
const SALES = "Sales-Intelligence-Hub";
const PIZZA = "Pizza-Sales-Project";

const ahmedsReport = "Power BI report supplied by Ahmed Saleh Abdelzaher and integrated by the team.";

export const projects: Project[] = [
  {
    slug: "meridian-supply-chain-intelligence",
    title: "Wide World Importers Supply Chain Analytics",
    shortTitle: "Wide World Importers",
    domain: "Supply chain",
    finding: "Four mask sizes cause 85.65% of recorded line losses. Every sale of them lost $1 a unit.",
    chart: "wwi",
    chartTitle: "Gross loss on invoice lines, January 2013 to May 2016",
    chartSource: { label: "Sales_InvoiceLines.csv", href: gh(WWI, "00_Source_Data/CSV_Exports/Sales_InvoiceLines.csv") },
    question: "Where does Wide World Importers make and lose money across sales, orders, purchasing and inventory, and which numbers can the business trust?",
    description: "DEPI graduation project on Microsoft's Wide World Importers sample: a SQL Server warehouse, an eight-page Power BI report and a live web demo, all checked against the same source files.",
    role: "I led our DEPI graduation team. I contributed the Python cleaning workflow and integrated the SQL Server warehouse with the Power BI report supplied by Ahmed Saleh Abdelzaher. I also consolidated the validation evidence and built Meridian, the web demo.",
    team: {
      label: "Collaborative DEPI graduation project",
      credits: [
        { name: "Omar Rezk", work: "Team lead. Python cleaning workflow, integration of SQL, Python, warehouse and Power BI, validation evidence, documentation, and the web demo." },
        { name: "Ahmed Saleh Abdelzaher", work: "Data engineering. Supplied the adopted SQL Server warehouse and Power BI report, and the original EDA figures." },
        { name: "Sara Mostafa Abdelhafiz", work: "Power BI and DAX. Original assignment: data profiling, quality rules, anomalies and reconciliation evidence." },
        { name: "Abdelrahman Mohammed Fathy", work: "Data profiling and data quality. Original assignment: source mapping, fact grain, keys and SQL validation." },
        { name: "Samir Magdy Yacoub", work: "Original assignment: KPI design, model measures and report interactions." },
        { name: "Ola Abdelkader Mahmoud Mohamed", work: "Business analysis and documentation. Original assignment: stakeholder requirements, technical writing and business recommendations." },
      ],
      note: "Roles come from the team repository. “Original assignment” is what the project plan gave each person, not a record of what was delivered.",
      href: gh(WWI, "README.md"),
    },
    scale: "804,296 fact rows over 41 months",
    reportPages: 8,
    context: "The team moved Wide World Importers data from source exports into a layered SQL Server warehouse, then into a Power BI model and report. With sixteen source files, several workstreams and two outputs, the hard part was getting every output to agree on one set of numbers.",
    views: [
      { src: "/images/projects/wwi-executive-overview.webp", label: "Power BI: executive overview", width: 1426, height: 802, note: ahmedsReport },
      { src: "/images/projects/wwi-sourcing-suppliers.webp", label: "Power BI: suppliers", width: 1426, height: 802, note: ahmedsReport },
      { src: "/images/projects/wwi-semantic-model.webp", label: "Power BI: data model", width: 1812, height: 798, note: ahmedsReport },
      { src: "/images/projects/meridian-observatory.webp", label: "Web demo: sales", width: 1440, height: 900 },
      { src: "/images/projects/meridian-sales-charts.webp", label: "Web demo: revenue and loss", width: 1440, height: 900 },
      { src: "/images/projects/meridian-purchasing.webp", label: "Web demo: purchasing", width: 1440, height: 900 },
    ],
    github: gh(WWI),
    recording: "/video/wwi-power-bi.mp4",
    liveUrl: "https://omarrez2.github.io/meridian-intelligence/",
    year: "2026",
    tech: ["SQL Server", "T-SQL", "Python", "Pandas", "Power BI", "DAX", "ETL", "Data modeling", "TypeScript", "D3"],
    stats: [
      { value: "$172.26M", label: "Net revenue, January 2013 to May 2016" },
      { value: "49.8%", label: "Gross margin on recorded profit" },
      { value: "96.13%", label: "Ordered units picked" },
      { value: "213 of 213", label: "Measure checks that matched the release baseline" },
    ],
    approach: [
      "Exported the 16 source tables with a full data dictionary, then cleaned them in Python as an independent comparison for the warehouse.",
      "Integrated the team's Bronze, Silver and Gold warehouse layers. A Silver-to-Gold check reconciled all 228,265 invoice lines, their billed value and their profit.",
      "Compared 71 Power BI measures in three filter contexts with the release baseline, and seven of them with separate calculations from the source files.",
      "Built the web demo, which recomputes 13 benchmark values on load and refuses to show a dataset that fails validation.",
    ],
    findings: [
      "Four light-brown Halloween zombie mask sizes account for $274,500 of $320,493.55 in gross line losses (85.65%).",
      "All 4,114 invoice lines for those masks sold at $18 and recorded a $1 loss per unit. None made a profit.",
      "The warehouse picked 96.13% of ordered units. The 360,276 missing units sit in only 1.36% of order lines.",
      "From 2014 to 2015, net revenue rose 8.14% and recorded profit 8.58%.",
      "Fabrikam and Litware make up 99.98% of expected purchase value and all 25,949 outers not yet received.",
    ],
    recommendations: [
      "Check the cost and price of the four mask items before considering any catalogue-wide price change.",
      "Investigate the short order lines product by product before changing replenishment rules. The gap is concentrated, not general.",
      "Review lead times and alternative sources for Fabrikam and Litware. An open quantity alone does not prove a late delivery.",
    ],
    build: [
      "The submitted Power BI model has six fact tables with complete, unique keys. All 32 relationship endpoint checks found no unmatched values.",
      "The warehouse contains 48 Bronze tables, 31 Silver tables and 18 Gold views.",
      "A bridge table handles products that belong to several stock groups, so selecting overlapping groups never double-counts revenue.",
      "The web demo is bilingual (English and Arabic, right to left) with light and dark themes and keyboard support.",
    ],
    snippet: {
      title: "Find the items that sell at a loss",
      language: "SQL",
      why: "One row per item. It keeps gross loss apart from total profit, which is how you can tell an occasional loss from a product that never makes money.",
      href: gh(WWI, "02_Data_Understanding/sql/read_only/WWI_SQL_Defense_Showcase.sql"),
      code: `WITH item_profit AS (
    SELECT
        f.StockItemID,
        COUNT_BIG(CASE WHEN f.LineProfit < 0 THEN 1 END) AS loss_lines,
        SUM(CASE WHEN f.LineProfit < 0 THEN -f.LineProfit ELSE 0 END) AS gross_loss,
        SUM(f.LineProfit) AS all_line_profit
    FROM [SupplyChainWarehouse].[gold].[vw_InvoiceLine] AS f
    GROUP BY f.StockItemID
    HAVING COUNT_BIG(CASE WHEN f.LineProfit < 0 THEN 1 END) > 0
),`,
    },
    metrics: [
      { name: "Net revenue", definition: "Quantity × unit price on invoice lines." },
      { name: "Recorded profit", definition: "Line profit as recorded on invoice lines. Loss lines are kept, not netted out." },
      { name: "Gross line loss", definition: "The sum of negative line profits, shown as a positive amount." },
      { name: "Unpicked units", definition: "Ordered quantity minus picked quantity. Picking is a warehouse event, so it does not measure delivery." },
    ],
    limits: [
      "This is Microsoft sample data, not a real company.",
      "2016 is a partial year; the last invoice is dated 31 May 2016. Inventory is a single snapshot.",
      "The warehouse uses a restored team backup. A clean rebuild from the operational source has not been verified.",
      "The team's findings still await formal approval, and the web demo's own analysis has not been reviewed by the team.",
    ],
    evidence: [
      { label: "Validation results", href: gh(WWI, "07_Testing_and_Validation/TEST_PLAN_AND_RESULTS.md"), shows: "All 213 measure comparisons, model checks and the independent CSV reconciliation." },
      { label: "Python cleaning notebook", href: gh(WWI, "03_Data_Cleaning/01_Full_Data_Cleaning.ipynb"), shows: "My cleaning workflow for the source files." },
      { label: "SQL reconciliation evidence", href: gh(WWI, "07_Testing_and_Validation/SQL_Defense_Evidence.md"), shows: "Each SQL result compared with a separate calculation, including one result that is still missing." },
      { label: "Power BI report (.pbix)", href: gh(WWI, "08_Power_BI/Supply Chain.pbix"), shows: "The submitted eight-page report. Opens offline in Power BI Desktop." },
      { label: "Live web demo", href: "https://omarrez2.github.io/meridian-intelligence/#/observatory", shows: "Filters, drill-downs and a definition for every metric." },
      { label: "Web demo source code", href: "https://github.com/OmarRez2/meridian-intelligence", shows: "The site and the validator that blocks unreconciled data." },
    ],
  },
  {
    slug: "finsight-finance-analysis",
    title: "FinSight Finance Analysis",
    shortTitle: "FinSight",
    domain: "Finance",
    finding: "Nearly one in five transactions is dated before its customer registered. I flagged all 9,333 and deleted none.",
    chart: "finsight",
    chartTitle: "What happened to 50,069 raw transaction rows",
    chartSource: { label: "Finance_Analysis.ipynb", href: gh(FIN, "analysis/Finance_Analysis.ipynb") },
    question: "Which customer segments, locations and payment statuses drive transaction activity, and which records need review before anyone trusts the totals?",
    description: "A three-page Power BI report on transactions and customer segments, with a reproducible Python audit and SQLite KPI views behind it.",
    role: "Solo project. I cleaned and audited the data in a Python notebook, wrote the SQLite KPI views, and built the Power BI model, DAX measures and three report pages.",
    scale: "50,000 transactions from 3,983 customers",
    reportPages: 3,
    context: "Duplicates, missing fees, negative amounts and impossible dates each needed a clear decision before the activity could be interpreted. The notebook writes every one of those decisions down.",
    views: [
      { src: "/images/projects/finsight-overview.webp", label: "Overview analysis", width: 1429, height: 805, note: "The report counts negative amounts as positive, so its total (₹455.53M) is slightly above the signed total used on this page." },
      { src: "/images/projects/finsight-transactions.webp", label: "Transactions", width: 1422, height: 800 },
      { src: "/images/projects/finsight-landing.webp", label: "Landing", width: 1505, height: 835 },
    ],
    github: gh(FIN),
    year: "2026",
    tech: ["Power BI", "DAX", "Power Query", "Python", "Pandas", "SQL", "SQLite", "Jupyter", "PBIP", "TMDL"],
    stats: [
      { value: "50,000", label: "Unique transactions after cleaning" },
      { value: "₹455.39M", label: "Signed transaction volume" },
      { value: "85.74%", label: "Transactions that succeeded" },
      { value: "9,333", label: "Date exceptions flagged for review" },
    ],
    approach: [
      "Modeled customers, transactions and a calendar in Power BI, with DAX KPIs and slicers for exploring transactions.",
      "Built a separate Python notebook that parses dates, reviews duplicate IDs, and audits missing fees, negative values and customer links.",
      "Created eight SQLite views for KPIs, monthly trends, statuses, segments, states, transaction types, channels and data quality.",
    ],
    findings: [
      "42,869 of 50,000 transactions succeeded (85.74%). 5,096 failed and 2,035 are pending.",
      "9,333 transactions (18.7%) are dated before the customer's recorded registration date.",
      "8 negative amounts and 23 missing fees were kept as recorded, and 68 exact duplicate rows were removed.",
      "Maharashtra leads all states with 7,356 transactions worth ₹68.27M.",
    ],
    recommendations: [
      "Resolve the registration-date exceptions with the data owner before using customer tenure in any analysis.",
      "Agree on one policy for negative amounts and unknown fees, then compare the Power BI and notebook totals.",
      "Compare matching months across years, because the data ends in April 2026.",
    ],
    build: [
      "22 DAX measures, including prior-year comparisons with SAMEPERIODLASTYEAR over a calendar table.",
      "A field parameter lets report users switch the metric shown in the main visuals.",
      "Saved as a Power BI Project (PBIP) with a TMDL model, so changes can be reviewed in Git.",
      "The notebook ends with checks on unique IDs, joins, missing fees, signed amounts and KPI totals.",
    ],
    snippet: {
      title: "One view that defines the headline KPIs",
      language: "SQL",
      why: "Success rate counts every status, and the two data-quality counts sit beside the KPIs they affect.",
      href: gh(FIN, "analysis/sql/views.sql"),
      code: `CREATE VIEW v_kpi_overview AS
SELECT
    COUNT(*) AS total_transactions,
    ROUND(SUM(amount), 2) AS total_amount_inr,
    ROUND(AVG(amount), 2) AS avg_transaction_value_inr,
    ROUND(SUM(fee_amount), 2) AS known_fees_inr,
    ROUND(SUM(tax_amount), 2) AS tax_inr,
    SUM(transaction_status = 'Success') AS successful_transactions,
    ROUND(100.0 * SUM(transaction_status = 'Success') / NULLIF(COUNT(*), 0), 2) AS success_rate_pct,
    SUM(fee_amount IS NULL) AS transactions_with_missing_fee,
    SUM(amount < 0) AS transactions_with_negative_amount
FROM transactions;`,
    },
    metrics: [
      { name: "Success rate", definition: "Successful transactions ÷ all transactions, including failed and pending." },
      { name: "Signed transaction volume", definition: "The sum of amounts with negative values kept. It measures activity, not revenue." },
      { name: "Missing fees", definition: "Counted, not filled in, in the notebook. The Power BI report fills them with 14.52." },
    ],
    limits: [
      "The Power BI report and the notebook use different cleaning rules, so their totals differ. The report uses absolute amounts and fills missing fees; the notebook does neither. Figures on this page come from the notebook.",
      "Transaction volume is not bank revenue, and the fraud flag is a source field that has not been validated.",
    ],
    evidence: [
      { label: "Cleaning notebook", href: gh(FIN, "analysis/Finance_Analysis.ipynb"), shows: "The full cleaning run with printed results." },
      { label: "SQL views", href: gh(FIN, "analysis/sql/views.sql"), shows: "Eight views, including the KPI definitions." },
      { label: "Power BI semantic model", href: tree(FIN, "FINANACE ANALYSIS PROJECT.SemanticModel"), shows: "Tables, relationships and all 22 DAX measures as readable text." },
      { label: "Power Query scripts", href: tree(FIN, "analysis/power_query"), shows: "Optional M code for transactions, customers and the date audit. Not applied to the live model." },
    ],
  },
  {
    slug: "uber-trips-analytics",
    title: "Uber Trips Analytics",
    shortTitle: "Uber Trips",
    domain: "Transport",
    finding: "Sunday has the most trips only because June had five of them. Per day, Wednesday is busiest.",
    chart: "uber",
    chartTitle: "Bookings by weekday, June 2024",
    chartSource: { label: "Query_08.csv", href: gh("Uber", "Uber_Query_Results/Query_08.csv") },
    question: "When and where is demand highest, which vehicles carry it, and how efficient are trips once bad records are excluded?",
    description: "A three-page Power BI report and SQL Server query library on demand, revenue, routes, time patterns and trip quality.",
    role: "Solo project. I wrote the SQL Server setup and analysis queries, the Python import and audit scripts, and the Power BI report.",
    scale: "103,728 trips in June 2024",
    reportPages: 3,
    context: "The trip data was detailed but easy to misread. Uneven weekday counts, two possible definitions of revenue and a few impossible trips could each have led to a wrong conclusion.",
    views: [{ src: "/images/projects/uber-overview.webp", label: "Overview", width: 1447, height: 812 }],
    github: gh("Uber"),
    year: "2026",
    tech: ["Power BI", "DAX", "SQL Server", "T-SQL", "Python", "SQLite", "PBIP", "TMDL"],
    stats: [
      { value: "103,728", label: "Bookings" },
      { value: "$1.55M", label: "Booking value, including surge" },
      { value: "15.86 min", label: "Average trip" },
      { value: "$4.43", label: "Fare per mile on valid trips" },
    ],
    approach: [
      "Profiled the trips with Python and SQL checks for impossible durations, speeds, distances and fares.",
      "Built a SQL Server layer with five indexes, reporting views and 17 analysis queries.",
      "Designed three Power BI report pages (Overview, Time Analysis and a Details drill-through) and two tooltip pages.",
    ],
    findings: [
      "Wednesday averages 3,930 bookings per day, ahead of Sunday (3,833), although Sunday has the largest raw total.",
      "UberX carries the most trips, with 38,744 bookings (37.4%).",
      "Demand peaks at 3 pm, and daytime (6 am to 6 pm) holds 72.8% of bookings.",
      "Surge appears on 94.8% of Uber Pay trips but only two cash trips. That looks like a recording rule, not customer behaviour.",
      "290 trips failed the duration or speed checks. The other 103,438 average $4.43 per mile.",
    ],
    recommendations: [
      "Plan vehicle supply on average demand per weekday, not monthly totals.",
      "Ask the data owner how surge is recorded by payment type before reporting surge revenue.",
      "Keep distance and duration checks running so bad trips never reach the efficiency KPIs.",
    ],
    build: [
      "The SQL Server setup script creates trip and location tables, five indexes and reporting views.",
      "Python scripts prepare the import and rebuild a SQLite audit database with every query result exported.",
      "The PBIP and TMDL model is source-controlled, with dynamic titles that follow the slicers.",
    ],
    snippet: {
      title: "Compare weekdays fairly",
      language: "SQL",
      why: "Counting bookings per calendar day first, then averaging, removes the advantage of weekdays that occur five times in the month.",
      href: gh("Uber", "Uber_Insights_Queries_SQLServer.sql"),
      code: `;WITH daily AS
(
    SELECT
        pickup_date,
        weekday_number,
        weekday,
        COUNT(*) AS bookings
    FROM dbo.trips
    GROUP BY pickup_date, weekday_number, weekday
)
SELECT
    weekday_number,
    weekday,
    COUNT(*) AS occurrences,
    SUM(bookings) AS total_bookings,
    ROUND(AVG(CAST(bookings AS DECIMAL(18, 2))), 2) AS average_bookings_per_occurrence
FROM daily
GROUP BY weekday_number, weekday
ORDER BY weekday_number;`,
    },
    metrics: [
      { name: "Valid trip", definition: "Lasts more than 0 and at most 240 minutes, at 100 mph or less." },
      { name: "Fare per mile", definition: "The average of each valid trip's fare ÷ distance." },
      { name: "Booking value", definition: "Fare plus surge ($1.55M). Fare alone is $1.35M. Both stay visible until the business picks one." },
    ],
    limits: [
      "The data covers one month, so it cannot show seasonality or a trend.",
      "The final definition of revenue still needs the data owner's decision.",
    ],
    evidence: [
      { label: "SQL Server queries", href: gh("Uber", "Uber_Insights_Queries_SQLServer.sql"), shows: "All 17 queries, including quality checks (3), weekday comparison (8) and efficiency (17)." },
      { label: "Exported query results", href: tree("Uber", "Uber_Query_Results"), shows: "The result of every query as a CSV file." },
      { label: "Database setup script", href: gh("Uber", "Setup_Uber_SQLServer.sql"), shows: "Tables, indexes and reporting views." },
      { label: "Audit database builder", href: gh("Uber", "build_uber_analysis_db.py"), shows: "Python that builds the SQLite audit database from the two Excel source files." },
    ],
  },
  {
    slug: "bank-loan-analysis",
    title: "Bank Loan Portfolio Analysis",
    shortTitle: "Bank Loan",
    domain: "Lending",
    finding: "Charge-offs climb from 5.7% of grade A loans to 31.3% of grade G. An 86% good-loan average hides that.",
    chart: "bank",
    chartTitle: "Share of loans charged off, by grade",
    chartSource: { label: "financial_loan.csv", href: gh("Bank-Loan", "financial_loan.csv") },
    question: "Is the loan portfolio growing in a healthy way, and which borrower segments carry the charged-off risk?",
    description: "A three-page Power BI report and T-SQL KPI queries on applications, funding, repayment and borrower risk.",
    role: "Solo project. I wrote the T-SQL KPI queries and designed the three-page Power BI report and its custom theme.",
    scale: "38,576 loan applications",
    reportPages: 3,
    context: "A single good-loan percentage hides where the risk sits. The report keeps healthy, current and charged-off loans side by side and breaks them down by grade, term and purpose.",
    views: [{ src: "/images/projects/bank-loan-overview.webp", label: "Summary", width: 1439, height: 782 }],
    github: gh("Bank-Loan"),
    year: "2026",
    tech: ["Power BI", "DAX", "SQL Server", "T-SQL", "Excel", "Power Query"],
    stats: [
      { value: "38,576", label: "Loan applications" },
      { value: "$435.76M", label: "Funded" },
      { value: "$473.07M", label: "Received" },
      { value: "13.82%", label: "Loans charged off" },
    ],
    approach: [
      "Wrote T-SQL for total, month-to-date and previous-month KPIs, then used them to check the report.",
      "Split every KPI into good loans (fully paid or current) and charged-off loans.",
      "Designed a custom Power BI theme and three pages: Summary, Overview and Details.",
    ],
    findings: [
      "33,243 applications (86.18%) are good loans and 5,333 were charged off.",
      "The charge-off rate rises with every grade from A (5.7%) to G (31.3%).",
      "60-month loans are charged off about twice as often as 36-month loans (22.3% against 10.7%).",
      "Small business loans are the riskiest purpose, with 25.6% charged off.",
      "Charged-off loans took $65.5M of funding and returned $37.3M.",
    ],
    recommendations: [
      "Show charge-off rate by grade and term beside every growth KPI, so expansion cannot hide risk.",
      "Review approval rules for 60-month and small business loans first.",
      "Compare repayment with funding by risk tier each month, to catch a shift early.",
    ],
    build: [
      "Month-to-date queries find the latest issue date in the data, so they keep working when new months arrive.",
      "A custom JSON theme keeps colours consistent across the three report pages.",
      "Average interest is 12.05% and average debt-to-income ratio is 13.33%.",
    ],
    snippet: {
      title: "Month to date, without a hard-coded month",
      language: "SQL",
      why: "It anchors to the newest issue date in the data instead of today's date or a typed-in month.",
      href: gh("Bank-Loan", "Bank Loan.sql"),
      code: `SELECT
    COUNT(DISTINCT id) AS MTD_Total_Loan_Applications
FROM Bank_loan_data
WHERE YEAR(issue_date) = YEAR(
    (SELECT MAX(issue_date) FROM Bank_loan_data)
)
AND MONTH(issue_date) = MONTH(
    (SELECT MAX(issue_date) FROM Bank_loan_data)
);`,
    },
    metrics: [
      { name: "Good loan", definition: "Status is Fully Paid or Current." },
      { name: "Charge-off rate", definition: "Charged-off loans ÷ all loans in the group, counted by loan, not by value." },
      { name: "Month to date", definition: "The calendar month of the latest issue date in the data." },
    ],
    limits: [
      "Current loans (1,098) count as good loans but have not finished repaying.",
      "Grades F and G are small groups (1,341 loans together), so their rates are less certain.",
      "The breakdowns by term and purpose were recomputed for this page from the project's source file.",
    ],
    evidence: [
      { label: "T-SQL queries", href: gh("Bank-Loan", "Bank Loan.sql"), shows: "Total, month-to-date and previous-month KPIs, the loan status grid and the charge-off rate by grade." },
      { label: "Power BI report (.pbix)", href: gh("Bank-Loan", "Bank Loan.pbix"), shows: "The three-page report with its custom theme." },
      { label: "Source data", href: gh("Bank-Loan", "financial_loan.csv"), shows: "All 38,576 loan records." },
    ],
  },
  {
    slug: "sales-intelligence-hub",
    title: "Sales Intelligence Hub",
    shortTitle: "Sales Hub",
    domain: "Sales",
    finding: "The West sells the most, but the South, the smallest region, keeps the best margin: 38.5%.",
    chart: "sales",
    chartTitle: "Sales and profit margin by region, 2014 to 2017",
    chartSource: { label: "Clean Sales data.xlsx", href: gh(SALES, "Clean Sales data.xlsx") },
    question: "Where is profitable growth coming from, and which markets, categories and customers deserve attention next?",
    description: "An end-to-end sales workflow: Python cleaning, SQL Server KPIs, an Excel report and a four-page Power BI dashboard.",
    role: "Solo project. I cleaned and explored the data in Python and Excel, wrote the SQL Server KPI queries, and designed the four-page Power BI report.",
    scale: "488 orders from 366 customers in 40 states",
    reportPages: 4,
    context: "Management needed one view of sales, profit, customers, regions and fulfilment. Ranking regions by sales alone gives a different answer from ranking them by margin.",
    views: [
      { src: "/images/projects/sales-overview.webp", label: "Executive overview", width: 1439, height: 808 },
      { src: "/images/projects/sales-product-customer.webp", label: "Product and customer", width: 1449, height: 807 },
      { src: "/images/projects/sales-regional.webp", label: "Regional and operations", width: 1438, height: 808 },
    ],
    github: gh(SALES),
    year: "2026",
    tech: ["Power BI", "DAX", "Python", "Pandas", "SQL Server", "T-SQL", "Excel", "Power Query"],
    stats: [
      { value: "$1.12M", label: "Total sales" },
      { value: "$392.7K", label: "Net profit" },
      { value: "35.17%", label: "Profit margin" },
      { value: "4.01 days", label: "Average shipping time" },
    ],
    approach: [
      "Cleaned, checked and explored the raw transactions with Python and Excel.",
      "Wrote SQL Server KPI queries and views for the reporting layer.",
      "Designed a Power BI model with DAX measures and page navigation.",
    ],
    findings: [
      "The West leads with $341.2K in sales at a 34.5% margin. The South sells $180.8K at 38.5%.",
      "Technology is the top category by sales ($462.9K) and by margin (36.9%).",
      "California alone brings in $200.6K, 18% of all sales.",
      "Corporate customers have the best segment margin, at 37.6%.",
    ],
    recommendations: [
      "Show sales and margin together in every regional view.",
      "Find out what keeps margin high in the South before setting growth targets for it.",
      "Watch dependence on California, which outsells the whole South region.",
    ],
    build: [
      "The Jupyter notebook uses Pandas, NumPy, Matplotlib and Seaborn.",
      "SQL Server KPI views feed the reporting layer, with a matching Excel report.",
      "Four report pages with slicers and page navigation.",
    ],
    snippet: {
      title: "Sales and profit in the same query",
      language: "SQL",
      why: "Returning both measures for each region makes the margin gap visible instead of only the sales ranking.",
      href: gh(SALES, "Sales Analysis.sql"),
      code: `-- Query 10: Sales and profit by region.
SELECT
    RegionName,
    SUM(TotalSalesAmount) AS TotalSales,
    SUM(NetProfit) AS TotalProfit
FROM dbo.SalesData
GROUP BY RegionName
ORDER BY TotalSales DESC;`,
    },
    metrics: [{ name: "Profit margin", definition: "Total net profit ÷ total sales amount, over all order lines in the group." }],
    limits: [
      "With 1,006 order lines over four years, small groups can swing on a few orders.",
      "The margins by region, category and segment were recomputed for this page from the project's cleaned file.",
    ],
    evidence: [
      { label: "Python notebook", href: gh(SALES, "Sales.ipynb"), shows: "Cleaning, validation and exploratory charts." },
      { label: "SQL setup script", href: gh(SALES, "Sales Setup.sql"), shows: "The table and the four KPI views that the queries read." },
      { label: "SQL queries", href: gh(SALES, "Sales Analysis.sql"), shows: "The KPI queries, including the margin definition." },
      { label: "Excel report", href: gh(SALES, "Sales_Analysis_Report.xlsx"), shows: "The analysis report exported from the workflow." },
      { label: "Power BI report (.pbix)", href: gh(SALES, "Sales_Intelligence_Dashboard.pbix"), shows: "The four-page report file." },
    ],
  },
  {
    slug: "pizza-sales-performance",
    title: "Pizza Sales Performance",
    shortTitle: "Pizza Sales",
    domain: "Retail",
    finding: "Friday is the busiest day because of its evenings. The single busiest hour is Thursday at 1 pm.",
    chart: "pizza",
    chartTitle: "Orders by weekday and hour, 2015",
    chartSource: { label: "pizza_sales.csv", href: gh(PIZZA, "pizza_sales.csv") },
    question: "What sells, when does demand peak, and which products underperform?",
    description: "A Power BI report and SQL queries on revenue, product mix, demand patterns and best and worst sellers.",
    role: "Solo project. I wrote the SQL KPI and ranking queries and built the Power BI report.",
    scale: "21,350 orders in 48,620 lines",
    reportPages: 2,
    context: "A year of order lines had to become a practical view of what sells and when. Daily totals alone hide that lunch and evening peaks fall on different days.",
    views: [{ src: "/images/projects/pizza-sales-overview.webp", label: "Best and worst sellers", width: 1401, height: 804, note: "The report is filtered to the Chicken category here, so its totals are lower than the full-year figures." }],
    github: gh(PIZZA),
    year: "2026",
    tech: ["Power BI", "DAX", "SQL Server", "T-SQL", "Excel"],
    stats: [
      { value: "$817.86K", label: "Revenue" },
      { value: "21,350", label: "Orders" },
      { value: "49,574", label: "Pizzas sold" },
      { value: "$38.31", label: "Average order value" },
    ],
    approach: [
      "Checked 48,620 order lines and counted distinct orders so multi-line orders are not double-counted.",
      "Wrote SQL for KPIs, time patterns, category and size shares, and best and worst sellers.",
      "Built a two-page Power BI report with filters for category and time period.",
    ],
    findings: [
      "Friday has the most orders (3,538). It also has the busiest evenings, with 1,849 orders from 5 pm.",
      "The busiest single hour is Thursday from 1 to 2 pm, with 438 orders across the year.",
      "Large pizzas bring in $375.3K, 46% of revenue.",
      "The Thai Chicken Pizza earns the most, at $43,434.25.",
    ],
    recommendations: [
      "Staff lunch from Monday to Thursday and evenings on Friday and Saturday, instead of planning by day alone.",
      "Feature Large pizzas and top sellers in bundles, and watch the effect on average order value.",
      "Check contribution margin before retiring a weak seller. This data has revenue but no costs.",
    ],
    build: [
      "SQL covers headline KPIs, daily and monthly trends, category and size share, and top and bottom sellers.",
      "The Classic category leads in both revenue ($220.1K) and volume (14,888 pizzas).",
      "The average order holds 2.32 pizzas.",
    ],
    snippet: {
      title: "Count orders, not order lines",
      language: "SQL",
      why: "One order can contain several lines. Counting distinct order IDs keeps the weekday ranking honest.",
      href: gh(PIZZA, "Pizza Sales.sql"),
      code: `SELECT   DATENAME(DW, order_date) AS Order_Day,
         count(DISTINCT order_id) AS Total_orders
FROM     pizza_sales
GROUP BY DATENAME(DW, order_date)
ORDER BY Total_orders DESC;`,
    },
    metrics: [{ name: "Average order value", definition: "Total revenue ÷ number of distinct orders." }],
    limits: [
      "The data has no costs, so it cannot show profit.",
      "The hour-by-weekday view was recomputed for this page from the project's source file.",
    ],
    evidence: [
      { label: "SQL queries", href: gh(PIZZA, "Pizza Sales.sql"), shows: "KPI, trend, share and ranking queries." },
      { label: "Power BI report (.pbix)", href: gh(PIZZA, "Pizza Sales.pbix"), shows: "The interactive report file." },
      { label: "Source data", href: gh(PIZZA, "pizza_sales.csv"), shows: "All 48,620 order lines." },
    ],
  },
];

export function projectBySlug(slug: string) {
  return projects.find((project) => project.slug === slug);
}
