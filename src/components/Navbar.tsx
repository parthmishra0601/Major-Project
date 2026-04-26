"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { Menu, X, Home, Shield, Zap, Activity } from "lucide-react";
const NAV_LINKS = [
  { href: "/", label: "Home", icon: Home },
  { href: "/overview", label: "Resilience Hub", icon: Shield },
  { href: "/crops", label: "Inference Console", icon: Zap },
  { href: "/simulator", label: "Link Simulator", icon: Activity },
];

export default function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <nav
      style={{
        position: "sticky",
        top: 0,
        zIndex: 100,
        background: "rgba(10, 15, 30, 0.9)",
        backdropFilter: "blur(20px)",
        borderBottom: "1px solid var(--border)",
      }}
    >
      <div style={{ maxWidth: 1400, margin: "0 auto", padding: "0 24px" }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", height: 64 }}>
          {/* Logo */}
          <Link href="/" style={{ display: "flex", alignItems: "center", gap: 10, textDecoration: "none" }}>
            <div
              style={{
                width: 36,
                height: 36,
                background: "linear-gradient(135deg, #4f8ef7, #7c3aed)",
                borderRadius: 10,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: 20,
              }}
            >
              🌐
            </div>
            <span style={{ fontSize: "1.25rem", fontWeight: 800, letterSpacing: "-0.02em" }}>
              <span className="gradient-text">AgriGraph</span>
            </span>
          </Link>

          {/* Desktop Links */}
          <div style={{ display: "flex", alignItems: "center", gap: 6 }} className="hidden-mobile">
            {NAV_LINKS.map(({ href, label, icon: Icon }) => {
              const active = pathname === href || (href !== "/" && pathname.startsWith(href));
              return (
                <Link
                  key={href}
                  href={href}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 6,
                    padding: "8px 14px",
                    borderRadius: 8,
                    textDecoration: "none",
                    fontSize: "0.875rem",
                    fontWeight: 500,
                    color: active ? "var(--accent-primary)" : "var(--text-secondary)",
                    background: active ? "rgba(79,142,247,0.1)" : "transparent",
                    border: active ? "1px solid rgba(79,142,247,0.2)" : "1px solid transparent",
                    transition: "all 0.2s ease",
                  }}
                  onMouseEnter={(e) => { 
                    if (!active) (e.currentTarget as HTMLElement).style.color = "var(--text-primary)"; 
                  }}
                  onMouseLeave={(e) => { 
                    if (!active) (e.currentTarget as HTMLElement).style.color = "var(--text-secondary)"; 
                  }}
                >
                  <Icon size={15} />
                  {label}
                </Link>
              );
            })}
          </div>

          {/* Mobile hamburger */}
          <button
            onClick={() => setMenuOpen(!menuOpen)}
            style={{ background: "none", border: "none", color: "var(--text-primary)", cursor: "pointer", display: "none" }}
            className="show-mobile"
            aria-label="Toggle menu"
          >
            {menuOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>

        {/* Mobile Menu */}
        {menuOpen && (
          <div style={{ borderTop: "1px solid var(--border)", padding: "12px 0 16px" }}>
            {NAV_LINKS.map(({ href, label, icon: Icon }) => {
              const active = pathname === href || (href !== "/" && pathname.startsWith(href));
              return (
                <Link
                  key={href}
                  href={href}
                  onClick={() => setMenuOpen(false)}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 8,
                    padding: "10px 8px",
                    borderRadius: 8,
                    textDecoration: "none",
                    fontSize: "0.9rem",
                    fontWeight: 500,
                    color: active ? "var(--accent-primary)" : "var(--text-secondary)",
                    marginBottom: 4,
                  }}
                >
                  <Icon size={16} />
                  {label}
                </Link>
              );
            })}
          </div>
        )}
      </div>

      <style jsx global>{`
        @media (max-width: 768px) {
          .hidden-mobile { display: none !important; }
          .show-mobile { display: block !important; }
        }
        @media (min-width: 769px) {
          .show-mobile { display: none !important; }
        }
      `}</style>
    </nav>
  );
}
