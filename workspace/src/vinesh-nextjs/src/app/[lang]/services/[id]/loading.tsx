export default function ServiceDetailLoading() {
  return (
    <div className="page-skeleton-wrapper" aria-hidden="true">
      <div
        style={{
          padding: "152px 0 64px",
          background: "linear-gradient(180deg, #090e17 0%, #0f172a 100%)",
        }}
      >
        <div className="container" style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
          <div className="sk-shimmer-dark" style={{ width: "220px", height: "18px", borderRadius: "4px" }} />
          <div className="sk-shimmer-dark" style={{ width: "140px", height: "26px", borderRadius: "4px" }} />
          <div className="sk-shimmer-dark" style={{ width: "68%", height: "42px", borderRadius: "6px" }} />
          <div className="sk-shimmer-dark" style={{ width: "360px", maxWidth: "90%", height: "16px", borderRadius: "4px" }} />
        </div>
      </div>

      <div className="container" style={{ padding: "48px 24px 80px" }}>
        <div className="sk-detail-grid">
          <div style={{ background: "#fff", border: "1px solid #e2e8f0", borderRadius: "8px", overflow: "hidden" }}>
            <div className="sk-shimmer" style={{ width: "100%", height: "340px" }} />
            <div style={{ padding: "28px", display: "flex", flexDirection: "column", gap: "12px" }}>
              <div className="sk-shimmer" style={{ width: "55%", height: "24px", borderRadius: "4px" }} />
              <div className="sk-shimmer" style={{ width: "100%", height: "14px", borderRadius: "4px" }} />
              <div className="sk-shimmer" style={{ width: "96%", height: "14px", borderRadius: "4px" }} />
              <div className="sk-shimmer" style={{ width: "84%", height: "14px", borderRadius: "4px" }} />
            </div>
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
            <div className="sk-shimmer" style={{ width: "100%", height: "210px", borderRadius: "8px" }} />
            <div className="sk-shimmer" style={{ width: "100%", height: "260px", borderRadius: "8px" }} />
          </div>
        </div>
      </div>
    </div>
  );
}
