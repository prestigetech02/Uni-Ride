import { cn } from "./cn";
import { Spinner } from "./Spinner";

const base =
  "inline-flex items-center justify-center gap-2 rounded-[10px] font-semibold tracking-[0.15px] transition-colors " +
  "disabled:cursor-not-allowed disabled:opacity-60 " +
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary";

const variants = {
  primary: "bg-primary text-white hover:bg-primary-dark",
  accent: "bg-accent text-ink hover:bg-accent-dark",
  secondary: "border border-line bg-white text-ink hover:bg-surface",
  danger: "bg-danger text-white hover:bg-red-800",
  ghost: "text-primary hover:bg-primary-soft",
};

const sizes = {
  sm: "px-3 py-1.5 text-sm",
  md: "px-4 py-2.5 text-sm",
  lg: "h-[50px] px-5 text-base",
};

export function Button({
  variant = "primary",
  size = "md",
  loading = false,
  block = false,
  disabled,
  className,
  children,
  type = "button",
  ...props
}) {
  return (
    <button
      type={type}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      className={cn(base, variants[variant], sizes[size], block && "w-full", className)}
      {...props}
    >
      {loading && <Spinner className="size-4" />}
      {children}
    </button>
  );
}
