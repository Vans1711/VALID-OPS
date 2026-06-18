/**
 * Rules loader — reads/writes validation rules from localStorage,
 * falling back to the bundled default on first load.
 *
 * This replaces the Python rules_loader.py which read from a JSON file
 * on disk. The localStorage approach keeps rules editable from the UI
 * without any server, and persists across sessions.
 */

import defaultRules from "../data/defaultRules.json";

const STORAGE_KEY = "validops_rules";

let _cache = null;

export function loadRules() {
  if (_cache) return _cache;

  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      _cache = JSON.parse(stored);
      return _cache;
    }
  } catch {
    // corrupted storage — fall through to defaults
  }

  _cache = structuredClone(defaultRules);
  return _cache;
}

export function saveRules(rules) {
  _cache = rules;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(rules));
}

export function resetRules() {
  _cache = null;
  localStorage.removeItem(STORAGE_KEY);
  return loadRules();
}

export function getCountryRule(country) {
  const rules = loadRules();
  const countries = rules.countries || {};
  return (
    countries[country] ||
    countries["default"] || { phone_length: 10, date_formats: ["%Y-%m-%d"] }
  );
}
