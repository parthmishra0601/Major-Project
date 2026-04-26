"use client";

import { CROP_SUMMARIES } from "@/lib/cropData";
import Link from "next/link";
import { ArrowRight, Zap, Globe, Database } from "lucide-react";
import { useState } from "react";

export default function CropsPage() {
  const [search, setSearch] = useState("");

  const filtered = CROP_SUMMARIES
    .filter((c) => c.crop.toLowerCase().includes(search.toLowerCase()));

  return (
    <div style={{ minHeight: "100vh", padding: "60px 24px", maxWidth: 1400, margin: "0 auto" }}>
      <div style={{ marginBottom: 48, textAlign: "center" }}>
        <div style={{ display: "inline-flex", alignItems: "center", gap: 8, background: "rgba(79,142,247,0.1)", border: "1px solid rgba(79,142,247,0.2)", borderRadius: 999, padding: "6px 16px", fontSize: "0.8rem", fontWeight: 700, color: "#4f8ef7", marginBottom: 16 }}>
            <Database size={14} /> MULTI-COMMODITY PREDICTION HUB
        </div>
        <h1 style={{ fontSize: "3rem", fontWeight: 900, letterSpacing: "-0.04em", marginBottom: 16 }}>
          Commodity <span className="gradient-text">Models</span>
        </h1>
        <p style={{ color: "var(--text-secondary)", fontSize: "1.1rem", maxWidth: 700, margin: "0 auto" }}>
          Select a commodity below to access its live temporal inference engine. 
          Our models analyze global trade dynamics across 49 countries in real-time.
        </p>
      </div>

      {/* Controls */}
      <div style={{ display: "flex", justifyContent: "center", marginBottom: 50 }}>
        <input
          type="text"
          placeholder="Search commodities (e.g. Wheat, Rice...)"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          style={{
            padding: "16px 24px",
            borderRadius: 16,
            border: "1px solid var(--border-bright)",
            background: "rgba(255,255,255,0.03)",
            color: "var(--text-primary)",
            fontSize: "1rem",
            outline: "none",
            width: "100%",
            maxWidth: 500,
            boxShadow: "0 4px 20px rgba(0,0,0,0.2)",
            transition: "all 0.3s"
          }}
          onFocus={(e) => e.target.style.borderColor = "#4f8ef7"}
          onBlur={(e) => e.target.style.borderColor = "var(--border-bright)"}
        />
      </div>

      {/* Grid */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(340px, 1fr))", gap: 24 }}>
        {filtered.map((crop, i) => (
          <Link key={crop.crop} href={`/crops/${encodeURIComponent(crop.crop)}`} style={{ textDecoration: "none" }}>
            <div
              className="glass-card"
              style={{
                padding: 32,
                borderTop: `4px solid ${crop.color}`,
                cursor: "pointer",
                transition: "all 0.3s"
              }}
              onMouseEnter={(e) => { e.currentTarget.style.transform = "translateY(-8px)"; e.currentTarget.style.background = "rgba(255,255,255,0.07)"; }}
              onMouseLeave={(e) => { e.currentTarget.style.transform = "translateY(0)"; e.currentTarget.style.background = "rgba(255,255,255,0.03)"; }}
            >
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 24 }}>
                <div
                  style={{
                    width: 64,
                    height: 64,
                    borderRadius: 18,
                    background: `${crop.color}20`,
                    border: `1px solid ${crop.color}40`,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontSize: "2.2rem",
                  }}
                >
                  {crop.emoji}
                </div>
                <div style={{ background: "rgba(16, 185, 129, 0.1)", color: "#10b981", padding: "4px 10px", borderRadius: 8, fontSize: "0.75rem", fontWeight: 800 }}>
                    READY
                </div>
              </div>

              <h2 style={{ fontSize: "1.4rem", fontWeight: 800, color: "var(--text-primary)", marginBottom: 8 }}>
                {crop.crop}
              </h2>
              
              <div style={{ display: "flex", gap: 16, marginBottom: 24 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 6, color: "var(--text-muted)", fontSize: "0.85rem" }}>
                    <Globe size={14} /> 49 Countries
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: 6, color: "var(--text-muted)", fontSize: "0.85rem" }}>
                    <Zap size={14} /> Temporal GNN
                </div>
              </div>

              <div style={{ padding: "12px 16px", background: "rgba(255,255,255,0.02)", borderRadius: 12, border: "1px solid var(--border)", marginBottom: 24 }}>
                  <p style={{ fontSize: "0.82rem", color: "var(--text-secondary)", lineHeight: 1.5, margin: 0 }}>
                    Proprietary IVGAE model predicting bilateral link probability and estimated trade volume.
                  </p>
              </div>

              <div style={{ display: "flex", alignItems: "center", gap: 8, color: crop.color, fontSize: "0.95rem", fontWeight: 800 }}>
                Launch Console <ArrowRight size={18} />
              </div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
