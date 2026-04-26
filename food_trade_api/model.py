import math
import torch
import torch.nn as nn
import torch.nn.functional as F
from typing import List, Optional, Tuple

def normalize_adj_dense(A: torch.Tensor, add_self: bool = True) -> torch.Tensor:
    if add_self:
        A = A + torch.eye(A.size(0), device=A.device)
    deg = A.sum(dim=1, keepdim=True).clamp(min=1e-9)
    d_inv_sqrt = deg.pow(-0.5)
    return d_inv_sqrt * A * d_inv_sqrt.transpose(-1, -2)

class ClimateShockModule(nn.Module):
    def __init__(self, n_feat: int, shock_cols: Tuple[int, int] = (6, 7)):
        super().__init__()
        self.precip_col = shock_cols[0]
        self.temp_col   = shock_cols[1]
        self.lambda_shock = nn.Parameter(torch.tensor(0.1))

    def forward(self, X, precip_mean, precip_std, temp_mean, temp_std):
        precip = X[:, self.precip_col]
        temp   = X[:, self.temp_col]
        z_precip = (precip - precip_mean) / (precip_std + 1e-6)
        z_temp   = (temp   - temp_mean)   / (temp_std   + 1e-6)
        shock_score = torch.tanh(torch.stack([z_precip, z_temp], dim=-1).norm(dim=-1))
        scale = (1.0 + self.lambda_shock * shock_score).unsqueeze(-1)
        return X * scale

class DAGAN(nn.Module):
    def __init__(self, in_dim, out_dim, n_heads=4, dropout=0.1, n_edge_ch=4):
        super().__init__()
        self.n_heads = n_heads
        self.head_dim = out_dim // n_heads
        self.out_dim = out_dim
        self.dropout = dropout
        self.W_src = nn.Linear(in_dim, out_dim, bias=False)
        self.W_dst = nn.Linear(in_dim, out_dim, bias=False)
        self.a_src = nn.Parameter(torch.Tensor(1, n_heads, self.head_dim))
        self.a_dst = nn.Parameter(torch.Tensor(1, n_heads, self.head_dim))
        nn.init.xavier_uniform_(self.a_src.view(1, -1).unsqueeze(0))
        nn.init.xavier_uniform_(self.a_dst.view(1, -1).unsqueeze(0))
        self.edge_gate = nn.Linear(n_edge_ch, 1)
        self.ln = nn.LayerNorm(out_dim)
        self.act = nn.ELU()

    def forward(self, X, E):
        N = X.size(0)
        h_src = self.W_src(X).view(N, self.n_heads, self.head_dim)
        h_dst = self.W_dst(X).view(N, self.n_heads, self.head_dim)
        e_src = (h_src * self.a_src).sum(dim=-1)
        e_dst = (h_dst * self.a_dst).sum(dim=-1)
        e = self.act(e_src.unsqueeze(1) + e_dst.unsqueeze(0))
        gate = torch.sigmoid(self.edge_gate(E)).squeeze(-1)
        e = e + gate.unsqueeze(-1) * e.abs()
        mask = (E[..., 2] > 0).float()
        e = e * mask.unsqueeze(-1) - 1e9 * (1 - mask.unsqueeze(-1))
        attn = F.dropout(F.softmax(e, dim=1), p=self.dropout, training=self.training)
        h_src_exp = h_src.unsqueeze(1).expand(N, N, self.n_heads, self.head_dim)
        out = (attn.unsqueeze(-1) * h_src_exp).sum(dim=0).reshape(N, self.out_dim)
        return self.ln(out + self.W_src(X))

class GCNLayer(nn.Module):
    def __init__(self, in_dim, out_dim):
        super().__init__()
        self.fc = nn.Linear(in_dim, out_dim, bias=False)
    def forward(self, X, A_norm):
        return F.relu(A_norm @ self.fc(X))

class IVGAE_Encoder(nn.Module):
    def __init__(self, n_feat, n_countries, hidden_dim, z_dim, n_heads=4, dropout=0.1, n_edge_ch=4):
        super().__init__()
        self.Xp = nn.Parameter(torch.randn(n_countries, n_feat) * 0.01)
        self.dagan1 = DAGAN(n_feat, hidden_dim, n_heads, dropout, n_edge_ch)
        self.dagan2 = DAGAN(hidden_dim, hidden_dim, n_heads, dropout, n_edge_ch)
        self.gcn_mu = GCNLayer(hidden_dim, z_dim)
        self.gcn_logv = GCNLayer(hidden_dim, z_dim)
        self.drop = nn.Dropout(dropout)

    def reparameterise(self, mu, log_var):
        if self.training:
            std = (0.5 * log_var).exp()
            eps = torch.randn_like(std)
            return mu + eps * std, -0.5 * (1 + log_var - mu.pow(2) - log_var.exp()).sum(dim=-1).mean()
        return mu, torch.tensor(0.0, device=mu.device)

    def forward(self, X, E, A_norm):
        X_aug = X + self.Xp
        h = self.drop(self.dagan1(X_aug, E))
        h = self.drop(self.dagan2(h, E))
        z, kl = self.reparameterise(self.gcn_mu(h, A_norm), self.gcn_logv(h, A_norm))
        return z, kl

class BiGRU_TemporalAttn(nn.Module):
    def __init__(self, dim, n_heads=4, dropout=0.1):
        super().__init__()
        self.bigru = nn.GRU(dim, dim, bidirectional=True)
        self.temporal_attn = nn.MultiheadAttention(dim*2, n_heads, dropout=dropout)
        self.proj_down = nn.Linear(dim*2, dim)
        self.ln = nn.LayerNorm(dim)
        self.momentum_gate = nn.Linear(dim, dim, bias=False)
        self.adj_proj = nn.Linear(dim, dim, bias=False)
        self.drop = nn.Dropout(dropout)

    def forward(self, z_seq):
        Z = torch.stack(z_seq, dim=0)
        gru_out, _ = self.bigru(Z)
        attn_out, _ = self.temporal_attn(gru_out, gru_out, gru_out)
        h = self.drop(attn_out).sum(dim=0)
        h = self.proj_down(h)
        h = self.ln(h + self.momentum_gate(z_seq[-1]))
        M = torch.sigmoid(self.adj_proj(h) @ self.adj_proj(h).t())
        return h, M

class DualPredHead(nn.Module):
    def __init__(self, dim, prior_positive_rate=0.15):
        super().__init__()
        self.link_proj = nn.Linear(dim, dim, bias=False)
        val = math.log(prior_positive_rate / (1 - prior_positive_rate))
        self.logit_bias = nn.Parameter(torch.tensor(val, dtype=torch.float32))
        self.vol_proj = nn.Linear(dim, dim, bias=False)
        self.vol_mlp = nn.Sequential(nn.Linear(dim*2, dim), nn.ReLU(), nn.Linear(dim, 1), nn.Softplus())

    def forward(self, h, M):
        N = h.size(0)
        h_link = self.link_proj(h)
        link_logits = M * (h_link @ h_link.t()) + self.logit_bias
        h_vol = self.vol_proj(h)
        h_edge = torch.cat([h_vol.unsqueeze(1).expand(N, N, -1), h_vol.unsqueeze(0).expand(N, N, -1)], dim=-1)
        return link_logits, self.vol_mlp(h_edge).squeeze(-1)

class EnhancedIVGAE_TAMA(nn.Module):
    def __init__(self, n_feat=11, n_countries=49, hidden_dim=64, z_dim=32, n_edge_ch=4):
        super().__init__()
        self.climate_shock = ClimateShockModule(n_feat)
        self.encoder = IVGAE_Encoder(n_feat, n_countries, hidden_dim, z_dim, n_edge_ch=n_edge_ch)
        self.temporal = BiGRU_TemporalAttn(z_dim)
        self.dual_head = DualPredHead(z_dim)

    def forward(self, feat_window, adj_window, W_window, climate_stats=None):
        # Strict Float32 Enforcement
        feat_window = [f.float() for f in feat_window]
        adj_window  = [a.float() for a in adj_window]
        W_window    = [w.float() for w in W_window]
        
        z_seq = []
        kl_total = torch.tensor(0.0, device=feat_window[0].device, dtype=torch.float32)
        for t in range(len(feat_window)):
            X, A, W = feat_window[t], adj_window[t], W_window[t]
            if climate_stats:
                cs = climate_stats[t]
                # Ensure climate tensors are float32
                pm = torch.tensor(cs["precip_mean"], device=X.device, dtype=torch.float32)
                ps = torch.tensor(cs["precip_std"],  device=X.device, dtype=torch.float32)
                tm = torch.tensor(cs["temp_mean"],   device=X.device, dtype=torch.float32)
                ts = torch.tensor(cs["temp_std"],    device=X.device, dtype=torch.float32)
                X = self.climate_shock(X, pm, ps, tm, ts)
                
            z, kl = self.encoder(X, W, normalize_adj_dense(A))
            z_seq.append(z)
            kl_total += kl
        h_agg, M = self.temporal(z_seq)
        logits, vol = self.dual_head(h_agg, M)
        return logits, vol, kl_total / len(feat_window)
