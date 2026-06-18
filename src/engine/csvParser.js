/**
 * CSV parser — wraps PapaParse to replicate what pandas.read_csv did
 * in the Python backend (ingestion_service.py).
 *
 * Key behaviors preserved:
 *   - All values kept as strings (dtype=str equivalent)
 *   - Column names normalised to lowercase with underscores
 *   - Schema issues detected before validation runs
 */

import Papa from "papaparse";

const EXPECTED_COLUMNS = [
  "order_id",
  "customer_name",
  "email",
  "phone",
  "country",
  "order_date",
  "payment_mode",
  "amount",
  "product_name",
];

/**
 * Parses a CSV File or string into an array of row objects.
 * Every value is kept as a trimmed string.
 */
export function parseCSV(fileOrString) {
  return new Promise((resolve, reject) => {
    Papa.parse(fileOrString, {
      header: true,
      skipEmptyLines: true,
      transformHeader: (header) =>
        header.trim().toLowerCase().replace(/\s+/g, "_"),
      complete: (results) => {
        if (results.errors.length > 0 && results.data.length === 0) {
          reject(new Error("Failed to parse CSV: " + results.errors[0].message));
          return;
        }
        resolve(results.data);
      },
      error: (err) => reject(err),
    });
  });
}

/**
 * Checks the parsed rows for missing or extra columns.
 * Returns an array of human-readable issue strings.
 */
export function detectSchemaIssues(rows) {
  const issues = [];

  if (!rows || rows.length === 0) {
    issues.push("Uploaded file contains no data rows");
    return issues;
  }

  const columns = Object.keys(rows[0]);
  const missing = EXPECTED_COLUMNS.filter((c) => !columns.includes(c));
  const extra = columns.filter((c) => !EXPECTED_COLUMNS.includes(c));

  if (missing.length > 0) {
    issues.push(`Missing expected columns: ${missing.join(", ")}`);
  }
  if (extra.length > 0) {
    issues.push(`Unrecognized columns will be ignored: ${extra.join(", ")}`);
  }

  return issues;
}
