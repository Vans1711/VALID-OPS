import { useState, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import TopBar from "../components/TopBar.jsx";
import Button from "../components/Button.jsx";
import { useValidation } from "../api/ValidationContext.jsx";
import { parseCSV, detectSchemaIssues } from "../engine/csvParser.js";
import { validateRows } from "../engine/engine.js";
import { createChunks, createErrorReport, createSummaryJSON } from "../engine/chunker.js";

export default function Upload({ onOpenSidebar }) {
  const [dragActive, setDragActive] = useState(false);
  const [processing, setProcessing] = useState(false);
  const [progress, setProgress] = useState("");
  const [error, setError] = useState(null);
  const navigate = useNavigate();
  const { setLatestResult, addToHistory } = useValidation();

  const processFile = useCallback(
    async (file) => {
      if (!file || !file.name.toLowerCase().endsWith(".csv")) {
        setError("Please upload a .csv file.");
        return;
      }

      setError(null);
      setProcessing(true);

      try {
        // Step 1: Parse CSV
        setProgress("Parsing CSV file...");
        const rows = await parseCSV(file);
        const schemaIssues = detectSchemaIssues(rows);

        // Step 2: Validate
        setProgress(`Validating ${rows.length.toLocaleString()} records...`);
        // Allow UI to update before heavy computation
        await new Promise((r) => setTimeout(r, 50));
        const result = validateRows(rows);

        // Step 3: Generate outputs
        setProgress("Generating output files...");
        const baseName = file.name.replace(/\.csv$/i, "");
        const chunks = createChunks(result.validRows, baseName);
        const errorReport = createErrorReport(result.errors, baseName);
        const summaryJSON = createSummaryJSON(result, baseName, chunks.length);

        // Step 4: Assemble result
        const fullResult = {
          filename: file.name,
          schema_issues: schemaIssues,
          summary: {
            total_records: result.total,
            valid_records: result.valid_count,
            invalid_records: result.invalid_count,
            success_rate: result.success_rate,
            quality_score: result.quality_score,
            error_breakdown: result.error_breakdown,
            chunk_count: chunks.length,
          },
          errors_preview: result.errors.slice(0, 100),
          records: result.records,
          chunks,
          errorReport,
          summaryJSON,
        };

        setLatestResult(fullResult);
        addToHistory(fullResult);
        navigate("/");
      } catch (err) {
        setError(err.message || "Failed to process file. Check the format and try again.");
      } finally {
        setProcessing(false);
        setProgress("");
      }
    },
    [navigate, setLatestResult, addToHistory]
  );

  return (
    <div className="flex h-full flex-col overflow-y-auto">
      <TopBar
        onOpenSidebar={onOpenSidebar}
        title="Upload"
        subtitle="Validate a transaction CSV file"
      />

      <div className="p-4 sm:p-6 page-enter">
        {/* Drop zone */}
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setDragActive(true);
          }}
          onDragLeave={() => setDragActive(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDragActive(false);
            processFile(e.dataTransfer.files[0]);
          }}
          onClick={() => !processing && document.getElementById("file-input").click()}
          className={`drop-zone cursor-pointer p-6 sm:p-12 text-center ${
            dragActive ? "drag-active" : ""
          } ${processing ? "pointer-events-none opacity-60" : ""}`}
        >
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-accent-50">
            {processing ? (
              <svg className="animate-spin" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#3266ad" strokeWidth="2">
                <path d="M21 12a9 9 0 11-6.219-8.56" />
              </svg>
            ) : (
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#3266ad" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                <path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4" />
                <polyline points="17 8 12 3 7 8" />
                <line x1="12" y1="3" x2="12" y2="15" />
              </svg>
            )}
          </div>
          <div className="mb-2 text-sm font-semibold text-ink-800">
            {processing ? progress : "Drop a CSV file here, or click to browse"}
          </div>
          <div className="text-xs text-ink-400 max-w-lg mx-auto">
            Expected columns: order_id, customer_name, email, phone, country,
            order_date, payment_mode, amount, product_name
          </div>
          <div className="mt-1.5 text-xs text-ink-300">
            Files over 5,000 rows are automatically split into manageable chunks
          </div>
          <input
            id="file-input"
            type="file"
            accept=".csv"
            className="hidden"
            onChange={(e) => processFile(e.target.files[0])}
          />
        </div>

        {/* Progress bar */}
        {processing && (
          <div className="mt-4 progress-bar">
            <div className="progress-bar-indeterminate" />
          </div>
        )}

        {/* Error message */}
        {error && (
          <div className="mt-4 flex items-start gap-2.5 rounded-xl bg-bad-50 border border-bad-100 px-4 py-3 toast">
            <svg className="mt-0.5 flex-shrink-0" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#c0392b" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="12" cy="12" r="10" />
              <line x1="15" y1="9" x2="9" y2="15" />
              <line x1="9" y1="9" x2="15" y2="15" />
            </svg>
            <div className="text-sm text-bad-700">{error}</div>
          </div>
        )}

        {/* Sample file section */}
        <div className="mt-6 rounded-xl border border-ink-100 bg-white p-5 shadow-card">
          <div className="flex items-start gap-4">
            <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-xl bg-accent-50">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#3266ad" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z" />
                <polyline points="14 2 14 8 20 8" />
                <line x1="16" y1="13" x2="8" y2="13" />
                <line x1="16" y1="17" x2="8" y2="17" />
              </svg>
            </div>
            <div className="flex-1">
              <h3 className="text-sm font-semibold text-ink-800">Sample dataset</h3>
              <p className="mt-1 text-xs text-ink-400 leading-relaxed">
                Use the included sample with 351 transaction records across India, Singapore,
                USA, and UK to see the validation engine flag phone length issues, invalid dates,
                disallowed payment modes, duplicate orders, and more.
              </p>
              <div className="mt-3 flex flex-wrap items-center gap-2.5">
                <a href="/sample_transactions.csv" download="sample_transactions.csv">
                  <Button size="sm">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4" />
                      <polyline points="7 10 12 15 17 10" />
                      <line x1="12" y1="15" x2="12" y2="3" />
                    </svg>
                    Download sample CSV
                  </Button>
                </a>
                <Button
                  size="sm"
                  variant="primary"
                  id="try-sample-btn"
                  disabled={processing}
                  onClick={async (e) => {
                    e.stopPropagation();
                    try {
                      const resp = await fetch("/sample_transactions.csv");
                      const text = await resp.text();
                      const file = new File([text], "sample_transactions.csv", { type: "text/csv" });
                      processFile(file);
                    } catch {
                      setError("Could not load sample file.");
                    }
                  }}
                >
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <polygon points="5 3 19 12 5 21 5 3" />
                  </svg>
                  Try with sample data
                </Button>
                <Button
                  size="sm"
                  onClick={(e) => {
                    e.stopPropagation();
                    document.getElementById("file-input").click();
                  }}
                >
                  Choose your own file
                </Button>
              </div>
            </div>
          </div>
        </div>

        {/* Security note */}
        <div className="mt-4 flex items-center gap-2 rounded-lg bg-ok-50 border border-ok-100 px-4 py-2.5">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#1e7e3e" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
          </svg>
          <span className="text-xs text-ok-700">
            Your data never leaves your browser. All validation is performed locally.
          </span>
        </div>
      </div>
    </div>
  );
}
