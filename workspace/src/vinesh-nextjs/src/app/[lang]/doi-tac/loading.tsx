export default function PartnersLoading() {
  return (
    <div className="page-skeleton-wrapper" aria-hidden="true">
      <div
        style={{
          padding: "152px 0 68px",
          background: "linear-gradient(180deg, #090e17 0%, #0f172a 100%)",
        }}
      >
        <div className="container" style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
          <div className="sk-shimmer-dark" style={{ width: "190px", height: "24px", borderRadius: "4px" }} />
          <div className="sk-shimmer-dark" style={{ width: "420px", maxWidth: "88%", height: "42px", borderRadius: "6px" }} />
          <div className="sk-shimmer-dark" style={{ width: "520px", maxWidth: "92%", height: "18px", borderRadius: "4px" }} />
        </div>
      </div>

      <div className="container" style={{ padding: "48px 24px 80px" }}>
        <div style={{ display: "flex", justifyContent: "space-between", gap: "12px", marginBottom: "28px", flexWrap: "wrap" }}>
          <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
            {[1, 2, 3, 4, 5].map((i) => (
              <div key={i} className="sk-shimmer" style={{ width: "118px", height: "36px", borderRadius: "6px" }} />
            ))}
          </div>
          <div className="sk-shimmer" style={{ width: "250px", height: "36px", borderRadius: "6px" }} />
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(290px, 1fr))", gap: "22px" }}>
          {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
            <div key={i} style={{ background: "#fff", border: "1px solid #e2e8f0", borderRadius: "10px", padding: "22px", display: "flex", flexDirection: "column", gap: "12px" }}>
              <div className="sk-shimmer" style={{ width: "100%", height: "76px", borderRadius: "6px" }} />
              <div className="sk-shimmer" style={{ width: "110px", height: "22px", borderRadius: "4px" }} />
              <div className="sk-shimmer" style={{ width: "70%", height: "18px", borderRadius: "4px" }} />
              <div className="sk-shimmer" style={{ width: "100%", height: "13px", borderRadius: "4px" }} />
              <div className="sk-shimmer" style={{ width: "80%", height: "13px", borderRadius: "4px" }} />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
