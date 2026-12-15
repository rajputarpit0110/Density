import { Bot, Database, Sparkles } from "lucide-react";

/** AI chat/support agent window. Decorative. */
export default function AgentChat({ className = "", theme = "dark" }) {
  const dark = theme === "dark";
  return (
    <div className={`overflow-hidden rounded-2xl border shadow-[0_30px_60px_-24px_rgba(0,0,0,0.6)] ${dark ? "border-white/10 bg-surface text-ivory" : "border-ink/10 bg-white text-ink"} ${className}`}>
      <div className={`flex items-center gap-3 border-b px-4 py-3 ${dark ? "border-white/5" : "border-ink/5"}`}>
        <span className="grid size-8 place-items-center rounded-xl bg-mint text-ink"><Bot className="size-4" strokeWidth={2.4} /></span>
        <div className="flex-1">
          <p className="text-[12px] font-semibold">Support Agent</p>
          <p className={`flex items-center gap-1.5 text-[10px] ${dark ? "text-slate" : "text-graphite"}`}><span className="size-1.5 rounded-full bg-mint-deep" />Online · replies instantly</p>
        </div>
        <Sparkles className="size-4 text-cobalt-soft" />
      </div>
      <div className="space-y-2.5 p-4 text-[11px] leading-snug">
        <p className={`ml-auto w-fit max-w-[80%] rounded-xl rounded-tr-sm px-3 py-2 ${dark ? "bg-white/10" : "bg-paper"}`}>Can you help me track my order?</p>
        <div className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[9px] font-semibold ${dark ? "border-cobalt/30 bg-cobalt/10 text-cobalt-soft" : "border-cobalt/20 bg-cobalt/5 text-cobalt"}`}>
          <Database className="size-3" /> Checked order system
        </div>
        <p className="w-fit max-w-[85%] rounded-xl rounded-tl-sm bg-cobalt px-3 py-2 text-white">Sure! Your order is out for delivery and should arrive today. Want SMS updates?</p>
        <div className={`flex w-fit gap-1 rounded-xl px-3 py-2.5 ${dark ? "bg-white/5" : "bg-paper"}`} aria-hidden="true">
          {[0, 1, 2].map((i) => <span key={i} className="size-1.5 animate-blink rounded-full bg-current" style={{ animationDelay: `${i * 0.2}s` }} />)}
        </div>
      </div>
    </div>
  );
}
