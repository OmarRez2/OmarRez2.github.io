"""Recompute every chart and headline number from the public project repositories.

Usage:  python scripts/verify-claims.py <folder-with-repo-clones> [--write]

The folder must hold clones of the public repos named in REPOS. The script
asserts each published figure against the source files and, with --write,
regenerates src/lib/chart-data.json. A mismatch exits with status 1, so a chart
can never drift away from the files it links to.
"""
import json
import re
import sys
import zipfile
from pathlib import Path

import pandas as pd

if len(sys.argv) < 2:
    sys.exit(__doc__)
ROOT = Path(sys.argv[1])
OUT = Path(__file__).resolve().parent.parent / "src" / "lib" / "chart-data.json"
WWI = ROOT / "wide-world-importers-supply-chain-analytics"
FIN = ROOT / "Power-BI-Finance-Analysis"
SAL = ROOT / "Sales-Intelligence-Hub"
UBR = ROOT / "Uber"
BNK = ROOT / "Bank-Loan"
PIZ = ROOT / "Pizza-Sales-Project"

failures = []
checked = 0


def check(label, actual, expected, tolerance=0.0):
    global checked
    checked += 1
    ok = abs(float(actual) - float(expected)) <= tolerance
    print(f"{'ok  ' if ok else 'FAIL'} {label}: {actual} (published {expected})")
    if not ok:
        failures.append(label)


data = {}


def report_pages(report):
    """Pages a reader can open in a Power BI file or project folder. Tooltip pages do not count."""
    if report.is_dir():
        pages = [json.loads(p.read_text("utf-8")) for p in report.glob("definition/pages/*/page.json")]
    else:
        with zipfile.ZipFile(report) as pbix:
            names = pbix.namelist()
            if "Report/Layout" in names:  # older file format
                pages = json.loads(pbix.read("Report/Layout").decode("utf-16-le"))["sections"]
            else:
                pages = [json.loads(pbix.read(n)) for n in names if n.endswith("/page.json")]
    return sum(page.get("type") != "Tooltip" for page in pages)


# --- Report pages: what each case study says against the Power BI file --------
site = (Path(__file__).resolve().parent.parent / "src" / "lib" / "projects.ts").read_text("utf-8")
published = dict(re.findall(r'slug: "([^"]+)"(?:(?!slug: ").)*?reportPages: (\d+)', site, re.S))
for slug, report in {
    "meridian-supply-chain-intelligence": WWI / "08_Power_BI" / "Supply Chain.pbix",
    "finsight-finance-analysis": next(FIN.glob("*.Report")),
    "uber-trips-analytics": UBR / "Uber_Project.pbix",
    "bank-loan-analysis": BNK / "Bank Loan.pbix",
    "sales-intelligence-hub": SAL / "Sales_Intelligence_Dashboard.pbix",
    "pizza-sales-performance": PIZ / "Pizza Sales.pbix",
}.items():
    check(f"Report pages, {slug}", report_pages(report), published.get(slug, 0))

# --- Wide World Importers -------------------------------------------------
csv = WWI / "00_Source_Data" / "CSV_Exports"
lines = pd.read_csv(csv / "Sales_InvoiceLines.csv", low_memory=False)
invoices = pd.read_csv(csv / "Sales_Invoices.csv", low_memory=False)
orders = pd.read_csv(csv / "Sales_OrderLines.csv", low_memory=False)
purchases = pd.read_csv(csv / "Purchasing_PurchaseOrderLines.csv", low_memory=False)
lines["net"] = lines.Quantity * lines.UnitPrice
check("WWI invoice lines", len(lines), 228265)
check("WWI net revenue", round(lines.net.sum(), 2), 172261341.20, 0.01)
check("WWI line profit", round(lines.LineProfit.sum(), 2), 85729180.90, 0.01)
check("WWI gross margin %", round(lines.LineProfit.sum() / lines.net.sum() * 100, 1), 49.8)
loss = lines[lines.LineProfit < 0]
by_item = (-loss.groupby("Description").LineProfit.sum()).sort_values(ascending=False)
masks = by_item[by_item.index.str.contains("zombie mask \\(Light Brown\\)")]
check("WWI gross line loss", round(by_item.sum(), 2), 320493.55, 0.01)
check("WWI mask sizes", len(masks), 4)
check("WWI mask loss", round(masks.sum(), 2), 274500.00, 0.01)
check("WWI mask share %", round(masks.sum() / by_item.sum() * 100, 2), 85.65)
mask_lines = lines[lines.Description.isin(masks.index)]
check("WWI mask lines sold", len(mask_lines), 4114)
check("WWI mask unit price", mask_lines.UnitPrice.max(), 18)
check("WWI mask loss per unit", (mask_lines.LineProfit / mask_lines.Quantity).round(6).max(), -1)
check("WWI mask lines at a profit", (mask_lines.LineProfit > 0).sum(), 0)
picked_gap = orders.Quantity - orders.PickedQuantity
check("WWI ordered units", orders.Quantity.sum(), 9310904)
check("WWI unpicked units", picked_gap.sum(), 360276)
check("WWI short order lines %", round((picked_gap > 0).mean() * 100, 2), 1.36)
check("WWI outers not received", (purchases.OrderedOuters - purchases.ReceivedOuters).sum(), 25949)
merged = lines.merge(invoices[["InvoiceID", "InvoiceDate"]], on="InvoiceID")
merged["month"] = pd.to_datetime(merged.InvoiceDate).dt.to_period("M")
monthly = merged.groupby("month").agg(net=("net", "sum"), profit=("LineProfit", "sum"))
year = merged.groupby(pd.to_datetime(merged.InvoiceDate).dt.year).agg(net=("net", "sum"), profit=("LineProfit", "sum"))
check("WWI months", len(monthly), 41)
check("WWI 2015 revenue growth %", round((year.net[2015] / year.net[2014] - 1) * 100, 2), 8.14)
check("WWI 2015 profit growth %", round((year.profit[2015] / year.profit[2014] - 1) * 100, 2), 8.58)
others = by_item.drop(masks.index)
data["wwiLosses"] = {
    "masks": [{"label": f"Zombie mask, size {name.rsplit(' ', 1)[-1]}", "value": round(v, 2)} for name, v in masks.items()],
    "others": {"count": int(len(others)), "value": round(float(others.sum()), 2), "largest": round(float(others.max()), 2)},
    "total": round(float(by_item.sum()), 2),
}
data["wwiMonthly"] = [{"month": str(m), "net": round(float(r.net), 2)} for m, r in monthly.iterrows()]

# The customer and supplier ledgers are not published as CSV; their counts come from the recorded ETL test.
etl_rows = {}
def collect(node):
    if isinstance(node, dict):
        for key, value in node.items():
            if isinstance(value, dict) and "rows" in value:
                etl_rows.setdefault(key, value["rows"])
            collect(value)
collect(json.loads((csv.parents[1] / "03_Data_Cleaning/candidate/tests/etl_test_result.json").read_text(encoding="utf-8")))
movements = pd.read_csv(csv / "Warehouse_StockItemTransactions.csv", usecols=[0])
wwi_rows = len(lines) + len(orders) + len(purchases) + len(movements) + etl_rows["vw_CustomerLedger"] + etl_rows["vw_SupplierLedger"]
check("WWI fact rows", wwi_rows, 804296)

# --- FinSight -------------------------------------------------------------
tx = pd.read_csv(FIN / "finance_transactions.csv", dtype=str)
customers = pd.read_csv(FIN / "customers.csv", dtype=str)
clean = tx.drop_duplicates()
dupes = len(tx) - len(clean)
conflict = clean[clean.duplicated("transaction_id", keep=False)]
keep = clean.sort_values("fee_amount", na_position="last").drop_duplicates("transaction_id")
amount = pd.to_numeric(keep.amount)
check("FinSight raw rows", len(tx), 50069)
check("FinSight exact duplicates", dupes, 68)
check("FinSight conflicting IDs", conflict.transaction_id.nunique(), 1)
check("FinSight clean rows", len(keep), 50000)
check("FinSight customer file", customers.customer_id.nunique(), 5000)
check("FinSight customers with transactions", keep.customer_id.nunique(), 3983)
check("FinSight signed volume", round(amount.sum(), 2), 455391141.16, 0.01)
check("FinSight negative amounts", (amount < 0).sum(), 8)
check("FinSight missing fees", keep.fee_amount.isna().sum(), 23)
status_col = next(c for c in keep.columns if "status" in c.lower())
check("FinSight successful", (keep[status_col] == "Success").sum(), 42869)
joined = keep.merge(customers[["customer_id", "join_date"]], on="customer_id", how="left")
date_col = next(c for c in keep.columns if "date" in c.lower())
early = pd.to_datetime(joined[date_col], format="%d-%m-%Y") < pd.to_datetime(joined.join_date, format="%d-%m-%Y")
check("FinSight pre-registration", early.sum(), 9333)
data["finsightLedger"] = {"raw": len(tx), "exactDuplicates": dupes, "conflict": 1, "clean": len(keep), "early": int(early.sum()), "missingFees": 23, "negative": 8}

# --- Uber -----------------------------------------------------------------
q = lambda n: pd.read_csv(UBR / "Uber_Query_Results" / f"Query_{n:02}.csv")
kpi, quality, vehicles, weekdays, valid = q(2), q(3), q(4), q(8), q(17)
check("Uber bookings", kpi.total_bookings[0], 103728)
check("Uber booking value", round(kpi.booking_value_including_surge[0]), 1553673)
check("Uber fare total", round(kpi.fare_total[0]), 1348291)
check("Uber UberX bookings", vehicles.total_bookings[0], 38744)
check("Uber valid trips", valid.valid_trips[0], 103438)
check("Uber fare per mile", valid.average_fare_per_mile[0], 4.43)
check("Uber excluded trips", kpi.total_bookings[0] - valid.valid_trips[0], 290)
check("Uber weekday total", weekdays.total_bookings.sum(), 103728)
data["uberWeekdays"] = [
    {"day": r.weekday, "days": int(r.occurrences), "total": int(r.total_bookings), "perDay": round(float(r.average_bookings_per_occurrence), 1)}
    for r in weekdays.itertuples()
]
top_total = weekdays.loc[weekdays.total_bookings.idxmax()].weekday
top_rate = weekdays.loc[weekdays.average_bookings_per_occurrence.idxmax()].weekday
check("Uber busiest by total is Sunday", top_total == "Sunday", True)
check("Uber busiest per day is Wednesday", top_rate == "Wednesday", True)

# --- Bank Loan ------------------------------------------------------------
loans = pd.read_csv(BNK / "financial_loan.csv")
bad = loans.loan_status == "Charged Off"
check("Bank applications", len(loans), 38576)
check("Bank funded", loans.loan_amount.sum(), 435757075)
check("Bank received", loans.total_payment.sum(), 473070933)
check("Bank charged off", bad.sum(), 5333)
check("Bank charge-off rate %", round(bad.mean() * 100, 1), 13.8)
check("Bank good loans %", round((~bad).mean() * 100, 2), 86.18)
grade = loans.assign(bad=bad).groupby("grade").bad.agg(["size", "mean"])
term = loans.assign(bad=bad, term=loans.term.str.strip()).groupby("term").bad.mean() * 100
check("Bank grade A charge-off %", round(grade["mean"]["A"] * 100, 1), 5.7)
check("Bank grade G charge-off %", round(grade["mean"]["G"] * 100, 1), 31.3)
check("Bank 36-month charge-off %", round(term["36 months"], 1), 10.7)
check("Bank 60-month charge-off %", round(term["60 months"], 1), 22.3)
data["bankGrades"] = [{"grade": g, "loans": int(r["size"]), "rate": round(float(r["mean"]) * 100, 2)} for g, r in grade.iterrows()]

# --- Sales Intelligence Hub -------------------------------------------------
sales = pd.read_excel(SAL / "Clean Sales data.xlsx")
amt, net = "Total Sales Amount", "Net Profit"
check("Sales rows", len(sales), 1006)
check("Sales total", round(sales[amt].sum()), 1116515)
check("Sales profit", round(sales[net].sum()), 392651)
check("Sales margin %", round(sales[net].sum() / sales[amt].sum() * 100, 2), 35.17)
check("Sales orders", sales["Order ID"].nunique(), 488)
check("Sales customers", sales["Customer ID"].nunique(), 366)
region = sales.groupby("Region")[[amt, net]].sum().sort_values(amt, ascending=False)
region["margin"] = region[net] / region[amt] * 100
check("Sales West", round(region[amt]["West"]), 341157)
check("Sales West margin %", round(region.margin["West"], 1), 34.5)
check("Sales South margin %", round(region.margin["South"], 1), 38.5)
data["salesRegions"] = [{"region": i, "sales": round(float(r[amt])), "margin": round(float(r.margin), 1)} for i, r in region.iterrows()]

# --- Pizza Sales ------------------------------------------------------------
pizza = pd.read_csv(PIZ / "pizza_sales.csv")
check("Pizza lines", len(pizza), 48620)
check("Pizza revenue", round(pizza.total_price.sum(), 2), 817860.05, 0.01)
check("Pizza orders", pizza.order_id.nunique(), 21350)
when = pd.to_datetime(pizza.order_date, dayfirst=True, format="mixed")
per_order = pizza.assign(day=when.dt.day_name(), hour=pizza.order_time.str[:2].astype(int)).drop_duplicates("order_id")
check("Pizza Friday orders", (per_order.day == "Friday").sum(), 3538)
days = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"]
hours = list(range(11, 23))
grid = per_order.pivot_table(index="day", columns="hour", values="order_id", aggfunc="count", fill_value=0).reindex(index=days)
data["pizzaHours"] = {"hours": hours, "days": [{"day": d, "orders": [int(grid.loc[d].get(h, 0)) for h in hours]} for d in days], "total": int(len(per_order)), "shown": int(sum(grid.loc[d].get(h, 0) for d in days for h in hours))}
flat = [(int(grid.loc[d].get(h, 0)), d, h) for d in days for h in hours]
print("pizza peaks", sorted(flat, reverse=True)[:6], data["pizzaHours"]["shown"])
check("Pizza peak hour is Thursday 1 pm", max(flat)[1:] == ("Thursday", 13), True)
check("Pizza orders in the peak hour", max(flat)[0], 438)
evening = per_order[per_order.hour >= 17].groupby("day").size()
check("Pizza evening orders, Friday", evening["Friday"], 1849)

total_rows = wwi_rows + len(keep) + len(loans) + 103728 + len(pizza) + len(sales)
check("Rows across the six projects", total_rows, 1046226)
data["rows"] = total_rows

print(f"\n{checked - len(failures)} of {checked} checks passed")
if failures:
    sys.exit("Mismatch: " + ", ".join(failures))
if "--write" in sys.argv:
    OUT.write_text(json.dumps(data, indent=1) + "\n", encoding="utf-8")
    print("Wrote", OUT)
