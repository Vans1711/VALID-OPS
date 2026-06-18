/**
 * Quality score computation — port of _compute_quality_score from engine.py.
 *
 * 100 minus a weighted penalty per error type, floored at 0.
 * Weights are configurable in the rules JSON so e.g. a missing field
 * can count less than a bad amount.
 */

import { loadRules } from "./rules.js";

export function computeQualityScore(errorBreakdown, total) {
  if (total === 0) return 0;

  const weights = loadRules()?.quality_score_weights || {};

  const weightMap = {
    "Missing required field": weights.missing_field ?? 1.0,
    "Duplicate order_id": weights.duplicate_record ?? 1.5,
    Expected: weights.invalid_phone ?? 2.0,
    "Unrecognized date format": weights.invalid_date ?? 2.0,
    "Invalid email format": weights.invalid_email ?? 1.5,
    "Missing email": weights.invalid_email ?? 1.5,
    "Amount is not numeric": weights.invalid_amount ?? 1.5,
    "Amount must be positive": weights.invalid_amount ?? 1.5,
    "Missing amount": weights.invalid_amount ?? 1.5,
    "is not an allowed payment mode": weights.invalid_payment_mode ?? 1.0,
    "Missing payment mode": weights.invalid_payment_mode ?? 1.0,
  };

  let penalty = 0;
  for (const [issueKey, count] of Object.entries(errorBreakdown)) {
    // Find the first weight-map prefix that matches
    let weight = 1.0;
    for (const [prefix, w] of Object.entries(weightMap)) {
      if (issueKey.startsWith(prefix)) {
        weight = w;
        break;
      }
    }
    penalty += count * weight;
  }

  const score = 100 - (penalty / total) * 100;
  return Math.round(Math.max(0, Math.min(100, score)) * 10) / 10;
}

export function summarizeErrorTypes(errors) {
  const breakdown = {};
  for (const err of errors) {
    const key = err.issue.split(":")[0].split(",")[0].trim();
    breakdown[key] = (breakdown[key] || 0) + 1;
  }
  return breakdown;
}
