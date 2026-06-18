export default function TopBar({ title, subtitle, children, onOpenSidebar }) {
  return (
    <header className="border-b border-ink-100 bg-white/80 backdrop-blur-sm px-4 sm:px-6 py-3 sticky top-0 z-20">
      <div className="flex min-h-[32px] flex-wrap items-center justify-between gap-x-3 gap-y-2">
        <div className="flex items-center gap-3 min-w-0">
          {/* Hamburger — mobile only */}
          {onOpenSidebar && (
            <button
              onClick={onOpenSidebar}
              className="flex-shrink-0 flex h-8 w-8 items-center justify-center rounded-lg text-ink-500 transition-colors hover:bg-ink-100 hover:text-ink-800 lg:hidden"
              aria-label="Open sidebar"
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <line x1="3" y1="6" x2="21" y2="6" />
                <line x1="3" y1="12" x2="21" y2="12" />
                <line x1="3" y1="18" x2="21" y2="18" />
              </svg>
            </button>
          )}
          <div className="min-w-0">
            <h1 className="text-[15px] font-semibold text-ink-900 tracking-tight truncate">
              {title}
            </h1>
            {subtitle && (
              <p className="mt-0.5 text-xs text-ink-400 truncate">{subtitle}</p>
            )}
          </div>
        </div>
        {children && (
          <div className="flex flex-wrap items-center gap-2 justify-end">{children}</div>
        )}
      </div>
    </header>
  );
}
