export default function Button({
  children,
  variant = "default",
  size = "md",
  className = "",
  ...props
}) {
  const base =
    "inline-flex items-center justify-center gap-2 rounded-lg font-medium transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-1 disabled:opacity-50 disabled:cursor-not-allowed";

  const variants = {
    default:
      "border border-ink-200 bg-white text-ink-700 hover:bg-ink-50 hover:border-ink-300 focus:ring-ink-200 shadow-card",
    primary:
      "border border-accent-600 bg-accent-500 text-white hover:bg-accent-600 focus:ring-accent-300 shadow-card",
    danger:
      "border border-bad-600 bg-bad-600 text-white hover:bg-bad-700 focus:ring-bad-300",
    ghost:
      "border border-transparent bg-transparent text-ink-500 hover:bg-ink-100 hover:text-ink-700",
  };

  const sizes = {
    sm: "px-2.5 py-1.5 text-xs",
    md: "px-3.5 py-2 text-sm",
    lg: "px-5 py-2.5 text-sm",
  };

  return (
    <button
      className={`${base} ${variants[variant]} ${sizes[size]} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}
