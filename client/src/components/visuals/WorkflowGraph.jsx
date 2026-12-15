import { Inbox, Sparkles, Database, Send } from "lucide-react";

const nodes = [
  { icon: Inbox, label: "New lead captured", meta: "Website form", tone: "bg-white/5 text-ivory" },
  { icon: Sparkles, label: "AI qualifies lead", meta: "Intent · budget · fit", tone: "bg-cobalt text-white" },
  { icon: Database, label: "CRM updated", meta: "Contact + notes", tone: "bg-white/5 text-ivory" },
  { icon: Send, label: "Follow-up sent", meta: "Personalised email", tone: "bg-mint text-ink" },
];

/** Automation pipeline diagram. Decorative. */
export default function WorkflowGraph({ className = "" }) {
  return (
    <div className={`relative rounded-2xl border border-white/10 bg-surface p-4 text-ivory shadow-[0_30px_60px_-24px_rgba(0,0,0,0.6)] ${className}`}>
      <div className="mb-3 flex items-center justify-between text-[10px] text-slate">
        <span className="font-semibold uppercase tracking-widest">Workflow</span>
        <span className="inline-flex items-center gap-1.5"><span className="size-1.5 animate-blink rounded-full bg-mint" />Running</span>
      </div>
      <ol className="relative space-y-2.5">
        <span className="absolute bottom-5 left-[18px] top-5 w-px bg-[linear-gradient(to_bottom,rgba(255,255,255,0.25)_50%,transparent_50%)] bg-[length:1px_6px]" aria-hidden="true" />
        {nodes.map(({ icon: Icon, label, meta, tone }) => (
          <li key={label} className="relative flex items-center gap-3">
            <span className={`relative z-10 grid size-9 shrink-0 place-items-center rounded-xl ${tone}`}><Icon className="size-4" /></span>
            <div className="flex-1 rounded-xl border border-white/5 bg-white/[0.03] px-3 py-2">
              <p className="text-[11px] font-semibold">{label}</p>
              <p className="text-[9px] text-slate">{meta}</p>
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}
