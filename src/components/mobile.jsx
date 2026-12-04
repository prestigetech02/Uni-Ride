import { useNavigate } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { cn, EmptyState } from "./ui";

// Dark teal header (#073538, 132px) with a white panel that has 20px rounded top corners. Read from the Figma "Routes & schedule" frame.
export function AppScreen({ title, center = false, back = true, right, children, className, flush = false }) {
  const navigate = useNavigate();
  return (
    <div className="min-h-dvh bg-[#073538]">
      <header className="relative mx-auto h-[132px] w-full max-w-[440px] text-white">
        {back && (
          <button type="button" onClick={() => navigate(-1)} aria-label="Go back" className="absolute left-[29px] top-[72px]">
            <ArrowLeft className="size-5" strokeWidth={1.8} />
          </button>
        )}
        <h1 className={cn("absolute top-[66px] text-[22px] font-normal leading-7", center ? "inset-x-0 text-center" : "left-[62px]")}>{title}</h1>
        {right && <div className="absolute right-[29px] top-[62px]">{right}</div>}
      </header>
      <div className={cn("min-h-[calc(100dvh-132px)] rounded-t-[20px] bg-white", flush ? "overflow-hidden" : "pb-[100px] pt-[14px]")}>
        <div className={cn("mx-auto w-full max-w-[440px]", flush ? "" : "px-[29px]", className)}>{children}</div>
      </div>
    </div>
  );
}

// Pill buttons in a row: active = teal, inactive = light grey with a thin border (40px high, 12px radius, DM Sans 14).
export function SegmentTabs({ tabs, value, onChange, className }) {
  return (
    <div className={cn("flex gap-[18px]", className)} role="tablist">
      {tabs.map((t) => {
        const label = typeof t === "string" ? t : t.label;
        const key = typeof t === "string" ? t : t.value;
        const active = key === value;
        return (
          <button
            key={key}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onChange(key)}
            className={cn(
              "h-10 flex-1 rounded-[12px] border px-3 font-dm text-[14px] font-medium tracking-[-0.28px]",
              active ? "border-primary bg-primary text-white" : "border-[#e1e1e1] bg-[#f2f2f7] text-ink"
            )}
          >
            {label}
          </button>
        );
      })}
    </div>
  );
}

export function Toggle({ checked, onChange, label }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className={cn("relative h-7 w-12 shrink-0 rounded-full transition-colors", checked ? "bg-[#2eaa5b]" : "bg-[#d9d9d9]")}
    >
      <span className={cn("absolute top-0.5 size-6 rounded-full bg-white shadow transition-all", checked ? "left-[22px]" : "left-0.5")} />
    </button>
  );
}

const pillTones = {
  green: "bg-[#e0f5e9] text-[#2a9d5c]",
  blue: "bg-[#e6ecff] text-[#2b4fc4]",
  red: "bg-[#fdeaea] text-[#d32f2f]",
  yellow: "bg-[#f4b400] text-white",
  grey: "bg-[#e6e6e6] text-[#616161]",
};
export function Pill({ tone = "green", children, className }) {
  return <span className={cn("inline-flex rounded-full px-3 py-0.5 text-[11px] font-medium", pillTones[tone], className)}>{children}</span>;
}

export const cardClass = "rounded-[10px] border border-black/[0.12] bg-white shadow-[1px_1px_2px_rgba(0,0,0,0.25)]";

// Shown when a screen has no data yet because the backend endpoint is not connected.
export function NotConnected({ what = "This" }) {
  return <EmptyState title="Not connected yet" message={`${what} will show real data once the backend endpoint is ready. Set VITE_USE_SAMPLE_DATA=true in .env to see the design with sample content.`} />;
}

export function Initials({ text, className }) {
  return <span className={cn("grid shrink-0 place-items-center rounded-full bg-primary-soft font-medium text-ink", className)}>{text}</span>;
}
