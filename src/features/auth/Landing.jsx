import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowRight, Menu, Route, X } from "lucide-react";
import { BrandImage, Logo } from "./AuthParts";

// Spacing, sizes, fonts and colours are read from the Figma "Landing page" frame (440 wide).
function ClockHistory() {
  // ant-design:history-outlined (40x40)
  return (
    <svg viewBox="0 0 24 24" className="size-10" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M3 12a9 9 0 1 0 3-6.7" />
      <path d="M3 4v5h5" />
      <path d="M12 7.5V12l3 2" />
    </svg>
  );
}

function CardFill() {
  // bi:credit-card-fill (40x40)
  return (
    <svg viewBox="0 0 24 24" className="size-10" aria-hidden="true">
      <rect x="1.5" y="4" width="21" height="16" rx="2.5" fill="currentColor" />
      <rect x="1.5" y="8" width="21" height="2.6" fill="#fff" />
      <rect x="4.5" y="14" width="5.5" height="2" rx="1" fill="#fff" />
    </svg>
  );
}

const features = [
  { icon: <ClockHistory />, label: "Real-Time Updates" },
  { icon: <CardFill />, label: "Cashless Payment" },
  { icon: <Route className="size-10" strokeWidth={1.8} aria-hidden="true" />, label: "Multiple Routes" },
];

export default function Landing() {
  const navigate = useNavigate();
  const [menu, setMenu] = useState(false);

  return (
    <main className="relative min-h-dvh overflow-hidden bg-white">
      {/* soft green art + fade (same as the sign-in screens) */}
      <div aria-hidden="true" className="absolute inset-0">
        <div className="absolute inset-x-0 top-0 h-[662px] bg-linear-to-b from-primary-soft to-white" />
        <BrandImage src="/images/auth-bg.png" className="absolute inset-x-0 top-0 h-[662px] w-full object-cover lg:hidden" />
        <div className="absolute inset-x-0 bottom-0 top-[252px] bg-linear-to-b from-white to-wash lg:hidden" />
        <div className="absolute inset-x-0 bottom-0 top-[252px] bg-linear-to-b from-white to-wash lg:hidden" />
      </div>

      <div className="relative z-10 lg:hidden">
        <header className="relative mx-auto h-[183px] w-full max-w-[440px]">
          <div className="absolute left-[21px] top-[15px]">
            <Logo />
          </div>
          <button
            type="button"
            onClick={() => setMenu((v) => !v)}
            aria-label={menu ? "Close menu" : "Open menu"}
            aria-expanded={menu}
            className="absolute right-[26px] top-[24px] text-primary"
          >
            {menu ? <X className="size-7" strokeWidth={2} /> : <Menu className="size-7" strokeWidth={2} />}
          </button>
          {menu && (
            <nav className="absolute right-[26px] top-[58px] z-20 flex w-44 flex-col rounded-xl border border-black/10 bg-white p-2 shadow-lg">
              <Link to="/login" className="rounded-lg px-3 py-2 font-dm text-sm hover:bg-surface">Log in</Link>
              <Link to="/signup" className="rounded-lg px-3 py-2 font-dm text-sm hover:bg-surface">Create account</Link>
              <Link to="/driver/login" className="rounded-lg px-3 py-2 font-dm text-sm hover:bg-surface">Driver login</Link>
            </nav>
          )}
        </header>

        <section className="mx-auto w-full max-w-[440px] px-[26px]">
          <h1 className="text-[32px] font-extrabold leading-[40px] text-primary">
            Smarter Rides.
            <br />
            <span className="text-accent">Easier Campus Life.</span>
          </h1>
          <p className="mt-[19px] w-[320px] text-base leading-6 tracking-[0.5px] text-black">
            Book your shuttle, get real-time updates,
            <br />
            and move around campus with ease.
            <br />
            Campus Flux Ride connects you to
            <br />
            your destination - safely, conveniently,
            <br />
            and on time.
          </p>

          <div className="mt-10 flex w-[202px] flex-col gap-[10px]">
            <button
              type="button"
              onClick={() => navigate("/get-started")}
              className="flex h-[50px] items-center justify-center gap-[23px] rounded-[10px] bg-accent text-base font-semibold tracking-[0.15px] text-primary"
            >
              Get Started <ArrowRight className="size-5" strokeWidth={1.8} aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => document.getElementById("features")?.scrollIntoView({ behavior: "smooth" })}
              className="h-[50px] rounded-[10px] border border-black bg-primary font-dm text-[14px] font-medium tracking-[-0.28px] text-white"
            >
              Learn More
            </button>
          </div>
        </section>

        {/* city strip with the bus on top */}
        <div aria-hidden="true" className="relative mt-1 h-[252px]">
          <BrandImage src="/images/auth-strip.png" className="absolute inset-x-0 bottom-0 h-[207px] w-full object-cover" />
          <div className="relative mx-auto h-full w-full max-w-[440px]">
            <BrandImage src="/images/bus.png" className="absolute left-[59px] top-0 h-[229px] w-[344px] max-w-none object-contain object-bottom" />
          </div>
        </div>

        <section id="features" className="bg-white pb-6 pt-8">
          <div className="flex justify-center gap-[56px]">
            {features.map(({ icon, label }) => (
              <div key={label} className="flex w-[92px] flex-col items-center gap-[14px] text-primary">
                {icon}
                <p className="h-[50px] text-center text-base font-medium leading-6 tracking-[0.5px]">{label}</p>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* Laptop / desktop layout. Phones keep the frame above. */}
      <div className="relative z-10 hidden lg:block">
        <div className="mx-auto w-full max-w-[1200px] px-10">
          <header className="flex h-[104px] items-center justify-between">
            <Logo className="w-[148px]" />
            <nav className="flex items-center gap-8 font-dm text-[15px] text-ink">
              <Link to="/login" className="transition-colors hover:text-primary">Log in</Link>
              <Link to="/signup" className="transition-colors hover:text-primary">Create account</Link>
              <Link to="/driver/login" className="transition-colors hover:text-primary">Driver login</Link>
              <button
                type="button"
                onClick={() => navigate("/get-started")}
                className="flex h-11 items-center gap-2 rounded-[10px] bg-accent px-6 text-[15px] font-semibold text-primary transition-transform hover:-translate-y-0.5"
              >
                Get Started <ArrowRight className="size-4" strokeWidth={2} />
              </button>
            </nav>
          </header>

          <section className="grid min-h-[calc(100dvh-104px)] grid-cols-[1.08fr_0.92fr] items-center gap-16 pb-16">
            <div>
              <h1 className="text-[48px] font-extrabold leading-[56px] text-primary xl:text-[56px] xl:leading-[64px]">
                Smarter Rides.
                <br />
                <span className="text-accent">Easier Campus Life.</span>
              </h1>
              <p className="mt-7 max-w-[540px] text-[17px] leading-8 text-ink/80">
                Book your shuttle, get real-time updates, and move around campus with ease.
                Campus Flux Ride connects you to your destination — safely, conveniently, and on time.
              </p>
              <div className="mt-10 flex items-center gap-4">
                <button
                  type="button"
                  onClick={() => navigate("/get-started")}
                  className="flex h-[52px] items-center gap-3 rounded-[10px] bg-accent px-8 text-base font-semibold text-primary transition-transform hover:-translate-y-0.5"
                >
                  Get Started <ArrowRight className="size-5" strokeWidth={1.8} />
                </button>
                <button
                  type="button"
                  onClick={() => document.getElementById("features-desktop")?.scrollIntoView({ behavior: "smooth" })}
                  className="h-[52px] rounded-[10px] border border-primary px-8 font-dm text-[15px] font-medium text-primary transition-colors hover:bg-primary hover:text-white"
                >
                  Learn More
                </button>
              </div>
              <div id="features-desktop" className="mt-14 flex gap-10">
                {features.map(({ icon, label }) => (
                  <div key={label} className="flex items-center gap-3 text-primary">
                    {icon}
                    <p className="max-w-[104px] font-dm text-[13px] font-medium leading-5 text-ink">{label}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="relative h-[460px] overflow-hidden rounded-[28px] bg-linear-to-b from-primary-soft to-wash shadow-[0_40px_80px_-40px_rgba(3,55,58,0.45)]">
              <BrandImage src="/images/auth-strip.png" className="absolute inset-x-0 bottom-0 h-[170px] w-full object-cover" />
              <BrandImage src="/images/bus.png" className="absolute bottom-[122px] left-1/2 w-[94%] max-w-none -translate-x-1/2 object-contain" />
            </div>
          </section>
        </div>
      </div>
    </main>
  );
}
