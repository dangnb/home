"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { PublicPartnerItem } from "@/components/Partners";

interface PartnersDirectoryProps {
    partners: PublicPartnerItem[];
    lang: string;
}

export default function PartnersDirectory({ partners, lang }: PartnersDirectoryProps) {
    const isVi = lang === "vi";
    const fallback = (vi: string, en: string) => (isVi ? vi : en);

    const [selectedIndustry, setSelectedIndustry] = useState("ALL");
    const [query, setQuery] = useState("");

    const industries = useMemo(() => {
        const map = new Map<string, number>();
        const otherLabel = isVi ? "Lĩnh vực khác" : "Other Sectors";
        partners.forEach((p) => {
            const key = p.industry?.trim() || otherLabel;
            map.set(key, (map.get(key) ?? 0) + 1);
        });
        return Array.from(map.entries());
    }, [partners, isVi]);

    const filtered = useMemo(() => {
        const q = query.trim().toLowerCase();
        return partners.filter((p) => {
            const ind = p.industry?.trim() || (isVi ? "Lĩnh vực khác" : "Other Sectors");
            if (selectedIndustry !== "ALL" && ind !== selectedIndustry) return false;
            if (!q) return true;
            return (
                p.name.toLowerCase().includes(q) ||
                ind.toLowerCase().includes(q) ||
                (p.description && p.description.toLowerCase().includes(q))
            );
        });
    }, [partners, selectedIndustry, query, isVi]);

    return (
        <div>
            <div className="partners-directory-toolbar">
                <div className="partners-industry-tabs" role="tablist" aria-label={fallback("Lọc theo ngành nghề", "Filter by industry")}>
                    <button
                        type="button"
                        role="tab"
                        aria-selected={selectedIndustry === "ALL"}
                        onClick={() => setSelectedIndustry("ALL")}
                        className={`partners-industry-pill ${selectedIndustry === "ALL" ? "is-active" : ""}`}
                    >
                        <span>{fallback("Tất cả", "All")}</span>
                        <span className="partners-industry-count">{partners.length}</span>
                    </button>

                    {industries.map(([industry, count]) => (
                        <button
                            key={industry}
                            type="button"
                            role="tab"
                            aria-selected={selectedIndustry === industry}
                            onClick={() => setSelectedIndustry(industry)}
                            className={`partners-industry-pill ${selectedIndustry === industry ? "is-active" : ""}`}
                        >
                            <span>{industry}</span>
                            <span className="partners-industry-count">{count}</span>
                        </button>
                    ))}
                </div>

                <div className="partners-search-wrap">
                    <i className="ph ph-magnifying-glass"></i>
                    <input
                        type="search"
                        className="partners-search-input"
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                        placeholder={fallback("Tìm tên đối tác, lĩnh vực...", "Search partners or industry...")}
                    />
                </div>
            </div>

            {filtered.length > 0 ? (
                <div className="partners-directory-grid">
                    {filtered.map((partner) => (
                        <article key={partner.id} className="partner-dir-card">
                            <div className="partner-dir-logo-plate">
                                <Image
                                    src={partner.logoUrl}
                                    alt={partner.name}
                                    width={200}
                                    height={52}
                                    unoptimized
                                    style={{ maxHeight: "50px", width: "auto", objectFit: "contain" }}
                                />
                            </div>

                            <div className="partner-dir-meta">
                                {partner.industry && (
                                    <span className="partner-dir-industry">
                                        <i className="ph-fill ph-buildings"></i> {partner.industry}
                                    </span>
                                )}
                            </div>

                            <h2 className="partner-dir-name">{partner.name}</h2>

                            <p className="partner-dir-desc">
                                {partner.description ||
                                    fallback(
                                        "Đối tác chiến lược sử dụng dịch vụ kiểm định kỹ thuật an toàn, quan trắc môi trường và huấn luyện ATVSLĐ của WebCare.",
                                        "Strategic enterprise partner utilizing WebCare safety inspection, environmental monitoring, and occupational safety training."
                                    )}
                            </p>

                            <div className="partner-dir-footer">
                                <span style={{ color: "#64748b", fontWeight: 600, display: "inline-flex", alignItems: "center", gap: "5px" }}>
                                    <i className="ph-fill ph-seal-check" style={{ color: "#059669" }}></i>
                                    {fallback("Đối tác xác thực", "Verified Partner")}
                                </span>

                                {partner.websiteUrl && /^https?:\/\//i.test(partner.websiteUrl) && (
                                    <a
                                        href={partner.websiteUrl}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="partner-dir-link"
                                    >
                                        <span>Website</span>
                                        <i className="ph ph-arrow-square-out"></i>
                                    </a>
                                )}
                            </div>
                        </article>
                    ))}
                </div>
            ) : (
                <div style={{ textAlign: "center", padding: "56px 20px", background: "#ffffff", borderRadius: "10px", border: "1px solid #e2e8f0", color: "#64748b" }}>
                    <i className="ph ph-handshake" style={{ fontSize: "40px", display: "block", marginBottom: "10px", color: "#cbd5e1" }}></i>
                    {fallback("Không tìm thấy đối tác phù hợp với từ khóa của bạn.", "No matching partners found.")}
                </div>
            )}

            <div className="partners-cta-card">
                <div>
                    <h3 style={{ margin: "0 0 6px", fontFamily: "var(--font-display)", fontSize: "1.4rem", fontWeight: 800 }}>
                        {fallback("Trở thành Đối tác Doanh nghiệp cùng WebCare", "Partner with WebCare for Your Operations")}
                    </h3>
                    <p style={{ margin: 0, color: "#cbd5e1", maxWidth: "600px", fontSize: "0.95rem" }}>
                        {fallback(
                            "Liên hệ đội ngũ chuyên gia của chúng tôi để nhận phương án kiểm định an toàn, quan trắc môi trường và đào tạo trọn gói cho nhà máy của bạn.",
                            "Connect with our technical specialists for tailored inspection, environmental monitoring, and corporate safety training programs."
                        )}
                    </p>
                </div>
                <Link href={`/${lang}/lien-he`} className="btn btn-primary">
                    <i className="ph-fill ph-paper-plane-tilt"></i>
                    <span>{fallback("Liên hệ Hợp tác", "Request Partnership")}</span>
                </Link>
            </div>
        </div>
    );
}
