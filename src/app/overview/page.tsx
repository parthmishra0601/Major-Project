"use client";

import { CROP_SUMMARIES, MODELS, BASELINE_COMPARISONS, CropKey } from "@/lib/cropData";
import { useState, useEffect, useRef } from "react";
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
  ScatterChart,
  Scatter,
  Cell,
  LineChart,
  Line,
  ReferenceLine,
} from "recharts";
import Link from "next/link";

const MODEL_COLORS: Record<string, string> = {
  Enhanced_IVGAE_TAMA: "#4f8ef7",
  SnapshotGNN: "#10b981",
  PlainVGAE: "#f59e0b",
  DyGCN: "#f43f5e",
  EvolveGCN: "#a78bfa",
  GCRN: "#22d3ee",
};

const MODEL_LABELS: Record<string, string> = {
  Enhanced_IVGAE_TAMA: "IV-GAE TAMA ★",
  SnapshotGNN: "SnapshotGNN",
  PlainVGAE: "PlainVGAE",
  DyGCN: "DyGCN",
  EvolveGCN: "EvolveGCN",
  GCRN: "GCRN",
};

function buildCrossModelData(metric: "auc" | "ap" | "f1_05") {
  return CROP_SUMMARIES.map((crop) => {
    const baseline = BASELINE_COMPARISONS[crop.crop as CropKey] || {};
    const row: Record<string, string | number> = {
      crop: crop.crop.split(",")[0].split("(")[0].trim(),
    };
    MODELS.forEach((m) => {
      const entry = baseline[m];
      row[m] = entry ? +((entry[metric] || 0) * 100).toFixed(1) : 0;
    });
    return row;
  });
}

function buildRadarData() {
  return CROP_SUMMARIES.map((c) => ({
    crop: c.crop.split(",")[0].split("(")[0].trim(),
    AUC: +(c.test_auc * 100).toFixed(1),
    AP: +(c.test_ap * 100).toFixed(1),
    F1: +(c.f1_at_opt * 100).toFixed(1),
    MCC: +(c.mcc_at_opt * 100).toFixed(1),
  }));
}

function buildScatterData() {
  return CROP_SUMMARIES.map((c) => ({
    name: c.crop,
    auc: +(c.test_auc * 100).toFixed(2),
    ap: +(c.test_ap * 100).toFixed(2),
    color: c.color,
    emoji: c.emoji,
  }));
}

function buildCropLinesData() {
  return CROP_SUMMARIES.map((c) => ({
    crop: c.crop.split(",")[0].split("(")[0].trim(),
    testAUC: +(c.test_auc * 100).toFixed(2),
    valAUC: +(c.val_auc * 100).toFixed(2),
    testAP: +(c.test_ap * 100).toFixed(2),
    valAP: +(c.val_ap * 100).toFixed(2),
    RMSE: +(c.test_rmse * 100).toFixed(2),
    color: c.color,
  }));
}

const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    return (
      <div style={{ background: "var(--bg-card)", border: "1px solid var(--border-bright)", borderRadius: 10, padding: "12px 16px", fontSize: "0.8rem", boxShadow: "0 8px 32px rgba(0,0,0,0.4)" }}>
        <p style={{ color: "var(--text-secondary)", marginBottom: 8, fontWeight: 700, borderBottom: "1px solid var(--border)", paddingBottom: 6 }}>{label}</p>
        {payload.map((p: any, i: number) => (
          <div key={i} style={{ color: p.color || p.fill || "var(--text-primary)", marginBottom: 4, display: "flex", justifyContent: "space-between", gap: 16 }}>
            <span>{MODEL_LABELS[p.name] || p.name}:</span>
            <strong>{typeof p.value === "number" ? `${p.value}%` : p.value}</strong>
          </div>
        ))}
      </div>
    );
  }
  return null;
};

// Animated counter hook
function useCounter(target: number, duration = 1200) {
  const [count, setCount] = useState(0);
  const ref = useRef(false);
  useEffect(() => {
    if (ref.current) return;
    ref.current = true;
    const start = performance.now();
    const animate = (now: number) => {
      const progress = Math.min((now - start) / duration, 1);
      const ease = 1 - Math.pow(1 - progress, 3);
      setCount(Math.round(ease * target * 100) / 100);
      if (progress < 1) requestAnimationFrame(animate);
    };
    requestAnimationFrame(animate);
  }, [target, duration]);
  return count;
}

function AnimatedStat({ value, label, color, suffix = "%" }: { value: number; label: string; color: string; suffix?: string }) {
  const count = useCounter(value);
  return (
    <div className="glass-card" style={{ padding: "20px 24px", textAlign: "center", borderTop: `3px solid ${color}` }}>
      <div style={{ fontSize: "2rem", fontWeight: 800, color, letterSpacing: "-0.02em" }}>
        {count.toFixed(value < 1 ? 4 : 1)}{suffix}
      </div>
      <div style={{ fontSize: "0.78rem", color: "var(--text-muted)", fontWeight: 500, marginTop: 4 }}>{label}</div>
    </div>
  );
}

const TABS = [
  { id: "summary", label: "📊 Summary" },
  { id: "auc", label: "🎯 AUC Comparison" },
  { id: "ap", label: "📈 AP Comparison" },
  { id: "radar", label: "🕸️ Radar View" },
  { id: "scatter", label: "⚡ AUC vs AP" },
  { id: "table", label: "📋 Full Table" },
];

export default function OverviewPage() {
  const [activeTab, setActiveTab] = useState("summary");
  const [selectedModels, setSelectedModels] = useState<string[]>(MODELS);
  const [highlightCrop, setHighlightCrop] = useState<string | null>(null);

  const radarData = buildRadarData();
  const aucData = buildCrossModelData("auc");
  const apData = buildCrossModelData("ap");
  const scatterData = buildScatterData();
  const lineData = buildCropLinesData();

  const avgAUC = CROP_SUMMARIES.reduce((a, b) => a + b.test_auc, 0) / CROP_SUMMARIES.length;
  const avgAP = CROP_SUMMARIES.reduce((a, b) => a + b.test_ap, 0) / CROP_SUMMARIES.length;
  const avgRMSE = CROP_SUMMARIES.reduce((a, b) => a + b.test_rmse, 0) / CROP_SUMMARIES.length;
  const avgF1 = CROP_SUMMARIES.reduce((a, b) => a + b.f1_at_opt, 0) / CROP_SUMMARIES.length;

  const toggleModel = (m: string) =>
    setSelectedModels((prev) => prev.includes(m) ? (prev.length > 1 ? prev.filter((x) => x !== m) : prev) : [...prev, m]);

  return (
    <div style={{ minHeight: "100vh", padding: "40px 24px", maxWidth: 1400, margin: "0 auto" }}>
      {/* Header */}
      <div style={{ marginBottom: 36 }}>
        <h1 style={{ fontSize: "2.25rem", fontWeight: 800, letterSpacing: "-0.03em", marginBottom: 8 }}>
          Model <span className="gradient-text">Overview</span>
        </h1>
        <p style={{ color: "var(--text-secondary)", fontSize: "1rem" }}>
          Interactive performance analysis across all 10 commodity models vs 5 temporal GNN baselines
        </p>
      </div>

      {/* Animated stats */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(180px, 1fr))", gap: 16, marginBottom: 32 }}>
        <AnimatedStat value={avgAUC * 100} label="Avg Test AUC" color="#4f8ef7" />
        <AnimatedStat value={avgAP * 100} label="Avg Test AP" color="#10b981" />
        <AnimatedStat value={avgF1 * 100} label="Avg F1 (opt)" color="#f59e0b" />
        <AnimatedStat value={avgRMSE} label="Avg RMSE" color="#f43f5e" suffix="" />
        <AnimatedStat value={49} label="Countries" color="#a78bfa" suffix="" />
        <AnimatedStat value={10} label="Commodities" color="#22d3ee" suffix="" />
      </div>

      {/* Crop Quick Cards */}
      <div style={{ display: "flex", gap: 10, overflowX: "auto", paddingBottom: 12, marginBottom: 28 }}>
        {CROP_SUMMARIES.map((c) => (
          <button
            key={c.crop}
            onClick={() => setHighlightCrop(highlightCrop === c.crop ? null : c.crop)}
            style={{
              flexShrink: 0,
              padding: "10px 16px",
              borderRadius: 12,
              border: `1px solid ${highlightCrop === c.crop ? c.color : "var(--border)"}`,
              background: highlightCrop === c.crop ? `${c.color}22` : "var(--bg-card)",
              cursor: "pointer",
              transition: "all 0.2s",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: 4,
            }}
          >
            <span style={{ fontSize: "1.4rem" }}>{c.emoji}</span>
            <span style={{ fontSize: "0.68rem", color: c.color, fontWeight: 700 }}>
              {(c.test_auc * 100).toFixed(1)}%
            </span>
            <span style={{ fontSize: "0.65rem", color: "var(--text-muted)" }}>
              {c.crop.split(",")[0].split("(")[0].trim()}
            </span>
          </button>
        ))}
      </div>

      {/* Highlighted crop detail */}
      {highlightCrop && (() => {
        const crop = CROP_SUMMARIES.find(c => c.crop === highlightCrop)!;
        return (
          <div className="glass-card" style={{ padding: "20px 24px", marginBottom: 28, borderLeft: `4px solid ${crop.color}`, display: "flex", gap: 24, flexWrap: "wrap", alignItems: "center" }}>
            <span style={{ fontSize: "2.5rem" }}>{crop.emoji}</span>
            <div style={{ flex: 1 }}>
              <h3 style={{ margin: 0, color: crop.color, fontWeight: 800 }}>{crop.crop}</h3>
              <p style={{ margin: "4px 0 0", color: "var(--text-secondary)", fontSize: "0.85rem" }}>{crop.year_range} · {crop.n_countries} countries</p>
            </div>
            {[["Test AUC", (crop.test_auc * 100).toFixed(2) + "%"], ["Test AP", (crop.test_ap * 100).toFixed(2) + "%"], ["F1 opt", (crop.f1_at_opt * 100).toFixed(2) + "%"], ["RMSE", crop.test_rmse.toFixed(4)]].map(([l, v]) => (
              <div key={l} style={{ textAlign: "center" }}>
                <div style={{ fontSize: "1.4rem", fontWeight: 800, color: crop.color }}>{v}</div>
                <div style={{ fontSize: "0.7rem", color: "var(--text-muted)" }}>{l}</div>
              </div>
            ))}
            <Link href={`/crops/${encodeURIComponent(crop.crop)}`} style={{ padding: "8px 18px", background: `${crop.color}22`, border: `1px solid ${crop.color}44`, borderRadius: 10, color: crop.color, textDecoration: "none", fontWeight: 600, fontSize: "0.85rem" }}>
              Full Analysis →
            </Link>
          </div>
        );
      })()}

      {/* Tab system */}
      <div style={{ display: "flex", gap: 8, marginBottom: 24, flexWrap: "wrap" }}>
        {TABS.map(({ id, label }) => (
          <button key={id} onClick={() => setActiveTab(id)} className={`tab-button ${activeTab === id ? "active" : ""}`}>
            {label}
          </button>
        ))}
      </div>

      {/* Model toggle (for AUC/AP tabs) */}
      {(activeTab === "auc" || activeTab === "ap") && (
        <div style={{ display: "flex", gap: 8, marginBottom: 20, flexWrap: "wrap", alignItems: "center" }}>
          <span style={{ fontSize: "0.78rem", color: "var(--text-muted)", marginRight: 4 }}>Toggle models:</span>
          {MODELS.map((m) => (
            <button
              key={m}
              onClick={() => toggleModel(m)}
              style={{
                padding: "5px 12px",
                borderRadius: 8,
                border: `1px solid ${selectedModels.includes(m) ? MODEL_COLORS[m] : "var(--border)"}`,
                background: selectedModels.includes(m) ? `${MODEL_COLORS[m]}22` : "transparent",
                color: selectedModels.includes(m) ? MODEL_COLORS[m] : "var(--text-muted)",
                cursor: "pointer",
                fontSize: "0.75rem",
                fontWeight: 600,
                transition: "all 0.2s",
              }}
            >
              {MODEL_LABELS[m]}
            </button>
          ))}
        </div>
      )}

      {/* Summary tab */}
      {activeTab === "summary" && (
        <div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(220px, 1fr))", gap: 16, marginBottom: 24 }}>
            {CROP_SUMMARIES.map((c) => (
              <Link key={c.crop} href={`/crops/${encodeURIComponent(c.crop)}`} style={{ textDecoration: "none" }}>
                <div
                  className="glass-card"
                  style={{ padding: "18px 20px", borderLeft: `3px solid ${c.color}`, cursor: "pointer" }}
                  onMouseEnter={(e) => setHighlightCrop(c.crop)}
                  onMouseLeave={() => setHighlightCrop(null)}
                >
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
                    <span style={{ fontSize: "1.5rem" }}>{c.emoji}</span>
                    <span style={{ fontSize: "1.2rem", fontWeight: 800, color: c.color }}>{(c.test_auc * 100).toFixed(1)}%</span>
                  </div>
                  <div style={{ fontSize: "0.82rem", color: "var(--text-primary)", fontWeight: 600, marginBottom: 4 }}>{c.crop}</div>
                  <div style={{ fontSize: "0.72rem", color: "var(--text-muted)" }}>AP: {(c.test_ap * 100).toFixed(1)}% · F1: {(c.f1_at_opt * 100).toFixed(1)}%</div>
                  <div className="progress-bar-container" style={{ marginTop: 10 }}>
                    <div className="progress-bar-fill" style={{ width: `${c.test_auc * 100}%`, background: `linear-gradient(90deg, ${c.color}88, ${c.color})` }} />
                  </div>
                </div>
              </Link>
            ))}
          </div>

          {/* Cross-crop line comparison */}
          <div className="glass-card" style={{ padding: 28 }}>
            <h3 style={{ fontWeight: 700, marginBottom: 20, color: "var(--text-primary)" }}>Test AUC vs Val AUC per Crop</h3>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={lineData} margin={{ left: 0, right: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                <XAxis dataKey="crop" tick={{ fill: "var(--text-muted)", fontSize: 10 }} />
                <YAxis domain={[70, 100]} tick={{ fill: "var(--text-muted)", fontSize: 10 }} unit="%" />
                <Tooltip content={<CustomTooltip />} />
                <Legend wrapperStyle={{ fontSize: "0.8rem", color: "var(--text-secondary)" }} />
                <Bar dataKey="testAUC" name="Test AUC" fill="#4f8ef7" radius={[3, 3, 0, 0]} />
                <Bar dataKey="valAUC" name="Val AUC" fill="#a78bfa" radius={[3, 3, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {/* AUC Comparison tab */}
      {activeTab === "auc" && (
        <div className="glass-card" style={{ padding: 28 }}>
          <h2 style={{ fontSize: "1.2rem", fontWeight: 700, marginBottom: 20, color: "var(--text-primary)" }}>
            Test AUC — IV-GAE TAMA vs Baselines (hover for details)
          </h2>
          <ResponsiveContainer width="100%" height={400}>
            <BarChart data={aucData} margin={{ left: 0, right: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
              <XAxis dataKey="crop" tick={{ fill: "var(--text-muted)", fontSize: 11 }} />
              <YAxis domain={[50, 100]} tick={{ fill: "var(--text-muted)", fontSize: 11 }} unit="%" />
              <Tooltip content={<CustomTooltip />} />
              <Legend wrapperStyle={{ color: "var(--text-secondary)", fontSize: "0.78rem" }} formatter={(v) => MODEL_LABELS[v] || v} />
              <ReferenceLine y={80} stroke="#4f8ef7" strokeDasharray="5 5" strokeOpacity={0.4} label={{ value: "80%", fill: "var(--text-muted)", fontSize: 10 }} />
              {MODELS.filter(m => selectedModels.includes(m)).map((m) => (
                <Bar key={m} dataKey={m} name={m} fill={MODEL_COLORS[m]} radius={[3, 3, 0, 0]} opacity={m === "Enhanced_IVGAE_TAMA" ? 1 : 0.7} />
              ))}
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}

      {/* AP Comparison tab */}
      {activeTab === "ap" && (
        <div className="glass-card" style={{ padding: 28 }}>
          <h2 style={{ fontSize: "1.2rem", fontWeight: 700, marginBottom: 20, color: "var(--text-primary)" }}>
            Average Precision — IV-GAE TAMA vs Baselines
          </h2>
          <ResponsiveContainer width="100%" height={400}>
            <BarChart data={apData} margin={{ left: 0, right: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
              <XAxis dataKey="crop" tick={{ fill: "var(--text-muted)", fontSize: 11 }} />
              <YAxis domain={[30, 90]} tick={{ fill: "var(--text-muted)", fontSize: 11 }} unit="%" />
              <Tooltip content={<CustomTooltip />} />
              <Legend wrapperStyle={{ color: "var(--text-secondary)", fontSize: "0.78rem" }} formatter={(v) => MODEL_LABELS[v] || v} />
              {MODELS.filter(m => selectedModels.includes(m)).map((m) => (
                <Bar key={m} dataKey={m} name={m} fill={MODEL_COLORS[m]} radius={[3, 3, 0, 0]} opacity={m === "Enhanced_IVGAE_TAMA" ? 1 : 0.7} />
              ))}
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}

      {/* Radar tab */}
      {activeTab === "radar" && (
        <div className="glass-card" style={{ padding: 28 }}>
          <h2 style={{ fontSize: "1.2rem", fontWeight: 700, marginBottom: 20, color: "var(--text-primary)" }}>
            Multi-Metric Radar — All Crops
          </h2>
          <ResponsiveContainer width="100%" height={420}>
            <RadarChart data={radarData} outerRadius="70%">
              <PolarGrid stroke="var(--border)" />
              <PolarAngleAxis dataKey="crop" tick={{ fill: "var(--text-muted)", fontSize: 11 }} />
              <PolarRadiusAxis domain={[0, 100]} tick={{ fill: "var(--text-muted)", fontSize: 9 }} />
              <Radar name="Test AUC" dataKey="AUC" stroke="#4f8ef7" fill="#4f8ef7" fillOpacity={0.18} strokeWidth={2} />
              <Radar name="Test AP" dataKey="AP" stroke="#10b981" fill="#10b981" fillOpacity={0.1} strokeWidth={2} />
              <Radar name="F1 (opt)" dataKey="F1" stroke="#f59e0b" fill="#f59e0b" fillOpacity={0.1} strokeWidth={2} />
              <Radar name="MCC (opt)" dataKey="MCC" stroke="#a78bfa" fill="#a78bfa" fillOpacity={0.08} strokeWidth={2} />
              <Legend wrapperStyle={{ color: "var(--text-secondary)", fontSize: "0.8rem" }} />
              <Tooltip content={<CustomTooltip />} />
            </RadarChart>
          </ResponsiveContainer>
        </div>
      )}

      {/* Scatter tab */}
      {activeTab === "scatter" && (
        <div className="glass-card" style={{ padding: 28 }}>
          <h2 style={{ fontSize: "1.2rem", fontWeight: 700, marginBottom: 20, color: "var(--text-primary)" }}>
            AUC vs Average Precision per Crop — Click to explore
          </h2>
          <ResponsiveContainer width="100%" height={380}>
            <ScatterChart margin={{ left: 0, right: 20, bottom: 20 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
              <XAxis type="number" dataKey="auc" name="AUC" domain={[75, 95]} unit="%" tick={{ fill: "var(--text-muted)", fontSize: 11 }}
                label={{ value: "Test AUC (%)", position: "insideBottom", offset: -10, fill: "var(--text-muted)", fontSize: 11 }} />
              <YAxis type="number" dataKey="ap" name="AP" domain={[50, 85]} unit="%" tick={{ fill: "var(--text-muted)", fontSize: 11 }}
                label={{ value: "Test AP (%)", angle: -90, position: "insideLeft", fill: "var(--text-muted)", fontSize: 11 }} />
              <ReferenceLine x={avgAUC * 100} stroke="#4f8ef7" strokeDasharray="4 4" strokeOpacity={0.4} label={{ value: "avg AUC", fill: "var(--text-muted)", fontSize: 9 }} />
              <ReferenceLine y={avgAP * 100} stroke="#10b981" strokeDasharray="4 4" strokeOpacity={0.4} label={{ value: "avg AP", fill: "var(--text-muted)", fontSize: 9 }} />
              <Tooltip cursor={{ strokeDasharray: "3 3" }}
                content={({ active, payload }: any) => {
                  if (active && payload?.[0]) {
                    const d = payload[0].payload;
                    return (
                      <div style={{ background: "var(--bg-card)", border: "1px solid var(--border-bright)", borderRadius: 10, padding: "10px 14px", fontSize: "0.82rem", boxShadow: "0 8px 32px rgba(0,0,0,0.4)" }}>
                        <div style={{ fontWeight: 800, color: "var(--text-primary)", marginBottom: 6 }}>{d.emoji} {d.name}</div>
                        <div style={{ color: "#4f8ef7" }}>AUC: <strong>{d.auc}%</strong></div>
                        <div style={{ color: "#10b981" }}>AP: <strong>{d.ap}%</strong></div>
                      </div>
                    );
                  }
                  return null;
                }}
              />
              <Scatter data={scatterData} name="Crops">
                {scatterData.map((entry, i) => (
                  <Cell key={i} fill={entry.color} />
                ))}
              </Scatter>
            </ScatterChart>
          </ResponsiveContainer>
          <p style={{ fontSize: "0.75rem", color: "var(--text-muted)", marginTop: 8, textAlign: "center" }}>
            Dashed lines represent cross-crop averages. Points in top-right quadrant are best-performing.
          </p>
        </div>
      )}

      {/* Table tab */}
      {activeTab === "table" && (
        <div className="glass-card" style={{ padding: 28, overflowX: "auto" }}>
          <h2 style={{ fontSize: "1.2rem", fontWeight: 700, marginBottom: 20, color: "var(--text-primary)" }}>
            Full Results — All Metrics
          </h2>
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "0.83rem" }}>
            <thead>
              <tr style={{ borderBottom: "1px solid var(--border-bright)" }}>
                {["Crop", "Val AUC", "Test AUC", "Val AP", "Test AP", "RMSE", "MAE", "F1 (opt)", "MCC (opt)", "Threshold"].map((h) => (
                  <th key={h} style={{ padding: "10px 14px", textAlign: "left", color: "var(--text-muted)", fontWeight: 600, whiteSpace: "nowrap" }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {CROP_SUMMARIES.sort((a, b) => b.test_auc - a.test_auc).map((c) => (
                <tr key={c.crop} style={{ borderBottom: "1px solid var(--border)", transition: "background 0.2s", cursor: "pointer" }}
                  onMouseEnter={(e) => { e.currentTarget.style.background = "rgba(255,255,255,0.03)"; setHighlightCrop(c.crop); }}
                  onMouseLeave={(e) => { e.currentTarget.style.background = "transparent"; setHighlightCrop(null); }}
                  onClick={() => window.location.href = `/crops/${encodeURIComponent(c.crop)}`}
                >
                  <td style={{ padding: "10px 14px", fontWeight: 600, whiteSpace: "nowrap" }}>
                    <span style={{ marginRight: 6 }}>{c.emoji}</span>
                    <span style={{ color: c.color }}>{c.crop}</span>
                  </td>
                  <td style={{ padding: "10px 14px", color: "var(--text-secondary)" }}>{(c.val_auc * 100).toFixed(2)}%</td>
                  <td style={{ padding: "10px 14px", color: "#4f8ef7", fontWeight: 700 }}>{(c.test_auc * 100).toFixed(2)}%</td>
                  <td style={{ padding: "10px 14px", color: "var(--text-secondary)" }}>{(c.val_ap * 100).toFixed(2)}%</td>
                  <td style={{ padding: "10px 14px", color: "var(--text-secondary)" }}>{(c.test_ap * 100).toFixed(2)}%</td>
                  <td style={{ padding: "10px 14px", color: "var(--text-secondary)" }}>{c.test_rmse.toFixed(4)}</td>
                  <td style={{ padding: "10px 14px", color: "var(--text-secondary)" }}>{c.test_mae.toFixed(4)}</td>
                  <td style={{ padding: "10px 14px", color: "#10b981", fontWeight: 600 }}>{(c.f1_at_opt * 100).toFixed(2)}%</td>
                  <td style={{ padding: "10px 14px", color: "var(--text-secondary)" }}>{c.mcc_at_opt.toFixed(4)}</td>
                  <td style={{ padding: "10px 14px", color: "var(--text-secondary)" }}>{c.threshold_optimised.toFixed(3)}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p style={{ fontSize: "0.75rem", color: "var(--text-muted)", marginTop: 12 }}>* Results sorted by Test AUC descending. Click any row to view full crop analysis.</p>
        </div>
      )}
    </div>
  );
}
