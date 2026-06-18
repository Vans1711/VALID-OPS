export default function MetricCard({
  label,
  value,
  sublabel,
  icon,
  accentColor = "accent",
  delay = 0,
}) {
  const colorMap = {
    accent: "text-accent-500",
    ok: "text-ok-600",
    bad: "text-bad-600",
    warn: "text-warn-600",
    ink: "text-ink-900",
  };

  const bgMap = {
    accent: "bg-accent-50",
    ok: "bg-ok-50",
    bad: "bg-bad-50",
    warn: "bg-warn-50",
    ink: "bg-ink-50",
  };

  return (
    <div
      className="glass-card rounded-xl p-4 shadow-card hover:shadow-card-hover transition-shadow duration-300 animate-slide-up"
      style={{ animationDelay: `${delay}ms`, animationFillMode: "both" }}
    >
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <div className="text-xs font-medium text-ink-400 uppercase tracking-wider">
            {label}
          </div>
          <div
            className={`mt-2 text-xl sm:text-2xl font-bold tracking-tight metric-value ${colorMap[accentColor] || colorMap.ink}`}
          >
            {value}
          </div>
          {sublabel && (
            <div className="mt-1 text-xs text-ink-300">{sublabel}</div>
          )}
        </div>
        {icon && (
          <div
            className={`flex h-9 w-9 items-center justify-center rounded-lg ${bgMap[accentColor] || bgMap.ink}`}
          >
            {icon}
          </div>
        )}
      </div>
    </div>
  );
}
