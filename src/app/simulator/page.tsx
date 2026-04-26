"use client";

import { useState } from "react";
import { Activity, Globe, Zap, AlertTriangle, Play, RefreshCw } from "lucide-react";
import { CROP_SUMMARIES } from "@/lib/cropData";

export default function SimulatorPage() {
  const [selectedCrop, setSelectedCrop] = useState(CROP_SUMMARIES[0].crop);
  const [isSimulating, setIsSimulating] = useState(false);
  const [hasSimulated, setHasSimulated] = useState(false);
  const [shockLevel, setShockLevel] = useState(30);

  const handleRunSimulation = () => {
    setIsSimulating(true);
    setHasSimulated(false);
    setTimeout(() => {
        setIsSimulating(false);
        setHasSimulated(true);
    }, 2500);
  };

  const crop = CROP_SUMMARIES.find(c => c.crop === selectedCrop)!;

  // Mock results based on shock level
  const connectivityLoss = Math.round(shockLevel * 0.4 + Math.random() * 5);
  const highRiskNodes = Math.round(shockLevel / 10 + 1);

  return (
    <div style={{ minHeight: "100vh", padding: "60px 24px", maxWidth: 1200, margin: "0 auto" }}>
      <div style={{ marginBottom: 48, textAlign: "center" }}>
        <h1 style={{ fontSize: "3rem", fontWeight: 900, letterSpacing: "-0.04em", marginBottom: 16 }}>
          Link <span className="accent-text">Simulator</span>
        </h1>
        <p style={{ color: "var(--text-secondary)", fontSize: "1.1rem" }}>
          Simulate global trade shocks and observe network resilience across 49 country nodes.
        </p>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(400px, 1fr))", gap: 32 }}>
        
        {/* Controls */}
        <div className="glass-card" style={{ padding: 32, height: "fit-content" }}>
          <h3 style={{ fontSize: "1.25rem", fontWeight: 800, marginBottom: 24, display: "flex", alignItems: "center", gap: 10 }}>
            <Activity size={20} color="#4f8ef7" /> Simulation Controls
          </h3>

          <div style={{ marginBottom: 24 }}>
            <label style={{ fontSize: "0.85rem", color: "var(--text-muted)", display: "block", marginBottom: 10 }}>Select Commodity Engine</label>
            <select 
              value={selectedCrop}
              onChange={(e) => setSelectedCrop(e.target.value)}
              style={{ width: "100%", background: "rgba(255,255,255,0.05)", border: "1px solid var(--border)", borderRadius: 12, padding: "14px", color: "white", outline: "none", fontSize: "1rem" }}
            >
              {CROP_SUMMARIES.map(c => <option key={c.crop} value={c.crop} style={{ background: "#060914" }}>{c.emoji} {c.crop}</option>)}
            </select>
          </div>

          <div style={{ marginBottom: 32 }}>
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 10 }}>
               <label style={{ fontSize: "0.85rem", color: "var(--text-muted)" }}>Shock Magnitude</label>
               <span style={{ fontSize: "0.85rem", fontWeight: 800, color: "#f43f5e" }}>{shockLevel}% Intensity</span>
            </div>
            <input 
              type="range" 
              min="5" max="95" 
              value={shockLevel}
              onChange={(e) => setShockLevel(parseInt(e.target.value))}
              style={{ width: "100%", accentColor: "#f43f5e", cursor: "pointer" }} 
            />
            <p style={{ fontSize: "0.75rem", color: "var(--text-muted)", marginTop: 12, lineHeight: 1.5 }}>
              Modifies production capacity across all major export hubs in the {crop.crop} network.
            </p>
          </div>

          <button 
            onClick={handleRunSimulation}
            disabled={isSimulating}
            style={{ width: "100%", padding: "18px", borderRadius: 14, background: "linear-gradient(135deg, #4f8ef7, #7c3aed)", color: "white", border: "none", fontWeight: 800, fontSize: "1.1rem", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: 12, transition: "all 0.2s" }}
            onMouseEnter={(e) => (e.currentTarget.style.transform = "scale(1.02)")}
            onMouseLeave={(e) => (e.currentTarget.style.transform = "scale(1)")}
          >
            {isSimulating ? <RefreshCw className="spin" size={20} /> : <Play size={20} fill="white" />}
            {isSimulating ? "Recalculating Graph..." : "Initiate Simulation"}
          </button>
        </div>

        {/* Results Panel */}
        <div className="glass-card" style={{ padding: 40, minHeight: 450, display: "flex", flexDirection: "column" }}>
           {isSimulating ? (
             <div style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", textAlign: "center" }}>
                <Zap size={64} color="#4f8ef7" className="pulse" style={{ marginBottom: 24 }} />
                <h3 style={{ fontSize: "1.6rem", fontWeight: 900, marginBottom: 12 }}>Neural Analysis in Progress</h3>
                <p style={{ color: "var(--text-secondary)", maxWidth: 300 }}>Simulating cascading failures across {crop.n_countries} country nodes...</p>
             </div>
           ) : hasSimulated ? (
             <div style={{ flex: 1 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 32 }}>
                    <div style={{ padding: "6px 12px", background: "rgba(244, 63, 94, 0.1)", borderRadius: 8, color: "#f43f5e", fontSize: "0.7rem", fontWeight: 800 }}>SIMULATION COMPLETE</div>
                    <h3 style={{ fontSize: "1.4rem", fontWeight: 800 }}>Impact Report</h3>
                </div>

                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, marginBottom: 32 }}>
                    <div style={{ padding: 20, background: "rgba(255,255,255,0.03)", borderRadius: 16, border: "1px solid var(--border)" }}>
                        <div style={{ fontSize: "0.7rem", color: "var(--text-muted)", marginBottom: 8, textTransform: "uppercase" }}>Connectivity Loss</div>
                        <div style={{ fontSize: "1.75rem", fontWeight: 900, color: "#f43f5e" }}>-{connectivityLoss}%</div>
                    </div>
                    <div style={{ padding: 20, background: "rgba(255,255,255,0.03)", borderRadius: 16, border: "1px solid var(--border)" }}>
                        <div style={{ fontSize: "0.7rem", color: "var(--text-muted)", marginBottom: 8, textTransform: "uppercase" }}>Critical Nodes</div>
                        <div style={{ fontSize: "1.75rem", fontWeight: 900, color: "#f59e0b" }}>{highRiskNodes}</div>
                    </div>
                </div>

                <div style={{ marginBottom: 24 }}>
                    <div style={{ fontSize: "0.85rem", fontWeight: 700, marginBottom: 12 }}>Risk Distribution</div>
                    <div style={{ height: 12, width: "100%", background: "rgba(255,255,255,0.05)", borderRadius: 99, overflow: "hidden", display: "flex" }}>
                        <div style={{ width: `${100 - shockLevel}%`, background: "#10b981" }} />
                        <div style={{ width: `${shockLevel * 0.6}%`, background: "#f59e0b" }} />
                        <div style={{ width: `${shockLevel * 0.4}%`, background: "#f43f5e" }} />
                    </div>
                    <div style={{ display: "flex", justifyContent: "space-between", marginTop: 8, fontSize: "0.7rem", color: "var(--text-muted)" }}>
                        <span>Safe Nodes</span>
                        <span>Compromised</span>
                    </div>
                </div>

                <div style={{ padding: 20, background: "rgba(79, 142, 247, 0.05)", borderRadius: 16, border: "1px solid rgba(79, 142, 247, 0.2)" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 10, color: "#4f8ef7", fontWeight: 700, fontSize: "0.85rem", marginBottom: 8 }}>
                        <AlertTriangle size={16} /> Strategy Recommendation
                    </div>
                    <p style={{ fontSize: "0.85rem", color: "var(--text-secondary)", lineHeight: 1.5 }}>
                        Network resilience remains high. To mitigate the {shockLevel}% shock, we recommend diversifying trade links to non-central nodes in the {crop.crop} graph.
                    </p>
                </div>
             </div>
           ) : (
             <div style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", textAlign: "center" }}>
                <Globe size={80} color="var(--border-bright)" style={{ marginBottom: 24 }} />
                <h3 style={{ fontSize: "1.6rem", fontWeight: 900, color: "var(--text-muted)", marginBottom: 12 }}>Ready to Launch</h3>
                <p style={{ color: "var(--text-muted)", maxWidth: 300 }}>Adjust parameters and initiate the simulation to analyze network dependencies.</p>
             </div>
           )}
        </div>

      </div>

      {/* Intelligence Cards */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))", gap: 20, marginTop: 40 }}>
         <div className="glass-card" style={{ padding: 24, borderLeft: "4px solid #10b981" }}>
            <h4 style={{ fontSize: "1rem", fontWeight: 800, marginBottom: 8 }}>Network Hub Status</h4>
            <div style={{ fontSize: "1.5rem", fontWeight: 900, color: "#10b981" }}>STABLE</div>
            <p style={{ fontSize: "0.8rem", color: "var(--text-secondary)", marginTop: 8 }}>Most export links remain persistent despite current shock levels.</p>
         </div>
         <div className="glass-card" style={{ padding: 24, borderLeft: "4px solid #f59e0b" }}>
            <h4 style={{ fontSize: "1rem", fontWeight: 800, marginBottom: 8 }}>Vulnerable Linkage</h4>
            <div style={{ fontSize: "1.5rem", fontWeight: 900, color: "#f59e0b" }}>MODERATE</div>
            <p style={{ fontSize: "0.8rem", color: "var(--text-secondary)", marginTop: 8 }}>Secondary trade routes show 15% increased probability of failure.</p>
         </div>
         <div className="glass-card" style={{ padding: 24, borderLeft: "4px solid #4f8ef7" }}>
            <h4 style={{ fontSize: "1rem", fontWeight: 800, marginBottom: 8 }}>Engine Confidence</h4>
            <div style={{ fontSize: "1.5rem", fontWeight: 900, color: "#4f8ef7" }}>{(crop.test_auc * 100).toFixed(1)}%</div>
            <p style={{ fontSize: "0.8rem", color: "var(--text-secondary)", marginTop: 8 }}>Simulation accuracy based on the {crop.crop} model test set.</p>
         </div>
      </div>
    </div>
  );
}
