"use client";

import { CROP_SUMMARIES } from "@/lib/cropData";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { useState } from "react";

export default function CropsPage() {
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState<"auc" | "ap" | "f1" | "rmse">("auc");

  const filtered = CROP_SUMMARIES
    .filter((c) => c.crop.toLowerCase().includes(search.toLowerCase()))
    .sort((a, b) => {
      if (sort === "rmse") return a.test_rmse - b.test_rmse;
      if (sort === "ap") return b.test_ap - a.test_ap;
      if (sort === "f1") return b.f1_at_opt - a.f1_at_opt;
      return b.test_auc - a.test_auc;
    });

  return (
    <div style={{ minHeight: "100vh", padding: "40px 24px", maxWidth: 1400, margin: "0 auto" }}>
      <div style={{ marginBottom: 32 }}>
        <h1 style={{ fontSize: "2.25rem", fontWeight: 800, letterSpacing: "-0.03em", marginBottom: 8 }}>
          <span className="gradient-text">Crop</span> Analysis
        </h1>
        <p style={{ color: "var(--text-secondary)", fontSize: "1rem" }}>
          Select any commodity to dive into its model performance, hyperparameters, and visualizations.
        </p>
      </div>

      {/* Controls */}
      <div style={{ display: "flex", gap: 12, marginBottom: 28, flexWrap: "wrap" }}>
        <input
          type="text"
          placeholder="Search crops..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          style={{
            padding: "10px 16px",
            borderRadius: 10,
            border: "1px solid var(--border-bright)",
            background: "var(--bg-card)",
            color: "var(--text-primary)",
            fontSize: "0.875rem",
            outline: "none",
            minWidth: 200,
            flex: "1 1 200px",
          }}
        />
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          {(["auc", "ap", "f1", "rmse"] as const).map((s) => (
            <button
              key={s}
              onClick={() => setSort(s)}
              className={`tab-button ${sort === s ? "active" : ""}`}
            >
              Sort: {s.toUpperCase()}
            </button>
          ))}
        </div>
      </div>

      {/* Grid */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(320px, 1fr))", gap: 20 }}>
        {filtered.map((crop, i) => (
          <Link key={crop.crop} href={`/crops/${encodeURIComponent(crop.crop)}`} style={{ textDecoration: "none" }}>
            <div
              className="glass-card"
              style={{
                padding: 28,
                borderTop: `3px solid ${crop.color}`,
                cursor: "pointer",
              }}
            >
              {/* Header */}
              <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 20 }}>
                <div
                  style={{
                    width: 52,
                    height: 52,
                    borderRadius: 14,
                    background: `${crop.color}22`,
                    border: `1px solid ${crop.color}44`,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontSize: "1.8rem",
                  }}
                >
                  {crop.emoji}
                </div>
                <div>
                  <h2 style={{ fontSize: "1.05rem", fontWeight: 700, color: "var(--text-primary)", margin: 0, lineHeight: 1.3 }}>
                    {crop.crop}
                  </h2>
                  <p style={{ fontSize: "0.78rem", color: "var(--text-muted)", margin: 0 }}>
                    {crop.year_range} · {crop.n_countries} countries
                  </p>
                </div>
              </div>

              {/* Metrics grid */}
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 16 }}>
                {[
                  { label: "Test AUC", value: `${(crop.test_auc * 100).toFixed(2)}%`, highlight: true },
                  { label: "Test AP", value: `${(crop.test_ap * 100).toFixed(2)}%` },
                  { label: "F1 (opt)", value: `${(crop.f1_at_opt * 100).toFixed(2)}%` },
                  { label: "MCC", value: crop.mcc_at_opt.toFixed(3) },
                  { label: "RMSE", value: crop.test_rmse.toFixed(4) },
                  { label: "MAE", value: crop.test_mae.toFixed(4) },
                ].map(({ label, value, highlight }) => (
                  <div
                    key={label}
                    style={{
                      background: "rgba(255,255,255,0.03)",
                      border: "1px solid var(--border)",
                      borderRadius: 10,
                      padding: "10px 12px",
                    }}
                  >
                    <div style={{ fontSize: "0.7rem", color: "var(--text-muted)", marginBottom: 3 }}>{label}</div>
                    <div
                      style={{
                        fontSize: "1rem",
                        fontWeight: 700,
                        color: highlight ? crop.color : "var(--text-primary)",
                      }}
                    >
                      {value}
                    </div>
                  </div>
                ))}
              </div>

              {/* Model params */}
              <div
                style={{
                  background: "rgba(255,255,255,0.02)",
                  border: "1px solid var(--border)",
                  borderRadius: 10,
                  padding: "10px 14px",
                  marginBottom: 14,
                  display: "grid",
                  gridTemplateColumns: "repeat(3, 1fr)",
                  gap: 8,
                }}
              >
                {[
                  { label: "Hidden", value: crop.best_params.hidden_dim },
                  { label: "z-dim", value: crop.best_params.z_dim },
                  { label: "GAT heads", value: crop.best_params.n_heads_gat },
                ].map(({ label, value }) => (
                  <div key={label} style={{ textAlign: "center" }}>
                    <div style={{ fontSize: "0.88rem", fontWeight: 700, color: "var(--text-secondary)" }}>{value}</div>
                    <div style={{ fontSize: "0.68rem", color: "var(--text-muted)" }}>{label}</div>
                  </div>
                ))}
              </div>

              <div style={{ display: "flex", alignItems: "center", gap: 4, color: crop.color, fontSize: "0.85rem", fontWeight: 600 }}>
                Full Analysis <ArrowRight size={14} />
              </div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
