/**
 * Individual field validators — direct port of the five Python validator
 * modules (phone, date, email, payment, amount).
 *
 * Each function returns [isValid, issueMessage].
 * An empty issueMessage means the field is valid.
 */

import { loadRules, getCountryRule } from "./rules.js";

// ── Phone ──────────────────────────────────────────────────────────────

const NON_DIGIT = /\D/g;

export function validatePhone(phone, country) {
  if (!phone || !phone.trim()) {
    return [false, "Missing phone number"];
  }

  const digitsOnly = phone.replace(NON_DIGIT, "");
  const rule = getCountryRule(country);
  const expectedLength = rule.phone_length ?? 10;

  if (!digitsOnly) {
    return [false, "Phone contains no digits"];
  }

  if (digitsOnly.length !== expectedLength) {
    return [
      false,
      `Expected ${expectedLength} digits for ${country}, got ${digitsOnly.length}`,
    ];
  }

  return [true, ""];
}

// ── Date ───────────────────────────────────────────────────────────────

/**
 * Python strptime format → regex + component extraction.
 * We support the same format tokens the Python backend used.
 */
const FORMAT_MAP = {
  "%Y-%m-%d": /^(\d{4})-(\d{1,2})-(\d{1,2})$/,
  "%d-%m-%Y": /^(\d{1,2})-(\d{1,2})-(\d{4})$/,
  "%d/%m/%Y": /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/,
  "%m/%d/%Y": /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/,
  "%Y/%m/%d": /^(\d{4})\/(\d{1,2})\/(\d{1,2})$/,
};

function extractComponents(dateStr, fmt) {
  const regex = FORMAT_MAP[fmt];
  if (!regex) return null;

  const match = dateStr.trim().match(regex);
  if (!match) return null;

  let year, month, day;
  if (fmt === "%Y-%m-%d") {
    [, year, month, day] = match;
  } else if (fmt === "%d-%m-%Y" || fmt === "%d/%m/%Y") {
    [, day, month, year] = match;
  } else if (fmt === "%m/%d/%Y") {
    [, month, day, year] = match;
  } else if (fmt === "%Y/%m/%d") {
    [, year, month, day] = match;
  }

  year = parseInt(year, 10);
  month = parseInt(month, 10);
  day = parseInt(day, 10);

  if (month < 1 || month > 12 || day < 1 || day > 31) return null;
  return { year, month, day };
}

const FALLBACK_FORMATS = ["%Y-%m-%d", "%d-%m-%Y", "%d/%m/%Y", "%m/%d/%Y", "%Y/%m/%d"];

export function validateDate(dateStr, country = "default") {
  if (!dateStr || !dateStr.trim()) {
    return [false, "Missing date"];
  }

  const rule = getCountryRule(country);
  const formatsToTry = [...(rule.date_formats || []), ...FALLBACK_FORMATS];

  // deduplicate while preserving order
  const seen = new Set();
  const unique = formatsToTry.filter((f) => {
    if (seen.has(f)) return false;
    seen.add(f);
    return true;
  });

  for (const fmt of unique) {
    const components = extractComponents(dateStr, fmt);
    if (components) return [true, ""];
  }

  return [false, `Unrecognized date format: '${dateStr}'`];
}

// ── Email ──────────────────────────────────────────────────────────────

const EMAIL_PATTERN = /^[a-zA-Z0-9._%+\-]+@[a-zA-Z0-9.\-]+\.[a-zA-Z]{2,}$/;

export function validateEmail(email, required = true) {
  if (!email || !email.trim()) {
    return required ? [false, "Missing email"] : [true, ""];
  }

  if (!EMAIL_PATTERN.test(email.trim())) {
    return [false, `Invalid email format: '${email}'`];
  }

  return [true, ""];
}

// ── Payment mode ───────────────────────────────────────────────────────

export function validatePaymentMode(paymentMode) {
  if (!paymentMode || !paymentMode.trim()) {
    return [false, "Missing payment mode"];
  }

  const allowed = loadRules()?.payment_modes?.allowed || [];
  if (!allowed.includes(paymentMode.trim())) {
    return [false, `'${paymentMode}' is not an allowed payment mode`];
  }

  return [true, ""];
}

// ── Amount ──────────────────────────────────────────────────────────────

export function validateAmount(amount) {
  if (!amount || !String(amount).trim()) {
    return [false, "Missing amount"];
  }

  const cleaned = String(amount).replace(/,/g, "").trim();
  const value = parseFloat(cleaned);

  if (isNaN(value)) {
    return [false, `Amount is not numeric: '${amount}'`];
  }

  if (value <= 0) {
    return [false, `Amount must be positive, got ${value}`];
  }

  return [true, ""];
}
