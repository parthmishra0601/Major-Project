"use client";

import { useState } from "react";
import Link from "next/link";
import { getTradePrediction } from "@/lib/api";
import { CROP_SUMMARIES } from "@/lib/cropData";
import { 
  Shield, 
  Zap, 
  Globe, 
  TrendingUp, 
  Activity, 
  Cpu,
  ArrowRight,
  Database,
  Lock,
  Play,
  RefreshCw,
  Layers,
  GitBranch,
  BarChart3
} from "lucide-react";

export default function HomePage() {
  const [quickCrop, setQuickCrop] = useState(CROP_SUMMARIES[0].crop);
  const [quickYear, setQuickYear] = useState(2023);
  const [quickResult, setQuickResult] = useState<{ prob: number; volume: number } | null>(null);
  const [quickLoading, setQuickLoading] = useState(false);
  const [quickError, setQuickError] = useState<string | null>(null);

  const handleQuickPredict = async () => {
    setQuickLoading(true);
    setQuickError(null);
    setQuickResult(null);
    try {
      const res = await getTradePrediction(quickYear, quickCrop);
      setQuickResult({
        prob: res.prediction.link_probability,
        volume: res.prediction.trade_volume,
      });
    } catch (err: any) {
      setQuickError(err.message || "Prediction failed");
    } finally {
      setQuickLoading(false);
    }
  };

  return (
    <div style={{ position: "relative", minHeight: "100vh" }}>
      
      {/* Hero Section */}
      <section style={{ padding: "120px 24px 80px", maxWidth: 1400, margin: "0 auto", textAlign: "center" }}>
        <div style={{ display: "inline-flex", alignItems: "center", gap: 10, background: "rgba(79, 142, 247, 0.1)", border: "1px solid rgba(79, 142, 247, 0.3)", borderRadius: 999, padding: "8px 24px", fontSize: "0.85rem", fontWeight: 700, color: "#4f8ef7", marginBottom: 32 }} className="pulse">
          <Cpu size={16} /> AGRI-INTELLIGENCE ENGINE V2.4 ONLINE
        </div>
        
        <h1 style={{ fontSize: "clamp(2.5rem, 8vw, 5rem)", fontWeight: 950, lineHeight: 1, letterSpacing: "-0.04em", marginBottom: 28 }}>
          Predicting the Future of <br/>
          <span className="accent-text">Global Food Trade</span>
        </h1>
        
        <p style={{ fontSize: "clamp(1.1rem, 2vw, 1.35rem)", color: "var(--text-secondary)", maxWidth: 850, margin: "0 auto 48px", lineHeight: 1.6 }}>
          Harnessing Inductive Temporal Graph Neural Networks to forecast commodity shifts, 
          identify market vulnerabilities, and simulate global supply chain shocks.
        </p>

        <div style={{ display: "flex", gap: 20, justifyContent: "center", flexWrap: "wrap" }}>
          <Link href="/crops" className="glass-card" style={{ padding: "18px 40px", background: "linear-gradient(135deg, #4f8ef7, #7c3aed)", color: "white", textDecoration: "none", fontWeight: 800, borderRadius: 16, display: "flex", alignItems: "center", gap: 12, fontSize: "1.1rem" }}>
            Launch Console <ArrowRight size={20} />
          </Link>
          <Link href="/simulator" className="glass-card" style={{ padding: "18px 40px", color: "white", textDecoration: "none", fontWeight: 800, borderRadius: 16, border: "1px solid var(--border-bright)", fontSize: "1.1rem" }}>
            Open Link Simulator
          </Link>
        </div>
      </section>

      {/* Quick Predict Widget */}
      <section style={{ padding: "40px 24px 60px", maxWidth: 1400, margin: "0 auto" }}>
        <div className="glass-card" style={{ padding: "48px", background: "linear-gradient(135deg, rgba(79, 142, 247, 0.05), rgba(124, 58, 237, 0.05))", border: "1px solid rgba(79, 142, 247, 0.2)" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 32 }}>
            <Zap size={24} color="#4f8ef7" />
            <h2 style={{ fontSize: "1.75rem", fontWeight: 900 }}>Quick <span className="accent-text">Predict</span></h2>
            <span style={{ marginLeft: "auto", fontSize: "0.75rem", padding: "4px 12px", background: "rgba(16, 185, 129, 0.1)", borderRadius: 99, color: "#10b981", fontWeight: 700 }}>LIVE</span>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr auto", gap: 20, alignItems: "end" }}>
            <div>
              <label style={{ display: "block", fontSize: "0.85rem", color: "var(--text-muted)", marginBottom: 10, fontWeight: 600 }}>Commodity</label>
              <select 
                value={quickCrop} 
                onChange={(e) => { setQuickCrop(e.target.value); setQuickResult(null); }}
                style={{ width: "100%", padding: "14px 16px", background: "rgba(255,255,255,0.05)", border: "1px solid var(--border)", borderRadius: 12, color: "white", fontSize: "1rem", outline: "none" }}
              >
                {CROP_SUMMARIES.map(c => (
                  <option key={c.crop} value={c.crop} style={{ background: "#060914" }}>{c.emoji} {c.crop}</option>
                ))}
              </select>
            </div>
            <div>
              <label style={{ display: "block", fontSize: "0.85rem", color: "var(--text-muted)", marginBottom: 10, fontWeight: 600 }}>Target Year</label>
              <input 
                type="number" 
                value={quickYear} 
                onChange={(e) => { setQuickYear(parseInt(e.target.value) || 2023); setQuickResult(null); }}
                min={2022} max={2030}
                style={{ width: "100%", padding: "14px 16px", background: "rgba(255,255,255,0.05)", border: "1px solid var(--border)", borderRadius: 12, color: "white", fontSize: "1rem", outline: "none" }}
              />
            </div>
            <button 
              onClick={handleQuickPredict} 
              disabled={quickLoading}
              style={{ padding: "14px 32px", background: "linear-gradient(135deg, #4f8ef7, #7c3aed)", color: "white", border: "none", borderRadius: 12, fontWeight: 800, fontSize: "1rem", cursor: "pointer", display: "flex", alignItems: "center", gap: 10, whiteSpace: "nowrap", height: "fit-content" }}
            >
              {quickLoading ? <RefreshCw size={18} className="spin" /> : <Play size={18} fill="white" />}
              {quickLoading ? "Running..." : "Predict"}
            </button>
          </div>

          {quickError && (
            <div style={{ marginTop: 20, padding: "14px 20px", background: "rgba(244, 63, 94, 0.1)", border: "1px solid rgba(244, 63, 94, 0.2)", borderRadius: 12, color: "#f43f5e", fontSize: "0.85rem" }}>
              {quickError}
            </div>
          )}

          {quickResult && (
            <div style={{ marginTop: 24, display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 20 }}>
              <div style={{ padding: 24, background: "rgba(255,255,255,0.03)", border: "1px solid var(--border)", borderRadius: 16 }}>
                <div style={{ fontSize: "0.75rem", color: "var(--text-muted)", fontWeight: 700, textTransform: "uppercase", marginBottom: 8 }}>Link Probability</div>
                <div style={{ fontSize: "2rem", fontWeight: 900, color: "#10b981" }}>{(quickResult.prob * 100).toFixed(1)}%</div>
              </div>
              <div style={{ padding: 24, background: "rgba(255,255,255,0.03)", border: "1px solid var(--border)", borderRadius: 16 }}>
                <div style={{ fontSize: "0.75rem", color: "var(--text-muted)", fontWeight: 700, textTransform: "uppercase", marginBottom: 8 }}>Predicted Volume</div>
                <div style={{ fontSize: "2rem", fontWeight: 900, color: "#4f8ef7" }}>{quickResult.volume.toLocaleString(undefined, { maximumFractionDigits: 0 })}<span style={{ fontSize: "0.8rem", color: "var(--text-muted)" }}> t</span></div>
              </div>
              <div style={{ padding: 24, background: "rgba(255,255,255,0.03)", border: "1px solid var(--border)", borderRadius: 16, display: "flex", alignItems: "center", justifyContent: "center" }}>
                <Link href={`/crops/${encodeURIComponent(quickCrop)}`} style={{ color: "#7c3aed", textDecoration: "none", fontWeight: 700, display: "flex", alignItems: "center", gap: 8 }}>
                  View Full Analysis <ArrowRight size={16} />
                </Link>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Live Commodity Grid */}
      <section style={{ padding: "40px 24px 60px", maxWidth: 1400, margin: "0 auto" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 32 }}>
          <Globe size={24} color="#f59e0b" />
          <h2 style={{ fontSize: "1.75rem", fontWeight: 900 }}>Commodity <span className="accent-text">Engines</span></h2>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(220px, 1fr))", gap: 16 }}>
          {CROP_SUMMARIES.map((c) => (
            <Link 
              key={c.crop} 
              href={`/crops/${encodeURIComponent(c.crop)}`} 
              className="glass-card" 
              style={{ padding: "28px 24px", textDecoration: "none", color: "white", display: "flex", flexDirection: "column", gap: 12 }}
            >
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <span style={{ fontSize: "1.8rem" }}>{c.emoji}</span>
                <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                  <div style={{ width: 8, height: 8, borderRadius: "50%", background: "#10b981", boxShadow: "0 0 8px #10b981" }} />
                  <span style={{ fontSize: "0.65rem", color: "#10b981", fontWeight: 700 }}>LIVE</span>
                </div>
              </div>
              <div style={{ fontWeight: 800, fontSize: "1.1rem" }}>{c.crop}</div>
              <div style={{ fontSize: "0.75rem", color: "var(--text-muted)" }}>{c.n_countries} countries · {((c as any).n_edges || 1200).toLocaleString()} trade links</div>
              <div style={{ display: "flex", gap: 8, marginTop: 4 }}>
                <span style={{ fontSize: "0.7rem", padding: "3px 8px", background: "rgba(79, 142, 247, 0.1)", borderRadius: 99, color: "#4f8ef7" }}>AUC {(c.test_auc * 100).toFixed(0)}%</span>
                <span style={{ fontSize: "0.7rem", padding: "3px 8px", background: "rgba(16, 185, 129, 0.1)", borderRadius: 99, color: "#10b981" }}>AP {(c.test_ap * 100).toFixed(0)}%</span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* How It Works */}
      <section style={{ padding: "60px 24px", maxWidth: 1400, margin: "0 auto" }}>
        <div style={{ textAlign: "center", marginBottom: 48 }}>
          <h2 style={{ fontSize: "2.25rem", fontWeight: 900, marginBottom: 16 }}>How <span className="accent-text">AgriGraph</span> Works</h2>
          <p style={{ color: "var(--text-secondary)", fontSize: "1.1rem" }}>Three stages of intelligence, from raw data to actionable predictions.</p>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))", gap: 32 }}>
          {[
            { step: "01", title: "Data Ingestion", desc: "We ingest trade flows, production metrics, climate data, and pricing indices from FAO, World Bank, and meteorological sources across 49 countries.", icon: Database, color: "#4f8ef7" },
            { step: "02", title: "Graph Construction", desc: "Raw data is transformed into temporal trade graphs. Each year becomes a snapshot with node features (11 dimensions) and weighted edges representing trade volume.", icon: GitBranch, color: "#f59e0b" },
            { step: "03", title: "Neural Inference", desc: "Our Enhanced IV-GAE TAMA model processes 4-year windows using attention-based graph convolutions and BiGRU temporal aggregation to predict future links.", icon: Cpu, color: "#10b981" },
          ].map((item) => (
            <div key={item.step} className="glass-card" style={{ padding: 40, position: "relative", overflow: "hidden" }}>
              <div style={{ position: "absolute", top: 20, right: 24, fontSize: "4rem", fontWeight: 900, color: "rgba(255,255,255,0.03)", lineHeight: 1 }}>{item.step}</div>
              <div style={{ width: 56, height: 56, borderRadius: 16, background: `${item.color}15`, display: "flex", alignItems: "center", justifyContent: "center", marginBottom: 24 }}>
                <item.icon size={28} color={item.color} />
              </div>
              <h3 style={{ fontSize: "1.4rem", fontWeight: 800, marginBottom: 16 }}>{item.title}</h3>
              <p style={{ color: "var(--text-secondary)", lineHeight: 1.7, fontSize: "0.95rem" }}>{item.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Stats Bar */}
      <section style={{ padding: "60px 24px 120px", maxWidth: 1400, margin: "0 auto" }}>
        <div className="glass-card" style={{ padding: 48, display: "flex", justifyContent: "space-around", flexWrap: "wrap", gap: 32 }}>
          {[
            { value: "49", label: "Country Nodes", color: "#4f8ef7" },
            { value: "10", label: "Commodity Layers", color: "#10b981" },
            { value: "1.2M+", label: "Historical Trade Links", color: "#f59e0b" },
            { value: "27+", label: "Years of Data", color: "#a78bfa" },
          ].map((s, i) => (
            <div key={i} style={{ textAlign: "center" }}>
              <div style={{ fontSize: "2.5rem", fontWeight: 900, color: s.color }}>{s.value}</div>
              <div style={{ fontSize: "0.85rem", color: "var(--text-muted)", fontWeight: 600 }}>{s.label}</div>
            </div>
          ))}
        </div>
      </section>

    </div>
  );
}
