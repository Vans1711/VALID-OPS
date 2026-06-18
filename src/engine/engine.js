/**
 * Main validation engine — port of engine.py validate_dataframe().
 *
 * Takes an array of row objects (from csvParser) and runs every configured
 * check against each row. Returns the same result shape the frontend
 * components already expect.
 */

import { loadRules } from "./rules.js";
import {
  validatePhone,
  validateDate,
  validateEmail,
  validatePaymentMode,
  validateAmount,
} from "./validators.js";
import { computeQualityScore, summarizeErrorTypes } from "./qualityScore.js";

const REQUIRED_FIELDS = [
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

export function validateRows(rows) {
  const rules = loadRules()?.general || {};
  const requireEmail = rules.require_email !== false;

  const errors = [];
  const validRowIndices = [];
  const seenOrderIds = new Set();

  for (let idx = 0; idx < rows.length; idx++) {
    const row = rows[idx];
    const rowErrors = [];

    // Check required fields (email handled separately below)
    for (const field of REQUIRED_FIELDS) {
      if (field === "email") continue;
      const value = row[field];
      if (value === undefined || value === null || String(value).trim() === "") {
        rowErrors.push({
          field,
          issue: "Missing required field",
          value: "",
        });
      }
    }

    // Duplicate order_id check
    const orderId = String(row.order_id || "").trim();
    if (orderId) {
      if (seenOrderIds.has(orderId)) {
        rowErrors.push({
          field: "order_id",
          issue: "Duplicate order_id",
          value: orderId,
        });
      }
      seenOrderIds.add(orderId);
    }

    // Phone validation
    const country = String(row.country || "default").trim();
    const [phoneOk, phoneMsg] = validatePhone(
      String(row.phone || ""),
      country
    );
    if (!phoneOk) {
      rowErrors.push({
        field: "phone",
        issue: phoneMsg,
        value: String(row.phone || ""),
      });
    }

    // Date validation
    const [dateOk, dateMsg] = validateDate(
      String(row.order_date || ""),
      country
    );
    if (!dateOk) {
      rowErrors.push({
        field: "order_date",
        issue: dateMsg,
        value: String(row.order_date || ""),
      });
    }

    // Email validation
    const [emailOk, emailMsg] = validateEmail(
      String(row.email || ""),
      requireEmail
    );
    if (!emailOk) {
      rowErrors.push({
        field: "email",
        issue: emailMsg,
        value: String(row.email || ""),
      });
    }

    // Payment mode validation
    const [payOk, payMsg] = validatePaymentMode(
      String(row.payment_mode || "")
    );
    if (!payOk) {
      rowErrors.push({
        field: "payment_mode",
        issue: payMsg,
        value: String(row.payment_mode || ""),
      });
    }

    // Amount validation
    const [amtOk, amtMsg] = validateAmount(String(row.amount || ""));
    if (!amtOk) {
      rowErrors.push({
        field: "amount",
        issue: amtMsg,
        value: String(row.amount || ""),
      });
    }

    if (rowErrors.length > 0) {
      for (const err of rowErrors) {
        errors.push({ row: idx + 1, order_id: orderId, ...err });
      }
    } else {
      validRowIndices.push(idx);
    }
  }

  const total = rows.length;
  const validCount = validRowIndices.length;
  const invalidCount = total - validCount;
  const invalidRowIndices = new Set(
    Array.from({ length: total }, (_, i) => i).filter(
      (i) => !validRowIndices.includes(i)
    )
  );

  const errorBreakdown = summarizeErrorTypes(errors);
  const qualityScore = computeQualityScore(errorBreakdown, total);

  // Build valid rows array
  const validRows = validRowIndices.map((i) => rows[i]);

  // Build records snapshot (every row with status flag)
  const records = rows.map((row, i) => ({
    ...row,
    _row: i + 1,
    _status: invalidRowIndices.has(i) ? "invalid" : "valid",
  }));

  return {
    validRows,
    invalidRowIndices,
    errors,
    total,
    valid_count: validCount,
    invalid_count: invalidCount,
    success_rate: total ? Math.round((validCount / total) * 10000) / 100 : 0,
    error_breakdown: errorBreakdown,
    quality_score: qualityScore,
    records,
  };
}
