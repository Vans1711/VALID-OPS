import { useMemo, useState } from "react";
import TopBar from "../components/TopBar.jsx";
import Button from "../components/Button.jsx";
import DataTable from "../components/DataTable.jsx";
import Badge from "../components/Badge.jsx";
import { useValidation } from "../api/ValidationContext.jsx";

const TABS = [
  { key: "all", label: "All errors", match: () => true },
  { key: "email", label: "Email", match: (e) => e.field === "email" },
  { key: "phone", label: "Phone", match: (e) => e.field === "phone" },
  { key: "date", label: "Date", match: (e) => e.field === "order_date" },
  { key: "payment", label: "Payment", match: (e) => e.field === "payment_mode" },
  { key: "amount", label: "Amount", match: (e) => e.field === "amount" },
  {
    key: "other",
    label: "Other",
    match: (e) =>
      !["email", "phone", "order_date", "payment_mode", "amount"].includes(e.field),
  },
];

const COLUMNS = [
  { key: "row", label: "Row" },
  { key: "order_id", label: "Order ID" },
  {
    key: "field",
    label: "Field",
    render: (r) => <Badge variant="warning">{r.field}</Badge>,
  },
  { key: "issue", label: "Issue" },
  {
    key: "value",
    label: "Value",
    render: (r) => (
      <span className="font-mono text-xs text-ink-500">
        {r.value || "—"}
      </span>
    ),
  },
];

export default function ErrorPreview({ onOpenSidebar }) {
  const { latestResult } = useValidation();
  const [activeTab, setActiveTab] = useState("all");

  const errors = latestResult?.errors_preview || [];
  const tab = TABS.find((t) => t.key === activeTab);
  const filtered = errors.filter(tab.match);

  const tabCounts = useMemo(() => {
    const counts = {};
    for (const t of TABS) {
      counts[t.key] = errors.filter(t.match).length;
    }
    return counts;
  }, [errors]);

  return (
    <div className="flex h-full flex-col overflow-y-auto">
      <TopBar
        onOpenSidebar={onOpenSidebar}
        title="Error Preview"
        subtitle={
          latestResult
            ? `Showing up to 100 of ${latestResult.summary.invalid_records} failed rows`
            : "Run a validation to see errors here"
        }
      >
        {latestResult?.errorReport && (
          <a
            href={latestResult.errorReport.url}
            download={latestResult.errorReport.filename}
          >
            <Button size="sm">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4" />
                <polyline points="7 10 12 15 17 10" />
                <line x1="12" y1="15" x2="12" y2="3" />
              </svg>
              Download error report
            </Button>
          </a>
        )}
      </TopBar>

      <div className="p-4 sm:p-6 page-enter">
        {!latestResult && (
          <div className="rounded-xl border border-ink-100 bg-white p-8 sm:p-16 text-center animate-fade-in">
            <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-warn-50">
              <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#b7791f" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="10" />
                <line x1="12" y1="8" x2="12" y2="12" />
                <line x1="12" y1="16" x2="12.01" y2="16" />
              </svg>
            </div>
            <h2 className="text-base font-semibold text-ink-800">No validation results</h2>
            <p className="mt-2 text-sm text-ink-400">
              Go to Upload and validate a CSV file to see error details here.
            </p>
          </div>
        )}

        {latestResult && (
          <>
            {/* Tab bar */}
            <div className="mb-5 flex overflow-x-auto border-b border-ink-100 scrollbar-hide">
              {TABS.map((t) => (
                <button
                  key={t.key}
                  onClick={() => setActiveTab(t.key)}
                  className={`tab-button ${activeTab === t.key ? "active" : ""}`}
                >
                  {t.label}
                  {tabCounts[t.key] > 0 && (
                    <span className="ml-1.5 inline-flex h-5 min-w-[20px] items-center justify-center rounded-full bg-ink-100 px-1.5 text-[10px] font-semibold text-ink-600">
                      {tabCounts[t.key]}
                    </span>
                  )}
                </button>
              ))}
            </div>

            <DataTable
              columns={COLUMNS}
              rows={filtered}
              paginate={true}
              pageSize={50}
              emptyMessage="No errors in this category"
            />
          </>
        )}
      </div>
    </div>
  );
}
