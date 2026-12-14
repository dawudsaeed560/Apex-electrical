import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useRef, useState, useCallback } from "react";
import { ArrowRight, Phone, Zap, PlugZap, ShieldCheck, Home, Wrench, Lightbulb } from "lucide-react";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Apex Electrical & EV — Electricians & EV Charger Installers" },
      { name: "description", content: "Apex Electrical & EV: domestic electricians and home EV charger installers. Price your job in 60 seconds." },
      { property: "og:title", content: "Apex Electrical & EV — Switched On" },
      { property: "og:description", content: "Electricians who turn up when we say. Price your job in 60 seconds." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

const PHONE = "0161 496 0732";
const EMAIL = "hello@apexelectrical-ev.co.uk";

function Index() {
  const [powered, setPowered] = useState(false);
  return (
    <div className={`custom-cursor ${powered ? "powered" : ""}`}>
      <Cursor />
      <Reveals />
      <Nav />
      <Hero powered={powered} setPowered={setPowered} />
      <Marquee />
      <div className={`transition-opacity duration-700 ${powered ? "opacity-100" : "opacity-40"}`}>
        <Services />
        <Quote />
        <EV />
        <Process />
        <Contact />
        <Footer />
      </div>
    </div>
  );
}

function Logo() {
  return (
    <a href="#top" className="flex items-center gap-2.5">
      <span className="grid h-8 w-8 place-items-center border border-border font-display text-sm text-primary">A</span>
      <span className="leading-none">
        <span className="block font-display text-base tracking-wide">APEX</span>
        <span className="block text-[9px] uppercase tracking-[0.2em] text-muted-foreground">Electrical &amp; EV</span>
      </span>
    </a>
  );
}

function Nav() {
  return (
    <header className="fixed inset-x-0 top-0 z-40 border-b border-border/60 bg-background/80 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-5">
        <Logo />
        <nav className="hidden items-center gap-8 text-xs text-muted-foreground md:flex">
          <a href="#services" className="hover:text-foreground">Services</a>
          <a href="#quote" className="hover:text-foreground">Pricing</a>
          <a href="#ev" className="hover:text-foreground">EV chargers</a>
          <a href="#process" className="hover:text-foreground">How it works</a>
          <a href="#contact" className="hover:text-foreground">Contact</a>
        </nav>
        <div className="flex items-center gap-4">
          <a href={`tel:${PHONE}`} className="hidden items-center gap-1.5 text-xs sm:flex">
            <span className="h-1.5 w-1.5 rounded-full bg-primary" /> 24/7 · {PHONE}
          </a>
          <a href="#quote" className="bg-primary px-3.5 py-2 text-xs font-semibold text-primary-foreground hover:brightness-110">Price my job</a>
        </div>
      </div>
    </header>
  );
}

type Pt = { x: number; y: number };

function Hero({ powered, setPowered }: { powered: boolean; setPowered: (v: boolean) => void }) {
  const ref = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ w: 1280, h: 800 });
  const [plug, setPlug] = useState<Pt | null>(null);
  const [drag, setDrag] = useState(false);
  const anim = useRef<number | null>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setSize({ w: el.clientWidth, h: el.clientHeight }));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const mobile = size.w < 768;
  const anchor: Pt = { x: size.w * (mobile ? 0.5 : 0.6), y: 0 };
  const rest: Pt = { x: anchor.x, y: size.h * (mobile ? 0.5 : 0.66) };
  const socket: Pt = { x: size.w * (mobile ? 0.8 : 0.84), y: size.h * (mobile ? 0.36 : 0.5) };
  const p = plug ?? (powered ? socket : rest);

  const animateTo = useCallback((from: Pt, to: Pt, done?: () => void) => {
    if (anim.current) cancelAnimationFrame(anim.current);
    const t0 = performance.now();
    const step = (t: number) => {
      const k = Math.min(1, (t - t0) / 450);
      const e = 1 - Math.pow(1 - k, 3) * Math.cos(k * 6) * (1 - k) ;
      setPlug({ x: from.x + (to.x - from.x) * e, y: from.y + (to.y - from.y) * e });
      if (k < 1) anim.current = requestAnimationFrame(step);
      else { setPlug(null); done?.(); }
    };
    anim.current = requestAnimationFrame(step);
  }, []);

  const toPoint = (e: React.PointerEvent): Pt => {
    const r = ref.current!.getBoundingClientRect();
    return { x: e.clientX - r.left, y: e.clientY - r.top };
  };

  const onDown = (e: React.PointerEvent) => {
    (e.target as Element).setPointerCapture(e.pointerId);
    if (anim.current) cancelAnimationFrame(anim.current);
    if (powered) setPowered(false);
    setDrag(true);
    setPlug(toPoint(e));
  };
  const onMove = (e: React.PointerEvent) => { if (drag) setPlug(toPoint(e)); };
  const onUp = (e: React.PointerEvent) => {
    if (!drag) return;
    setDrag(false);
    const pt = toPoint(e);
    const near = Math.hypot(pt.x - socket.x, pt.y - socket.y) < 90;
    animateTo(pt, near ? socket : rest, () => near && setPowered(true));
  };

  const toggle = () => {
    if (powered) { setPowered(false); animateTo(socket, rest); }
    else animateTo(rest, socket, () => setPowered(true));
  };

  const sag = Math.max(p.y, anchor.y) + 50 + Math.abs(p.x - anchor.x) * 0.15;
  const cable = `M ${anchor.x} ${anchor.y} Q ${anchor.x + (p.x - anchor.x) * 0.25} ${plug || !powered ? sag * 0.85 : sag} ${p.x} ${p.y - 26}`;
  const bulbX = size.w * (mobile ? 0.14 : 0.22);
  const bulbY = size.h * (mobile ? 0.26 : 0.36);

  return (
    <section id="top" ref={ref} className="relative h-[100svh] min-h-[680px] select-none overflow-hidden pt-16">
      {/* glow */}
      <div
        className="pointer-events-none absolute inset-0 transition-opacity duration-700"
        style={{ opacity: powered ? 1 : 0, background: `radial-gradient(600px circle at ${socket.x}px ${socket.y}px, color-mix(in oklab, var(--primary) 14%, transparent), transparent 70%)` }}
      />
      <h1 className="flicker pointer-events-none absolute inset-x-0 top-[12%] px-4 font-display uppercase leading-[0.82] md:top-[14%]">
        <span className="outline-text block text-[22vw] transition-all duration-500 md:text-[17vw]">Switched</span>
        <span className="outline-text block pl-[40%] text-[22vw] transition-all duration-500 md:pl-[38%] md:text-[17vw]">On</span>
      </h1>

      {/* bulb */}
      <div className="pointer-events-none absolute top-0" style={{ left: bulbX }}>
        <div className="mx-auto w-px bg-muted-foreground/40" style={{ height: bulbY - 20 }} />
        <div className="relative -ml-3 h-4 w-6 rounded-sm bg-dim" />
        <div
          className="-ml-[18px] mt-0.5 h-9 w-9 rounded-full border transition-all duration-500"
          style={powered
            ? { background: "var(--primary)", borderColor: "var(--primary)", boxShadow: "var(--glow)" }
            : { background: "transparent", borderColor: "var(--dim)" }}
        />
      </div>

      {/* socket */}
      <div className="absolute -translate-x-1/2 -translate-y-1/2" style={{ left: socket.x, top: socket.y }}>
        <div className="relative grid h-[110px] w-[110px] place-items-center rounded-md bg-socket shadow-2xl md:h-[130px] md:w-[130px]">
          <div className="absolute right-3 top-3 h-6 w-4 rounded-sm border border-primary-foreground/20">
            <div className={`h-3 w-full rounded-sm transition-colors ${powered ? "translate-y-full bg-primary" : "bg-primary-foreground/30"}`} />
          </div>
          <div className="relative h-14 w-12">
            <span className="absolute left-1/2 top-0 h-4 w-2 -translate-x-1/2 rounded-[1px] bg-primary-foreground/80" />
            <span className="absolute bottom-0 left-0 h-2 w-4 rounded-[1px] bg-primary-foreground/80" />
            <span className="absolute bottom-0 right-0 h-2 w-4 rounded-[1px] bg-primary-foreground/80" />
          </div>
          <span className={`absolute bottom-2 left-3 h-1.5 w-1.5 rounded-full transition-colors ${powered ? "bg-primary shadow-[var(--glow)]" : "bg-primary-foreground/20"}`} />
        </div>
      </div>

      {powered && <Sparks x={socket.x} y={socket.y} />}

      {/* cable */}
      <svg className="pointer-events-none absolute inset-0 h-full w-full" aria-hidden>
        <path d={cable} fill="none" stroke="var(--primary)" strokeWidth={3} strokeLinecap="round" opacity={powered ? 1 : 0.85} />
        {powered && <path d={cable} fill="none" stroke="var(--foreground)" strokeWidth={2} strokeLinecap="round" className="flow" opacity={0.8} />}
      </svg>

      {/* plug */}
      <button
        aria-label="Drag the plug into the socket"
        onPointerDown={onDown}
        onPointerMove={onMove}
        onPointerUp={onUp}
        className={`absolute z-20 -translate-x-1/2 -translate-y-1/2 touch-none ${drag ? "cursor-grabbing" : "cursor-grab"}`}
        style={{ left: p.x, top: p.y }}
      >
        <div className={`relative ${!powered && !drag && !plug ? "sway" : ""}`}>
          <div className="mx-auto h-3 w-4 rounded-t-sm bg-foreground/70" />
          <div className="h-11 w-10 rounded-sm border border-border bg-secondary shadow-xl" />
          <div className={`flex justify-between px-1.5 pt-0.5 ${powered && !plug ? "invisible" : ""}`}>
            <span className="h-3 w-1.5 bg-primary" />
            <span className="h-3 w-1.5 bg-primary" />
            <span className="h-3 w-1.5 bg-primary" />
          </div>
          {!powered && !drag && (
            <span className="pulse-tag absolute left-full top-6 ml-3 whitespace-nowrap bg-primary px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wider text-primary-foreground">
              Plug me in
            </span>
          )}
        </div>
      </button>

      {/* copy */}
      <div className="absolute inset-x-0 bottom-0 z-10 mx-auto max-w-7xl px-5 pb-10 md:pb-14">
        <div className="max-w-sm">
          <p className={`text-sm leading-relaxed transition-colors duration-500 ${powered ? "text-foreground/80" : "text-muted-foreground/60"}`}>
            Manchester electricians and EV charger installers who turn up when we say, price the job before we start,
            and leave it certified the same day. Day or night.
          </p>
          <a href="#quote" className="mt-6 inline-flex items-center gap-2 bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground hover:brightness-110">
            Price my job in 60 seconds <ArrowRight className="h-4 w-4" />
          </a>
          <p className="mt-3 text-xs text-muted-foreground">Emergency? <a href={`tel:${PHONE}`} className="text-foreground">{PHONE}</a></p>
          <button onClick={toggle} className="mt-8 flex items-center gap-3 text-left">
            <span className="relative h-10 w-7 rounded-sm border border-border bg-secondary p-0.5">
              <span className={`block h-1/2 w-full rounded-[2px] transition-all duration-300 ${powered ? "translate-y-0 bg-primary" : "translate-y-full bg-muted-foreground/40"}`} />
            </span>
            <span>
              <span className="block font-display text-sm uppercase tracking-wide">{powered ? "Switch off" : "Flip the switch"}</span>
              <span className="block text-[11px] text-muted-foreground">or drag the plug into the socket</span>
            </span>
          </button>
        </div>
      </div>
    </section>
  );
}

function Eyebrow({ n, children }: { n: string; children: React.ReactNode }) {
  return (
    <p className="mb-4 flex items-center gap-3 text-[11px] uppercase tracking-[0.2em] text-muted-foreground">
      <span className="text-primary">{n}</span><span className="h-px w-8 bg-border" />{children}
    </p>
  );
}

const services = [
  { icon: PlugZap, t: "EV charger installs", d: "7kW and 22kW home and workplace chargers, OZEV-compliant, fitted in a day." },
  { icon: ShieldCheck, t: "Consumer units", d: "Fuse box upgrades to 18th Edition boards with RCBO protection." },
  { icon: Home, t: "Rewires", d: "Full and partial rewires, planned room by room so you can stay living in." },
  { icon: Zap, t: "EICR testing", d: "Landlord and homebuyer condition reports, issued digitally the same week." },
  { icon: Wrench, t: "Fault finding", d: "Tripping, dead circuits, burning smells. We trace it and fix it." },
  { icon: Lightbulb, t: "Lighting & sockets", d: "Extra sockets, outdoor power, downlights and garden lighting." },
];

function Services() {
  return (
    <section id="services" className="border-t border-border py-24">
      <div className="mx-auto max-w-7xl px-5">
        <Eyebrow n="01">Services</Eyebrow>
        <h2 className="reveal max-w-2xl font-serif text-4xl leading-tight md:text-6xl">Everything behind the wall, done properly.</h2>
        <div className="mt-14 grid border-l border-t border-border sm:grid-cols-2 lg:grid-cols-3">
          {services.map(({ icon: I, t, d }) => (
            <div key={t} className="reveal group relative overflow-hidden border-b border-r border-border p-8 transition-colors hover:bg-card" style={{ transitionDelay: `${services.findIndex((x) => x.t === t) * 70}ms` }}>
              <span className="absolute inset-x-0 top-0 h-px origin-left scale-x-0 bg-primary transition-transform duration-500 group-hover:scale-x-100" />
              <I className="h-5 w-5 text-primary transition-transform duration-300 group-hover:-translate-y-1 group-hover:scale-125" strokeWidth={1.5} />
              <h3 className="mt-8 font-display text-xl uppercase tracking-wide">{t}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{d}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

const breakers = [
  { id: "ev", label: "EV charger 7kW", amp: "32A", price: 895 },
  { id: "cu", label: "Consumer unit", amp: "100A", price: 550 },
  { id: "eicr", label: "EICR report", amp: "6A", price: 160 },
  { id: "rewire", label: "Rewire 3-bed", amp: "63A", price: 4200 },
  { id: "socket", label: "Extra double socket", amp: "16A", price: 95 },
  { id: "outdoor", label: "Outdoor socket", amp: "16A", price: 140 },
  { id: "lights", label: "Light fitting", amp: "6A", price: 75 },
  { id: "smoke", label: "Smoke alarms ×3", amp: "6A", price: 240 },
  { id: "fault", label: "Fault finding (1hr)", amp: "10A", price: 85 },
];

function Quote() {
  const [on, setOn] = useState<Record<string, boolean>>({ ev: true });
  const total = breakers.reduce((s, b) => s + (on[b.id] ? b.price : 0), 0);
  const count = Object.values(on).filter(Boolean).length;
  return (
    <section id="quote" className="border-t border-border bg-card/40 py-24">
      <div className="mx-auto grid max-w-7xl gap-14 px-5 lg:grid-cols-[1fr_1.4fr]">
        <div>
          <Eyebrow n="02">Instant quote</Eyebrow>
          <h2 className="reveal font-serif text-4xl leading-tight md:text-6xl">Price it from the breaker panel.</h2>
          <p className="mt-5 max-w-md text-sm leading-relaxed text-muted-foreground">
            Flip on the jobs you need. You get a guide price straight away, and a fixed quote after a quick photo or visit. No call-out fee if you go ahead.
          </p>
          <div className="mt-10 border border-border bg-background p-6">
            <p className="text-[11px] uppercase tracking-[0.2em] text-muted-foreground">Guide price · {count} {count === 1 ? "job" : "jobs"}</p>
            <p key={total} className="mt-2 font-display text-6xl text-primary tabular-nums animate-in fade-in slide-in-from-bottom-2 duration-300">£{total.toLocaleString("en-GB")}</p>
            <p className="mt-1 text-xs text-muted-foreground">Inc. VAT, parts and certification. Final price confirmed before work starts.</p>
            <a href="#contact" className="mt-6 inline-flex items-center gap-2 bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground hover:brightness-110">
              Lock in this quote <ArrowRight className="h-4 w-4" />
            </a>
          </div>
        </div>
        <div className="reveal rounded-md border border-border bg-secondary p-4 shadow-2xl md:p-6">
          <div className="mb-4 flex items-center justify-between border-b border-border pb-3 text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
            <span>Apex · Consumer unit</span><span>230V ~ 50Hz</span>
          </div>
          <div className="grid grid-cols-3 gap-2 sm:gap-3">
            {breakers.map((b) => {
              const active = !!on[b.id];
              return (
                <button
                  key={b.id}
                  onClick={() => setOn((o) => ({ ...o, [b.id]: !o[b.id] }))}
                  aria-pressed={active}
                  className={`flex flex-col items-center gap-3 rounded-sm border p-3 text-center transition-colors ${active ? "border-primary/60 bg-background shadow-[0_0_24px_-6px_var(--primary)]" : "border-border bg-background/50 hover:border-muted-foreground/40"}`}
                >
                  <span className="text-[10px] font-semibold text-muted-foreground">{b.amp}</span>
                  <span className="relative h-14 w-8 rounded-sm border border-border bg-muted p-1">
                    <span className={`block h-1/2 w-full rounded-[2px] transition-all duration-200 ${active ? "translate-y-0 bg-primary" : "translate-y-full bg-muted-foreground/50"}`} />
                  </span>
                  <span className="text-[11px] leading-tight">{b.label}</span>
                  <span className={`text-xs tabular-nums ${active ? "text-primary" : "text-muted-foreground"}`}>£{b.price.toLocaleString("en-GB")}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}

function EV() {
  const items = [
    ["7kW home charger", "Adds roughly 25–30 miles of range per hour. Tethered or untethered."],
    ["Smart scheduling", "Charge on cheap overnight tariffs automatically from your phone."],
    ["Load balancing", "Protects your main fuse when the oven, shower and car all run at once."],
    ["Workplace & fleet", "Multi-point 22kW installs with back-office reporting."],
  ];
  return (
    <section id="ev" className="border-t border-border py-24">
      <div className="mx-auto max-w-7xl px-5">
        <Eyebrow n="03">EV charging</Eyebrow>
        <div className="grid gap-12 lg:grid-cols-2">
          <h2 className="reveal font-serif text-4xl leading-tight md:text-6xl">Wake up to a full battery, every morning.</h2>
          <div className="divide-y divide-border border-y border-border">
            {items.map(([t, d]) => (
              <div key={t} className="reveal grid gap-2 py-5 transition-transform duration-300 hover:translate-x-2 sm:grid-cols-[180px_1fr]">
                <h3 className="font-display uppercase tracking-wide">{t}</h3>
                <p className="text-sm text-muted-foreground">{d}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

function Process() {
  const steps = [
    ["Price it", "Use the panel above or send us a photo. Guide price in a minute."],
    ["We turn up", "A two-hour arrival window, and a text when we're 20 minutes out."],
    ["Fixed price", "We confirm the cost on site before a single screw comes out."],
    ["Certified", "Tested, tidied and your certificate emailed the same day."],
  ];
  return (
    <section id="process" className="border-t border-border py-24">
      <div className="mx-auto max-w-7xl px-5">
        <Eyebrow n="04">How it works</Eyebrow>
        <div className="mt-6 grid gap-px bg-border md:grid-cols-4">
          {steps.map(([t, d], i) => (
            <div key={t} className="reveal group bg-background p-7 transition-colors hover:bg-card" style={{ transitionDelay: `${i * 90}ms` }}>
              <span className="font-display text-5xl text-dim transition-colors duration-300 group-hover:text-primary">0{i + 1}</span>
              <h3 className="mt-6 font-display text-lg uppercase tracking-wide">{t}</h3>
              <p className="mt-2 text-sm text-muted-foreground">{d}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function Contact() {
  const [sent, setSent] = useState(false);
  return (
    <section id="contact" className="border-t border-border py-24">
      <div className="mx-auto grid max-w-7xl gap-12 px-5 lg:grid-cols-2">
        <div>
          <Eyebrow n="05">Contact</Eyebrow>
          <h2 className="reveal font-serif text-4xl leading-tight md:text-6xl">Tell us what needs doing.</h2>
          <a href={`tel:${PHONE}`} className="mt-10 flex items-center gap-3 font-display text-3xl hover:text-primary">
            <Phone className="h-6 w-6 text-primary" /> {PHONE}
          </a>
          <a href={`mailto:${EMAIL}`} className="mt-3 block text-sm hover:text-primary">{EMAIL}</a>
          <p className="mt-1 text-sm text-muted-foreground">Covering Manchester, Stockport, Salford &amp; Trafford</p>
          <p className="mt-2 text-sm text-muted-foreground">Mon–Sat 7am–7pm · Emergencies 24/7</p>
        </div>
        <form
          onSubmit={(e) => { e.preventDefault(); setSent(true); }}
          className="grid gap-4 border border-border bg-card p-6"
        >
          {sent ? (
            <p className="py-16 text-center font-serif text-3xl">Thanks — we'll call you back shortly.</p>
          ) : (
            <>
              {[["Name", "text"], ["Phone", "tel"], ["Postcode", "text"]].map(([l, t]) => (
                <label key={l} className="grid gap-1.5 text-xs text-muted-foreground">
                  {l}
                  <input required type={t} className="border border-input bg-background px-3 py-2.5 text-sm text-foreground outline-none focus:border-primary" />
                </label>
              ))}
              <label className="grid gap-1.5 text-xs text-muted-foreground">
                What's the job?
                <textarea rows={4} className="border border-input bg-background px-3 py-2.5 text-sm text-foreground outline-none focus:border-primary" />
              </label>
              <button className="mt-2 inline-flex items-center justify-center gap-2 bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground hover:brightness-110">
                Request a callback <ArrowRight className="h-4 w-4" />
              </button>
            </>
          )}
        </form>
      </div>
    </section>
  );
}

function Footer() {
  return (
    <footer className="border-t border-border py-10">
      <div className="mx-auto flex max-w-7xl flex-col justify-between gap-6 px-5 text-xs text-muted-foreground md:flex-row md:items-center">
        <Logo />
        <p>© {new Date().getFullYear()} Apex Electrical &amp; EV. All work certified to BS 7671.</p>
      </div>
    </footer>
  );
}

function Sparks({ x, y }: { x: number; y: number }) {
  const parts = Array.from({ length: 18 }, (_, i) => {
    const a = (i / 18) * Math.PI * 2;
    const r = 60 + ((i * 37) % 70);
    return { dx: Math.cos(a) * r, dy: Math.sin(a) * r, s: 3 + (i % 3) * 2 };
  });
  return (
    <div className="pointer-events-none absolute z-30" style={{ left: x, top: y }}>
      {parts.map((p, i) => (
        <span
          key={i}
          className="spark absolute rounded-full bg-primary"
          style={{ width: p.s, height: p.s, ["--dx" as string]: `${p.dx}px`, ["--dy" as string]: `${p.dy}px`, boxShadow: "0 0 8px var(--primary)" } as React.CSSProperties}
        />
      ))}
    </div>
  );
}

function Marquee() {
  const words = ["EV chargers", "Rewires", "Consumer units", "EICRs", "Fault finding", "Lighting", "24/7 call-outs", "Same-day certificates"];
  const row = [...words, ...words];
  return (
    <div className="overflow-hidden border-y border-border bg-primary py-3 text-primary-foreground">
      <div className="marquee flex w-max gap-10 whitespace-nowrap font-display text-lg uppercase tracking-wide">
        {row.map((w, i) => (
          <span key={i} className="flex items-center gap-10">{w}<Zap className="h-4 w-4" fill="currentColor" /></span>
        ))}
      </div>
    </div>
  );
}

function Reveals() {
  useEffect(() => {
    const io = new IntersectionObserver(
      (es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }),
      { threshold: 0.15 },
    );
    document.querySelectorAll(".reveal").forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);
  return null;
}

function Cursor() {
  const dot = useRef<HTMLDivElement>(null);
  const ring = useRef<HTMLDivElement>(null);
  const [enabled, setEnabled] = useState(false);
  useEffect(() => {
    if (!window.matchMedia("(pointer: fine)").matches) return;
    setEnabled(true);
    let mx = -100, my = -100, rx = -100, ry = -100, raf = 0;
    const move = (e: PointerEvent) => {
      mx = e.clientX; my = e.clientY;
      const t = e.target as Element;
      const hot = !!t.closest?.("a,button,input,textarea,label");
      ring.current?.classList.toggle("is-hot", hot);
    };
    const down = () => ring.current?.classList.add("is-down");
    const up = () => ring.current?.classList.remove("is-down");
    const loop = () => {
      rx += (mx - rx) * 0.18; ry += (my - ry) * 0.18;
      if (dot.current) dot.current.style.transform = `translate(${mx}px, ${my}px)`;
      if (ring.current) ring.current.style.transform = `translate(${rx}px, ${ry}px)`;
      raf = requestAnimationFrame(loop);
    };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerdown", down);
    window.addEventListener("pointerup", up);
    raf = requestAnimationFrame(loop);
    return () => { cancelAnimationFrame(raf); window.removeEventListener("pointermove", move); window.removeEventListener("pointerdown", down); window.removeEventListener("pointerup", up); };
  }, []);
  if (!enabled) return null;
  return (
    <>
      <div ref={dot} className="pointer-events-none fixed left-0 top-0 z-[100]">
        <Zap className="-ml-2 -mt-2 h-4 w-4 text-primary drop-shadow-[0_0_6px_var(--primary)]" fill="currentColor" />
      </div>
      <div ref={ring} className="cursor-ring pointer-events-none fixed left-0 top-0 z-[99]">
        <span className="block -ml-5 -mt-5 h-10 w-10 rounded-full border border-primary/60 transition-all duration-200" />
      </div>
    </>
  );
}
