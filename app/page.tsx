"use client";

import { useEffect, useState } from "react";
import { User } from "@supabase/supabase-js";
import { isSupabaseConfigured, supabase } from "@/lib/supabase";

const DASHBOARDS = [
  {
    name: "Portfolio Performance",
    description: "Property-level KPIs, occupancy, revenue, and NOI tracking across all 724 units.",
    status: "Live",
    href: "/dashboard/portfolio",
    icon: "📊",
  },
  {
    name: "Executive Command Center",
    description: "Strategic overview with LOI pipeline, NOI leak analysis, and investor updates.",
    status: "Live",
    href: "/dashboard/executive",
    icon: "🎯",
  },
  {
    name: "ResMan KPI Dashboard",
    description: "Real-time operational scorecard powered by ResMan API data.",
    status: "Live",
    href: "/dashboard/resman",
    icon: "📈",
  },
  {
    name: "EOS Weekly Scorecard",
    description: "Weekly EOS scorecard tracking across all properties.",
    status: "Coming Soon",
    href: "#",
    icon: "✅",
  },
];

function Login({ onAuth }: { onAuth: (u: User) => void }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!isSupabaseConfigured) {
      setError("Supabase public environment variables are not configured.");
      return;
    }

    setLoading(true);
    const { data, error: err } = await supabase.auth.signInWithPassword({ email, password });
    if (err) { setError(err.message); setLoading(false); return; }
    if (data.user) onAuth(data.user);
    setLoading(false);
  };

  return (
    <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", padding: "1rem" }}>
      <div style={{ width: "100%", maxWidth: "400px" }}>
        <div style={{ textAlign: "center", marginBottom: "2rem" }}>
          <h1 style={{ fontSize: "1.75rem", fontWeight: 700, letterSpacing: "-0.025em" }}>M Group Enterprise</h1>
          <p style={{ color: "var(--muted)", fontSize: "0.875rem", marginTop: "0.5rem" }}>Operations Portal</p>
          <div style={{ height: 1, background: "linear-gradient(90deg, transparent, var(--accent), transparent)", marginTop: "1rem" }} />
        </div>
        <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
          <div>
            <label style={{ display: "block", fontSize: "0.75rem", color: "var(--muted)", textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: "0.25rem" }}>Email</label>
            <input type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="you@mgroupcapital.com" required />
          </div>
          <div>
            <label style={{ display: "block", fontSize: "0.75rem", color: "var(--muted)", textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: "0.25rem" }}>Password</label>
            <input type="password" value={password} onChange={e => setPassword(e.target.value)} placeholder="••••••••" required />
          </div>
          {error && <div style={{ background: "rgba(239,68,68,0.1)", border: "1px solid rgba(239,68,68,0.3)", color: "#ef4444", padding: "0.5rem 0.75rem", borderRadius: "0.5rem", fontSize: "0.8rem" }}>{error}</div>}
          <button type="submit" className="btn-primary" disabled={loading} style={{ width: "100%", textTransform: "uppercase", letterSpacing: "0.05em" }}>
            {loading ? "..." : "Sign In"}
          </button>
        </form>
      </div>
    </div>
  );
}

export default function Home() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!isSupabaseConfigured) {
      setLoading(false);
      return;
    }

    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null);
      setLoading(false);
    });
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_, session) => {
      setUser(session?.user ?? null);
    });
    return () => subscription.unsubscribe();
  }, []);

  if (loading) return (
    <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center" }}>
      <p style={{ color: "var(--accent)", fontSize: "0.875rem", fontFamily: "monospace" }}>INITIALIZING...</p>
    </div>
  );

  if (!user) return <Login onAuth={setUser} />;

  return (
    <div style={{ minHeight: "100vh", padding: "2rem" }}>
      <header style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "2rem", paddingBottom: "1rem", borderBottom: "1px solid var(--border)" }}>
        <div>
          <h1 style={{ fontSize: "1.5rem", fontWeight: 700 }}>M Group Enterprise</h1>
          <p style={{ color: "var(--muted)", fontSize: "0.8rem" }}>{user.email}</p>
        </div>
        <button onClick={() => supabase.auth.signOut()} style={{ background: "transparent", color: "var(--muted)", border: "1px solid var(--border)", padding: "0.5rem 1rem", fontSize: "0.8rem" }}>
          Sign Out
        </button>
      </header>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))", gap: "1rem", maxWidth: "1200px" }}>
        {DASHBOARDS.map(d => (
          <a key={d.name} href={d.href} className="card" style={{ textDecoration: "none", color: "inherit", display: "block", opacity: d.status === "Coming Soon" ? 0.5 : 1, pointerEvents: d.status === "Coming Soon" ? "none" : "auto" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "0.75rem" }}>
              <span style={{ fontSize: "2rem" }}>{d.icon}</span>
              <span style={{ fontSize: "0.65rem", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.05em", padding: "0.25rem 0.5rem", borderRadius: "9999px", background: d.status === "Live" ? "rgba(16,185,129,0.15)" : "rgba(113,113,122,0.15)", color: d.status === "Live" ? "var(--accent)" : "var(--muted)" }}>
                {d.status}
              </span>
            </div>
            <h2 style={{ fontSize: "1.1rem", fontWeight: 600, marginBottom: "0.5rem" }}>{d.name}</h2>
            <p style={{ color: "var(--muted)", fontSize: "0.8rem", lineHeight: 1.5 }}>{d.description}</p>
          </a>
        ))}
      </div>
    </div>
  );
}
