/**
 * Validation context — global state for the latest validation result,
 * run history (persisted in localStorage), and cross-page data sharing.
 *
 * Replaces the SQLite + SQLAlchemy persistence layer from the Python backend.
 */

import { createContext, useContext, useState, useCallback, useEffect } from "react";

const ValidationContext = createContext(null);
const HISTORY_KEY = "validops_history";
const MAX_HISTORY = 50;

function loadHistory() {
  try {
    const stored = localStorage.getItem(HISTORY_KEY);
    return stored ? JSON.parse(stored) : [];
  } catch {
    return [];
  }
}

function persistHistory(history) {
  localStorage.setItem(HISTORY_KEY, JSON.stringify(history.slice(0, MAX_HISTORY)));
}

export function ValidationProvider({ children }) {
  const [latestResult, setLatestResult] = useState(null);
  const [history, setHistory] = useState(() => loadHistory());

  // Sync history to localStorage whenever it changes
  useEffect(() => {
    persistHistory(history);
  }, [history]);

  const addToHistory = useCallback(
    (result) => {
      const entry = {
        id: Date.now(),
        filename: result.filename,
        uploaded_at: new Date().toISOString(),
        total_records: result.summary.total_records,
        valid_records: result.summary.valid_records,
        invalid_records: result.summary.invalid_records,
        quality_score: result.summary.quality_score,
        success_rate: result.summary.success_rate,
      };
      setHistory((prev) => [entry, ...prev]);
    },
    []
  );

  const clearHistory = useCallback(() => {
    setHistory([]);
    localStorage.removeItem(HISTORY_KEY);
  }, []);

  return (
    <ValidationContext.Provider
      value={{
        latestResult,
        setLatestResult,
        history,
        addToHistory,
        clearHistory,
      }}
    >
      {children}
    </ValidationContext.Provider>
  );
}

export function useValidation() {
  const ctx = useContext(ValidationContext);
  if (!ctx)
    throw new Error("useValidation must be used within ValidationProvider");
  return ctx;
}
