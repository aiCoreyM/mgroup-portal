"use client";
import { useEffect, useState } from "react";
import { isSupabaseConfigured, supabase } from "@/lib/supabase";
import { useRouter } from "next/navigation";

export default function PortfolioDashboard() {
  const [authed, setAuthed] = useState(false);
  const router = useRouter();

  useEffect(() => {
    if (!isSupabaseConfigured) return;

    supabase.auth.getSession().then(({ data: { session } }) => {
      if (!session) { router.push("/"); return; }
      setAuthed(true);
    });
  }, [router]);

  if (!isSupabaseConfigured) return <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", padding: "2rem", color: "var(--muted)" }}>Supabase public environment variables are not configured.</div>;
  if (!authed) return null;

  return (
    <div style={{ height: "100vh", display: "flex", flexDirection: "column" }}>
      <header style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "0.75rem 1.5rem", background: "var(--surface)", borderBottom: "1px solid var(--border)" }}>
        <a href="/" style={{ color: "var(--muted)", textDecoration: "none", fontSize: "0.8rem" }}>← Back to Portal</a>
        <span style={{ fontSize: "0.9rem", fontWeight: 600 }}>Portfolio Performance</span>
        <button onClick={() => { supabase.auth.signOut(); router.push("/"); }} style={{ background: "transparent", color: "var(--muted)", border: "1px solid var(--border)", padding: "0.35rem 0.75rem", fontSize: "0.75rem", cursor: "pointer", borderRadius: "0.375rem" }}>Sign Out</button>
      </header>
      <iframe src="/dashboards/portfolio.html" style={{ flex: 1, border: "none", width: "100%" }} />
    </div>
  );
}
