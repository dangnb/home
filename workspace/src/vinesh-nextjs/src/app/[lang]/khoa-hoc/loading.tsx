export default function CoursesLoading() {
  return (
    <div className="page-skeleton-wrapper" aria-hidden="true">
      <div
        style={{
          padding: "152px 0 68px",
          background: "linear-gradient(180deg, #090e17 0%, #0f172a 100%)",
        }}
      >
        <div className="container" style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
          <div className="sk-shimmer-dark" style={{ width: "170px", height: "24px", borderRadius: "4px" }} />
          <div className="sk-shimmer-dark" style={{ width: "440px", maxWidth: "88%", height: "42px", borderRadius: "6px" }} />
          <div className="sk-shimmer-dark" style={{ width: "540px", maxWidth: "92%", height: "18px", borderRadius: "4px" }} />
        </div>
      </div>

      <div className="container" style={{ padding: "48px 24px 80px" }}>
        <div style={{ display: "flex", justifyContent: "space-between", gap: "12px", marginBottom: "28px", flexWrap: "wrap" }}>
          <div style={{ display: "flex", gap: "8px" }}>
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="sk-shimmer" style={{ width: "108px", height: "38px", borderRadius: "6px" }} />
            ))}
          </div>
          <div className="sk-shimmer" style={{ width: "260px", height: "38px", borderRadius: "6px" }} />
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(310px, 1fr))", gap: "24px" }}>
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div key={i} style={{ background: "#fff", border: "1px solid #e2e8f0", borderRadius: "8px", overflow: "hidden" }}>
              <div className="sk-shimmer" style={{ width: "100%", height: "200px" }} />
              <div style={{ padding: "20px", display: "flex", flexDirection: "column", gap: "10px" }}>
                <div className="sk-shimmer" style={{ width: "80%", height: "20px", borderRadius: "4px" }} />
                <div className="sk-shimmer" style={{ width: "92%", height: "14px", borderRadius: "4px" }} />
                <div className="sk-shimmer" style={{ width: "45%", height: "20px", borderRadius: "4px", marginTop: "8px" }} />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
