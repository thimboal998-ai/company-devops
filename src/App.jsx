import { useEffect, useState } from "react";

// API MOCKÉE simplifiée
const api = {
  getStats: () => new Promise((r) => setTimeout(() => r({ pipelines: 42, success: 94, deploys: 8, failed: 2 }), 400)),
  getPipelines: () => new Promise((r) => setTimeout(() => r([
    { id: 1, project: "frontend-app", branch: "main", status: "success", duration: "2m 30s" },
    { id: 2, project: "backend-api", branch: "develop", status: "running", duration: "—" },
    { id: 3, project: "infra-terraform", branch: "hotfix/login", status: "failed", duration: "1m 12s" },
    { id: 4, project: "mobile-app", branch: "feature/auth", status: "success", duration: "4m 05s" },
    { id: 5, project: "docs-site", branch: "main", status: "pending", duration: "—" },
  ]), 500)),
  getDeployments: () => new Promise((r) => setTimeout(() => r([
    { env: "Production", version: "v2.4.1", status: "healthy" },
    { env: "Staging", version: "v2.5.0-rc", status: "healthy" },
    { env: "Dev", version: "v2.5.0-dev", status: "warning" },
  ]), 300)),
};

export default function App() {
  const [tab, setTab] = useState("dashboard");
  const [stats, setStats] = useState(null);
  const [pipelines, setPipelines] = useState([]);
  const [deployments, setDeployments] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([api.getStats(), api.getPipelines(), api.getDeployments()]).then(([s, p, d]) => {
      setStats(s);
      setPipelines(p);
      setDeployments(d);
      setLoading(false);
    });
  }, []);

  const statusColor = (s) => s === "success" ? "🟢" : s === "failed" ? "🔴" : s === "running" ? "🔵" : "⚪";

  return (
    <div style={{ fontFamily: "system-ui, sans-serif", background: "#f3f4f6", minHeight: "100vh", margin: 0 }}>
      {/* NAV */}
      <nav style={{ background: "#111827", color: "white", padding: "16px 32px", display: "flex", gap: 24, alignItems: "center" }}>
        <b style={{ fontSize: 20, marginRight: 16 }}>DevOps</b>
        {["dashboard", "pipelines", "deploys"].map((t) => (
          <button key={t} onClick={() => setTab(t)} style={{
            background: "none", border: "none", color: tab === t ? "#60a5fa" : "#9ca3af",
            fontWeight: tab === t ? 700 : 400, cursor: "pointer", fontSize: 14, textTransform: "capitalize"
          }}>
            {t}
          </button>
        ))}
      </nav>

      <div style={{ maxWidth: 1200, margin: "0 auto", padding: 32 }}>
        {loading && <p>Chargement...</p>}

        {/* DASHBOARD */}
        {!loading && tab === "dashboard" && (
          <>
            {/* Stats */}
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: 16, marginBottom: 32 }}>
              {stats && [
                { label: "Pipelines", value: stats.pipelines, color: "#3b82f6" },
                { label: "Taux succès", value: stats.success + "%", color: "#10b981" },
                { label: "Déploiements", value: stats.deploys, color: "#8b5cf6" },
                { label: "Échecs", value: stats.failed, color: "#ef4444" },
              ].map((s) => (
                <div key={s.label} style={{ background: "white", padding: 20, borderRadius: 12, borderLeft: `4px solid ${s.color}`, boxShadow: "0 1px 3px rgba(0,0,0,0.1)" }}>
                  <div style={{ fontSize: 12, color: "#6b7280", textTransform: "uppercase" }}>{s.label}</div>
                  <div style={{ fontSize: 28, fontWeight: "bold", color: "#111827" }}>{s.value}</div>
                </div>
              ))}
            </div>

            {/* Déploiements */}
            <h3 style={{ marginBottom: 12 }}>Environnements</h3>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 16, marginBottom: 32 }}>
              {deployments.map((d) => (
                <div key={d.env} style={{ background: "white", padding: 16, borderRadius: 12, boxShadow: "0 1px 3px rgba(0,0,0,0.1)" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 8 }}>
                    <b>{d.env}</b>
                    <span style={{ fontSize: 12, padding: "4px 8px", borderRadius: 20, background: d.status === "healthy" ? "#d1fae5" : "#fef3c7", color: d.status === "healthy" ? "#065f46" : "#92400e" }}>
                      {d.status === "healthy" ? "Sain" : "Attention"}
                    </span>
                  </div>
                  <div style={{ fontSize: 13, color: "#6b7280" }}>Version: <code>{d.version}</code></div>
                </div>
              ))}
            </div>

            {/* Pipelines récentes */}
            <h3 style={{ marginBottom: 12 }}>Pipelines récentes</h3>
            <div style={{ background: "white", borderRadius: 12, boxShadow: "0 1px 3px rgba(0,0,0,0.1)", overflow: "hidden" }}>
              <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 14 }}>
                <thead style={{ background: "#f9fafb", textAlign: "left", fontSize: 12, textTransform: "uppercase", color: "#6b7280" }}>
                  <tr><th style={{ padding: "12px 16px" }}>Projet</th><th style={{ padding: "12px 16px" }}>Branche</th><th style={{ padding: "12px 16px" }}>Statut</th><th style={{ padding: "12px 16px" }}>Durée</th></tr>
                </thead>
                <tbody>
                  {pipelines.slice(0, 5).map((p) => (
                    <tr key={p.id} style={{ borderTop: "1px solid #f3f4f6" }}>
                      <td style={{ padding: "12px 16px", fontWeight: 500 }}>{p.project}</td>
                      <td style={{ padding: "12px 16px", fontFamily: "monospace", fontSize: 12 }}>{p.branch}</td>
                      <td style={{ padding: "12px 16px" }}>{statusColor(p.status)} {p.status}</td>
                      <td style={{ padding: "12px 16px", color: "#6b7280" }}>{p.duration}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}

        {/* PIPELINES */}
        {!loading && tab === "pipelines" && (
          <div style={{ background: "white", borderRadius: 12, padding: 24, boxShadow: "0 1px 3px rgba(0,0,0,0.1)" }}>
            <h2>Pipelines CI/CD</h2>
            {pipelines.map((p) => (
              <div key={p.id} style={{ display: "flex", justifyContent: "space-between", padding: "12px 0", borderBottom: "1px solid #f3f4f6" }}>
                <div>
                  <b>{p.project}</b> <code style={{ background: "#f3f4f6", padding: "2px 6px", borderRadius: 4, fontSize: 12 }}>{p.branch}</code>
                </div>
                <div>{statusColor(p.status)} {p.duration}</div>
              </div>
            ))}
          </div>
        )}

        {/* DEPLOIS */}
        {!loading && tab === "deploys" && (
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 16 }}>
            {deployments.map((d) => (
              <div key={d.env} style={{ background: "white", padding: 20, borderRadius: 12, boxShadow: "0 1px 3px rgba(0,0,0,0.1)" }}>
                <h3>{d.env}</h3>
                <p style={{ color: "#6b7280", fontSize: 14 }}>Version: <code>{d.version}</code></p>
                <span style={{ fontSize: 12, padding: "4px 8px", borderRadius: 20, background: d.status === "healthy" ? "#d1fae5" : "#fef3c7", color: d.status === "healthy" ? "#065f46" : "#92400e" }}>
                  {d.status === "healthy" ? "🟢 Sain" : "🟡 Attention"}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}