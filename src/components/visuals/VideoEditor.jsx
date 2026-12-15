import { Play } from "lucide-react";

/** Video editing timeline + preview. Decorative. */
export default function VideoEditor({ className = "" }) {
  return (
    <div className={`overflow-hidden rounded-2xl border border-white/10 bg-[#0a0f1d] p-3 text-ivory shadow-[0_30px_60px_-24px_rgba(0,0,0,0.7)] ${className}`}>
      <div className="relative aspect-video overflow-hidden rounded-xl bg-gradient-to-br from-[#ff8a65] via-[#c04a8a] to-cobalt-deep">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_70%_30%,rgba(255,255,255,0.35),transparent_45%)]" />
        <div className="absolute bottom-[22%] left-[8%] space-y-1.5">
          <span className="block h-2.5 w-24 rounded bg-white" />
          <span className="block h-2.5 w-16 rounded bg-mint" />
        </div>
        <span className="absolute right-3 top-3 rounded-md bg-black/40 px-1.5 py-0.5 text-[9px] font-semibold backdrop-blur">9:16 · 4K</span>
        <span className="absolute left-1/2 top-1/2 grid size-10 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-white/90 text-ink">
          <Play className="ml-0.5 size-4 fill-current" />
        </span>
        <span className="absolute bottom-2 right-3 text-[9px] font-semibold tabular-nums">00:14 / 00:30</span>
      </div>
      <div className="relative mt-3 space-y-1.5" aria-hidden="true">
        <div className="flex gap-1">
          {[28, 18, 34, 20].map((w, i) => (
            <span key={i} className={`h-5 rounded-md ${["bg-cobalt", "bg-cobalt-soft", "bg-cobalt", "bg-cobalt-deep"][i]}`} style={{ width: `${w}%` }} />
          ))}
        </div>
        <div className="flex gap-1">
          <span className="h-3.5 w-[22%] rounded-md bg-mint/80" />
          <span className="ml-[14%] h-3.5 w-[30%] rounded-md bg-mint/80" />
        </div>
        <div className="flex h-4 items-center gap-[2px] rounded-md bg-white/5 px-1">
          {Array.from({ length: 48 }).map((_, i) => (
            <span key={i} className="w-full rounded-full bg-coral/70" style={{ height: `${30 + ((i * 37) % 70)}%` }} />
          ))}
        </div>
        <span className="absolute -top-1 bottom-0 left-[46%] w-0.5 rounded-full bg-mint shadow-[0_0_12px_#c6f36b]" />
      </div>
    </div>
  );
}
