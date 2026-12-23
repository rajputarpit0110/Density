import { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  AlertTriangle, CalendarClock, ChevronDown, Download, IndianRupee, Loader2, LogOut,
  RefreshCw, Search, Trash2, Users, Hourglass, Ticket, Plus, Wallet, Ban, CircleCheck, Inbox, Mail,
} from "lucide-react";
import { LogoMark } from "../components/Logo";
import { api, API_BASE, formatInr } from "../lib/api";

const TOKEN_KEY = "density-admin-token";

/** Internship admin: applicant counts, fee setting and applications list. Route: /admin */
export default function Admin() {
  const [token, setToken] = useState(() => sessionStorage.getItem(TOKEN_KEY) || "");

  useEffect(() => {
    document.title = "Admin — Density IT Solutions";
    const meta = document.createElement("meta");
    meta.name = "robots";
    meta.content = "noindex, nofollow";
    document.head.appendChild(meta);
    return () => meta.remove();
  }, []);

  const signOut = useCallback(() => {
    sessionStorage.removeItem(TOKEN_KEY);
    setToken("");
  }, []);

  return (
    <div className="min-h-dvh bg-[#f3f2ee] text-ink">
      {token ? (
        <Dashboard token={token} onSignOut={signOut} />
      ) : (
        <Login onToken={(t) => { sessionStorage.setItem(TOKEN_KEY, t); setToken(t); }} />
      )}
    </div>
  );
}

function Login({ onToken }) {
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      const { token } = await api("/admin/login", { method: "POST", body: { password } });
      onToken(token);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="grid min-h-dvh place-items-center px-5 py-10">
      <form onSubmit={submit} className="w-full max-w-sm rounded-[1.5rem] bg-white p-7 shadow-[0_30px_60px_-30px_rgba(11,16,32,0.25)] ring-1 ring-ink/[0.06]">
        <LogoMark className="size-10" />
        <h1 className="mt-5 font-display text-2xl font-semibold tracking-tight">Admin sign in</h1>
        <p className="mt-1 text-sm text-graphite">Internship applications dashboard</p>
        <label htmlFor="admin-pw" className="mt-6 block text-sm font-semibold">Password</label>
        <input
          id="admin-pw"
          type="password"
          autoComplete="current-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="mt-1.5 h-12 w-full rounded-xl border border-ink/12 px-4 text-base focus:border-cobalt focus:outline-none focus:ring-4 focus:ring-cobalt/15"
          required
        />
        {error && <p role="alert" className="mt-3 text-sm text-[#b42318]">{error}</p>}
        <button type="submit" disabled={busy || !password} className="mt-5 inline-flex h-12 w-full items-center justify-center gap-2 rounded-full bg-ink font-semibold text-ivory transition-opacity disabled:opacity-50">
          {busy && <Loader2 className="size-4 animate-spin" aria-hidden="true" />} Sign in
        </button>
        <Link to="/" className="mt-5 block text-center text-sm text-graphite hover:text-ink">← Back to website</Link>
      </form>
    </main>
  );
}

function Dashboard({ token, onSignOut }) {
  const [summary, setSummary] = useState(null);
  const [apps, setApps] = useState([]);
  const [ambassadors, setAmbassadors] = useState([]);
  const [enquiries, setEnquiries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const call = useCallback(
    async (path, opts = {}) => {
      try {
        return await api(path, { ...opts, token });
      } catch (err) {
        if (err.status === 401) onSignOut();
        throw err;
      }
    },
    [token, onSignOut],
  );

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const [s, a, amb, enq] = await Promise.all([call("/admin/summary"), call("/admin/applications"), call("/admin/ambassadors"), call("/admin/enquiries")]);
      setSummary(s);
      setApps(a.applications);
      setAmbassadors(amb.ambassadors);
      setEnquiries(enq.enquiries);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [call]);

  useEffect(() => { load(); }, [load]);

  async function downloadCsv(all, kind = "applications") {
    try {
      const file = kind === "applications" ? `applications.csv${all ? "?all=1" : ""}` : `${kind}.csv`;
      const res = await fetch(`${API_BASE}/api/admin/${file}`, { headers: { Authorization: `Bearer ${token}` } });
      if (res.status === 401) return onSignOut();
      if (!res.ok) throw new Error("Export failed");
      const url = URL.createObjectURL(await res.blob());
      const name = { applications: "internship-applications", ambassadors: "campus-ambassadors", enquiries: "enquiries" }[kind];
      const a = Object.assign(document.createElement("a"), { href: url, download: `${name}-${new Date().toISOString().slice(0, 10)}.csv` });
      a.click();
      URL.revokeObjectURL(url);
    } catch (err) {
      setError(err.message);
    }
  }

  async function remove(id) {
    if (!window.confirm("Delete this unpaid entry? This can't be undone.")) return;
    try {
      await call(`/admin/applications/${id}`, { method: "DELETE" });
      setApps((list) => list.filter((a) => a.id !== id));
      load();
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <>
      <header className="sticky top-0 z-20 border-b border-ink/[0.07] bg-[#f3f2ee]/90 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4 sm:px-6">
          <Link to="/" className="flex items-center gap-2.5">
            <LogoMark className="size-8" />
            <span className="font-display text-base font-semibold tracking-tight">Admin <span className="hidden text-graphite sm:inline">· Internships</span></span>
          </Link>
          <div className="flex items-center gap-2">
            <IconButton onClick={load} label="Refresh"><RefreshCw className={`size-4 ${loading ? "animate-spin" : ""}`} /></IconButton>
            <IconButton onClick={onSignOut} label="Sign out"><LogOut className="size-4" /></IconButton>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl space-y-5 px-4 py-6 sm:px-6 sm:py-8">
        {error && <Alert>{error}</Alert>}
        {summary && !summary.paymentsEnabled && (
          <Alert>Razorpay keys aren't set, so applicants can't pay yet. Add RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET to the server's .env and restart it.</Alert>
        )}
        {summary?.storage === "file" && !["localhost", "127.0.0.1"].includes(window.location.hostname) && (
          <Alert>Data is being saved to the server's local file, which Render's free plan wipes on every deploy. Add MONGODB_URI to the server's environment to keep applications and ambassadors safe.</Alert>
        )}

        {!summary && loading ? (
          <div className="grid h-60 place-items-center text-graphite"><Loader2 className="size-6 animate-spin" aria-label="Loading" /></div>
        ) : summary ? (
          <>
            <section aria-label="Totals" className="grid grid-cols-2 gap-3 lg:grid-cols-4">
              <Stat icon={Users} label="Total applications" value={summary.totals.applications} hint="Paid & submitted" accent />
              <Stat icon={CalendarClock} label="Today" value={summary.totals.today} hint="Submitted today" />
              <Stat icon={IndianRupee} label="Fees collected" value={formatInr(summary.totals.revenueInr)} hint="From paid applications" />
              <Stat icon={Hourglass} label="Unpaid attempts" value={summary.totals.pending} hint="Started, not paid" />
            </section>

            <div className="grid gap-5 lg:grid-cols-12">
              <Settings settings={summary.settings} call={call} onSaved={load} />
              <section className="rounded-[1.25rem] bg-white p-5 ring-1 ring-ink/[0.06] sm:p-6 lg:col-span-7">
                <h2 className="font-display text-lg font-semibold">Applications by domain</h2>
                <DomainBars data={summary.byDomain} />
                <h2 className="mt-7 font-display text-lg font-semibold">Last 7 days</h2>
                <WeekBars data={summary.last7} />
              </section>
            </div>

            <Enquiries list={enquiries} call={call} onChanged={load} onCsv={() => downloadCsv(false, "enquiries")} onError={setError} />
            <Applications apps={apps} onCsv={downloadCsv} onDelete={remove} />
            <Ambassadors list={ambassadors} totals={summary.ambassadors} settings={summary.settings} call={call} onChanged={load} onCsv={() => downloadCsv(false, "ambassadors")} onError={setError} />
          </>
        ) : null}
      </main>
    </>
  );
}

function Settings({ settings, call, onSaved }) {
  const [fee, setFee] = useState(String(settings.feeInr));
  const [open, setOpen] = useState(settings.applicationsOpen);
  const [discount, setDiscount] = useState(String(settings.studentDiscountPercent));
  const [reward, setReward] = useState(String(settings.ambassadorRewardPercent));
  const [state, setState] = useState({ busy: false, msg: "", err: false });

  useEffect(() => {
    setFee(String(settings.feeInr));
    setOpen(settings.applicationsOpen);
    setDiscount(String(settings.studentDiscountPercent));
    setReward(String(settings.ambassadorRewardPercent));
  }, [settings]);

  const dirty = Number(fee) !== settings.feeInr || open !== settings.applicationsOpen
    || Number(discount) !== settings.studentDiscountPercent || Number(reward) !== settings.ambassadorRewardPercent;

  async function save(e) {
    e.preventDefault();
    const n = Number(fee);
    if (!Number.isInteger(n) || n < 1) return setState({ busy: false, msg: "Enter a whole number of rupees (1 or more).", err: true });
    const d = Number(discount);
    const r = Number(reward);
    if (![d, r].every((x) => Number.isInteger(x) && x >= 0 && x <= 50)) return setState({ busy: false, msg: "Percentages must be whole numbers from 0 to 50.", err: true });
    setState({ busy: true, msg: "", err: false });
    try {
      await call("/admin/settings", { method: "PUT", body: { feeInr: n, applicationsOpen: open, studentDiscountPercent: d, ambassadorRewardPercent: r } });
      setState({ busy: false, msg: "Saved. New applicants will see the updated fee.", err: false });
      onSaved();
    } catch (err) {
      setState({ busy: false, msg: err.message, err: true });
    }
  }

  return (
    <form onSubmit={save} className="rounded-[1.25rem] bg-ink p-5 text-ivory sm:p-6 lg:col-span-5">
      <h2 className="font-display text-lg font-semibold">Application settings</h2>
      <label htmlFor="fee" className="mt-5 block text-sm font-semibold text-ivory/90">Application fee (₹)</label>
      <p className="text-xs text-slate">For the internship guide & digital learning material.</p>
      <div className="mt-2 flex h-12 items-center rounded-xl border border-white/15 bg-white/[0.04] focus-within:border-mint">
        <span className="pl-4 text-slate">₹</span>
        <input
          id="fee"
          type="number"
          inputMode="numeric"
          min={1}
          max={100000}
          step={1}
          value={fee}
          onChange={(e) => setFee(e.target.value)}
          className="h-full w-full bg-transparent px-2 text-lg font-semibold tabular-nums focus:outline-none"
        />
      </div>

      <div className="mt-5 grid grid-cols-2 gap-3">
        {[
          ["disc", "Code discount", "Student saves", discount, setDiscount],
          ["rew", "Ambassador reward", "Per registration", reward, setReward],
        ].map(([id, label, hint, value, setValue]) => (
          <div key={id}>
            <label htmlFor={id} className="block text-sm font-semibold text-ivory/90">{label}</label>
            <p className="text-xs text-slate">{hint}</p>
            <div className="mt-2 flex h-11 items-center rounded-xl border border-white/15 bg-white/[0.04] focus-within:border-mint">
              <input id={id} type="number" inputMode="numeric" min={0} max={50} step={1} value={value} onChange={(e) => setValue(e.target.value)} className="h-full w-full bg-transparent pl-4 font-semibold tabular-nums focus:outline-none" />
              <span className="pr-4 text-slate">%</span>
            </div>
          </div>
        ))}
      </div>

      <label className="mt-5 flex cursor-pointer items-center justify-between gap-4 rounded-xl border border-white/10 p-4">
        <span>
          <span className="block text-sm font-semibold">Accept applications</span>
          <span className="block text-xs text-slate">{open ? "The form is open to applicants." : "The form shows “Applications are closed”."}</span>
        </span>
        <input type="checkbox" checked={open} onChange={(e) => setOpen(e.target.checked)} className="peer sr-only" />
        <span aria-hidden="true" className="relative h-7 w-12 shrink-0 rounded-full bg-white/15 transition-colors peer-checked:bg-mint peer-focus-visible:ring-4 peer-focus-visible:ring-mint/30 after:absolute after:left-1 after:top-1 after:size-5 after:rounded-full after:bg-white after:transition-transform peer-checked:after:translate-x-5 peer-checked:after:bg-ink" />
      </label>

      <button type="submit" disabled={!dirty || state.busy} className="mt-5 inline-flex h-11 w-full items-center justify-center gap-2 rounded-full bg-mint px-6 text-sm font-semibold text-ink transition-opacity disabled:opacity-40 sm:w-auto">
        {state.busy && <Loader2 className="size-4 animate-spin" aria-hidden="true" />} Save changes
      </button>
      {state.msg && <p role="status" className={`mt-3 text-sm ${state.err ? "text-coral" : "text-mint"}`}>{state.msg}</p>}
      <p className="mt-4 text-xs text-slate">Last updated {new Date(settings.updatedAt).toLocaleString("en-IN")}</p>
    </form>
  );
}

function Applications({ apps, onCsv, onDelete }) {
  const [filter, setFilter] = useState("paid");
  const [q, setQ] = useState("");
  const [openId, setOpenId] = useState(null);

  const list = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return apps
      .filter((a) => filter === "all" || a.status === filter)
      .filter((a) => !needle || [a.fullName, a.email, a.phone, a.reference, a.domain, a.college, a.city].some((v) => String(v || "").toLowerCase().includes(needle)));
  }, [apps, filter, q]);

  const counts = { paid: apps.filter((a) => a.status === "paid").length, pending: apps.filter((a) => a.status !== "paid").length, all: apps.length };

  return (
    <section className="rounded-[1.25rem] bg-white ring-1 ring-ink/[0.06]" aria-labelledby="apps-title">
      <div className="flex flex-col gap-4 border-b border-ink/[0.07] p-5 sm:p-6 lg:flex-row lg:items-center lg:justify-between">
        <h2 id="apps-title" className="font-display text-lg font-semibold">Applications</h2>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <div role="group" aria-label="Filter by status" className="flex rounded-full bg-paper p-1 text-sm font-semibold">
            {[["paid", "Paid"], ["pending", "Unpaid"], ["all", "All"]].map(([k, l]) => (
              <button key={k} type="button" aria-pressed={filter === k} onClick={() => setFilter(k)} className={`flex-1 whitespace-nowrap rounded-full px-3.5 py-1.5 transition-colors ${filter === k ? "bg-ink text-ivory" : "text-graphite"}`}>
                {l} <span className="tabular-nums opacity-70">{counts[k]}</span>
              </button>
            ))}
          </div>
          <label className="relative block">
            <span className="sr-only">Search applications</span>
            <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-graphite" aria-hidden="true" />
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search name, email, ID…" className="h-10 w-full rounded-full border border-ink/12 pl-10 pr-4 text-base sm:w-60 sm:text-sm" />
          </label>
          <button type="button" onClick={() => onCsv(filter !== "paid")} className="inline-flex h-10 items-center justify-center gap-2 rounded-full border border-ink/15 px-4 text-sm font-semibold hover:border-ink">
            <Download className="size-4" aria-hidden="true" /> Export CSV
          </button>
        </div>
      </div>

      {list.length === 0 ? (
        <p className="p-10 text-center text-sm text-graphite">{apps.length ? "No applications match." : "No applications yet. They'll appear here as soon as applicants pay and submit."}</p>
      ) : (
        <ul className="divide-y divide-ink/[0.07]">
          {list.map((a) => {
            const open = openId === a.id;
            return (
              <li key={a.id}>
                <button type="button" onClick={() => setOpenId(open ? null : a.id)} aria-expanded={open} className="grid w-full grid-cols-[1fr_auto] items-center gap-x-4 gap-y-1 px-5 py-4 text-left hover:bg-paper/50 sm:grid-cols-[1.4fr_1.2fr_1fr_auto] sm:px-6">
                  <span className="min-w-0">
                    <span className="block truncate font-semibold">{a.fullName}</span>
                    <span className="block truncate text-sm text-graphite">{a.email}</span>
                  </span>
                  <span className="order-3 col-span-2 truncate text-sm sm:order-none sm:col-span-1">{a.domain}</span>
                  <span className="hidden text-sm text-graphite sm:block">{new Date(a.paidAt || a.createdAt).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" })}</span>
                  <span className="flex items-center gap-2">
                    <StatusPill status={a.status} />
                    <ChevronDown className={`size-4 text-graphite transition-transform ${open ? "rotate-180" : ""}`} aria-hidden="true" />
                  </span>
                </button>
                {open && (
                  <div className="bg-paper/40 px-5 pb-5 pt-1 text-sm sm:px-6">
                    <dl className="grid gap-x-6 gap-y-3 py-3 sm:grid-cols-3">
                      <Field label="Application ID" value={a.reference} />
                      <Field label="Phone" value={<a href={`tel:${a.phone}`} className="underline underline-offset-2">{a.phone}</a>} />
                      <Field label="City" value={a.city} />
                      <Field label="College / organisation" value={a.college} />
                      <Field label="Course & year" value={a.course} />
                      <Field label="Fee paid" value={formatInr(a.feeInr)} />
                      {a.couponCode && <Field label="Ambassador code" value={`${a.couponCode} (−${formatInr(a.discountInr)})`} />}
                      <Field label="Portfolio" value={a.portfolio ? <a href={a.portfolio} target="_blank" rel="noopener noreferrer nofollow" className="break-all underline underline-offset-2">{a.portfolio}</a> : "—"} />
                      <Field label="Payment ID" value={a.paymentId || "—"} />
                      <Field label="Started" value={new Date(a.createdAt).toLocaleString("en-IN")} />
                    </dl>
                    {a.motivation && (
                      <>
                        {/* Only on applications sent before this question was removed */}
                        <p className="text-xs font-semibold uppercase tracking-[0.14em] text-graphite">Why they want to join</p>
                        <p className="mt-1 whitespace-pre-line leading-relaxed">{a.motivation}</p>
                      </>
                    )}
                    {a.status !== "paid" && (
                      <button type="button" onClick={() => onDelete(a.id)} className="mt-4 inline-flex items-center gap-2 rounded-full border border-[#b42318]/30 px-3.5 py-1.5 text-xs font-semibold text-[#b42318] hover:bg-[#b42318]/5">
                        <Trash2 className="size-3.5" aria-hidden="true" /> Delete unpaid entry
                      </button>
                    )}
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}

function DomainBars({ data }) {
  const rows = Object.entries(data).sort((a, b) => b[1] - a[1]);
  const max = Math.max(1, ...rows.map(([, v]) => v));
  return (
    <ul className="mt-4 space-y-2.5">
      {rows.map(([name, v]) => (
        <li key={name} className="grid grid-cols-[minmax(0,10rem)_1fr_2rem] items-center gap-3 text-sm">
          <span className="truncate text-graphite">{name.replace(/ Intern$/, "")}</span>
          <span className="h-2 overflow-hidden rounded-full bg-paper"><span className="block h-full rounded-full bg-cobalt" style={{ width: `${(v / max) * 100}%` }} /></span>
          <span className="text-right font-semibold tabular-nums">{v}</span>
        </li>
      ))}
    </ul>
  );
}

function WeekBars({ data }) {
  const max = Math.max(1, ...data.map((d) => d.count));
  return (
    <div className="mt-4 flex h-28 items-end gap-2">
      {data.map((d) => (
        <div key={d.day} className="flex flex-1 flex-col items-center gap-1.5">
          <span className="text-xs font-semibold tabular-nums">{d.count}</span>
          <span className="w-full rounded-md bg-mint" style={{ height: `${Math.max(4, (d.count / max) * 64)}px` }} />
          <span className="text-[0.7rem] text-graphite">{new Date(d.day).toLocaleDateString("en-IN", { weekday: "short" })}</span>
        </div>
      ))}
    </div>
  );
}

const Stat = ({ icon: Icon, label, value, hint, accent }) => (
  <div className={`rounded-[1.25rem] p-4 sm:p-5 ${accent ? "bg-cobalt text-white" : "bg-white ring-1 ring-ink/[0.06]"}`}>
    <Icon className={`size-5 ${accent ? "text-white/80" : "text-cobalt"}`} aria-hidden="true" />
    <p className="mt-3 font-display text-2xl font-semibold tabular-nums sm:text-3xl">{value}</p>
    <p className="mt-0.5 text-sm font-semibold">{label}</p>
    <p className={`text-xs ${accent ? "text-white/70" : "text-graphite"}`}>{hint}</p>
  </div>
);

const StatusPill = ({ status }) => (
  <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${status === "paid" ? "bg-mint/60 text-ink" : "bg-[#fff1c2] text-[#6b4e00]"}`}>
    {status === "paid" ? "Paid" : "Unpaid"}
  </span>
);

const Field = ({ label, value }) => (
  <div className="min-w-0">
    <dt className="text-xs text-graphite">{label}</dt>
    <dd className="mt-0.5 break-words font-medium">{value}</dd>
  </div>
);

const IconButton = ({ onClick, label, children }) => (
  <button type="button" onClick={onClick} aria-label={label} title={label} className="grid size-10 place-items-center rounded-full border border-ink/12 bg-white hover:border-ink">
    {children}
  </button>
);

const Alert = ({ children }) => (
  <p role="alert" className="flex items-start gap-3 rounded-xl bg-[#fff6db] p-4 text-sm font-medium text-[#6b4e00]">
    <AlertTriangle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
    {children}
  </p>
);

const ENQUIRY_STATUS = {
  new: { label: "New", cls: "bg-cobalt text-white" },
  contacted: { label: "Contacted", cls: "bg-[#fff1c2] text-[#6b4e00]" },
  closed: { label: "Closed", cls: "bg-paper text-graphite" },
};

/** Project enquiries sent from the Contact page. */
function Enquiries({ list, call, onChanged, onCsv, onError }) {
  const [filter, setFilter] = useState("open");
  const [q, setQ] = useState("");
  const [openId, setOpenId] = useState(null);

  const counts = {
    open: list.filter((e) => e.status !== "closed").length,
    new: list.filter((e) => e.status === "new").length,
    all: list.length,
  };
  const shown = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return list
      .filter((e) => filter === "all" || (filter === "new" ? e.status === "new" : e.status !== "closed"))
      .filter((e) => !needle || [e.name, e.email, e.company, e.service, e.message].some((v) => String(v || "").toLowerCase().includes(needle)));
  }, [list, filter, q]);

  async function act(fn) {
    try {
      await fn();
      onChanged();
    } catch (err) {
      onError(err.message);
    }
  }
  const setStatus = (id, status) => act(() => call(`/admin/enquiries/${id}`, { method: "PUT", body: { status } }));
  const remove = (id) => {
    if (!window.confirm("Delete this enquiry? This can't be undone.")) return;
    act(() => call(`/admin/enquiries/${id}`, { method: "DELETE" }));
  };

  return (
    <section className="rounded-[1.25rem] bg-white ring-1 ring-ink/[0.06]" aria-labelledby="enq-title">
      <div className="flex flex-col gap-4 border-b border-ink/[0.07] p-5 sm:p-6 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h2 id="enq-title" className="flex items-center gap-2 font-display text-lg font-semibold">
            Enquiries
            {counts.new > 0 && <span className="rounded-full bg-cobalt px-2 py-0.5 text-xs font-semibold text-white">{counts.new} new</span>}
          </h2>
          <p className="mt-0.5 text-sm text-graphite">Sent from the Contact page. Reply by email, then mark them as contacted or closed.</p>
        </div>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <div role="group" aria-label="Filter enquiries" className="flex rounded-full bg-paper p-1 text-sm font-semibold">
            {[["open", "Open"], ["new", "New"], ["all", "All"]].map(([k, l]) => (
              <button key={k} type="button" aria-pressed={filter === k} onClick={() => setFilter(k)} className={`flex-1 whitespace-nowrap rounded-full px-3.5 py-1.5 transition-colors ${filter === k ? "bg-ink text-ivory" : "text-graphite"}`}>
                {l} <span className="tabular-nums opacity-70">{counts[k]}</span>
              </button>
            ))}
          </div>
          <label className="relative block">
            <span className="sr-only">Search enquiries</span>
            <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-graphite" aria-hidden="true" />
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search name, email, service…" className="h-10 w-full rounded-full border border-ink/12 pl-10 pr-4 text-base sm:w-60 sm:text-sm" />
          </label>
          <button type="button" onClick={onCsv} className="inline-flex h-10 shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-full border border-ink/15 px-4 text-sm font-semibold hover:border-ink">
            <Download className="size-4" aria-hidden="true" /> Export CSV
          </button>
        </div>
      </div>

      {shown.length === 0 ? (
        <p className="flex flex-col items-center gap-2 p-10 text-center text-sm text-graphite">
          <Inbox className="size-6" aria-hidden="true" />
          {list.length ? "No enquiries match." : "No enquiries yet. They'll appear here when someone sends the form on the Contact page."}
        </p>
      ) : (
        <ul className="divide-y divide-ink/[0.07]">
          {shown.map((e) => {
            const open = openId === e.id;
            const st = ENQUIRY_STATUS[e.status] || ENQUIRY_STATUS.new;
            const reply = `mailto:${e.email}?subject=${encodeURIComponent(`Re: Your enquiry about ${e.service}`)}`;
            return (
              <li key={e.id}>
                <button type="button" onClick={() => setOpenId(open ? null : e.id)} aria-expanded={open} className="grid w-full grid-cols-[1fr_auto] items-center gap-x-4 gap-y-1 px-5 py-4 text-left hover:bg-paper/50 sm:grid-cols-[1.4fr_1.2fr_1fr_auto] sm:px-6">
                  <span className="min-w-0">
                    <span className={`block truncate ${e.status === "new" ? "font-bold" : "font-semibold"}`}>{e.name}</span>
                    <span className="block truncate text-sm text-graphite">{e.email}</span>
                  </span>
                  <span className="order-3 col-span-2 truncate text-sm sm:order-none sm:col-span-1">{e.service}</span>
                  <span className="hidden text-sm text-graphite sm:block">{new Date(e.createdAt).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" })}</span>
                  <span className="flex items-center gap-2">
                    <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${st.cls}`}>{st.label}</span>
                    <ChevronDown className={`size-4 text-graphite transition-transform ${open ? "rotate-180" : ""}`} aria-hidden="true" />
                  </span>
                </button>
                {open && (
                  <div className="bg-paper/40 px-5 pb-5 pt-1 text-sm sm:px-6">
                    <dl className="grid gap-x-6 gap-y-3 py-3 sm:grid-cols-3">
                      <Field label="Email" value={<a href={reply} className="break-all underline underline-offset-2">{e.email}</a>} />
                      <Field label="Company" value={e.company || "—"} />
                      <Field label="Budget" value={e.budget || "—"} />
                      <Field label="Service" value={e.service} />
                      <Field label="Received" value={new Date(e.createdAt).toLocaleString("en-IN")} />
                    </dl>
                    <p className="text-xs font-semibold uppercase tracking-[0.14em] text-graphite">Project description</p>
                    <p className="mt-1 whitespace-pre-line break-words leading-relaxed">{e.message}</p>
                    <div className="mt-4 flex flex-wrap items-center gap-2">
                      <a href={reply} className="inline-flex items-center gap-2 rounded-full bg-ink px-3.5 py-1.5 text-xs font-semibold text-ivory hover:bg-ink/85">
                        <Mail className="size-3.5" aria-hidden="true" /> Reply by email
                      </a>
                      {Object.entries(ENQUIRY_STATUS).filter(([k]) => k !== e.status).map(([k, v]) => (
                        <button key={k} type="button" onClick={() => setStatus(e.id, k)} className="rounded-full border border-ink/15 px-3.5 py-1.5 text-xs font-semibold hover:border-ink">
                          Mark as {v.label.toLowerCase()}
                        </button>
                      ))}
                      <button type="button" onClick={() => remove(e.id)} className="inline-flex items-center gap-2 rounded-full border border-[#b42318]/30 px-3.5 py-1.5 text-xs font-semibold text-[#b42318] hover:bg-[#b42318]/5">
                        <Trash2 className="size-3.5" aria-hidden="true" /> Delete
                      </button>
                    </div>
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}

/** Campus ambassadors: codes, registrations credited to them and rewards paid out. */
function Ambassadors({ list, totals, settings, call, onChanged, onCsv, onError }) {
  const [q, setQ] = useState("");
  const [openId, setOpenId] = useState(null);

  const shown = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return list.filter((a) => !needle || [a.fullName, a.email, a.phone, a.code, a.college, a.city].some((v) => String(v || "").toLowerCase().includes(needle)));
  }, [list, q]);

  const fee = settings.feeInr;
  const discount = Math.min(fee - 1, Math.round((fee * settings.studentDiscountPercent) / 100));
  const defaults = { amountInr: fee - discount, rewardInr: Math.round((fee * settings.ambassadorRewardPercent) / 100) };

  async function act(fn) {
    try {
      await fn();
      onChanged();
      return true;
    } catch (err) {
      onError(err.message);
      return false;
    }
  }

  return (
    <section className="rounded-[1.25rem] bg-white ring-1 ring-ink/[0.06]" aria-labelledby="amb-title">
      <div className="flex flex-col gap-4 border-b border-ink/[0.07] p-5 sm:p-6 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h2 id="amb-title" className="font-display text-lg font-semibold">Campus ambassadors</h2>
          <p className="mt-0.5 text-sm text-graphite">
            {plural(totals.total, "ambassador")} · {plural(totals.registrations, "registration")} · {formatInr(totals.earnedInr)} rewards · <span className="font-semibold text-ink">{formatInr(totals.dueInr)} to pay</span>
          </p>
        </div>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <label className="relative block">
            <span className="sr-only">Search ambassadors</span>
            <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-graphite" aria-hidden="true" />
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search name, code, college…" className="h-10 w-full rounded-full border border-ink/12 pl-10 pr-4 text-base sm:w-60 sm:text-sm" />
          </label>
          <button type="button" onClick={onCsv} className="inline-flex h-10 shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-full border border-ink/15 px-4 text-sm font-semibold hover:border-ink">
            <Download className="size-4" aria-hidden="true" /> Export CSV
          </button>
        </div>
      </div>
      <p className="border-b border-ink/[0.07] bg-paper/40 px-5 py-3 text-xs leading-relaxed text-graphite sm:px-6">
        Registrations paid on the website with a code are added automatically. For Google Form registrations, open the ambassador whose code the student entered and use “Add registration” once you've confirmed the payment. If a student is refunded, delete that registration.
      </p>

      {shown.length === 0 ? (
        <p className="p-10 text-center text-sm text-graphite">{list.length ? "No ambassadors match." : "No ambassadors yet. They'll appear here when students sign up at /careers/campus-ambassador."}</p>
      ) : (
        <ul className="divide-y divide-ink/[0.07]">
          {shown.map((a) => {
            const open = openId === a.id;
            return (
              <li key={a.id}>
                <button type="button" onClick={() => setOpenId(open ? null : a.id)} aria-expanded={open} className="grid w-full grid-cols-[1fr_auto] items-center gap-x-4 gap-y-1 px-5 py-4 text-left hover:bg-paper/50 sm:grid-cols-[1.4fr_1fr_0.8fr_0.8fr_auto] sm:px-6">
                  <span className="min-w-0">
                    <span className="block truncate font-semibold">{a.fullName}</span>
                    <span className="block truncate text-sm text-graphite">{a.college}</span>
                  </span>
                  <span className="order-3 col-span-2 flex items-center gap-1.5 font-mono text-sm font-semibold tracking-wide sm:order-none sm:col-span-1"><Ticket className="size-4 text-cobalt" aria-hidden="true" />{a.code}</span>
                  <span className="hidden text-sm sm:block"><span className="font-semibold tabular-nums">{a.stats.registrations}</span> <span className="text-graphite">{a.stats.registrations === 1 ? "registration" : "registrations"}</span></span>
                  <span className="hidden text-sm sm:block"><span className="font-semibold tabular-nums">{formatInr(a.stats.balanceInr)}</span> <span className="text-graphite">due</span></span>
                  <span className="flex items-center gap-2">
                    <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${a.status === "active" ? "bg-mint/60 text-ink" : "bg-[#fdecea] text-[#8a1c12]"}`}>{a.status === "active" ? "Active" : "Blocked"}</span>
                    <ChevronDown className={`size-4 text-graphite transition-transform ${open ? "rotate-180" : ""}`} aria-hidden="true" />
                  </span>
                </button>
                {open && <AmbassadorDetail a={a} defaults={defaults} call={call} act={act} />}
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}

function AmbassadorDetail({ a, defaults, call, act }) {
  const [reg, setReg] = useState({ studentName: "", note: "", amountInr: String(defaults.amountInr), rewardInr: String(defaults.rewardInr) });
  const [pay, setPay] = useState({ amountInr: a.stats.balanceInr > 0 ? String(a.stats.balanceInr) : "", note: "" });
  const [busy, setBusy] = useState("");
  const balance = a.stats.balanceInr;

  // Suggest the amount still to pay whenever it changes.
  useEffect(() => { setPay((p) => ({ ...p, amountInr: balance > 0 ? String(balance) : "" })); }, [balance]);

  async function run(kind, fn) {
    setBusy(kind);
    const ok = await act(fn);
    setBusy("");
    return ok;
  }

  const addReg = (e) => {
    e.preventDefault();
    run("reg", () => call(`/admin/ambassadors/${a.id}/referrals`, { method: "POST", body: { ...reg, amountInr: Number(reg.amountInr), rewardInr: Number(reg.rewardInr) } }))
      .then((ok) => ok && setReg((r) => ({ ...r, studentName: "", note: "" })));
  };
  const addPay = (e) => {
    e.preventDefault();
    run("pay", () => call(`/admin/ambassadors/${a.id}/payouts`, { method: "POST", body: { amountInr: Number(pay.amountInr), note: pay.note } }))
      .then((ok) => ok && setPay((p) => ({ ...p, note: "" })));
  };
  const input = "h-10 w-full rounded-lg border border-ink/12 bg-white px-3 text-base sm:text-sm";

  return (
    <div className="space-y-5 bg-paper/40 px-5 pb-6 pt-1 text-sm sm:px-6">
      <dl className="grid gap-x-6 gap-y-3 py-3 sm:grid-cols-3">
        <Field label="Email" value={<a href={`mailto:${a.email}`} className="underline underline-offset-2">{a.email}</a>} />
        <Field label="Phone" value={<a href={`tel:${a.phone}`} className="underline underline-offset-2">{a.phone}</a>} />
        <Field label="UPI ID" value={<span className="font-mono">{a.upiId}</span>} />
        <Field label="Course & year" value={a.course} />
        <Field label="City" value={a.city} />
        <Field label="Joined" value={new Date(a.createdAt).toLocaleDateString("en-IN", { dateStyle: "medium" })} />
        <Field label="Rewards earned" value={formatInr(a.stats.earnedInr)} />
        <Field label="Paid out" value={formatInr(a.stats.paidOutInr)} />
        <Field label="Still to pay" value={<span className="font-semibold">{formatInr(a.stats.balanceInr)}</span>} />
      </dl>

      <div className="grid gap-4 lg:grid-cols-2">
        <form onSubmit={addReg} className="rounded-xl border border-ink/10 bg-white p-4">
          <p className="flex items-center gap-2 font-semibold"><Plus className="size-4 text-cobalt" aria-hidden="true" />Add registration (Google Form / UPI)</p>
          <div className="mt-3 grid grid-cols-2 gap-2">
            <input aria-label="Student name" required minLength={2} placeholder="Student name" value={reg.studentName} onChange={(e) => setReg({ ...reg, studentName: e.target.value })} className={`${input} col-span-2`} />
            <input aria-label="Note (e.g. UTR)" placeholder="Note, e.g. UTR number" maxLength={120} value={reg.note} onChange={(e) => setReg({ ...reg, note: e.target.value })} className={`${input} col-span-2`} />
            <label className="text-xs text-graphite">Student paid (₹)<input type="number" min={0} step={1} required value={reg.amountInr} onChange={(e) => setReg({ ...reg, amountInr: e.target.value })} className={`${input} mt-1`} /></label>
            <label className="text-xs text-graphite">Reward (₹)<input type="number" min={0} step={1} required value={reg.rewardInr} onChange={(e) => setReg({ ...reg, rewardInr: e.target.value })} className={`${input} mt-1`} /></label>
          </div>
          <button type="submit" disabled={busy === "reg"} className="mt-3 inline-flex h-10 items-center gap-2 rounded-full bg-ink px-4 text-sm font-semibold text-ivory disabled:opacity-50">
            {busy === "reg" && <Loader2 className="size-4 animate-spin" aria-hidden="true" />}Add registration
          </button>
        </form>

        <form onSubmit={addPay} className="rounded-xl border border-ink/10 bg-white p-4">
          <p className="flex items-center gap-2 font-semibold"><Wallet className="size-4 text-cobalt" aria-hidden="true" />Record a reward payment</p>
          <p className="mt-1 text-xs text-graphite">After sending money to <span className="font-mono">{a.upiId}</span>.</p>
          <div className="mt-3 grid grid-cols-2 gap-2">
            <label className="text-xs text-graphite">Amount sent (₹)<input type="number" min={1} step={1} required value={pay.amountInr} onChange={(e) => setPay({ ...pay, amountInr: e.target.value })} className={`${input} mt-1`} /></label>
            <label className="text-xs text-graphite">Note<input placeholder="UPI reference" maxLength={120} value={pay.note} onChange={(e) => setPay({ ...pay, note: e.target.value })} className={`${input} mt-1`} /></label>
          </div>
          <button type="submit" disabled={busy === "pay"} className="mt-3 inline-flex h-10 items-center gap-2 rounded-full bg-cobalt px-4 text-sm font-semibold text-white disabled:opacity-50">
            {busy === "pay" && <Loader2 className="size-4 animate-spin" aria-hidden="true" />}Record payment
          </button>
        </form>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <History
          title={`Registrations (${a.referrals.length})`}
          empty="No registrations with this code yet."
          rows={a.referrals.map((r) => ({
            id: r.id,
            main: r.studentName,
            sub: `${new Date(r.createdAt).toLocaleDateString("en-IN", { dateStyle: "medium" })} · ${r.source === "website" ? "Website" : "Added by admin"}${r.note ? ` · ${r.note}` : ""}`,
            amount: `+${formatInr(r.rewardInr)}`,
            onDelete: () => window.confirm(`Remove ${r.studentName}'s registration from this ambassador (e.g. refunded)?`) && run("del", () => call(`/admin/referrals/${r.id}`, { method: "DELETE" })),
          }))}
        />
        <History
          title={`Reward payments (${a.payouts.length})`}
          empty="No rewards paid yet."
          rows={a.payouts.map((p) => ({
            id: p.id,
            main: formatInr(p.amountInr),
            sub: `${new Date(p.createdAt).toLocaleDateString("en-IN", { dateStyle: "medium" })}${p.note ? ` · ${p.note}` : ""}`,
            amount: "Paid",
            onDelete: () => window.confirm("Delete this payment record?") && run("del", () => call(`/admin/payouts/${p.id}`, { method: "DELETE" })),
          }))}
        />
      </div>

      <button
        type="button"
        onClick={() => {
          const next = a.status === "active" ? "blocked" : "active";
          if (next === "blocked" && !window.confirm(`Block ${a.code}? Students won't be able to use this code.`)) return;
          run("status", () => call(`/admin/ambassadors/${a.id}`, { method: "PUT", body: { status: next } }));
        }}
        className={`inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-xs font-semibold ${a.status === "active" ? "border-[#b42318]/30 text-[#b42318] hover:bg-[#b42318]/5" : "border-ink/20 hover:border-ink"}`}
      >
        {a.status === "active" ? <><Ban className="size-3.5" aria-hidden="true" />Block code</> : <><CircleCheck className="size-3.5" aria-hidden="true" />Unblock code</>}
      </button>
    </div>
  );
}

function History({ title, empty, rows }) {
  return (
    <div className="rounded-xl border border-ink/10 bg-white">
      <p className="border-b border-ink/[0.07] px-4 py-3 font-semibold">{title}</p>
      {rows.length === 0 ? (
        <p className="px-4 py-5 text-graphite">{empty}</p>
      ) : (
        <ul className="max-h-64 divide-y divide-ink/[0.07] overflow-auto">
          {rows.map((r) => (
            <li key={r.id} className="flex items-center justify-between gap-3 px-4 py-2.5">
              <span className="min-w-0">
                <span className="block truncate font-medium">{r.main}</span>
                <span className="block truncate text-xs text-graphite">{r.sub}</span>
              </span>
              <span className="flex shrink-0 items-center gap-2">
                <span className="font-semibold tabular-nums">{r.amount}</span>
                <button type="button" onClick={r.onDelete} aria-label="Delete" title="Delete" className="grid size-8 place-items-center rounded-full text-graphite hover:bg-[#b42318]/10 hover:text-[#b42318]"><Trash2 className="size-3.5" aria-hidden="true" /></button>
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

const plural = (n, word) => `${n} ${word}${n === 1 ? "" : "s"}`;
