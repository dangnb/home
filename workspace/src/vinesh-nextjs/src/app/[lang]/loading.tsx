export default function Loading() {
  return (
    <div className="page-skeleton-wrapper" aria-hidden="true">
      <div
        style={{
          padding: "160px 24px 80px",
          background: "linear-gradient(180deg, #090e17 0%, #0f172a 100%)",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: "16px",
        }}
      >
        <div className="sk-shimmer-dark" style={{ width: "160px", height: "24px", borderRadius: "4px" }} />
        <div className="sk-shimmer-dark" style={{ width: "420px", maxWidth: "85%", height: "42px", borderRadius: "6px" }} />
        <div className="sk-shimmer-dark" style={{ width: "300px", maxWidth: "70%", height: "18px", borderRadius: "4px" }} />
      </div>

      <div className="container" style={{ padding: "56px 24px 80px" }}>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(290px, 1fr))", gap: "24px" }}>
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div
              key={i}
              style={{
                borderRadius: "8px",
                border: "1px solid #e2e8f0",
                background: "#ffffff",
                overflow: "hidden",
              }}
            >
              <div className="sk-shimmer" style={{ width: "100%", height: "196px" }} />
              <div style={{ padding: "20px", display: "flex", flexDirection: "column", gap: "10px" }}>
                <div className="sk-shimmer" style={{ width: "78%", height: "20px", borderRadius: "4px" }} />
                <div className="sk-shimmer" style={{ width: "95%", height: "13px", borderRadius: "4px" }} />
                <div className="sk-shimmer" style={{ width: "68%", height: "13px", borderRadius: "4px" }} />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
