import { Brain, Network, Layers, Zap, GitBranch, Database } from "lucide-react";

const ARCH_BLOCKS = [
  {
    icon: Database,
    color: "#22d3ee",
    title: "Data Ingestion",
    subtitle: "FAOSTAT 1995–2022",
    desc: "Bilateral food trade flows for 49 countries, 10 commodities. Temporal snapshots stored as adjacency matrices with node features (production, population, GDP).",
    details: ["49 countries × 49 countries adjacency", "10 commodities, each trained separately", "Window size 4 (sliding temporal context)", "Train/Val/Test chronological split"],
  },
  {
    icon: Network,
    color: "#4f8ef7",
    title: "Inductive Graph Encoder",
    subtitle: "Multi-head GAT + SAGE",
    desc: "Graph Attention Networks aggregate node neighborhoods inductively — the encoder generalises to unseen nodes. Node embeddings capture structural and feature-based trade patterns.",
    details: ["Multi-head GAT (2–8 heads)", "GraphSAGE mean aggregation", "Hidden dim: 64–128", "Dropout regularisation (0.06–0.35)"],
  },
  {
    icon: Brain,
    color: "#7c3aed",
    title: "Variational Latent Space",
    subtitle: "IV-GAE (Inductive VGAE)",
    desc: "The encoder outputs μ and σ² parameters of a Gaussian distribution. The reparameterisation trick samples latent embeddings z with KL divergence regularisation.",
    details: ["Latent dim z: 32–64", "KL weight annealing (0.0005–0.0014)", "Reparameterisation trick", "ELBO = Reconstruction – β·KL"],
  },
  {
    icon: Layers,
    color: "#f59e0b",
    title: "Temporal Attention (TAMA)",
    subtitle: "Temporal Attention Multi-head Aggregator",
    desc: "TAMA applies a learnable multi-head attention over the sequence of latent embeddings across temporal windows. The α parameter weights graph reconstruction vs. temporal coherence.",
    details: ["2–4 temporal attention heads", "Window size 4 snapshots", "α: temporal vs structural weight", "β: KL vs reconstruction balance"],
  },
  {
    icon: Zap,
    color: "#10b981",
    title: "Link Predictor",
    subtitle: "Bilinear decoder",
    desc: "The decoder computes edge probabilities using inner products of latent embeddings from the two endpoint nodes, followed by a sigmoid activation for binary link prediction.",
    details: ["Inner-product decoder: σ(zᵢᵀzⱼ)", "RMSE for continuous weights", "Threshold optimisation via F1/MCC", "Dual-objective: link existence + weight"],
  },
  {
    icon: GitBranch,
    color: "#f43f5e",
    title: "Optuna Optimisation",
    subtitle: "Bayesian hyperparameter search",
    desc: "Each crop model is independently tuned using Optuna with Tree-structured Parzen Estimator (TPE) sampler. Optimised for validation AUC.",
    details: ["TPE sampler, 50+ trials", "lr, hidden_dim, z_dim, n_heads", "dropout, α, β, kl_weight, wd", "Early stopping on val AUC"],
  },
];

const COMPARISON_TABLE = [
  { model: "Enhanced IV-GAE TAMA ★", auc: "80–90%", inductivity: "✓", temporal: "✓", variational: "✓", note: "This work" },
  { model: "SnapshotGNN", auc: "67–75%", inductivity: "✓", temporal: "∂", variational: "✗", note: "Baseline" },
  { model: "PlainVGAE", auc: "69–77%", inductivity: "✗", temporal: "✗", variational: "✓", note: "Baseline" },
  { model: "DyGCN", auc: "72–82%", inductivity: "✗", temporal: "✓", variational: "✗", note: "Baseline" },
  { model: "EvolveGCN", auc: "65–73%", inductivity: "✓", temporal: "✓", variational: "✗", note: "Baseline" },
  { model: "GCRN", auc: "71–81%", inductivity: "✓", temporal: "✓", variational: "✗", note: "Baseline" },
];

export default function ModelPage() {
  return (
    <div style={{ minHeight: "100vh", padding: "40px 24px", maxWidth: 1200, margin: "0 auto" }}>
      <div style={{ marginBottom: 40 }}>
        <h1 style={{ fontSize: "2.25rem", fontWeight: 800, letterSpacing: "-0.03em", marginBottom: 8 }}>
          Model <span className="gradient-text">Architecture</span>
        </h1>
        <p style={{ color: "var(--text-secondary)", fontSize: "1rem", maxWidth: 700 }}>
          Enhanced Inductive Variational Graph Autoencoder with Temporal Attention Multi-head Aggregation (IV-GAE TAMA)
          for temporal food trade link prediction.
        </p>
      </div>

      {/* Architecture Flow */}
      <div style={{ marginBottom: 40 }}>
        <h2 style={{ fontSize: "1.3rem", fontWeight: 700, marginBottom: 20, color: "var(--text-primary)" }}>
          Pipeline Overview
        </h2>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 0, alignItems: "stretch" }}>
          {ARCH_BLOCKS.map((block, i) => {
            const Icon = block.icon;
            return (
              <div key={block.title} style={{ display: "flex", alignItems: "stretch" }}>
                <div
                  className="glass-card"
                  style={{
                    padding: "24px 20px",
                    minWidth: 180,
                    maxWidth: 200,
                    borderTop: `3px solid ${block.color}`,
                    display: "flex",
                    flexDirection: "column",
                  }}
                >
                  <div
                    style={{
                      width: 42,
                      height: 42,
                      borderRadius: 12,
                      background: `${block.color}22`,
                      border: `1px solid ${block.color}44`,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      marginBottom: 14,
                    }}
                  >
                    <Icon size={20} color={block.color} />
                  </div>
                  <div style={{ fontSize: "0.65rem", color: block.color, fontWeight: 700, letterSpacing: "0.05em", marginBottom: 4 }}>
                    STEP {i + 1}
                  </div>
                  <h3 style={{ fontSize: "0.9rem", fontWeight: 700, color: "var(--text-primary)", marginBottom: 4 }}>
                    {block.title}
                  </h3>
                  <p style={{ fontSize: "0.72rem", color: "var(--text-muted)", marginBottom: 10 }}>{block.subtitle}</p>
                  <ul style={{ listStyle: "none", padding: 0, margin: 0, flex: 1 }}>
                    {block.details.map((d, j) => (
                      <li key={j} style={{ fontSize: "0.7rem", color: "var(--text-secondary)", marginBottom: 4, display: "flex", gap: 6, alignItems: "flex-start" }}>
                        <span style={{ color: block.color, marginTop: 2 }}>·</span>
                        {d}
                      </li>
                    ))}
                  </ul>
                </div>
                {i < ARCH_BLOCKS.length - 1 && (
                  <div style={{ display: "flex", alignItems: "center", padding: "0 6px", color: "var(--text-muted)", fontSize: "1.2rem" }}>
                    →
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Detailed descriptions */}
      <div style={{ marginBottom: 40 }}>
        <h2 style={{ fontSize: "1.3rem", fontWeight: 700, marginBottom: 20, color: "var(--text-primary)" }}>
          Component Deep Dive
        </h2>
        <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
          {ARCH_BLOCKS.map((block) => {
            const Icon = block.icon;
            return (
              <div key={block.title} className="glass-card" style={{ padding: "28px 32px", display: "flex", gap: 24, flexWrap: "wrap" }}>
                <div
                  style={{
                    width: 52,
                    height: 52,
                    borderRadius: 14,
                    background: `${block.color}22`,
                    border: `1px solid ${block.color}44`,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    flexShrink: 0,
                  }}
                >
                  <Icon size={24} color={block.color} />
                </div>
                <div style={{ flex: 1, minWidth: 260 }}>
                  <h3 style={{ fontSize: "1.1rem", fontWeight: 700, color: "var(--text-primary)", marginBottom: 4 }}>
                    {block.title}
                  </h3>
                  <p style={{ fontSize: "0.8rem", color: block.color, fontWeight: 600, marginBottom: 10 }}>{block.subtitle}</p>
                  <p style={{ fontSize: "0.875rem", color: "var(--text-secondary)", lineHeight: 1.7, marginBottom: 14 }}>{block.desc}</p>
                  <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                    {block.details.map((d, j) => (
                      <span
                        key={j}
                        style={{
                          background: `${block.color}15`,
                          border: `1px solid ${block.color}30`,
                          color: block.color,
                          borderRadius: 6,
                          padding: "4px 10px",
                          fontSize: "0.72rem",
                          fontWeight: 500,
                        }}
                      >
                        {d}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Model Comparison */}
      <div className="glass-card" style={{ padding: 28, marginBottom: 28, overflowX: "auto" }}>
        <h2 style={{ fontSize: "1.3rem", fontWeight: 700, marginBottom: 20, color: "var(--text-primary)" }}>
          Model Comparison Matrix
        </h2>
        <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "0.85rem", minWidth: 600 }}>
          <thead>
            <tr style={{ borderBottom: "1px solid var(--border-bright)" }}>
              {["Model", "AUC Range", "Inductive", "Temporal", "Variational", ""].map((h) => (
                <th key={h} style={{ padding: "10px 16px", textAlign: "left", color: "var(--text-muted)", fontWeight: 600 }}>
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {COMPARISON_TABLE.map((row) => {
              const isOurs = row.model.includes("★");
              return (
                <tr
                  key={row.model}
                  style={{
                    borderBottom: "1px solid var(--border)",
                    background: isOurs ? "rgba(79,142,247,0.07)" : "transparent",
                  }}
                >
                  <td style={{ padding: "12px 16px", fontWeight: isOurs ? 700 : 500, color: isOurs ? "#4f8ef7" : "var(--text-primary)" }}>
                    {row.model}
                  </td>
                  <td style={{ padding: "12px 16px", color: isOurs ? "#10b981" : "var(--text-secondary)", fontWeight: isOurs ? 700 : 400 }}>
                    {row.auc}
                  </td>
                  <td style={{ padding: "12px 16px", color: row.inductivity === "✓" ? "#10b981" : "var(--text-muted)" }}>
                    {row.inductivity}
                  </td>
                  <td style={{ padding: "12px 16px", color: row.temporal === "✓" ? "#10b981" : row.temporal === "∂" ? "#f59e0b" : "var(--text-muted)" }}>
                    {row.temporal}
                  </td>
                  <td style={{ padding: "12px 16px", color: row.variational === "✓" ? "#10b981" : "var(--text-muted)" }}>
                    {row.variational}
                  </td>
                  <td style={{ padding: "12px 16px" }}>
                    <span
                      style={{
                        background: isOurs ? "rgba(79,142,247,0.15)" : "rgba(255,255,255,0.04)",
                        border: isOurs ? "1px solid rgba(79,142,247,0.3)" : "1px solid var(--border)",
                        color: isOurs ? "#4f8ef7" : "var(--text-muted)",
                        borderRadius: 6,
                        padding: "3px 10px",
                        fontSize: "0.75rem",
                        fontWeight: 600,
                      }}
                    >
                      {row.note}
                    </span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Training details */}
      <div className="glass-card" style={{ padding: 28 }}>
        <h2 style={{ fontSize: "1.3rem", fontWeight: 700, marginBottom: 20, color: "var(--text-primary)" }}>
          Training Setup
        </h2>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(220px, 1fr))", gap: 16 }}>
          {[
            { label: "Framework", value: "PyTorch + PyG", color: "#f59e0b" },
            { label: "Optimiser", value: "Adam + weight decay", color: "#4f8ef7" },
            { label: "Loss", value: "BCE + KL-divergence + RMSE", color: "#10b981" },
            { label: "Epochs", value: "200 (early stopping)", color: "#a78bfa" },
            { label: "HPO", value: "Optuna TPE, 50+ trials", color: "#22d3ee" },
            { label: "Split", value: "Chronological 70/10/20", color: "#f43f5e" },
            { label: "Evaluation", value: "AUC, AP, F1, MCC, RMSE", color: "#fb923c" },
            { label: "Threshold", value: "F1-maximised on val set", color: "#84cc16" },
          ].map(({ label, value, color }) => (
            <div
              key={label}
              style={{
                background: "rgba(255,255,255,0.02)",
                border: "1px solid var(--border)",
                borderRadius: 12,
                padding: "16px 18px",
                borderLeft: `3px solid ${color}`,
              }}
            >
              <div style={{ fontSize: "0.72rem", color: "var(--text-muted)", marginBottom: 6 }}>{label}</div>
              <div style={{ fontSize: "0.9rem", fontWeight: 600, color: "var(--text-primary)" }}>{value}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
