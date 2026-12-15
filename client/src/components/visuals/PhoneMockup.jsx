import { CalendarDays, Home, MessageCircle, User, Video, Users, ClipboardCheck } from "lucide-react";

const bookings = [
  { icon: Video, title: "Consultation", time: "11:00 AM · Online", tone: "bg-cobalt/15 text-cobalt" },
  { icon: Users, title: "Team meeting", time: "1:30 PM · Office", tone: "bg-mint/60 text-ink" },
  { icon: ClipboardCheck, title: "Project review", time: "4:00 PM · Call", tone: "bg-coral/25 text-[#c2410c]" },
];

/** Stylised smartphone with a booking-style app UI. Decorative. */
export default function PhoneMockup({ className = "", accent = "cobalt" }) {
  const card = accent === "mint" ? "from-mint to-mint-deep text-ink" : "from-cobalt to-cobalt-deep text-white";
  return (
    <div aria-hidden="true" className={`relative select-none aspect-[9/19] rounded-[2.4rem] border border-white/15 bg-[#05070f] p-[7px] shadow-[0_40px_80px_-28px_rgba(0,0,0,0.75)] ${className}`}>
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
          <p className="mt-1 truncate text-[7.5px] font-medium opacity-85">Strategy call</p>
          <span className="mt-2 inline-block rounded-full bg-white/25 px-2 py-0.5 text-[7px] font-semibold">Confirmed</span>
        </div>
        <div className="mb-3 flex gap-1.5">
          {["All", "Today", "Week"].map((t, i) => (
            <span key={t} className={`rounded-full px-2 py-1 text-[7px] font-semibold ${i === 1 ? "bg-ink text-ivory" : "bg-paper text-graphite"}`}>{t}</span>
          ))}
        </div>
        <div className="space-y-2">
          {bookings.map(({ icon: Icon, title, time, tone }) => (
            <div key={title} className="flex items-center gap-2 rounded-xl bg-white p-2 shadow-sm">
              <span className={`grid size-6 shrink-0 place-items-center rounded-lg ${tone}`}><Icon className="size-3" /></span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-[7.5px] font-semibold leading-tight">{title}</p>
                <p className="mt-0.5 truncate text-[6.5px] leading-tight text-graphite">{time}</p>
              </div>
            </div>
          ))}
        </div>
        <div className="mt-auto mb-2 flex justify-around rounded-2xl bg-ink px-2 py-2">
          {[Home, CalendarDays, MessageCircle, User].map((Icon, i) => <Icon key={i} className={`size-3 ${i === 1 ? "text-mint" : "text-white/40"}`} />)}
        </div>
      </div>
    </div>
  );
}
