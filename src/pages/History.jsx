import { useState } from "react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import TopBar from "../components/TopBar.jsx";
import DataTable from "../components/DataTable.jsx";
import Badge from "../components/Badge.jsx";
import Button from "../components/Button.jsx";
import { useValidation } from "../api/ValidationContext.jsx";

const COLUMNS = [
  {
    key: "uploaded_at",
    label: "Timestamp",
    render: (r) => (
      <span className="text-ink-600">
        {new Date(r.uploaded_at).toLocaleString()}
      </span>
    ),
  },
  { key: "filename", label: "File" },
  {
    key: "total_records",
    label: "Records",
    render: (r) => (
      <span className="font-medium">{r.total_records.toLocaleString()}</span>
    ),
  },
  {
    key: "valid_records",
    label: "Valid",
    render: (r) => (
      <span className="font-medium text-ok-600">
        {r.valid_records.toLocaleString()}
      </span>
    ),
  },
  {
    key: "invalid_records",
    label: "Invalid",
    render: (r) => (
      <span className="font-medium text-bad-600">
        {r.invalid_records.toLocaleString()}
      </span>
    ),
  },
  {
    key: "quality_score",
    label: "Score",
    render: (r) => {
      const color =
        r.quality_score >= 80
          ? "text-ok-600"
          : r.quality_score >= 50
          ? "text-warn-600"
          : "text-bad-600";
      return <span className={`font-bold ${color}`}>{r.quality_score}/100</span>;
    },
  },
  {
    key: "status",
    label: "Status",
    render: (r) =>
      r.invalid_records > 0 ? (
        <Badge variant="warning">Issues found</Badge>
      ) : (
        <Badge variant="success">Clean</Badge>
      ),
  },
];

export default function History({ onOpenSidebar }) {
  const { history, clearHistory } = useValidation();

  // Prepare trend data (reversed so oldest is first)
  const trendData = [...history]
    .reverse()
    .map((r, i) => ({
      run: i + 1,
      label: r.filename?.replace(/\.csv$/i, "").slice(0, 15) || `Run ${i + 1}`,
      score: r.quality_score,
      rate: r.success_rate,
    }));

  return (
    <div className="flex h-full flex-col overflow-y-auto">
      <TopBar
        onOpenSidebar={onOpenSidebar}
        title="Validation History"
        subtitle={`${history.length} run${history.length !== 1 ? "s" : ""} recorded`}
      >
        {history.length > 0 && (
          <Button size="sm" variant="ghost" onClick={clearHistory}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="3 6 5 6 21 6" />
              <path d="M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6m3 0V4a2 2 0 012-2h4a2 2 0 012 2v2" />
            </svg>
            Clear history
          </Button>
        )}
      </TopBar>

      <div className="p-4 sm:p-6 page-enter">
        {/* Quality trend chart */}
        {trendData.length >= 2 && (
          <div className="mb-6 rounded-xl border border-ink-100 bg-white p-5 shadow-card animate-slide-up">
            <div className="mb-4">
              <h3 className="text-sm font-semibold text-ink-800">
                Quality Score Trend
              </h3>
              <p className="text-xs text-ink-400 mt-0.5">
                How data quality has changed across validation runs
              </p>
            </div>
            <div style={{ height: 220 }}>
              <ResponsiveContainer width="100%" height="100%">
                <LineChart
                  data={trendData}
                  margin={{ left: 0, right: 16, top: 8, bottom: 4 }}
                >
                  <CartesianGrid
                    strokeDasharray="3 3"
                    stroke="#e7e9ec"
                    vertical={false}
                  />
                  <XAxis
                    dataKey="label"
                    tick={{ fontSize: 11, fill: "#5b6270" }}
                    axisLine={{ stroke: "#e7e9ec" }}
                    tickLine={false}
                  />
                  <YAxis
                    domain={[0, 100]}
                    tick={{ fontSize: 11, fill: "#5b6270" }}
                    axisLine={false}
                    tickLine={false}
                    width={35}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "#fff",
                      border: "1px solid #e7e9ec",
                      borderRadius: "8px",
                      fontSize: "12px",
                      boxShadow: "0 4px 12px rgba(0,0,0,0.08)",
                    }}
                  />
                  <Line
                    type="monotone"
                    dataKey="score"
                    name="Quality Score"
                    stroke="#3266ad"
                    strokeWidth={2.5}
                    dot={{ r: 4, fill: "#3266ad", strokeWidth: 0 }}
                    activeDot={{ r: 6, fill: "#3266ad" }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}

        {/* History table */}
        <DataTable
          columns={COLUMNS}
          rows={history}
          emptyMessage="No validation runs yet. Upload and validate a CSV to start building history."
        />

        {/* Info note */}
        {history.length > 0 && (
          <div className="mt-4 flex items-center gap-2 rounded-lg bg-ink-50 px-4 py-2.5">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#5b6270" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="12" cy="12" r="10" />
              <line x1="12" y1="16" x2="12" y2="12" />
              <line x1="12" y1="8" x2="12.01" y2="8" />
            </svg>
            <span className="text-xs text-ink-400">
              History is stored in your browser. Clearing browser data will remove this history.
            </span>
          </div>
        )}
      </div>
    </div>
  );
}
