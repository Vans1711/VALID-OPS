const VARIANTS = {
  success: "bg-ok-50 text-ok-700 border border-ok-100",
  warning: "bg-warn-50 text-warn-700 border border-warn-100",
  danger: "bg-bad-50 text-bad-700 border border-bad-100",
  info: "bg-accent-50 text-accent-700 border border-accent-100",
  neutral: "bg-ink-50 text-ink-500 border border-ink-100",
};

export default function Badge({ variant = "neutral", children, icon }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-md px-2 py-0.5 text-xs font-medium ${VARIANTS[variant]}`}
    >
      {icon}
      {children}
    </span>
  );
}
