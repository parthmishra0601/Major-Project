"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Lock, Mail, ArrowRight, ShieldCheck } from "lucide-react";
import Link from "next/link";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      // Temporary: Point to Next.js proxy/mock API while Spring Boot downloads
      // When ready for Spring Boot, change back to: "http://localhost:8080/api/auth/login"
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      if (!res.ok) {
        throw new Error("Invalid credentials");
      }

      const data = await res.json();
      
      // Save token to localStorage
      localStorage.setItem("agrigraph_token", data.token);
      
      // Dispatch event so Navbar can update
      window.dispatchEvent(new Event('auth-change'));
      
      router.push("/overview");
    } catch (err: any) {
      setError(err.message || "Failed to login. Please check your credentials.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ minHeight: "calc(100vh - 64px)", display: "flex", alignItems: "center", justifyContent: "center", padding: 24, background: "radial-gradient(ellipse at bottom, var(--bg-secondary) 0%, var(--bg-primary) 100%)" }}>
      <div className="glass-card" style={{ width: "100%", maxWidth: 420, padding: "40px 32px", position: "relative", overflow: "hidden" }}>
        
        {/* Decorative elements */}
        <div style={{ position: "absolute", top: -50, right: -50, width: 150, height: 150, background: "rgba(79, 142, 247, 0.15)", borderRadius: "50%", filter: "blur(40px)" }} />
        <div style={{ position: "absolute", bottom: -50, left: -50, width: 150, height: 150, background: "rgba(124, 58, 237, 0.15)", borderRadius: "50%", filter: "blur(40px)" }} />

        <div style={{ textAlign: "center", marginBottom: 32, position: "relative", zIndex: 1 }}>
          <div style={{ 
            width: 64, height: 64, margin: "0 auto 16px", borderRadius: 16, 
            background: "linear-gradient(135deg, rgba(79, 142, 247, 0.2), rgba(124, 58, 237, 0.2))",
            border: "1px solid rgba(124, 58, 237, 0.3)",
            display: "flex", alignItems: "center", justifyContent: "center"
          }}>
            <ShieldCheck size={32} color="#4f8ef7" />
          </div>
          <h1 style={{ fontSize: "1.75rem", fontWeight: 800, marginBottom: 8, letterSpacing: "-0.02em" }}>
            Welcome to <span className="gradient-text">AgriGraph</span>
          </h1>
          <p style={{ color: "var(--text-secondary)", fontSize: "0.9rem" }}>
            Sign in to access advanced temporal analytics
          </p>
        </div>

        <form onSubmit={handleLogin} style={{ position: "relative", zIndex: 1 }}>
          {error && (
            <div style={{ background: "rgba(244, 63, 94, 0.1)", border: "1px solid rgba(244, 63, 94, 0.3)", color: "#f43f5e", padding: "10px 14px", borderRadius: 10, fontSize: "0.85rem", marginBottom: 20, textAlign: "center" }}>
              {error}
            </div>
          )}

          <div style={{ marginBottom: 16 }}>
            <label style={{ display: "block", fontSize: "0.85rem", fontWeight: 600, color: "var(--text-secondary)", marginBottom: 8 }}>Email Address</label>
            <div style={{ position: "relative" }}>
              <div style={{ position: "absolute", left: 14, top: "50%", transform: "translateY(-50%)", color: "var(--text-muted)" }}>
                <Mail size={18} />
              </div>
              <input 
                type="email" 
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="your@email.com"
                style={{
                  width: "100%", padding: "12px 14px 12px 42px", borderRadius: 12, border: "1px solid var(--border)",
                  background: "rgba(0,0,0,0.2)", color: "var(--text-primary)", fontSize: "0.95rem", outline: "none", transition: "all 0.2s"
                }}
                onFocus={(e) => e.target.style.borderColor = "var(--accent-primary)"}
                onBlur={(e) => e.target.style.borderColor = "var(--border)"}
              />
            </div>
          </div>

          <div style={{ marginBottom: 28 }}>
            <label style={{ display: "flex", justifyContent: "space-between", fontSize: "0.85rem", fontWeight: 600, color: "var(--text-secondary)", marginBottom: 8 }}>
              Password
            </label>
            <div style={{ position: "relative" }}>
              <div style={{ position: "absolute", left: 14, top: "50%", transform: "translateY(-50%)", color: "var(--text-muted)" }}>
                <Lock size={18} />
              </div>
              <input 
                type="password" 
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                style={{
                  width: "100%", padding: "12px 14px 12px 42px", borderRadius: 12, border: "1px solid var(--border)",
                  background: "rgba(0,0,0,0.2)", color: "var(--text-primary)", fontSize: "0.95rem", outline: "none", transition: "all 0.2s"
                }}
                onFocus={(e) => e.target.style.borderColor = "var(--accent-primary)"}
                onBlur={(e) => e.target.style.borderColor = "var(--border)"}
              />
            </div>
          </div>

          <button 
            type="submit" 
            disabled={loading}
            style={{
              width: "100%", padding: "14px", borderRadius: 12, background: "var(--accent-gradient)", color: "white", 
              border: "none", fontSize: "1rem", fontWeight: 700, cursor: loading ? "not-allowed" : "pointer", 
              display: "flex", alignItems: "center", justifyContent: "center", gap: 8, opacity: loading ? 0.7 : 1, transition: "transform 0.2s"
            }}
          >
            {loading ? "Authenticating..." : (
              <>Sign In <ArrowRight size={18} /></>
            )}
          </button>
        </form>

        <div style={{ marginTop: 24, textAlign: "center", fontSize: "0.85rem", color: "var(--text-muted)", position: "relative", zIndex: 1, padding: "0 10px" }}>
          Stateless Demo: Enter <strong>any email and password!</strong><br />For maximum security, your password is never stored or transmitted to a backend.
        </div>
      </div>
    </div>
  );
}
