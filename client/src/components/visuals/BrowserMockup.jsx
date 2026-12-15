import { ArrowRight, Check, Search, Smartphone, Sparkles, Zap } from "lucide-react";

const features = [
  { icon: Zap, title: "Lightning fast", sub: "Loads in a blink" },
  { icon: Smartphone, title: "Mobile first", sub: "Great on every screen" },
  { icon: Search, title: "SEO ready", sub: "Easy to find on Google" },
];

/** Stylised browser window showing a mini landing page (or a storefront). Decorative. */
export default function BrowserMockup({ variant = "site", theme = "dark", url = "yourbrand.com", className = "" }) {
  const dark = theme === "dark";
  const shell = dark ? "bg-surface border-white/10" : "bg-white border-ink/10";
  const bar = dark ? "bg-white/[0.04] border-white/5" : "bg-paper/70 border-ink/5";
  const line = dark ? "bg-white/10" : "bg-ink/10";
  const strong = dark ? "bg-ivory" : "bg-ink";
  const text = dark ? "text-ivory" : "text-ink";
  const muted = dark ? "text-slate" : "text-graphite";

  return (
    <div aria-hidden="true" className={`select-none overflow-hidden rounded-2xl border shadow-[0_40px_80px_-32px_rgba(0,0,0,0.65)] ${shell} ${className}`}>
      <div className={`flex items-center gap-3 border-b px-4 py-3 ${bar}`}>
        <div className="flex gap-1.5">
          <span className="size-2.5 rounded-full bg-[#ff6b5e]" />
          <span className="size-2.5 rounded-full bg-[#ffc23d]" />
          <span className="size-2.5 rounded-full bg-[#3ccb6a]" />
        </div>
        <div className={`mx-auto flex h-6 w-1/2 items-center justify-center rounded-md text-[10px] font-medium ${dark ? "bg-white/5 text-slate" : "bg-white text-graphite"}`}>
          <span className="mr-1.5 size-1.5 rounded-full bg-mint-deep" />
          {url}
        </div>
      </div>

      {variant === "store" ? (
        <div className="p-5">
          <div className="mb-5 flex items-center justify-between">
            <span className={`h-2.5 w-14 rounded-full ${strong}`} />
            <div className="flex gap-2">{[0, 1, 2].map((i) => <span key={i} className={`h-1.5 w-8 rounded-full ${line}`} />)}</div>
            <span className="h-5 w-12 rounded-full bg-cobalt" />
          </div>
          <div className="grid grid-cols-3 gap-3">
            {["from-[#ffd9c7] to-[#ff8a65]", "from-[#dfe5ff] to-[#8a9cff]", "from-[#eaffc2] to-[#c6f36b]"].map((g, i) => (
              <div key={i} className="space-y-2">
                <div className={`aspect-[4/5] rounded-xl bg-gradient-to-br ${g} p-2`}>
                  <span className="block h-3 w-8 rounded-full bg-white/70" />
                </div>
                <span className={`block h-1.5 w-4/5 rounded-full ${line}`} />
                <span className={`block h-1.5 w-1/3 rounded-full ${strong} opacity-70`} />
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="relative p-5 sm:p-6">
          {/* Nav */}
          <div className="mb-4 flex items-center justify-between gap-3">
            <span className={`flex items-center gap-1.5 text-[11px] font-bold tracking-tight ${text}`}>
              <span className="grid size-4 place-items-center rounded-[5px] bg-cobalt text-[8px] font-bold text-white">Y</span>
              yourbrand
            </span>
            <nav className={`flex gap-3 text-[8.5px] font-medium ${muted}`}>
              <span className={text}>Home</span>
              <span>Services</span>
              <span>Work</span>
              <span>Contact</span>
            </nav>
            <span className="rounded-full bg-mint px-2.5 py-1 text-[8.5px] font-semibold text-ink">Get started</span>
          </div>

          {/* Hero */}
          <div className="grid grid-cols-5 items-center gap-4">
            <div className="col-span-3">
              <span className="inline-flex items-center gap-1 rounded-full border border-cobalt/40 bg-cobalt/15 px-2 py-0.5 text-[7.5px] font-semibold text-cobalt-soft">
                <Sparkles className="size-2.5" /> New projects open
              </span>
              <p className={`mt-2 font-display text-[19px] font-semibold leading-[1.08] tracking-tight ${text}`}>
                Grow your business{" "}
                <span className="bg-gradient-to-r from-cobalt to-cobalt-soft bg-clip-text text-transparent">online.</span>
              </p>
              <p className={`mt-1.5 text-[8.5px] leading-relaxed ${muted}`}>
                Fast websites that win you customers.
              </p>
              <div className="mt-2.5 flex gap-1.5">
                <span className="inline-flex items-center gap-1 rounded-full bg-cobalt px-2.5 py-1.5 text-[8px] font-semibold text-white">
                  Start a project <ArrowRight className="size-2.5" />
                </span>
                <span className={`rounded-full border px-2.5 py-1.5 text-[8px] font-semibold ${dark ? "border-white/15 text-ivory" : "border-ink/15 text-ink"}`}>View work</span>
              </div>
            </div>
            <div className="relative col-span-2 aspect-square overflow-hidden rounded-2xl bg-gradient-to-br from-cobalt via-cobalt-deep to-ink">
              <div className="absolute inset-[18%] rounded-full border border-white/25" />
              <div className="absolute inset-[34%] rounded-full bg-mint/90 blur-[1px]" />
              <span className="absolute inset-x-2 bottom-2 flex items-center gap-1 rounded-lg bg-white/90 px-1.5 py-1 text-[7px] font-semibold text-ink">
                <span className="grid size-3 place-items-center rounded-full bg-mint"><Check className="size-2" strokeWidth={3} /></span>
                Launch ready
              </span>
            </div>
          </div>

          {/* Features */}
          <div className="mt-5 grid grid-cols-3 gap-2.5">
            {features.map(({ icon: Icon, title, sub }, i) => (
              <div key={title} className={`rounded-xl border p-2.5 ${dark ? "border-white/5 bg-white/[0.03]" : "border-ink/5 bg-paper/60"}`}>
                <span className={`mb-1.5 grid size-4 place-items-center rounded-md ${i === 1 ? "bg-mint text-ink" : "bg-cobalt/80 text-white"}`}>
                  <Icon className="size-2.5" />
                </span>
                <span className={`block text-[8.5px] font-semibold leading-tight ${text}`}>{title}</span>
                <span className={`mt-0.5 block text-[7px] leading-snug ${muted}`}>{sub}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
