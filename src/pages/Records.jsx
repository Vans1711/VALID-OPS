import { useMemo, useState } from "react";
import TopBar from "../components/TopBar.jsx";
import DataTable from "../components/DataTable.jsx";
import Badge from "../components/Badge.jsx";
import { useValidation } from "../api/ValidationContext.jsx";

const COLUMNS = [
  { key: "_row", label: "#" },
  { key: "order_id", label: "Order ID" },
  { key: "customer_name", label: "Customer" },
  { key: "email", label: "Email" },
  { key: "phone", label: "Phone" },
  { key: "country", label: "Country" },
  { key: "order_date", label: "Date" },
  { key: "payment_mode", label: "Payment" },
  { key: "amount", label: "Amount" },
  {
    key: "_status",
    label: "Status",
    render: (r) =>
      r._status === "valid" ? (
        <Badge variant="success">Valid</Badge>
      ) : (
        <Badge variant="danger">Invalid</Badge>
      ),
  },
];

export default function Records({ onOpenSidebar }) {
  const { latestResult } = useValidation();
  const [statusFilter, setStatusFilter] = useState("");
  const [countryFilter, setCountryFilter] = useState("");
  const [search, setSearch] = useState("");

  const allRecords = latestResult?.records || [];

  const countries = useMemo(
    () => [...new Set(allRecords.map((r) => r.country).filter(Boolean))].sort(),
    [allRecords]
  );

  const filtered = useMemo(() => {
    return allRecords.filter((r) => {
      if (statusFilter && r._status !== statusFilter) return false;
      if (countryFilter && r.country !== countryFilter) return false;
      if (search) {
        const s = search.toLowerCase();
        return (
          (r.order_id || "").toLowerCase().includes(s) ||
          (r.customer_name || "").toLowerCase().includes(s) ||
          (r.email || "").toLowerCase().includes(s) ||
          (r.product_name || "").toLowerCase().includes(s)
        );
      }
      return true;
    });
  }, [allRecords, statusFilter, countryFilter, search]);

  const validCount = allRecords.filter((r) => r._status === "valid").length;
  const invalidCount = allRecords.filter((r) => r._status === "invalid").length;

  return (
    <div className="flex h-full flex-col overflow-y-auto">
      <TopBar
        onOpenSidebar={onOpenSidebar}
        title="Records"
        subtitle={
          latestResult
            ? `${filtered.length} of ${allRecords.length} records`
            : "No data loaded"
        }
      />

      <div className="p-4 sm:p-6 page-enter">
        {/* Filters + summary — moved out of TopBar for proper responsive layout */}
        {latestResult && (
          <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-3 flex-wrap">
              <Badge variant="success">{validCount} valid</Badge>
              <Badge variant="danger">{invalidCount} invalid</Badge>
              {search && (
                <span className="text-ink-400 text-xs">
                  Searching for &ldquo;{search}&rdquo;
                </span>
              )}
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {/* Search */}
              <div className="relative flex-grow sm:flex-grow-0">
                <svg className="absolute left-2.5 top-1/2 -translate-y-1/2" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#9aa1ad" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="11" cy="11" r="8" />
                  <line x1="21" y1="21" x2="16.65" y2="16.65" />
                </svg>
                <input
                  type="text"
                  placeholder="Search records..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="input-field pl-8 w-full sm:w-48 text-sm"
                />
              </div>

              {/* Country filter */}
              <select
                value={countryFilter}
                onChange={(e) => setCountryFilter(e.target.value)}
                className="select-field"
              >
                <option value="">All countries</option>
                {countries.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>

              {/* Status filter */}
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="select-field"
              >
                <option value="">All records</option>
                <option value="valid">Valid only</option>
                <option value="invalid">Invalid only</option>
              </select>
            </div>
          </div>
        )}

        <DataTable
          columns={COLUMNS}
          rows={filtered}
          paginate={true}
          pageSize={50}
          emptyMessage={
            latestResult
              ? "No records match your filters"
              : "No records loaded yet. Upload a CSV from the Upload page."
          }
        />
      </div>
    </div>
  );
}
