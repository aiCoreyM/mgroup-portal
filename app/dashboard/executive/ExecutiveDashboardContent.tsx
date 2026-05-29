"use client";
import { useEffect, useState } from "react";
import { isSupabaseConfigured, supabase } from "@/lib/supabase";
import { useRouter } from "next/navigation";

export default function ExecutiveDashboard() {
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
    <div style={{ minHeight: "100vh", padding: "2rem" }}>
      <header style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "2rem", paddingBottom: "1rem", borderBottom: "1px solid var(--border)" }}>
        <a href="/" style={{ color: "var(--muted)", textDecoration: "none", fontSize: "0.8rem" }}>← Back to Portal</a>
        <span style={{ fontSize: "0.9rem", fontWeight: 600 }}>Executive Command Center</span>
        <button onClick={() => { supabase.auth.signOut(); router.push("/"); }} style={{ background: "transparent", color: "var(--muted)", border: "1px solid var(--border)", padding: "0.35rem 0.75rem", fontSize: "0.75rem", cursor: "pointer", borderRadius: "0.375rem" }}>Sign Out</button>
      </header>
      <div className="card" style={{ textAlign: "center", padding: "3rem" }}>
        <p style={{ fontSize: "2rem", marginBottom: "1rem" }}>🎯</p>
        <h2 style={{ fontSize: "1.25rem", fontWeight: 600, marginBottom: "0.5rem" }}>Executive Command Center</h2>
        <p style={{ color: "var(--muted)", fontSize: "0.875rem" }}>Streamlit dashboard — deployment in progress. This will be available at this URL once the backend is live.</p>
      </div>
    </div>
  );
}
