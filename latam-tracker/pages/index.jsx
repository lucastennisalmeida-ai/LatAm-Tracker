import { useState, useCallback } from "react";
import Head from "next/head";

const COMPANIES = [
  { id: "enel-chile",     name: "Enel Chile",     country: "🇨🇱", ticker: "ENIC"    },
  { id: "colbun",         name: "Colbún",          country: "🇨🇱", ticker: "COLBUN"  },
  { id: "aguas-andinas",  name: "Águas Andinas",   country: "🇨🇱", ticker: "AGUAS-A" },
  { id: "tgs",            name: "TGS",             country: "🇦🇷", ticker: "TGS"     },
  { id: "pampa",          name: "Pampa Energía",   country: "🇦🇷", ticker: "PAM"     },
  { id: "central-puerto", name: "Central Puerto",  country: "🇦🇷", ticker: "CEPU"    },
  { id: "pinfra",         name: "Pinfra",          country: "🇲🇽", ticker: "PINFRA"  },
];

const FLAG_COLORS = {
  "🇨🇱": { bg: "#d52b1e", glow: "#d52b1e33" },
  "🇦🇷": { bg: "#74ACDF", glow: "#74ACDF33" },
  "🇲🇽": { bg: "#006847", glow: "#00684733" },
};

function getToday() {
  return new Date().toLocaleDateString("pt-BR", { day: "2-digit", month: "short", year: "numeric" });
}

function NewsCard({ company, result, loading, onFetch }) {
  const colors = FLAG_COLORS[company.country];
  return (
    <div style={{
      background: "rgba(255,255,255,0.03)",
      border: "1px solid rgba(255,255,255,0.08)",
      borderRadius: 12,
      overflow: "hidden",
      display: "flex",
      flexDirection: "column",
      transition: "border-color 0.2s, box-shadow 0.2s",
    }}
    onMouseEnter={e => {
      e.currentTarget.style.borderColor = "rgba(255,255,255,0.15)";
      e.currentTarget.style.boxShadow = `0 0 24px ${colors.glow}`;
    }}
    onMouseLeave={e => {
      e.currentTarget.style.borderColor = "rgba(255,255,255,0.08)";
      e.currentTarget.style.boxShadow = "none";
    }}
    >
      <div style={{
        display: "flex", alignItems: "center", justifyContent: "space-between",
        padding: "14px 16px 12px",
        borderBottom: "1px solid rgba(255,255,255,0.06)",
        background: `linear-gradient(135deg, ${colors.glow} 0%, transparent 70%)`,
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <span style={{ fontSize: 20 }}>{company.country}</span>
          <div>
            <div style={{ fontFamily: "monospace", fontSize: 13, fontWeight: 600, color: "#f0f0f0" }}>
              {company.name}
            </div>
            <div style={{ fontSize: 10, color: "#555", fontFamily: "monospace", letterSpacing: "0.1em", marginTop: 1 }}>
              {company.ticker}
            </div>
          </div>
        </div>
        <button
          onClick={() => onFetch(company)}
          disabled={loading}
          style={{
            background: loading ? "rgba(255,255,255,0.03)" : `${colors.bg}22`,
            border: `1px solid ${loading ? "rgba(255,255,255,0.08)" : colors.bg + "55"}`,
            borderRadius: 6, color: loading ? "#444" : "#bbb",
            fontSize: 11, fontFamily: "monospace",
            padding: "5px 12px", cursor: loading ? "not-allowed" : "pointer",
            letterSpacing: "0.04em", transition: "all 0.15s",
          }}
        >
          {loading ? "buscando…" : result ? "↻ atualizar" : "buscar news"}
        </button>
      </div>

      <div style={{ padding: "12px 16px", flex: 1, minHeight: 90 }}>
        {!result && !loading && (
          <p style={{ color: "#333", fontSize: 12, fontFamily: "monospace", margin: 0 }}>— sem dados —</p>
        )}
        {loading && (
          <div style={{ display: "flex", alignItems: "center", gap: 8, paddingTop: 4 }}>
            <span style={{
              display: "inline-block", width: 7, height: 7, borderRadius: "50%",
              background: colors.bg, animation: "pulse 1s ease-in-out infinite",
            }} />
            <span style={{ color: "#444", fontSize: 12, fontFamily: "monospace" }}>consultando fontes…</span>
          </div>
        )}
        {result && !loading && (
          <div>
            <p style={{
              fontSize: 13, lineHeight: 1.7, color: "#c8c8c8",
              fontFamily: "system-ui, sans-serif", whiteSpace: "pre-wrap", margin: 0,
            }}>
              {result.summary}
            </p>
            <p style={{
              marginTop: 10, paddingTop: 8,
              borderTop: "1px solid rgba(255,255,255,0.05)",
              color: "#383838", fontSize: 10, fontFamily: "monospace", margin: "10px 0 0",
            }}>
              {result.timestamp}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

export default function Home() {
  const [results, setResults] = useState({});
  const [loading, setLoading] = useState({});
  const [fetchingAll, setFetchingAll] = useState(false);
  const today = getToday();

  const fetchNews = useCallback(async (company) => {
    setLoading(prev => ({ ...prev, [company.id]: true }));
    try {
      const res = await fetch("/api/news", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ company: company.name, ticker: company.ticker, today }),
      });
      const data = await res.json();
      setResults(prev => ({
        ...prev,
        [company.id]: {
          summary: data.summary || data.error || "Sem resposta.",
          timestamp: `atualizado às ${new Date().toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" })} · ${today}`,
        },
      }));
    } catch {
      setResults(prev => ({
        ...prev,
        [company.id]: { summary: "Erro ao buscar. Tente novamente.", timestamp: null },
      }));
    } finally {
      setLoading(prev => ({ ...prev, [company.id]: false }));
    }
  }, [today]);

  const fetchAll = async () => {
    setFetchingAll(true);
    await Promise.all(COMPANIES.map(c => fetchNews(c)));
    setFetchingAll(false);
  };

  const anyLoading = Object.values(loading).some(Boolean);

  return (
    <>
      <Head>
        <title>LatAm News Tracker · SPX</title>
        <meta name="viewport" content="width=device-width, initial-scale=1" />
      </Head>

      <style>{`
        *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
        body { background: #0a0a0b; color: #e8e8e8; }
        @keyframes pulse { 0%,100%{opacity:1} 50%{opacity:0.25} }
        ::-webkit-scrollbar { width: 4px; }
        ::-webkit-scrollbar-thumb { background: #2a2a2a; border-radius: 2px; }
      `}</style>

      <div style={{ minHeight: "100vh", padding: "36px 24px", maxWidth: 1020, margin: "0 auto" }}>

        {/* Header */}
        <div style={{ display: "flex", alignItems: "flex-end", justifyContent: "space-between", flexWrap: "wrap", gap: 16, marginBottom: 28 }}>
          <div>
            <p style={{ fontSize: 10, fontFamily: "monospace", letterSpacing: "0.2em", color: "#444", textTransform: "uppercase", marginBottom: 6 }}>
              SPX Capital · Cobertura Internacional
            </p>
            <h1 style={{ fontSize: 28, fontWeight: 700, letterSpacing: "-0.03em", color: "#f5f5f5" }}>
              LatAm News Tracker
            </h1>
            <p style={{ marginTop: 4, fontSize: 12, color: "#3a3a3a", fontFamily: "monospace" }}>
              Chile · Argentina · México — {today}
            </p>
          </div>
          <button
            onClick={fetchAll}
            disabled={anyLoading}
            style={{
              background: anyLoading ? "rgba(255,255,255,0.03)" : "rgba(255,255,255,0.07)",
              border: "1px solid rgba(255,255,255,0.1)",
              borderRadius: 8, color: anyLoading ? "#333" : "#999",
              fontSize: 12, fontFamily: "monospace",
              padding: "10px 20px", cursor: anyLoading ? "not-allowed" : "pointer",
              letterSpacing: "0.06em", transition: "all 0.15s",
            }}
            onMouseEnter={e => { if (!anyLoading) e.currentTarget.style.background = "rgba(255,255,255,0.11)"; }}
            onMouseLeave={e => { e.currentTarget.style.background = anyLoading ? "rgba(255,255,255,0.03)" : "rgba(255,255,255,0.07)"; }}
          >
            {fetchingAll ? "buscando todas…" : "↻ buscar todas"}
          </button>
        </div>

        {/* Country tags */}
        <div style={{ display: "flex", gap: 10, marginBottom: 24, flexWrap: "wrap" }}>
          {[
            ["🇨🇱", "Chile", "Enel Chile · Colbún · Águas Andinas"],
            ["🇦🇷", "Argentina", "TGS · Pampa · Central Puerto"],
            ["🇲🇽", "México", "Pinfra"],
          ].map(([flag, country, cos]) => (
            <div key={country} style={{
              display: "flex", alignItems: "center", gap: 8,
              background: "rgba(255,255,255,0.03)",
              border: "1px solid rgba(255,255,255,0.06)",
              borderRadius: 6, padding: "6px 12px",
            }}>
              <span style={{ fontSize: 14 }}>{flag}</span>
              <div>
                <p style={{ fontSize: 10, fontFamily: "monospace", color: "#555", letterSpacing: "0.08em" }}>{country}</p>
                <p style={{ fontSize: 10, color: "#333", fontFamily: "monospace" }}>{cos}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Grid */}
        <div style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fill, minmax(290px, 1fr))",
          gap: 14,
        }}>
          {COMPANIES.map(c => (
            <NewsCard
              key={c.id}
              company={c}
              result={results[c.id]}
              loading={loading[c.id] || false}
              onFetch={fetchNews}
            />
          ))}
        </div>

        <p style={{ marginTop: 28, textAlign: "center", fontSize: 10, color: "#242424", fontFamily: "monospace", letterSpacing: "0.05em" }}>
          dados via web search · uso interno de análise · SPX Capital
        </p>
      </div>
    </>
  );
}
