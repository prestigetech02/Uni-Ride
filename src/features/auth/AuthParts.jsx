import { forwardRef, useEffect, useRef, useState } from "react";
import { Check, Eye, EyeOff } from "lucide-react";
import { cn } from "../../components/ui";

// Images are exported from Figma into public/images (see README). If one is missing, a simple fallback shows instead.
export function BrandImage({ src, alt = "", className, style, fallback = null }) {
  const [failed, setFailed] = useState(false);
  if (failed) return fallback;
  return <img src={src} alt={alt} className={className} style={style} onError={() => setFailed(true)} />;
}

// The logo picture (without its thin bottom line) plus the "Safe Rides" line as real bold text, so it stays readable at phone size.
export function Logo({ className = "w-[143px] [@media(max-height:800px)]:w-[108px]", tagline = true }) {
  // cn() only joins strings, so a caller's "h-9" and the base "h-auto" would both
  // apply and the stylesheet order would decide. Drop h-auto when the caller sizes it.
  const callerSetsHeight = /(^|\s)h-/.test(className);
  return (
    <div className="inline-flex flex-col items-center">
      <BrandImage
        src="/images/logo.png"
        alt="CFluxShuttle"
        className={cn(callerSetsHeight ? "object-contain" : "h-auto object-contain", className)}
        fallback={
          <span className="inline-flex items-center text-[28px] font-extrabold text-primary">
            CFlux<span className="text-accent">Shuttle</span>
          </span>
        }
      />
      {tagline && (
        <p className="mt-1.5 text-center text-[10px] font-bold leading-[13px] tracking-[0.1em] text-[#0b4a2d]">
          Safe Rides. On Campus.
          <br />
          Always On Time.
        </p>
      )}
    </div>
  );
}

// Soft green art at the top, fading to white (Figma: image 441x662 plus two white-to-#f9fffc gradients from y=252).
export function AuthBackdrop() {
  return (
    <div aria-hidden="true" className="absolute inset-0">
      <div className="absolute inset-x-0 top-0 h-[662px] bg-linear-to-b from-primary-soft to-white" />
      <BrandImage src="/images/auth-bg.png" className="absolute inset-x-0 top-0 h-[662px] w-full object-cover" />
      <div className="absolute inset-x-0 bottom-0 top-[252px] bg-linear-to-b from-white to-wash" />
      <div className="absolute inset-x-0 bottom-0 top-[252px] bg-linear-to-b from-white to-wash" />
    </div>
  );
}

// City strip (440x207) with the bus (344x229) standing on top of it.
export function BottomArt({ busLeft = 68 }) {
  return (
    <div aria-hidden="true" className="relative h-[231px]">
      <BrandImage src="/images/auth-strip.png" className="absolute inset-x-0 bottom-0 h-[207px] w-full object-cover" />
      <div className="relative mx-auto h-full w-full max-w-[440px]">
        <BrandImage src="/images/bus.png" className="absolute top-0 h-[229px] w-[344px] max-w-none object-contain object-bottom" style={{ left: busLeft }} />
      </div>
    </div>
  );
}

// Frame used by the sign-in screens. Numbers (logo at y=69, side padding 30) come from the Figma login screen.
export function AuthScreen({ children, bus = true, logo = true, busLeft = 68, logoTop = 69, padX = 30 }) {
  return (
    <main className="relative flex min-h-dvh flex-col overflow-hidden bg-white">
      <AuthBackdrop />
      <div className="relative z-10 flex flex-1 flex-col">
        {logo && (
          <div className="mx-auto flex w-full max-w-[440px] justify-center pt-(--logo-top) [@media(max-height:800px)]:pt-5" style={{ "--logo-top": `${logoTop}px` }}>
            <Logo />
          </div>
        )}
        <div className="mx-auto w-full max-w-[440px] flex-1" style={{ paddingInline: padX }}>
          {children}
        </div>
        {bus ? <BottomArt busLeft={busLeft} /> : <div className="h-[35px]" />}
      </div>
    </main>
  );
}

// Headline Large (Roboto Medium 32/40, black) and Body Large (Roboto 16/24, black at 60%, tracking 0.5px).
export function AuthHeading({ title, subtitle, align = "center", className }) {
  return (
    <div className={cn("flex flex-col gap-[7px]", align === "center" ? "items-center text-center" : "items-start text-left", className)}>
      <h1 className="text-[32px] font-medium leading-[40px] text-black">{title}</h1>
      {subtitle && <p className="text-base leading-6 tracking-[0.5px] text-black/60">{subtitle}</p>}
    </div>
  );
}

// 50px high, 10px radius, 1px border at 10% black. The label is the placeholder. Works with react-hook-form.
// textOffset: where the text starts (69px on the login screen, 59px on sign up).
export const AuthInput = forwardRef(function AuthInput(
  { icon: Icon, type = "text", label, error, className, textOffset = 59, ...props },
  ref
) {
  const [show, setShow] = useState(false);
  const isPassword = type === "password";
  return (
    <div className={className}>
      <div
        className={cn(
          "relative h-[50px] rounded-[10px] border bg-white focus-within:outline-2 focus-within:outline-primary",
          error ? "border-danger" : "border-black/10"
        )}
      >
        {Icon && <Icon className="absolute left-[20px] top-1/2 size-5 -translate-y-1/2 text-[#8c8c8c]" strokeWidth={1.6} aria-hidden="true" />}
        <input
          ref={ref}
          aria-label={label}
          placeholder={label}
          aria-invalid={error ? true : undefined}
          type={isPassword && show ? "text" : type}
          style={{ paddingLeft: textOffset }}
          className="absolute inset-0 w-full rounded-[10px] bg-transparent pr-14 font-dm text-[14px] tracking-[-0.28px] text-ink outline-none placeholder:text-placeholder"
          {...props}
        />
        {isPassword && (
          <button
            type="button"
            onClick={() => setShow((v) => !v)}
            aria-label={show ? "Hide password" : "Show password"}
            className="absolute right-[20px] top-1/2 -translate-y-1/2 text-[#9a9a9a]"
          >
            {show ? <EyeOff className="size-[22px]" strokeWidth={1.5} /> : <Eye className="size-[22px]" strokeWidth={1.5} />}
          </button>
        )}
      </div>
      {error && <p className="mt-1 font-dm text-sm text-danger">{error}</p>}
    </div>
  );
});

// "Or" with a line on each side (DM Sans 14, black).
export function Divider({ children = "Or", className }) {
  return (
    <div className={cn("flex items-center gap-3 font-dm text-[14px] leading-5 tracking-[-0.28px] text-black", className)}>
      <span className="h-px flex-1 bg-[#b9b9b9]" />
      {children}
      <span className="h-px flex-1 bg-[#b9b9b9]" />
    </div>
  );
}

export function FormError({ message, className }) {
  if (!message) return null;
  return (
    <p role="alert" className={cn("rounded-[10px] bg-danger-soft px-3 py-2 font-dm text-sm text-danger", className)}>
      {message}
    </p>
  );
}

// Teal box with a white tick, like the design.
export const Checkbox = forwardRef(function Checkbox({ children, boxSize = 16, labelClass, ...props }, ref) {
  return (
    <label className={cn("inline-flex items-center gap-[9px] font-dm text-[14px] leading-5 tracking-[-0.28px]", labelClass)}>
      <input ref={ref} type="checkbox" className="peer sr-only" {...props} />
      <span
        style={{ width: boxSize, height: boxSize }}
        className="grid shrink-0 place-items-center rounded-[4px] border border-primary bg-white text-white peer-checked:bg-primary peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-primary [&>svg]:opacity-0 peer-checked:[&>svg]:opacity-100"
      >
        <Check className="size-[80%]" strokeWidth={3.5} aria-hidden="true" />
      </span>
      {children}
    </label>
  );
});

// Six boxes for the verification code. Typing moves to the next box, Backspace goes back, and pasting fills all of them.
export function OtpInput({ length = 6, value, onChange }) {
  const refs = useRef([]);
  const digits = Array.from({ length }, (_, i) => value[i] || "");

  function setAt(i, char) {
    const next = digits.slice();
    next[i] = char;
    onChange(next.join(""));
  }

  return (
    <div className="flex justify-center gap-2" role="group" aria-label="Verification code">
      {digits.map((d, i) => (
        <input
          key={i}
          ref={(el) => (refs.current[i] = el)}
          value={d}
          inputMode="numeric"
          maxLength={1}
          aria-label={`Digit ${i + 1}`}
          className="size-11 rounded-lg border border-black/10 bg-white text-center text-lg font-semibold text-ink focus-visible:outline-2 focus-visible:outline-primary"
          onChange={(e) => {
            const char = e.target.value.replace(/\D/g, "").slice(-1);
            setAt(i, char);
            if (char && i < length - 1) refs.current[i + 1]?.focus();
          }}
          onKeyDown={(e) => {
            if (e.key === "Backspace" && !digits[i] && i > 0) refs.current[i - 1]?.focus();
          }}
          onPaste={(e) => {
            const pasted = e.clipboardData.getData("text").replace(/\D/g, "").slice(0, length);
            if (!pasted) return;
            e.preventDefault();
            onChange(pasted);
            refs.current[Math.min(pasted.length, length - 1)]?.focus();
          }}
        />
      ))}
    </div>
  );
}

// "Resend In 59s" counter from the design.
export function useCountdown(start = 59) {
  const [seconds, setSeconds] = useState(start);
  useEffect(() => {
    if (seconds <= 0) return undefined;
    const t = setTimeout(() => setSeconds((s) => s - 1), 1000);
    return () => clearTimeout(t);
  }, [seconds]);
  return [seconds, () => setSeconds(start)];
}
