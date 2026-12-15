/** Stylised smartphone with a booking-style app UI. Decorative. */
export default function PhoneMockup({ className = "", accent = "cobalt" }) {
  const card = accent === "mint" ? "from-mint to-mint-deep text-ink" : "from-cobalt to-cobalt-deep text-white";
  return (
    <div className={`relative aspect-[9/19] rounded-[2.4rem] border border-white/15 bg-[#05070f] p-[7px] shadow-[0_40px_80px_-28px_rgba(0,0,0,0.75)] ${className}`}>
      <div className="relative flex h-full flex-col overflow-hidden rounded-[1.95rem] bg-ivory px-3.5 pt-3 text-ink">
        <div className="mx-auto mb-3 h-4 w-16 rounded-full bg-[#05070f]" />
        <div className="mb-3 flex items-center justify-between">
          <div>
            <p className="text-[8px] font-medium text-graphite">Good morning</p>
            <p className="font-display text-[12px] font-semibold leading-tight">Your schedule</p>
          </div>
          <span className="size-6 rounded-full bg-gradient-to-br from-coral to-[#ffb199]" />
        </div>
        <div className={`mb-3 rounded-2xl bg-gradient-to-br p-3 ${card}`}>
          <p className="text-[7px] font-semibold uppercase tracking-widest opacity-80">Next booking</p>
          <p className="mt-1 font-display text-[15px] font-semibold leading-none">10:30 AM</p>
          <div className="mt-3 flex items-center justify-between">
            <span className="h-1.5 w-12 rounded-full bg-current opacity-30" />
            <span className="rounded-full bg-white/25 px-2 py-0.5 text-[7px] font-semibold">Confirmed</span>
          </div>
        </div>
        <div className="mb-3 flex gap-1.5">
          {["All", "Today", "Week"].map((t, i) => (
            <span key={t} className={`rounded-full px-2 py-1 text-[7px] font-semibold ${i === 1 ? "bg-ink text-ivory" : "bg-paper text-graphite"}`}>{t}</span>
          ))}
        </div>
        <div className="space-y-2">
          {[0, 1, 2].map((i) => (
            <div key={i} className="flex items-center gap-2 rounded-xl bg-white p-2 shadow-sm">
              <span className={`size-6 shrink-0 rounded-lg ${["bg-cobalt/20", "bg-mint/60", "bg-coral/30"][i]}`} />
              <div className="flex-1 space-y-1">
                <span className="block h-1.5 w-4/5 rounded-full bg-ink/70" />
                <span className="block h-1 w-1/2 rounded-full bg-ink/15" />
              </div>
            </div>
          ))}
        </div>
        <div className="mt-auto mb-2 flex justify-around rounded-2xl bg-ink px-2 py-2">
          {[0, 1, 2, 3].map((i) => <span key={i} className={`size-2 rounded-full ${i === 0 ? "bg-mint" : "bg-white/25"}`} />)}
        </div>
      </div>
    </div>
  );
}
