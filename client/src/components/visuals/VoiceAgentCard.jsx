import { Check, PhoneIncoming } from "lucide-react";

const BARS = [0.4, 0.7, 1, 0.6, 0.85, 0.5, 0.95, 0.65, 0.35, 0.8, 1, 0.55, 0.75, 0.45, 0.9, 0.6, 0.4, 0.7, 0.5, 0.3];

/** Live AI voice-call interface. Decorative. */
export default function VoiceAgentCard({ className = "", compact = false }) {
  return (
    <div className={`rounded-2xl border border-white/10 bg-surface/95 ${compact ? "p-3 sm:p-4" : "p-4"} text-ivory shadow-[0_30px_60px_-24px_rgba(0,0,0,0.7)] backdrop-blur ${className}`}>
      <div className="flex items-center gap-3">
        <div className="relative grid size-9 place-items-center rounded-full bg-gradient-to-br from-cobalt to-mint">
          <span className="absolute inset-0 animate-ping rounded-full bg-cobalt/40 [animation-duration:2.4s]" />
          <PhoneIncoming className="relative size-4 text-ink" strokeWidth={2.4} />
        </div>
        <div className="min-w-0 flex-1">
          <p className="truncate text-[12px] font-semibold">AI Voice Agent</p>
          <p className="text-[10px] text-slate">Inbound call · 00:42</p>
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-mint/15 px-2 py-1 text-[9px] font-semibold uppercase tracking-wider text-mint">
          <span className="size-1.5 animate-blink rounded-full bg-mint" /> Live
        </span>
      </div>

      <div className={`${compact ? "my-3 h-8 sm:my-4 sm:h-10" : "my-4 h-10"} flex items-center gap-[3px]`} aria-hidden="true">
        {BARS.map((h, i) => (
          <span
            key={i}
            className="w-full origin-center animate-wave rounded-full bg-gradient-to-t from-cobalt to-cobalt-soft"
            style={{ height: `${h * 100}%`, animationDelay: `${(i % 7) * 0.11}s` }}
          />
        ))}
      </div>

      {!compact && (
        <div className="space-y-2 text-[11px] leading-snug">
          <p className="max-w-[85%] rounded-xl rounded-tl-sm bg-white/5 px-3 py-2 text-slate">Hi, can I book an appointment for tomorrow?</p>
          <p className="ml-auto max-w-[85%] rounded-xl rounded-tr-sm bg-cobalt/90 px-3 py-2 text-white">Of course! I have 11:00 AM or 3:30 PM open. Which works best?</p>
        </div>
      )}
      <div className="mt-3 flex items-center gap-2 rounded-xl border border-mint/20 bg-mint/10 px-3 py-2 text-[10px] font-semibold text-mint">
        <Check className="size-3.5" strokeWidth={3} /> Appointment scheduled
      </div>
    </div>
  );
}
