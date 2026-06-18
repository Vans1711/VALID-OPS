import { useState } from "react";

export default function DataTable({
  columns,
  rows,
  emptyMessage = "No records found",
  pageSize = 50,
  paginate = false,
}) {
  const [page, setPage] = useState(0);
  const displayRows = paginate
    ? rows.slice(page * pageSize, (page + 1) * pageSize)
    : rows;
  const totalPages = Math.ceil(rows.length / pageSize);

  if (rows.length === 0) {
    return (
      <div className="rounded-xl border border-ink-100 bg-white p-12 text-center animate-fade-in">
        <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-ink-50">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#9aa1ad" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
            <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z" />
            <polyline points="14 2 14 8 20 8" />
          </svg>
        </div>
        <p className="text-sm text-ink-400">{emptyMessage}</p>
      </div>
    );
  }

  return (
    <div className="animate-fade-in">
      <div className="overflow-x-auto rounded-xl border border-ink-100 bg-white shadow-card">
        <table className="data-table">
          <thead>
            <tr>
              {columns.map((col) => (
                <th key={col.key}>{col.label}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {displayRows.map((row, i) => (
              <tr key={row._row || row.id || i}>
                {columns.map((col) => (
                  <td key={col.key}>
                    {col.render ? col.render(row) : row[col.key]}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {paginate && totalPages > 1 && (
        <div className="mt-3 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 px-1">
          <span className="text-xs text-ink-400">
            Showing {page * pageSize + 1}–
            {Math.min((page + 1) * pageSize, rows.length)} of {rows.length}
          </span>
          <div className="flex items-center gap-1.5 flex-wrap">
            <button
              disabled={page === 0}
              onClick={() => setPage(0)}
              className="rounded-lg border border-ink-200 px-2 py-1.5 text-xs text-ink-500 transition-colors hover:bg-ink-50 disabled:opacity-30"
            >
              First
            </button>
            <button
              disabled={page === 0}
              onClick={() => setPage((p) => Math.max(0, p - 1))}
              className="rounded-lg border border-ink-200 px-2.5 py-1.5 text-xs text-ink-500 transition-colors hover:bg-ink-50 disabled:opacity-30"
            >
              Prev
            </button>
            <span className="px-2 text-xs font-medium text-ink-600">
              {page + 1} / {totalPages}
            </span>
            <button
              disabled={page >= totalPages - 1}
              onClick={() => setPage((p) => p + 1)}
              className="rounded-lg border border-ink-200 px-2.5 py-1.5 text-xs text-ink-500 transition-colors hover:bg-ink-50 disabled:opacity-30"
            >
              Next
            </button>
            <button
              disabled={page >= totalPages - 1}
              onClick={() => setPage(totalPages - 1)}
              className="rounded-lg border border-ink-200 px-2 py-1.5 text-xs text-ink-500 transition-colors hover:bg-ink-50 disabled:opacity-30"
            >
              Last
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
