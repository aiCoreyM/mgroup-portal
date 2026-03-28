"use client";

import { useEffect, useState, useRef } from "react";

/* ─── animated counter hook ─── */
function useCounter(end: number, duration = 2000, delay = 0, decimals = 0) {
  const [value, setValue] = useState(0);
  useEffect(() => {
    const timeout = setTimeout(() => {
      const start = performance.now();
      const tick = (now: number) => {
        const elapsed = now - start;
        const progress = Math.min(elapsed / duration, 1);
        const eased = 1 - Math.pow(1 - progress, 3); // ease-out cubic
        setValue(parseFloat((eased * end).toFixed(decimals)));
        if (progress < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    }, delay);
    return () => clearTimeout(timeout);
  }, [end, duration, delay, decimals]);
  return value;
}

/* ─── typing effect hook ─── */
function useTyping(text: string, speed = 40, delay = 0) {
  const [displayed, setDisplayed] = useState("");
  useEffect(() => {
    const timeout = setTimeout(() => {
      let i = 0;
      const interval = setInterval(() => {
        setDisplayed(text.slice(0, i + 1));
        i++;
        if (i >= text.length) clearInterval(interval);
      }, speed);
      return () => clearInterval(interval);
    }, delay);
    return () => clearTimeout(timeout);
  }, [text, speed, delay]);
  return displayed;
}

/* ─── fade-in wrapper ─── */
function FadeIn({ children, delay = 0, style = {} }: { children: React.ReactNode; delay?: number; style?: React.CSSProperties }) {
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const t = setTimeout(() => setVisible(true), delay);
    return () => clearTimeout(t);
  }, [delay]);
  return (
    <div style={{ opacity: visible ? 1 : 0, transform: visible ? "translateY(0)" : "translateY(20px)", transition: "all 0.8s cubic-bezier(0.16, 1, 0.3, 1)", ...style }}>
      {children}
    </div>
  );
}

/* ─── pulsing dot ─── */
function PulseDot({ color = "var(--accent)" }: { color?: string }) {
  return (
    <span style={{ position: "relative", display: "inline-block", width: 8, height: 8, marginRight: 8 }}>
      <span style={{ position: "absolute", inset: 0, borderRadius: "50%", background: color, animation: "pulse-ring 2s ease-out infinite" }} />
      <span style={{ position: "absolute", inset: 1, borderRadius: "50%", background: color }} />
    </span>
  );
}

/* ─── mini sparkline (pure CSS + divs) ─── */
function Sparkline({ data, color = "var(--accent)" }: { data: number[]; color?: string }) {
  const max = Math.max(...data);
  return (
    <div style={{ display: "flex", alignItems: "flex-end", gap: 2, height: 32 }}>
      {data.map((v, i) => (
        <div
          key={i}
          style={{
            width: 4,
            borderRadius: 2,
            background: color,
            height: `${(v / max) * 100}%`,
            opacity: 0.4 + (v / max) * 0.6,
            animation: `bar-grow 0.6s ease-out ${i * 0.05}s both`,
          }}
        />
      ))}
    </div>
  );
}

/* ─── KPI card ─── */
function KPICard({ label, value, suffix = "", prefix = "", trend, sparkData, delay = 0 }: {
  label: string; value: number; suffix?: string; prefix?: string; trend?: string; sparkData?: number[]; delay?: number;
}) {
  const count = useCounter(value, 2200, delay + 800, suffix === "%" ? 1 : 0);
  return (
    <FadeIn delay={delay}>
      <div style={{
        background: "linear-gradient(135deg, rgba(17,17,24,0.9), rgba(17,17,24,0.6))",
        border: "1px solid var(--border)",
        borderRadius: 12,
        padding: "1.5rem",
        position: "relative",
        overflow: "hidden",
      }}>
        <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 2, background: "linear-gradient(90deg, transparent, var(--accent), transparent)", opacity: 0.5 }} />
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
          <div>
            <p style={{ color: "var(--muted)", fontSize: "0.7rem", textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: 8 }}>{label}</p>
            <p style={{ fontSize: "2rem", fontWeight: 700, fontFamily: "'SF Mono', 'Fira Code', monospace", letterSpacing: "-0.02em" }}>
              {prefix}{typeof count === "number" ? count.toLocaleString() : count}{suffix}
            </p>
            {trend && <p style={{ color: "var(--accent)", fontSize: "0.75rem", marginTop: 4 }}>{trend}</p>}
          </div>
          {sparkData && <Sparkline data={sparkData} />}
        </div>
      </div>
    </FadeIn>
  );
}

/* ─── property row ─── */
function PropertyRow({ name, units, occupancy, noi, delay }: { name: string; units: number; occupancy: number; noi: string; delay: number }) {
  const [visible, setVisible] = useState(false);
  useEffect(() => { const t = setTimeout(() => setVisible(true), delay); return () => clearTimeout(t); }, [delay]);
  return (
    <div style={{
      display: "grid", gridTemplateColumns: "1.5fr 0.5fr 1fr 1fr", gap: 16, alignItems: "center",
      padding: "0.75rem 1rem", borderBottom: "1px solid var(--border)",
      opacity: visible ? 1 : 0, transform: visible ? "translateX(0)" : "translateX(-20px)",
      transition: "all 0.5s ease-out",
    }}>
      <span style={{ fontWeight: 500, fontSize: "0.85rem" }}>{name}</span>
      <span style={{ color: "var(--muted)", fontSize: "0.85rem", textAlign: "center" }}>{units}</span>
      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
        <div style={{ flex: 1, height: 4, background: "var(--border)", borderRadius: 2, overflow: "hidden" }}>
          <div style={{ width: `${occupancy}%`, height: "100%", background: occupancy > 92 ? "var(--accent)" : "#f59e0b", borderRadius: 2, transition: "width 1.5s ease-out" }} />
        </div>
        <span style={{ fontSize: "0.8rem", fontFamily: "monospace", minWidth: 40 }}>{occupancy}%</span>
      </div>
      <span style={{ fontFamily: "monospace", fontSize: "0.85rem", color: "var(--accent)", textAlign: "right" }}>{noi}</span>
    </div>
  );
}

/* ─── timeline event ─── */
function TimelineEvent({ quarter, event, delay }: { quarter: string; event: string; delay: number }) {
  const [visible, setVisible] = useState(false);
  useEffect(() => { const t = setTimeout(() => setVisible(true), delay); return () => clearTimeout(t); }, [delay]);
  return (
    <div style={{
      display: "flex", gap: 16, alignItems: "flex-start",
      opacity: visible ? 1 : 0, transform: visible ? "translateY(0)" : "translateY(10px)", transition: "all 0.6s ease-out",
    }}>
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", minWidth: 20 }}>
        <div style={{ width: 10, height: 10, borderRadius: "50%", background: "var(--accent)", border: "2px solid rgba(16,185,129,0.3)" }} />
        <div style={{ width: 1, height: 32, background: "var(--border)" }} />
      </div>
      <div style={{ paddingBottom: 16 }}>
        <p style={{ fontFamily: "monospace", fontSize: "0.7rem", color: "var(--accent)", marginBottom: 2 }}>{quarter}</p>
        <p style={{ fontSize: "0.85rem", color: "var(--text)" }}>{event}</p>
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════ MAIN ═══════════════════════════════════════════ */
export default function Showcase() {
  const headline = useTyping("M Group Capital", 60, 400);
  const subtitle = useTyping("Institutional-Grade Multifamily Operations", 30, 1600);
  const [phase, setPhase] = useState(0);

  useEffect(() => {
    const timers = [
      setTimeout(() => setPhase(1), 500),
      setTimeout(() => setPhase(2), 1200),
      setTimeout(() => setPhase(3), 2000),
    ];
    return () => timers.forEach(clearTimeout);
  }, []);

  return (
    <>
      <style>{`
        @keyframes pulse-ring {
          0% { transform: scale(1); opacity: 0.8; }
          100% { transform: scale(2.5); opacity: 0; }
        }
        @keyframes bar-grow {
          from { transform: scaleY(0); }
          to { transform: scaleY(1); }
        }
        @keyframes gradient-shift {
          0%, 100% { background-position: 0% 50%; }
          50% { background-position: 100% 50%; }
        }
        @keyframes scan-line {
          0% { top: -2px; }
          100% { top: 100%; }
        }
        @keyframes float {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-6px); }
        }
      `}</style>

      <div style={{ minHeight: "100vh", background: "var(--bg)", position: "relative", overflow: "hidden" }}>

        {/* Background grid effect */}
        <div style={{
          position: "fixed", inset: 0, opacity: 0.03,
          backgroundImage: "linear-gradient(var(--accent) 1px, transparent 1px), linear-gradient(90deg, var(--accent) 1px, transparent 1px)",
          backgroundSize: "60px 60px",
          pointerEvents: "none",
        }} />

        {/* Radial glow */}
        <div style={{
          position: "fixed", top: "-20%", left: "50%", transform: "translateX(-50%)",
          width: "120%", height: "60%",
          background: "radial-gradient(ellipse at center, rgba(16,185,129,0.06) 0%, transparent 70%)",
          pointerEvents: "none",
        }} />

        <div style={{ maxWidth: 1100, margin: "0 auto", padding: "3rem 2rem", position: "relative" }}>

          {/* ── HEADER ── */}
          <header style={{ textAlign: "center", marginBottom: "4rem" }}>
            <FadeIn delay={200}>
              <div style={{ display: "inline-flex", alignItems: "center", gap: 8, marginBottom: 16, padding: "6px 14px", borderRadius: 999, background: "rgba(16,185,129,0.08)", border: "1px solid rgba(16,185,129,0.15)" }}>
                <PulseDot />
                <span style={{ fontSize: "0.7rem", textTransform: "uppercase", letterSpacing: "0.1em", color: "var(--accent)" }}>Live Portfolio Data</span>
              </div>
            </FadeIn>

            <h1 style={{
              fontSize: "clamp(2.5rem, 6vw, 4rem)", fontWeight: 800, letterSpacing: "-0.04em", lineHeight: 1.1,
              background: "linear-gradient(135deg, var(--text) 0%, var(--accent) 50%, var(--text) 100%)",
              backgroundSize: "200% 200%",
              animation: "gradient-shift 6s ease infinite",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
              minHeight: "1.2em",
            }}>
              {headline}<span style={{ opacity: phase < 2 ? 1 : 0, transition: "opacity 0.3s" }}>|</span>
            </h1>

            <p style={{
              fontSize: "clamp(0.9rem, 2vw, 1.15rem)", color: "var(--muted)", marginTop: 12,
              fontFamily: "monospace", letterSpacing: "0.02em", minHeight: "1.5em",
            }}>
              {subtitle}
            </p>

            <FadeIn delay={3000}>
              <div style={{ height: 1, background: "linear-gradient(90deg, transparent, var(--accent), transparent)", marginTop: "2rem", opacity: 0.4 }} />
            </FadeIn>
          </header>

          {/* ── KPI GRID ── */}
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 16, marginBottom: "3rem" }}>
            <KPICard label="Total Units" value={724} delay={600} sparkData={[45, 52, 58, 65, 70, 74, 80, 85, 90, 95, 100, 105]} trend="+12% YoY growth" />
            <KPICard label="Portfolio Occupancy" value={94.2} suffix="%" delay={900} sparkData={[88, 89, 91, 90, 92, 91, 93, 92, 94, 93, 94, 94]} trend="Above market avg" />
            <KPICard label="Annual Revenue" value={8.7} prefix="$" suffix="M" delay={1200} sparkData={[5.1, 5.8, 6.2, 6.5, 7.0, 7.3, 7.6, 7.9, 8.1, 8.3, 8.5, 8.7]} trend="+18% vs prior year" />
            <KPICard label="Net Operating Income" value={4.2} prefix="$" suffix="M" delay={1500} sparkData={[2.5, 2.8, 3.0, 3.2, 3.4, 3.5, 3.7, 3.8, 3.9, 4.0, 4.1, 4.2]} trend="48.3% NOI margin" />
          </div>

          {/* ── PORTFOLIO TABLE ── */}
          <FadeIn delay={2200}>
            <div style={{
              background: "rgba(17,17,24,0.6)", border: "1px solid var(--border)", borderRadius: 12,
              overflow: "hidden", marginBottom: "3rem", position: "relative",
            }}>
              {/* scan line effect */}
              <div style={{ position: "absolute", left: 0, right: 0, height: 1, background: "linear-gradient(90deg, transparent, var(--accent), transparent)", opacity: 0.15, animation: "scan-line 4s linear infinite" }} />

              <div style={{ padding: "1.25rem 1rem 0.75rem", borderBottom: "1px solid var(--border)", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <PulseDot />
                  <span style={{ fontSize: "0.8rem", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.08em" }}>Portfolio Overview</span>
                </div>
                <span style={{ fontSize: "0.65rem", fontFamily: "monospace", color: "var(--muted)" }}>Q1 2026</span>
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1.5fr 0.5fr 1fr 1fr", gap: 16, padding: "0.5rem 1rem", borderBottom: "1px solid var(--border)" }}>
                {["Property", "Units", "Occupancy", "NOI"].map(h => (
                  <span key={h} style={{ fontSize: "0.65rem", textTransform: "uppercase", letterSpacing: "0.1em", color: "var(--muted)", textAlign: h === "NOI" ? "right" : h === "Units" ? "center" : "left" }}>{h}</span>
                ))}
              </div>

              <PropertyRow name="The Metropolitan" units={220} occupancy={96} noi="$1.32M" delay={2800} />
              <PropertyRow name="Parkview Residences" units={186} occupancy={94} noi="$980K" delay={3000} />
              <PropertyRow name="Riverside Commons" units={152} occupancy={93} noi="$820K" delay={3200} />
              <PropertyRow name="Summit Place" units={98} occupancy={91} noi="$640K" delay={3400} />
              <PropertyRow name="Heritage Oaks" units={68} occupancy={95} noi="$430K" delay={3600} />
            </div>
          </FadeIn>

          {/* ── BOTTOM: TIMELINE + METRICS ── */}
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 24 }}>
            {/* Timeline */}
            <FadeIn delay={3200}>
              <div style={{ background: "rgba(17,17,24,0.6)", border: "1px solid var(--border)", borderRadius: 12, padding: "1.5rem" }}>
                <p style={{ fontSize: "0.7rem", textTransform: "uppercase", letterSpacing: "0.1em", color: "var(--muted)", marginBottom: 16 }}>Growth Trajectory</p>
                <TimelineEvent quarter="Q1 2024" event="Acquired Heritage Oaks — 68 units" delay={3600} />
                <TimelineEvent quarter="Q3 2024" event="Portfolio crosses 600-unit milestone" delay={3900} />
                <TimelineEvent quarter="Q1 2025" event="Summit Place value-add repositioning complete" delay={4200} />
                <TimelineEvent quarter="Q3 2025" event="Launched M Group Enterprise Platform" delay={4500} />
                <TimelineEvent quarter="Q1 2026" event="724 units under management — targeting 1,000" delay={4800} />
              </div>
            </FadeIn>

            {/* Operational Metrics */}
            <FadeIn delay={3400}>
              <div style={{ background: "rgba(17,17,24,0.6)", border: "1px solid var(--border)", borderRadius: 12, padding: "1.5rem" }}>
                <p style={{ fontSize: "0.7rem", textTransform: "uppercase", letterSpacing: "0.1em", color: "var(--muted)", marginBottom: 16 }}>Operational Excellence</p>
                {[
                  { label: "Avg Days to Lease", value: "14", sub: "vs 28 market avg" },
                  { label: "Maintenance Response", value: "<4hrs", sub: "emergency response time" },
                  { label: "Resident Retention", value: "72%", sub: "+8% vs industry" },
                  { label: "Rent Growth (YoY)", value: "5.8%", sub: "above market by 1.2%" },
                  { label: "Delinquency Rate", value: "1.9%", sub: "below 3% target" },
                ].map((m, i) => (
                  <div key={m.label} style={{
                    display: "flex", justifyContent: "space-between", alignItems: "center",
                    padding: "10px 0", borderBottom: i < 4 ? "1px solid var(--border)" : "none",
                  }}>
                    <div>
                      <p style={{ fontSize: "0.8rem", fontWeight: 500 }}>{m.label}</p>
                      <p style={{ fontSize: "0.65rem", color: "var(--muted)" }}>{m.sub}</p>
                    </div>
                    <span style={{ fontFamily: "monospace", fontSize: "1.1rem", fontWeight: 700, color: "var(--accent)" }}>{m.value}</span>
                  </div>
                ))}
              </div>
            </FadeIn>
          </div>

          {/* ── FOOTER ── */}
          <FadeIn delay={5000}>
            <div style={{ textAlign: "center", marginTop: "4rem", paddingTop: "2rem", borderTop: "1px solid var(--border)" }}>
              <p style={{ fontFamily: "monospace", fontSize: "0.7rem", color: "var(--muted)", letterSpacing: "0.05em" }}>
                M GROUP CAPITAL — BUILDING VALUE, DELIVERING RETURNS
              </p>
              <a href="/" style={{
                display: "inline-block", marginTop: 16, padding: "10px 24px", borderRadius: 8,
                background: "var(--accent)", color: "#000", fontWeight: 600, fontSize: "0.8rem",
                textDecoration: "none", textTransform: "uppercase", letterSpacing: "0.05em",
              }}>
                Enter Operations Portal
              </a>
            </div>
          </FadeIn>
        </div>
      </div>
    </>
  );
}
