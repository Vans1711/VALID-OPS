import { useEffect, useState, useMemo } from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from "recharts";
import TopBar from "../components/TopBar.jsx";
import MetricCard from "../components/MetricCard.jsx";
import Badge from "../components/Badge.jsx";
import Button from "../components/Button.jsx";
import { useValidation } from "../api/ValidationContext.jsx";

const PIE_COLORS = ["#27a04f", "#d94f41"];

function DownloadIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4" />
      <polyline points="7 10 12 15 17 10" />
      <line x1="12" y1="15" x2="12" y2="3" />
    </svg>
  );
}

export default function Dashboard({ onOpenSidebar }) {
  const { latestResult, history } = useValidation();

  const summary = latestResult?.summary || null;
  const filename = latestResult?.filename || "No file uploaded";
  const errorBreakdown = summary?.error_breakdown || {};
  const errorChartData = Object.entries(errorBreakdown)
    .map(([issue, count]) => ({ issue, count }))
    .sort((a, b) => b.count - a.count);

  const pieData = summary
    ? [
        { name: "Valid", value: summary.valid_records },
        { name: "Invalid", value: summary.invalid_records },
      ]
    : [];

  // Responsive: track window width for chart axis sizing
  const [windowWidth, setWindowWidth] = useState(
    typeof window !== "undefined" ? window.innerWidth : 1024
  );
  useEffect(() => {
    const onResize = () => setWindowWidth(window.innerWidth);
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);
  const isMobile = windowWidth < 640;

  return (
    <div className="flex h-full flex-col overflow-y-auto">
      <TopBar
        onOpenSidebar={onOpenSidebar}
        title="Dashboard"
        subtitle={
          summary
            ? `${filename} — ${summary.total_records.toLocaleString()} records processed`
            : "Upload a CSV file to see analytics"
        }
      >
        {summary && (
          <Badge variant={summary.invalid_records > 0 ? "warning" : "success"}>
            {summary.invalid_records > 0
              ? `${summary.invalid_records} issues found`
              : "All records valid"}
          </Badge>
        )}
        {latestResult?.chunks?.[0] && (
          <a href={latestResult.chunks[0].url} download={latestResult.chunks[0].filename}>
            <Button size="sm">
              <DownloadIcon />
              Download clean CSV
            </Button>
          </a>
        )}
      </TopBar>

      <div className="p-4 sm:p-6 page-enter">
        {!summary && (
          <div className="rounded-xl border border-ink-100 bg-white p-8 sm:p-16 text-center animate-fade-in">
            <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-accent-50">
              <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#3266ad" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                <rect x="3" y="3" width="7" height="7" rx="1" />
                <rect x="14" y="3" width="7" height="7" rx="1" />
                <rect x="3" y="14" width="7" height="7" rx="1" />
                <rect x="14" y="14" width="7" height="7" rx="1" />
              </svg>
            </div>
            <h2 className="text-base font-semibold text-ink-800">No validation data yet</h2>
            <p className="mt-2 text-sm text-ink-400 max-w-md mx-auto">
              Upload a transaction CSV file from the Upload page to see data quality metrics,
              error breakdowns, and validation history here.
            </p>
            {history.length > 0 && (
              <p className="mt-3 text-xs text-ink-300">
                {history.length} previous run{history.length !== 1 ? "s" : ""} in history
              </p>
            )}
          </div>
        )}

        {summary && (
          <>
            {/* Metric cards row */}
            <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <MetricCard
                label="Total Records"
                value={summary.total_records.toLocaleString()}
                sublabel="rows processed"
                accentColor="ink"
                delay={0}
                icon={
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#5b6270" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z" />
                    <polyline points="14 2 14 8 20 8" />
                  </svg>
                }
              />
              <MetricCard
                label="Valid Records"
                value={summary.valid_records.toLocaleString()}
                sublabel={`${Math.round((summary.valid_records / summary.total_records) * 100)}% of total`}
                accentColor="ok"
                delay={60}
                icon={
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#1e7e3e" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <polyline points="20 6 9 17 4 12" />
                  </svg>
                }
              />
              <MetricCard
                label="Invalid Records"
                value={summary.invalid_records.toLocaleString()}
                sublabel={`${Math.round((summary.invalid_records / summary.total_records) * 100)}% affected`}
                accentColor="bad"
                delay={120}
                icon={
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#c0392b" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <circle cx="12" cy="12" r="10" />
                    <line x1="15" y1="9" x2="9" y2="15" />
                    <line x1="9" y1="9" x2="15" y2="15" />
                  </svg>
                }
              />
              <MetricCard
                label="Quality Score"
                value={summary.quality_score}
                sublabel="out of 100"
                accentColor="accent"
                delay={180}
                icon={
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#3266ad" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
                  </svg>
                }
              />
            </div>

            {/* Charts row */}
            <div className="mb-6 grid grid-cols-1 gap-4 lg:grid-cols-3">
              {/* Error breakdown chart */}
              <div className="lg:col-span-2 rounded-xl border border-ink-100 bg-white p-5 shadow-card animate-slide-up" style={{ animationDelay: "0.2s", animationFillMode: "both" }}>
                <div className="mb-4 flex items-center justify-between">
                  <div>
                    <h3 className="text-sm font-semibold text-ink-800">Errors by Type</h3>
                    <p className="text-xs text-ink-400 mt-0.5">
                      {errorChartData.length} error categories detected
                    </p>
                  </div>
                </div>
                {errorChartData.length > 0 ? (
                  <div style={{ height: 280 }}>
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart
                        data={errorChartData}
                        layout="vertical"
                        margin={{ left: isMobile ? 0 : 10, right: isMobile ? 10 : 20, top: 4, bottom: 4 }}
                      >
                        <CartesianGrid
                          strokeDasharray="3 3"
                          horizontal={false}
                          stroke="#e7e9ec"
                        />
                        <XAxis
                          type="number"
                          tick={{ fontSize: 11, fill: "#5b6270" }}
                          axisLine={{ stroke: "#e7e9ec" }}
                          tickLine={false}
                        />
                        <YAxis
                          type="category"
                          dataKey="issue"
                          width={isMobile ? 90 : 170}
                          tick={{ fontSize: isMobile ? 9 : 11, fill: "#262a32" }}
                          axisLine={false}
                          tickLine={false}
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
                        <Bar
                          dataKey="count"
                          fill="#3266ad"
                          radius={[0, 6, 6, 0]}
                          maxBarSize={24}
                        />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                ) : (
                  <div className="flex h-[280px] items-center justify-center text-sm text-ink-300">
                    No errors detected — all records are valid
                  </div>
                )}
              </div>

              {/* Pie chart */}
              <div className="rounded-xl border border-ink-100 bg-white p-5 shadow-card animate-slide-up" style={{ animationDelay: "0.3s", animationFillMode: "both" }}>
                <h3 className="mb-4 text-sm font-semibold text-ink-800">
                  Valid vs Invalid
                </h3>
                <div style={{ height: 200 }}>
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={pieData}
                        cx="50%"
                        cy="50%"
                        innerRadius={isMobile ? 40 : 55}
                        outerRadius={isMobile ? 65 : 80}
                        paddingAngle={3}
                        dataKey="value"
                        strokeWidth={0}
                      >
                        {pieData.map((_, index) => (
                          <Cell
                            key={`cell-${index}`}
                            fill={PIE_COLORS[index]}
                          />
                        ))}
                      </Pie>
                      <Tooltip
                        contentStyle={{
                          backgroundColor: "#fff",
                          border: "1px solid #e7e9ec",
                          borderRadius: "8px",
                          fontSize: "12px",
                        }}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                <div className="mt-2 flex items-center justify-center gap-5 text-xs">
                  <div className="flex items-center gap-1.5">
                    <span className="h-2.5 w-2.5 rounded-full bg-ok-500" />
                    <span className="text-ink-500">Valid ({summary.valid_records})</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="h-2.5 w-2.5 rounded-full bg-bad-500" />
                    <span className="text-ink-500">Invalid ({summary.invalid_records})</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Summary strip */}
            <div className="rounded-xl border border-ink-100 bg-white p-4 shadow-card animate-slide-up" style={{ animationDelay: "0.35s", animationFillMode: "both" }}>
                <div className="flex flex-wrap items-center gap-x-4 sm:gap-x-6 gap-y-2 text-sm text-ink-500">
                <div>
                  Success rate:{" "}
                  <span className="font-semibold text-ink-800">{summary.success_rate}%</span>
                </div>
                <div className="hidden sm:block h-4 w-px bg-ink-200" />
                <div>
                  Quality score:{" "}
                  <span className="font-semibold text-ink-800">{summary.quality_score}/100</span>
                </div>
                <div className="hidden sm:block h-4 w-px bg-ink-200" />
                <div>
                  Output chunks:{" "}
                  <span className="font-semibold text-ink-800">{summary.chunk_count}</span>
                </div>
                {latestResult?.chunks?.length > 1 && (
                  <>
                    <div className="hidden sm:block h-4 w-px bg-ink-200" />
                    <div className="flex items-center gap-2">
                      {latestResult.chunks.map((chunk, i) => (
                        <a key={i} href={chunk.url} download={chunk.filename}>
                          <Button variant="ghost" size="sm">
                            <DownloadIcon />
                            Part {i + 1}
                          </Button>
                        </a>
                      ))}
                    </div>
                  </>
                )}
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
