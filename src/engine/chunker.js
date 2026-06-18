/**
 * Chunker — splits valid rows into downloadable CSV chunks.
 * Port of chunking_service.py.
 *
 * Instead of writing files to disk, returns Blob URLs that the browser
 * can download via <a download>. This eliminates the need for a file
 * server entirely.
 */

import { loadRules } from "./rules.js";

/**
 * Converts an array of row objects to a CSV string.
 */
function rowsToCSV(rows) {
  if (rows.length === 0) return "";

  const headers = Object.keys(rows[0]);
  const lines = [headers.join(",")];

  for (const row of rows) {
    const values = headers.map((h) => {
      const val = String(row[h] ?? "");
      // Escape values that contain commas, quotes, or newlines
      if (val.includes(",") || val.includes('"') || val.includes("\n")) {
        return `"${val.replace(/"/g, '""')}"`;
      }
      return val;
    });
    lines.push(values.join(","));
  }

  return lines.join("\n");
}

/**
 * Splits validRows into chunks and returns Blob download info.
 */
export function createChunks(validRows, baseFilename) {
  const chunkSize = loadRules()?.general?.chunk_size ?? 5000;
  const totalRows = validRows.length;
  const chunkCount = Math.max(1, Math.ceil(totalRows / chunkSize));
  const chunks = [];

  for (let i = 0; i < chunkCount; i++) {
    const start = i * chunkSize;
    const end = start + chunkSize;
    const chunkRows = validRows.slice(start, end);
    const suffix = chunkCount > 1 ? `_part${i + 1}` : "";
    const filename = `${baseFilename}${suffix}_clean.csv`;
    const csv = rowsToCSV(chunkRows);
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);

    chunks.push({ filename, url, blob, rowCount: chunkRows.length });
  }

  return chunks;
}

/**
 * Creates a downloadable error report CSV from the errors array.
 */
export function createErrorReport(errors, baseFilename) {
  const filename = `${baseFilename}_errors.csv`;

  if (errors.length === 0) {
    const csv = "row,order_id,field,issue,value\n";
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
    return { filename, url: URL.createObjectURL(blob), blob };
  }

  const csv = rowsToCSV(errors);
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
  return { filename, url: URL.createObjectURL(blob), blob };
}

/**
 * Creates a downloadable JSON summary.
 */
export function createSummaryJSON(result, baseFilename, chunkCount) {
  const summary = {
    total_records: result.total,
    valid_records: result.valid_count,
    invalid_records: result.invalid_count,
    success_rate: result.success_rate,
    quality_score: result.quality_score,
    error_breakdown: result.error_breakdown,
    chunk_count: chunkCount,
    generated_at: new Date().toISOString(),
  };

  const filename = `${baseFilename}_summary.json`;
  const blob = new Blob([JSON.stringify(summary, null, 2)], {
    type: "application/json",
  });
  return { filename, url: URL.createObjectURL(blob), blob, data: summary };
}
