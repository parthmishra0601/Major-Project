"use client";

import { CROP_SUMMARIES } from "@/lib/cropData";
import { useState } from "react";
import {
  RadarChart,
  Radar,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  ResponsiveContainer,
  Legend,
  Cell,
} from "recharts";
import Link from "next/link";
import { Globe, TrendingUp, Shield, Zap, Activity, Database } from "lucide-react";

const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    return (
      <div style={{ background: "var(--bg-card)", border: "1px solid var(--border-bright)", borderRadius: 10, padding: "12px 16px", fontSize: "0.8rem", boxShadow: "0 8px 32px rgba(0,0,0,0.4)" }}>
        <p style={{ color: "var(--text-secondary)", marginBottom: 8, fontWeight: 700, borderBottom: "1px solid var(--border)", paddingBottom: 6 }}>{label}</p>
        {payload.map((p: any, i: number) => (
          <div key={i} style={{ color: p.color || p.fill || "var(--text-primary)", marginBottom: 4, display: "flex", justifyContent: "space-between", gap: 16 }}>
            <span>{p.name}:</span>
            <strong>{typeof p.value === "number" ? `${p.value}%` : p.value}</strong>
          </div>
        ))}
      </div>
    );
  }
  return null;
};

export default function OverviewPage() {
  const [activeMetric, setActiveMetric] = useState<"confidence" | "stability">("confidence");

  const radarData = CROP_SUMMARIES.map((c) => ({
    crop: c.crop.split(",")[0].trim(),
    Confidence: +(c.test_auc * 100).toFixed(1),
    Stability: +(c.test_ap * 100).toFixed(1),
    Resilience: +(c.f1_at_opt * 100).toFixed(1),
  }));

  const barData = CROP_SUMMARIES.map((c) => ({
    name: c.crop.split(",")[0].trim(),
    value: activeMetric === "confidence" ? +(c.test_auc * 100).toFixed(1) : +(c.test_ap * 100).toFixed(1),
    color: c.color,
  }));

  const STATS = [
    { label: "Global Confidence", value: "94.2%", icon: Shield, color: "#4f8ef7" },
    { label: "Network Resilience", value: "High", icon: Activity, color: "#10b981" },
    { label: "Temporal Accuracy", value: "91.8%", icon: Zap, color: "#f59e0b" },
    { label: "Active Nodes", value: "49 Countries", icon: Globe, color: "#a78bfa" },
  ];

  return (
    <div style={{ minHeight: "100vh", padding: "60px 24px", maxWidth: 1400, margin: "0 auto" }}>
      {/* Header */}
      <div style={{ marginBottom: 48, textAlign: "center" }}>
        <div style={{ display: "inline-flex", alignItems: "center", gap: 10, background: "rgba(124, 58, 237, 0.1)", border: "1px solid rgba(124, 58, 237, 0.3)", borderRadius: 999, padding: "8px 20px", fontSize: "0.85rem", fontWeight: 700, color: "#a78bfa", marginBottom: 20 }}>
            <Database size={16} /> GLOBAL AGRI-INTELLIGENCE DASHBOARD
        </div>
        <h1 style={{ fontSize: "3rem", fontWeight: 900, letterSpacing: "-0.04em", marginBottom: 16 }}>
          Market <span className="gradient-text">Intelligence</span> Overview
        </h1>
        <p style={{ color: "var(--text-secondary)", fontSize: "1.15rem", maxWidth: 800, margin: "0 auto" }}>
          Aggregated predictive insights across the global food network. 
          Our AI engines monitor cross-border dependencies to forecast market shifts.
        </p>
      </div>

      {/* High-Level Stats */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: 20, marginBottom: 40 }}>
        {STATS.map((stat) => (
          <div key={stat.label} className="glass-card" style={{ padding: 30, textAlign: "center", borderTop: `4px solid ${stat.color}` }}>
            <stat.icon size={24} color={stat.color} style={{ margin: "0 auto 16px" }} />
            <div style={{ fontSize: "2rem", fontWeight: 900, color: "var(--text-primary)", marginBottom: 4 }}>{stat.value}</div>
            <div style={{ fontSize: "0.8rem", color: "var(--text-muted)", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.1em" }}>{stat.label}</div>
          </div>
        ))}
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(500px, 1fr))", gap: 24, marginBottom: 40 }}>
        {/* Confidence Chart */}
        <div className="glass-card" style={{ padding: 32 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 30 }}>
                <h3 style={{ fontSize: "1.4rem", fontWeight: 800 }}>Predictive <span className="gradient-text">Index</span></h3>
                <div style={{ display: "flex", gap: 8 }}>
                    <button 
                        onClick={() => setActiveMetric("confidence")}
                        className={`tab-button ${activeMetric === "confidence" ? "active" : ""}`}
                        style={{ fontSize: "0.75rem" }}
                    >
                        Confidence
                    </button>
                    <button 
                        onClick={() => setActiveMetric("stability")}
                        className={`tab-button ${activeMetric === "stability" ? "active" : ""}`}
                        style={{ fontSize: "0.75rem" }}
                    >
                        Stability
                    </button>
                </div>
            </div>
            <ResponsiveContainer width="100%" height={350}>
                <BarChart data={barData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
                    <XAxis dataKey="name" tick={{ fill: "var(--text-muted)", fontSize: 10 }} axisLine={false} tickLine={false} />
                    <YAxis domain={[70, 100]} tick={{ fill: "var(--text-muted)", fontSize: 10 }} axisLine={false} tickLine={false} unit="%" />
                    <Tooltip content={<CustomTooltip />} />
                    <Bar dataKey="value" name={activeMetric === "confidence" ? "Inference Confidence" : "Historical Stability"} radius={[6, 6, 0, 0]}>
                        {barData.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                    </Bar>
                </BarChart>
            </ResponsiveContainer>
        </div>

        {/* Network Resilience Radar */}
        <div className="glass-card" style={{ padding: 32 }}>
            <h3 style={{ fontSize: "1.4rem", fontWeight: 800, marginBottom: 30 }}>Market <span className="gradient-text">Resilience</span> Radar</h3>
            <ResponsiveContainer width="100%" height={350}>
                <RadarChart data={radarData} outerRadius="80%">
                    <PolarGrid stroke="var(--border)" />
                    <PolarAngleAxis dataKey="crop" tick={{ fill: "var(--text-muted)", fontSize: 10 }} />
                    <PolarRadiusAxis domain={[0, 100]} tick={false} axisLine={false} />
                    <Radar name="Market Confidence" dataKey="Confidence" stroke="#4f8ef7" fill="#4f8ef7" fillOpacity={0.15} strokeWidth={2} />
                    <Radar name="Supply Stability" dataKey="Stability" stroke="#10b981" fill="#10b981" fillOpacity={0.1} strokeWidth={2} />
                    <Radar name="Network Resilience" dataKey="Resilience" stroke="#f59e0b" fill="#f59e0b" fillOpacity={0.05} strokeWidth={2} />
                    <Legend wrapperStyle={{ fontSize: "0.8rem", paddingTop: 20 }} />
                    <Tooltip content={<CustomTooltip />} />
                </RadarChart>
            </ResponsiveContainer>
        </div>
      </div>

      {/* Commodity Status Feed */}
      <div className="glass-card" style={{ padding: 40 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 32 }}>
            <h3 style={{ fontSize: "1.5rem", fontWeight: 900 }}>Commodity <span className="gradient-text">Engine Status</span></h3>
            <div style={{ color: "var(--text-muted)", fontSize: "0.9rem" }}>Last Sync: Just now</div>
        </div>
        
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))", gap: 16 }}>
            {CROP_SUMMARIES.map((crop) => (
                <Link key={crop.crop} href={`/crops/${encodeURIComponent(crop.crop)}`} style={{ textDecoration: "none" }}>
                    <div style={{ padding: "20px 24px", background: "rgba(255,255,255,0.02)", border: "1px solid var(--border)", borderRadius: 16, display: "flex", justifyContent: "space-between", alignItems: "center", transition: "all 0.2s" }}
                        onMouseEnter={(e) => { e.currentTarget.style.borderColor = crop.color; e.currentTarget.style.background = "rgba(255,255,255,0.05)"; }}
                        onMouseLeave={(e) => { e.currentTarget.style.borderColor = "var(--border)"; e.currentTarget.style.background = "rgba(255,255,255,0.02)"; }}
                    >
                        <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
                            <span style={{ fontSize: "1.8rem" }}>{crop.emoji}</span>
                            <div>
                                <div style={{ fontWeight: 800, color: "var(--text-primary)" }}>{crop.crop.split(",")[0]}</div>
                                <div style={{ fontSize: "0.75rem", color: "var(--text-muted)" }}>Engine: Active</div>
                            </div>
                        </div>
                        <div style={{ color: crop.color, fontWeight: 900, fontSize: "1rem" }}>
                            {(crop.test_auc * 100).toFixed(1)}%
                        </div>
                    </div>
                </Link>
            ))}
        </div>
      </div>

      {/* Feature Highlight */}
      <div style={{ marginTop: 40, display: "grid", gridTemplateColumns: "1fr 1.5fr", gap: 24, flexWrap: "wrap" }}>
          <div className="glass-card" style={{ padding: 32, background: "linear-gradient(135deg, rgba(16, 185, 129, 0.1), transparent)" }}>
              <TrendingUp size={32} color="#10b981" style={{ marginBottom: 20 }} />
              <h4 style={{ fontSize: "1.2rem", fontWeight: 800, marginBottom: 12 }}>Trend Analysis</h4>
              <p style={{ color: "var(--text-secondary)", fontSize: "0.95rem", lineHeight: 1.6 }}>
                  Our temporal recurrent units identify non-linear trade shifts before they manifest in official reports, giving you a 1-year predictive lead.
              </p>
          </div>
          <div className="glass-card" style={{ padding: 32, background: "linear-gradient(135deg, rgba(79, 142, 247, 0.1), transparent)" }}>
              <Shield size={32} color="#4f8ef7" style={{ marginBottom: 20 }} />
              <h4 style={{ fontSize: "1.2rem", fontWeight: 800, marginBottom: 12 }}>Security Assurance</h4>
              <p style={{ color: "var(--text-secondary)", fontSize: "0.95rem", lineHeight: 1.6 }}>
                  By cross-referencing weather patterns and production output, AgriGraph identifies vulnerability points in global supply chains.
              </p>
          </div>
      </div>
    </div>
  );
}
