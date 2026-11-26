export default function AdminLoading() {
    return (
        <div className="admin-container-large" role="status" aria-label="Đang tải trang quản trị">
            {/* Header Skeleton */}
            <div className="admin-page-header" style={{ marginBottom: "22px" }}>
                <div style={{ display: "flex", flexDirection: "column", gap: "8px", width: "100%", maxWidth: "360px" }}>
                    <div className="sk-shimmer" style={{ height: "28px", width: "68%", borderRadius: "6px" }} />
                    <div className="sk-shimmer" style={{ height: "14px", width: "92%", borderRadius: "4px" }} />
                </div>
                <div className="sk-shimmer" style={{ height: "38px", width: "152px", borderRadius: "6px" }} />
            </div>

            {/* 4 KPI Stat Cards Skeleton */}
            <div className="admin-stat-grid">
                {[1, 2, 3, 4].map((i) => (
                    <div key={i} className="admin-stat-card" style={{ pointerEvents: "none" }}>
                        <div className="sk-shimmer" style={{ width: "44px", height: "44px", borderRadius: "8px", flexShrink: 0 }} />
                        <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: "8px" }}>
                            <div className="sk-shimmer" style={{ height: "11px", width: "60%", borderRadius: "4px" }} />
                            <div className="sk-shimmer" style={{ height: "24px", width: "38%", borderRadius: "6px" }} />
                        </div>
                    </div>
                ))}
            </div>

            {/* Table Card Skeleton */}
            <div className="admin-card admin-card-flush">
                <div style={{ padding: "16px 18px", borderBottom: "1px solid #e2e8f0", display: "flex", justifyContent: "space-between", gap: "12px", flexWrap: "wrap" }}>
                    <div style={{ display: "flex", gap: "8px" }}>
                        <div className="sk-shimmer" style={{ height: "32px", width: "84px", borderRadius: "6px" }} />
                        <div className="sk-shimmer" style={{ height: "32px", width: "96px", borderRadius: "6px" }} />
                        <div className="sk-shimmer" style={{ height: "32px", width: "88px", borderRadius: "6px" }} />
                    </div>
                    <div className="sk-shimmer" style={{ height: "34px", width: "240px", borderRadius: "6px" }} />
                </div>

                <div style={{ padding: "8px 18px 16px" }}>
                    {[1, 2, 3, 4, 5, 6].map((row) => (
                        <div
                            key={row}
                            style={{
                                display: "grid",
                                gridTemplateColumns: "48px 68px 1.6fr 1fr 120px 96px",
                                gap: "14px",
                                alignItems: "center",
                                padding: "14px 0",
                                borderBottom: row < 6 ? "1px solid #f1f5f9" : "none",
                            }}
                        >
                            <div className="sk-shimmer" style={{ height: "24px", width: "32px", borderRadius: "4px" }} />
                            <div className="sk-shimmer" style={{ height: "42px", width: "58px", borderRadius: "6px" }} />
                            <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
                                <div className="sk-shimmer" style={{ height: "14px", width: "75%", borderRadius: "4px" }} />
                                <div className="sk-shimmer" style={{ height: "11px", width: "52%", borderRadius: "4px" }} />
                            </div>
                            <div className="sk-shimmer" style={{ height: "22px", width: "86px", borderRadius: "4px" }} />
                            <div className="sk-shimmer" style={{ height: "24px", width: "92px", borderRadius: "4px" }} />
                            <div style={{ display: "flex", gap: "6px", justifyContent: "flex-end" }}>
                                <div className="sk-shimmer" style={{ height: "32px", width: "32px", borderRadius: "6px" }} />
                                <div className="sk-shimmer" style={{ height: "32px", width: "32px", borderRadius: "6px" }} />
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}
