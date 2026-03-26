"use client";

import Link from "next/link";
import { CROP_SUMMARIES } from "@/lib/cropData";
import { ArrowRight, Globe, Network, TrendingUp, Layers, Brain, Zap } from "lucide-react";
import { useState, useEffect, useRef } from "react";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from "recharts";

function avg(arr: number[]) {
  return arr.reduce((a, b) => a + b, 0) / arr.length;
}

const avgAUC = avg(CROP_SUMMARIES.map((c) => c.test_auc));
const avgAP = avg(CROP_SUMMARIES.map((c) => c.test_ap));
const avgRMSE = avg(CROP_SUMMARIES.map((c) => c.test_rmse));

// Animated counter
function AnimatedNumber({ value, duration = 1400, decimals = 1, suffix = "" }: { value: number; duration?: number; decimals?: number; suffix?: string }) {
  const [display, setDisplay] = useState(0);
  const started = useRef(false);
  useEffect(() => {
    if (started.current) return;
    started.current = true;
    const start = performance.now();
    const tick = (now: number) => {
      const p = Math.min((now - start) / duration, 1);
      const ease = 1 - Math.pow(1 - p, 4);
      setDisplay(ease * value);
      if (p < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }, [value, duration]);
  return <>{display.toFixed(decimals)}{suffix}</>;
}

const STATS = [
  { label: "Avg Test AUC", value: avgAUC * 100, suffix: "%", decimals: 1, icon: TrendingUp, color: "#4f8ef7" },
  { label: "Avg Test AP", value: avgAP * 100, suffix: "%", decimals: 1, icon: Layers, color: "#10b981" },
  { label: "Avg RMSE", value: avgRMSE, suffix: "", decimals: 4, icon: Network, color: "#f59e0b" },
  { label: "Countries", value: 49, suffix: "", decimals: 0, icon: Globe, color: "#a78bfa" },
  { label: "Commodities", value: 10, suffix: "", decimals: 0, icon: Brain, color: "#f43f5e" },
  { label: "Years of Data", value: 28, suffix: "", decimals: 0, icon: Zap, color: "#22d3ee" },
];

export default function HomePage() {
  const [hoveredCrop, setHoveredCrop] = useState<string | null>(null);
  const [selectedMetric, setSelectedMetric] = useState<"test_auc" | "test_ap" | "f1_at_opt" | "test_rmse">("test_auc");
  const [animKey, setAnimKey] = useState(0);

  useEffect(() => {
    setAnimKey((k) => k + 1);
  }, []);

  const chartData = CROP_SUMMARIES.map((c) => ({
    name: c.crop.split(",")[0].split("(")[0].trim(),
    fullName: c.crop,
    value: +(c[selectedMetric] * (selectedMetric !== "test_rmse" ? 100 : 1)).toFixed(3),
    color: c.color,
    emoji: c.emoji,
  }));

  const metricLabel: Record<string, string> = {
    test_auc: "Test AUC (%)",
    test_ap: "Test AP (%)",
    f1_at_opt: "F1 Score (opt) (%)",
    test_rmse: "RMSE",
  };

  return (
    <div style={{ minHeight: "100vh" }}>
      {/* Hero */}
      <section
        className="hero-grid"
        style={{ padding: "80px 24px 70px", textAlign: "center", position: "relative", overflow: "hidden" }}
      >
        {/* Floating glow orbs */}
        <div style={{ position: "absolute", top: "20%", left: "10%", width: 300, height: 300, borderRadius: "50%", background: "radial-gradient(circle, rgba(79,142,247,0.08) 0%, transparent 70%)", pointerEvents: "none" }} />
        <div style={{ position: "absolute", bottom: "10%", right: "8%", width: 250, height: 250, borderRadius: "50%", background: "radial-gradient(circle, rgba(124,58,237,0.07) 0%, transparent 70%)", pointerEvents: "none" }} />

        <div style={{ maxWidth: 900, margin: "0 auto", position: "relative", zIndex: 1 }}>
          {/* Badge */}
          <div style={{ display: "inline-flex", alignItems: "center", gap: 8, background: "rgba(79,142,247,0.1)", border: "1px solid rgba(79,142,247,0.25)", borderRadius: 999, padding: "6px 18px", fontSize: "0.8rem", fontWeight: 600, color: "var(--accent-primary)", marginBottom: 28, letterSpacing: "0.06em" }}>
            🧬 Temporal Graph Neural Network · IV-GAE + TAMA
          </div>

          <h1 style={{ fontSize: "clamp(2.8rem, 7vw, 4.5rem)", fontWeight: 900, lineHeight: 1.05, letterSpacing: "-0.04em", marginBottom: 24 }}>
            <span className="gradient-text">AgriGraph</span>
            <br />
            <span style={{ color: "var(--text-primary)" }}>Food Trade Prediction</span>
          </h1>

          <p style={{ fontSize: "clamp(0.95rem, 2vw, 1.15rem)", color: "var(--text-secondary)", lineHeight: 1.8, marginBottom: 44, maxWidth: 680, margin: "0 auto 44px" }}>
            An AI-powered platform predicting bilateral food trade links across{" "}
            <strong style={{ color: "var(--text-primary)" }}>49 countries</strong> and{" "}
            <strong style={{ color: "var(--text-primary)" }}>10 commodities</strong> using{" "}
            <strong style={{ color: "#4f8ef7" }}>Inductive Variational Graph Autoencoder</strong> with Temporal Attention (1995–2022).
          </p>

          <div style={{ display: "flex", gap: 14, justifyContent: "center", flexWrap: "wrap" }}>
            <Link href="/overview" style={{ display: "inline-flex", alignItems: "center", gap: 8, background: "linear-gradient(135deg, #4f8ef7, #7c3aed)", color: "white", padding: "13px 30px", borderRadius: 14, textDecoration: "none", fontWeight: 700, fontSize: "0.95rem", boxShadow: "0 4px 28px rgba(79,142,247,0.4)", transition: "transform 0.2s, box-shadow 0.2s" }}
              onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.transform = "translateY(-2px)"; (e.currentTarget as HTMLElement).style.boxShadow = "0 8px 36px rgba(79,142,247,0.5)"; }}
              onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.transform = "translateY(0)"; (e.currentTarget as HTMLElement).style.boxShadow = "0 4px 28px rgba(79,142,247,0.4)"; }}
            >
              📊 Explore Dashboard <ArrowRight size={16} />
            </Link>
            <Link href="/crops" style={{ display: "inline-flex", alignItems: "center", gap: 8, background: "rgba(255,255,255,0.05)", border: "1px solid var(--border-bright)", color: "var(--text-primary)", padding: "13px 30px", borderRadius: 14, textDecoration: "none", fontWeight: 600, fontSize: "0.95rem", transition: "all 0.2s" }}
              onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.background = "rgba(255,255,255,0.09)"; }}
              onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.background = "rgba(255,255,255,0.05)"; }}
            >
              🌾 Browse Crops <ArrowRight size={16} />
            </Link>
            <Link href="/model" style={{ display: "inline-flex", alignItems: "center", gap: 8, background: "rgba(124,58,237,0.12)", border: "1px solid rgba(124,58,237,0.3)", color: "#a78bfa", padding: "13px 30px", borderRadius: 14, textDecoration: "none", fontWeight: 600, fontSize: "0.95rem", transition: "all 0.2s" }}
              onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.background = "rgba(124,58,237,0.2)"; }}
              onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.background = "rgba(124,58,237,0.12)"; }}
            >
              🧠 Architecture <ArrowRight size={16} />
            </Link>
          </div>
        </div>
      </section>

      {/* Animated Stats */}
      <section style={{ padding: "0 24px 56px", maxWidth: 1400, margin: "0 auto" }}>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: 16, marginTop: -24 }}>
          {STATS.map((stat) => {
            const Icon = stat.icon;
            return (
              <div key={stat.label} className="glass-card" style={{ padding: "22px 24px", textAlign: "center", borderTop: `3px solid ${stat.color}` }}>
                <Icon size={18} color={stat.color} style={{ margin: "0 auto 10px" }} />
                <div style={{ fontSize: "1.8rem", fontWeight: 900, color: stat.color, letterSpacing: "-0.03em" }}>
                  <AnimatedNumber key={animKey} value={stat.value} decimals={stat.decimals} suffix={stat.suffix} />
                </div>
                <div style={{ fontSize: "0.78rem", color: "var(--text-muted)", fontWeight: 500, marginTop: 4 }}>{stat.label}</div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Interactive Chart Section */}
      <section style={{ padding: "0 24px 56px", maxWidth: 1400, margin: "0 auto" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", marginBottom: 20, flexWrap: "wrap", gap: 12 }}>
          <div>
            <h2 style={{ fontSize: "1.5rem", fontWeight: 800, letterSpacing: "-0.02em", marginBottom: 4 }}>
              Live Performance <span className="gradient-text">Explorer</span>
            </h2>
            <p style={{ color: "var(--text-secondary)", fontSize: "0.85rem" }}>Click a metric to update the chart in real-time</p>
          </div>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            {(["test_auc", "test_ap", "f1_at_opt", "test_rmse"] as const).map((m) => (
              <button
                key={m}
                onClick={() => setSelectedMetric(m)}
                className={`tab-button ${selectedMetric === m ? "active" : ""}`}
                style={{ fontSize: "0.78rem" }}
              >
                {m === "test_auc" ? "AUC" : m === "test_ap" ? "AP" : m === "f1_at_opt" ? "F1" : "RMSE"}
              </button>
            ))}
          </div>
        </div>

        <div className="glass-card" style={{ padding: "28px 24px" }}>
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={chartData} margin={{ top: 0, right: 0, left: -10, bottom: 0 }}
              onMouseMove={(state: any) => {
                if (state.activePayload?.[0]) setHoveredCrop(state.activePayload[0].payload.fullName);
              }}
              onMouseLeave={() => setHoveredCrop(null)}
            >
              <XAxis dataKey="name" tick={{ fill: "var(--text-muted)", fontSize: 10 }} />
              <YAxis tick={{ fill: "var(--text-muted)", fontSize: 10 }} unit={selectedMetric !== "test_rmse" ? "%" : ""} domain={selectedMetric === "test_rmse" ? [0, 0.35] : [50, 100]} />
              <Tooltip
                content={({ active, payload }: any) => {
                  if (active && payload?.[0]) {
                    const d = payload[0].payload;
                    return (
                      <div style={{ background: "var(--bg-card)", border: "1px solid var(--border-bright)", borderRadius: 10, padding: "10px 14px", fontSize: "0.82rem", boxShadow: "0 8px 32px rgba(0,0,0,0.4)" }}>
                        <div style={{ fontWeight: 800, color: "var(--text-primary)", marginBottom: 4 }}>{d.emoji} {d.fullName}</div>
                        <div style={{ color: d.color, fontWeight: 700 }}>{metricLabel[selectedMetric]}: {d.value}</div>
                      </div>
                    );
                  }
                  return null;
                }}
              />
              <Bar dataKey="value" radius={[6, 6, 0, 0]}>
                {chartData.map((entry, i) => (
                  <Cell
                    key={i}
                    fill={entry.color}
                    opacity={hoveredCrop === null ? 1 : hoveredCrop === entry.fullName ? 1 : 0.35}
                  />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
          <p style={{ textAlign: "center", fontSize: "0.75rem", color: "var(--text-muted)", marginTop: 8 }}>
            Showing <strong style={{ color: "var(--text-secondary)" }}>{metricLabel[selectedMetric]}</strong> for all 10 crop models · Hover bars for details
          </p>
        </div>
      </section>

      {/* Crop Cards Grid */}
      <section style={{ padding: "0 24px 80px", maxWidth: 1400, margin: "0 auto" }}>
        <h2 style={{ fontSize: "1.5rem", fontWeight: 800, letterSpacing: "-0.02em", marginBottom: 8 }}>
          10 Commodity <span className="gradient-text">Models</span>
        </h2>
        <p style={{ color: "var(--text-secondary)", marginBottom: 32, fontSize: "0.9rem" }}>
          Each model trained independently with Optuna HPO · 200 epochs · Window size 4 · 49 countries
        </p>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(290px, 1fr))", gap: 18 }}>
          {CROP_SUMMARIES.map((crop, i) => (
            <Link key={crop.crop} href={`/crops/${encodeURIComponent(crop.crop)}`} style={{ textDecoration: "none" }}>
              <div
                className="glass-card"
                style={{ padding: 24, cursor: "pointer", borderTop: `3px solid ${crop.color}`, animationDelay: `${i * 0.04}s` }}
                onMouseEnter={(e) => { setHoveredCrop(crop.crop); }}
                onMouseLeave={() => setHoveredCrop(null)}
              >
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 16 }}>
                  <div>
                    <span style={{ fontSize: "2rem" }}>{crop.emoji}</span>
                    <h3 style={{ fontSize: "1rem", fontWeight: 700, color: "var(--text-primary)", marginTop: 6, marginBottom: 0 }}>
                      {crop.crop}
                    </h3>
                  </div>
                  <div style={{ background: `${crop.color}22`, border: `1px solid ${crop.color}44`, borderRadius: 8, padding: "4px 10px", fontSize: "0.85rem", fontWeight: 800, color: crop.color }}>
                    {(crop.test_auc * 100).toFixed(1)}%
                  </div>
                </div>

                {/* Mini metric bars */}
                {[
                  { label: "Test AUC", value: crop.test_auc },
                  { label: "Test AP", value: crop.test_ap },
                  { label: "F1 (opt)", value: crop.f1_at_opt },
                ].map(({ label, value }) => (
                  <div key={label} style={{ marginBottom: 10 }}>
                    <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.75rem", color: "var(--text-muted)", marginBottom: 4 }}>
                      <span>{label}</span>
                      <span style={{ fontWeight: 700, color: "var(--text-secondary)" }}>{(value * 100).toFixed(1)}%</span>
                    </div>
                    <div className="progress-bar-container">
                      <div className="progress-bar-fill" style={{ width: `${value * 100}%`, background: `linear-gradient(90deg, ${crop.color}80, ${crop.color})` }} />
                    </div>
                  </div>
                ))}

                {/* Tags */}
                <div style={{ marginTop: 14, display: "flex", gap: 6, flexWrap: "wrap" }}>
                  {[`RMSE ${crop.test_rmse.toFixed(3)}`, `MCC ${crop.mcc_at_opt.toFixed(3)}`, crop.year_range].map((tag) => (
                    <span key={tag} style={{ background: "rgba(255,255,255,0.04)", border: "1px solid var(--border)", borderRadius: 6, padding: "3px 8px", fontSize: "0.7rem", color: "var(--text-muted)" }}>
                      {tag}
                    </span>
                  ))}
                </div>

                <div style={{ marginTop: 14, display: "flex", alignItems: "center", gap: 4, color: crop.color, fontSize: "0.82rem", fontWeight: 700 }}>
                  View Full Analysis <ArrowRight size={13} />
                </div>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Bottom CTA strip */}
      <section style={{ padding: "56px 24px", background: "var(--bg-secondary)", borderTop: "1px solid var(--border)" }}>
        <div style={{ maxWidth: 1000, margin: "0 auto", display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: 24 }}>
          {[
            { href: "/overview", emoji: "📊", title: "Full Overview", desc: "Radar charts, scatter plots, and cross-model comparison across all 10 commodities.", color: "#4f8ef7" },
            { href: "/crops", emoji: "🌾", title: "Crop Analysis", desc: "Deep-dive into each commodity's metrics, baseline comparison, visualizations, and hyperparameters.", color: "#10b981" },
            { href: "/model", emoji: "🧠", title: "Architecture", desc: "Understand the IV-GAE + TAMA pipeline from data ingestion through the variational decoder.", color: "#a78bfa" },
          ].map(({ href, emoji, title, desc, color }) => (
            <Link key={href} href={href} style={{ textDecoration: "none" }}>
              <div className="glass-card" style={{ padding: "28px 24px", borderTop: `3px solid ${color}`, cursor: "pointer" }}>
                <span style={{ fontSize: "2rem" }}>{emoji}</span>
                <h3 style={{ margin: "12px 0 8px", fontWeight: 700, color: "var(--text-primary)" }}>{title}</h3>
                <p style={{ color: "var(--text-secondary)", fontSize: "0.875rem", lineHeight: 1.6, margin: 0 }}>{desc}</p>
                <div style={{ marginTop: 16, color, fontWeight: 700, fontSize: "0.85rem", display: "flex", alignItems: "center", gap: 4 }}>
                  Explore <ArrowRight size={14} />
                </div>
              </div>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
