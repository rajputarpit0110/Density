/** Brand / UI design board: swatches, type, components. Decorative. */
export default function BrandBoard({ className = "" }) {
  return (
    <div className={`grid grid-cols-6 gap-2.5 ${className}`}>
      <div className="col-span-4 flex flex-col justify-between rounded-2xl bg-ink p-4 text-ivory">
        <span className="text-[9px] font-semibold uppercase tracking-widest text-slate">Typeface</span>
        <span className="font-display text-5xl font-semibold leading-none tracking-tight">Aa</span>
        <span className="text-[10px] text-slate">Display · Regular · Bold</span>
      </div>
      <div className="col-span-2 grid gap-2.5">
        <span className="rounded-2xl bg-cobalt" />
        <span className="rounded-2xl bg-mint" />
      </div>
      <div className="col-span-2 grid aspect-square place-items-center rounded-2xl border border-ink/10 bg-white">
        <span className="size-8 rotate-45 rounded-lg border-[5px] border-cobalt" />
      </div>
      <div className="col-span-4 space-y-2 rounded-2xl border border-ink/10 bg-white p-3">
        <span className="flex h-6 items-center rounded-full bg-ink px-3 text-[9px] font-semibold text-ivory">Primary button</span>
        <span className="flex h-6 items-center rounded-full border border-ink/20 px-3 text-[9px] font-semibold text-ink">Secondary</span>
        <div className="flex gap-1.5">
          {["bg-coral", "bg-cobalt-soft", "bg-stone", "bg-ink"].map((c) => <span key={c} className={`h-3 flex-1 rounded-full ${c}`} />)}
        </div>
      </div>
    </div>
  );
}
