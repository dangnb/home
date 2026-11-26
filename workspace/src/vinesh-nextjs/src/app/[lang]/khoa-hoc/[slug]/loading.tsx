export default function CourseDetailLoading() {
  return (
    <div className="page-skeleton-wrapper" aria-hidden="true">
      <div
        style={{
          padding: "152px 0 64px",
          background: "linear-gradient(180deg, #090e17 0%, #0f172a 100%)",
        }}
      >
        <div className="container" style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
          <div className="sk-shimmer-dark" style={{ width: "210px", height: "18px", borderRadius: "4px" }} />
          <div className="sk-shimmer-dark" style={{ width: "64%", height: "42px", borderRadius: "6px" }} />
          <div style={{ display: "flex", gap: "12px", marginTop: "4px" }}>
            <div className="sk-shimmer-dark" style={{ width: "120px", height: "28px", borderRadius: "4px" }} />
            <div className="sk-shimmer-dark" style={{ width: "140px", height: "28px", borderRadius: "4px" }} />
          </div>
        </div>
      </div>

      <div className="container" style={{ padding: "48px 24px 80px" }}>
        <div className="sk-detail-grid">
          <div style={{ background: "#fff", border: "1px solid #e2e8f0", borderRadius: "8px", overflow: "hidden" }}>
            <div className="sk-shimmer" style={{ width: "100%", height: "320px" }} />
            <div style={{ padding: "28px", display: "flex", flexDirection: "column", gap: "12px" }}>
              <div className="sk-shimmer" style={{ width: "50%", height: "24px", borderRadius: "4px" }} />
              <div className="sk-shimmer" style={{ width: "100%", height: "14px", borderRadius: "4px" }} />
              <div className="sk-shimmer" style={{ width: "94%", height: "14px", borderRadius: "4px" }} />
              <div className="sk-shimmer" style={{ width: "86%", height: "14px", borderRadius: "4px" }} />
            </div>
          </div>

          <div style={{ background: "#fff", border: "1px solid #e2e8f0", borderRadius: "8px", padding: "24px", display: "flex", flexDirection: "column", gap: "14px" }}>
            <div className="sk-shimmer" style={{ width: "60%", height: "24px", borderRadius: "4px" }} />
            <div className="sk-shimmer" style={{ width: "100%", height: "42px", borderRadius: "6px" }} />
            <div className="sk-shimmer" style={{ width: "100%", height: "42px", borderRadius: "6px" }} />
            <div className="sk-shimmer" style={{ width: "100%", height: "42px", borderRadius: "6px" }} />
            <div className="sk-shimmer" style={{ width: "100%", height: "46px", borderRadius: "6px", marginTop: "8px" }} />
          </div>
        </div>
      </div>
    </div>
  );
}
