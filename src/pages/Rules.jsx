import { useEffect, useState } from "react";
import TopBar from "../components/TopBar.jsx";
import Button from "../components/Button.jsx";
import { loadRules, saveRules, resetRules } from "../engine/rules.js";

export default function Rules({ onOpenSidebar }) {
  const [rules, setRules] = useState(null);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    setRules(structuredClone(loadRules()));
  }, []);

  if (!rules) {
    return (
      <div className="flex h-full flex-col overflow-y-auto">
        <TopBar title="Validation Rules" subtitle="Loading configuration..." />
      </div>
    );
  }

  const countries = rules.countries || {};

  function updateCountryField(country, field, value) {
    setRules((prev) => ({
      ...prev,
      countries: {
        ...prev.countries,
        [country]: { ...prev.countries[country], [field]: value },
      },
    }));
    setSaved(false);
  }

  function addCountry() {
    const name = prompt("Country name (must match the 'country' column values exactly):");
    if (!name) return;
    setRules((prev) => ({
      ...prev,
      countries: {
        ...prev.countries,
        [name]: { phone_length: 10, phone_prefix: null, date_formats: ["%Y-%m-%d"] },
      },
    }));
    setSaved(false);
  }

  function removeCountry(name) {
    if (name === "default") return;
    setRules((prev) => {
      const next = { ...prev.countries };
      delete next[name];
      return { ...prev, countries: next };
    });
    setSaved(false);
  }

  function updateGeneral(field, value) {
    setRules((prev) => ({
      ...prev,
      general: { ...prev.general, [field]: value },
    }));
    setSaved(false);
  }

  function updatePaymentModes(text) {
    const list = text
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    setRules((prev) => ({
      ...prev,
      payment_modes: { allowed: list },
    }));
    setSaved(false);
  }

  function handleSave() {
    setError(null);
    try {
      saveRules(rules);
      setSaved(true);
      setTimeout(() => setSaved(false), 4000);
    } catch (err) {
      setError("Failed to save rules. Please try again.");
    }
  }

  function handleReset() {
    if (!confirm("Reset all rules to their default values?")) return;
    const defaults = resetRules();
    setRules(structuredClone(defaults));
    setSaved(false);
  }

  return (
    <div className="flex h-full flex-col overflow-y-auto">
      <TopBar
        onOpenSidebar={onOpenSidebar}
        title="Validation Rules"
        subtitle="Update validation logic without touching code"
      >
        <Button size="sm" variant="ghost" onClick={handleReset}>
          Reset to defaults
        </Button>
        <Button size="sm" variant="primary" onClick={handleSave}>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M19 21H5a2 2 0 01-2-2V5a2 2 0 012-2h11l5 5v11a2 2 0 01-2 2z" />
            <polyline points="17 21 17 13 7 13 7 21" />
            <polyline points="7 3 7 8 15 8" />
          </svg>
          Save rules
        </Button>
      </TopBar>

      <div className="p-4 sm:p-6 page-enter">
        {/* Toast notifications */}
        {saved && (
          <div className="mb-4 flex items-center gap-2.5 rounded-xl bg-ok-50 border border-ok-100 px-4 py-3 toast">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#1e7e3e" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="20 6 9 17 4 12" />
            </svg>
            <span className="text-sm text-ok-700">
              Rules saved. New uploads will use this configuration immediately.
            </span>
          </div>
        )}
        {error && (
          <div className="mb-4 flex items-center gap-2.5 rounded-xl bg-bad-50 border border-bad-100 px-4 py-3 toast">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#c0392b" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="12" cy="12" r="10" />
              <line x1="15" y1="9" x2="9" y2="15" />
              <line x1="9" y1="9" x2="15" y2="15" />
            </svg>
            <span className="text-sm text-bad-700">{error}</span>
          </div>
        )}

        <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
          {/* Phone length by country */}
          <div className="rounded-xl border border-ink-100 bg-white p-5 shadow-card">
            <div className="mb-4 flex items-center justify-between">
              <div>
                <h3 className="text-sm font-semibold text-ink-800">
                  Phone Length by Country
                </h3>
                <p className="mt-0.5 text-xs text-ink-400">
                  Expected digit count per country
                </p>
              </div>
              <button
                onClick={addCountry}
                className="flex items-center gap-1 rounded-lg bg-accent-50 px-2.5 py-1.5 text-xs font-medium text-accent-600 transition-colors hover:bg-accent-100"
              >
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
                  <line x1="12" y1="5" x2="12" y2="19" />
                  <line x1="5" y1="12" x2="19" y2="12" />
                </svg>
                Add country
              </button>
            </div>
            <div className="space-y-0">
              {Object.entries(countries).map(([country, cfg]) => (
                <div
                  key={country}
                  className="flex items-center gap-3 border-b border-ink-50 py-3 last:border-b-0"
                >
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-ink-50 text-xs font-bold text-ink-500">
                    {country.slice(0, 2).toUpperCase()}
                  </div>
                  <span className="min-w-[90px] text-sm font-medium text-ink-800">
                    {country}
                  </span>
                  <span className="flex-1 text-xs text-ink-400 hidden sm:inline">
                    digits required
                  </span>
                  <input
                    type="number"
                    value={cfg.phone_length ?? ""}
                    onChange={(e) =>
                      updateCountryField(
                        country,
                        "phone_length",
                        parseInt(e.target.value) || 0
                      )
                    }
                    className="input-field w-16 text-center text-sm"
                  />
                  {country !== "default" && (
                    <button
                      onClick={() => removeCountry(country)}
                      className="rounded-lg p-1.5 text-ink-300 transition-colors hover:bg-bad-50 hover:text-bad-600"
                      title="Remove country"
                    >
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <polyline points="3 6 5 6 21 6" />
                        <path d="M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6m3 0V4a2 2 0 012-2h4a2 2 0 012 2v2" />
                      </svg>
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* General configuration */}
          <div className="rounded-xl border border-ink-100 bg-white p-5 shadow-card">
            <div className="mb-4">
              <h3 className="text-sm font-semibold text-ink-800">
                General Configuration
              </h3>
              <p className="mt-0.5 text-xs text-ink-400">
                Toggle validation checks and processing options
              </p>
            </div>
            <div className="space-y-0">
              {[
                {
                  field: "require_email",
                  label: "Require email",
                  desc: "Flag rows with missing email addresses",
                },
                {
                  field: "validate_email_format",
                  label: "Validate email format",
                  desc: "Check email against standard pattern",
                },
                {
                  field: "check_duplicate_order_id",
                  label: "Check duplicate order IDs",
                  desc: "Flag repeated order_id values",
                },
                {
                  field: "amount_must_be_positive",
                  label: "Amount must be positive",
                  desc: "Reject zero or negative amounts",
                },
              ].map((item) => (
                <label
                  key={item.field}
                  className="flex items-center justify-between border-b border-ink-50 py-3 last:border-b-0 cursor-pointer group"
                >
                  <div>
                    <div className="text-sm text-ink-700 group-hover:text-ink-900 transition-colors">
                      {item.label}
                    </div>
                    <div className="text-xs text-ink-300 mt-0.5">
                      {item.desc}
                    </div>
                  </div>
                  <input
                    type="checkbox"
                    checked={rules.general?.[item.field] ?? true}
                    onChange={(e) =>
                      updateGeneral(item.field, e.target.checked)
                    }
                    className="checkbox-field"
                  />
                </label>
              ))}
              <div className="flex items-center justify-between pt-3">
                <div>
                  <div className="text-sm text-ink-700">
                    Chunk size (rows/file)
                  </div>
                  <div className="text-xs text-ink-300 mt-0.5">
                    Large outputs split into files of this size
                  </div>
                </div>
                <input
                  type="number"
                  value={rules.general?.chunk_size ?? 5000}
                  onChange={(e) =>
                    updateGeneral(
                      "chunk_size",
                      parseInt(e.target.value) || 5000
                    )
                  }
                  className="input-field w-24 text-center text-sm"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Payment modes */}
        <div className="mt-5 rounded-xl border border-ink-100 bg-white p-5 shadow-card">
          <div className="mb-3">
            <h3 className="text-sm font-semibold text-ink-800">
              Allowed Payment Modes
            </h3>
            <p className="mt-0.5 text-xs text-ink-400">
              Comma-separated list. Rows with any unlisted value will be flagged as invalid.
            </p>
          </div>
          <input
            type="text"
            defaultValue={(rules.payment_modes?.allowed || []).join(", ")}
            onBlur={(e) => updatePaymentModes(e.target.value)}
            className="input-field w-full"
            placeholder="Credit Card, Debit Card, UPI, ..."
          />
          <div className="mt-3 flex flex-wrap gap-1.5">
            {(rules.payment_modes?.allowed || []).map((mode) => (
              <span
                key={mode}
                className="inline-flex items-center rounded-md bg-ink-50 px-2.5 py-1 text-xs font-medium text-ink-600"
              >
                {mode}
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
