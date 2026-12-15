/** Stylised browser window showing a mini landing page (or a storefront). Decorative. */
export default function BrowserMockup({ variant = "site", theme = "dark", url = "yourbrand.com", className = "" }) {
  const dark = theme === "dark";
  const shell = dark ? "bg-surface border-white/10" : "bg-white border-ink/10";
  const bar = dark ? "bg-white/[0.04] border-white/5" : "bg-paper/70 border-ink/5";
  const line = dark ? "bg-white/10" : "bg-ink/10";
  const strong = dark ? "bg-ivory" : "bg-ink";

  return (
    <div className={`overflow-hidden rounded-2xl border shadow-[0_40px_80px_-32px_rgba(0,0,0,0.65)] ${shell} ${className}`}>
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
          <div className="mb-6 flex items-center justify-between">
            <span className={`h-2.5 w-12 rounded-full ${strong}`} />
            <div className="hidden gap-3 sm:flex">{[0, 1, 2, 3].map((i) => <span key={i} className={`h-1.5 w-7 rounded-full ${line}`} />)}</div>
            <span className="h-5 w-14 rounded-full bg-mint" />
          </div>
          <div className="grid grid-cols-5 items-center gap-4">
            <div className="col-span-3 space-y-2.5">
              <span className="inline-block h-4 w-20 rounded-full border border-cobalt/40 bg-cobalt/15" />
              <span className={`block h-3.5 w-full rounded-md ${strong}`} />
              <span className={`block h-3.5 w-4/5 rounded-md ${strong}`} />
              <span className="block h-3.5 w-3/5 rounded-md bg-gradient-to-r from-cobalt to-cobalt-soft" />
              <div className="space-y-1.5 pt-2">
                <span className={`block h-1.5 w-full rounded-full ${line}`} />
                <span className={`block h-1.5 w-5/6 rounded-full ${line}`} />
              </div>
              <div className="flex gap-2 pt-3">
                <span className="h-6 w-16 rounded-full bg-cobalt" />
                <span className={`h-6 w-14 rounded-full border ${dark ? "border-white/15" : "border-ink/15"}`} />
              </div>
            </div>
            <div className="relative col-span-2 aspect-square">
              <div className="absolute inset-0 rounded-2xl bg-gradient-to-br from-cobalt via-cobalt-deep to-ink" />
              <div className="absolute inset-[18%] rounded-full border border-white/25" />
              <div className="absolute inset-[34%] rounded-full bg-mint/90 blur-[1px]" />
            </div>
          </div>
          <div className="mt-6 grid grid-cols-3 gap-3">
            {[0, 1, 2].map((i) => (
              <div key={i} className={`rounded-xl border p-3 ${dark ? "border-white/5 bg-white/[0.03]" : "border-ink/5 bg-paper/60"}`}>
                <span className={`mb-2 block size-4 rounded-md ${i === 1 ? "bg-mint" : "bg-cobalt/70"}`} />
                <span className={`block h-1.5 w-4/5 rounded-full ${line}`} />
                <span className={`mt-1.5 block h-1.5 w-1/2 rounded-full ${line}`} />
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
