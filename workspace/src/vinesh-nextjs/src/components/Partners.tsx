import Image from "next/image";
import Link from "next/link";
import RevealOnScroll from "@/components/ui/RevealOnScroll";

export interface PublicPartnerItem {
    id: string;
    name: string;
    logoUrl: string;
    websiteUrl?: string | null;
    industry?: string | null;
    description?: string | null;
}

interface PartnersProps {
    lang: string;
    settings?: Record<string, string>;
    partners?: PublicPartnerItem[];
}

export default function Partners({ lang, settings, partners: dbPartners }: PartnersProps) {
    const fallback = (vi: string, en: string) => (lang === "vi" ? vi : en);

    const defaultPartners: PublicPartnerItem[] = [
        { id: "p-1", name: "VSIP Industrial Park", logoUrl: "/assets/partners/vsip-industrial.svg", industry: "Khu công nghiệp" },
        { id: "p-2", name: "PetroTech Energy Group", logoUrl: "/assets/partners/petro-tech.svg", industry: "Năng lượng & Dầu khí" },
        { id: "p-3", name: "VinaSteel Heavy Industries", logoUrl: "/assets/partners/vinasteel.svg", industry: "Sản xuất & Cơ khí" },
        { id: "p-4", name: "Mekong Foods JSC", logoUrl: "/assets/partners/mekong-food.svg", industry: "Thực phẩm & Dược phẩm" },
        { id: "p-5", name: "Saigon Logistics", logoUrl: "/assets/partners/saigon-logistics.svg", industry: "Logistics & Xây dựng" },
        { id: "p-6", name: "Pacific Pharma GMP", logoUrl: "/assets/partners/pacific-pharma.svg", industry: "Thực phẩm & Dược phẩm" },
        { id: "p-7", name: "VietBuild M&E Engineering", logoUrl: "/assets/partners/vietbuild-mep.svg", industry: "Logistics & Xây dựng" },
        { id: "p-8", name: "GreenPower Vietnam", logoUrl: "/assets/partners/greenpower-vn.svg", industry: "Năng lượng & Dầu khí" },
    ];

    const defaultNameByUrl = new Map(defaultPartners.map((item) => [item.logoUrl, item.name]));

    // Priority: 1) Dedicated Partner table -> 2) Legacy settings.partnerLogos -> 3) Default industrial partners
    let partners: PublicPartnerItem[] = [];
    if (dbPartners && dbPartners.length > 0) {
        partners = dbPartners;
    } else if (settings?.partnerLogos && settings.partnerLogos.trim() !== "") {
        const urls = settings.partnerLogos
            .split("\n")
            .map((u) => u.trim())
            .filter((u) => u !== "");
        partners = urls.map((url, i) => ({
            id: `legacy-${i}`,
            logoUrl: url,
            name: defaultNameByUrl.get(url) || `Partner ${i + 1}`,
        }));
    } else {
        partners = defaultPartners;
    }

    const baseTrack: PublicPartnerItem[] = [];
    if (partners.length > 0) {
        while (baseTrack.length < 6) {
            baseTrack.push(...partners);
        }
    }

    const renderPartnerTile = (partner: PublicPartnerItem, key: string, decorative = false) => {
        const content = (
            <Image
                src={partner.logoUrl}
                alt={decorative ? "" : partner.name}
                width={215}
                height={56}
                unoptimized
                style={{ height: "46px", width: "auto", objectFit: "contain" }}
            />
        );

        if (!decorative && partner.websiteUrl && /^https?:\/\//i.test(partner.websiteUrl)) {
            return (
                <a
                    key={key}
                    href={partner.websiteUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="partner-logo"
                    title={partner.industry ? `${partner.name} — ${partner.industry}` : partner.name}
                >
                    {content}
                </a>
            );
        }

        return (
            <div
                className="partner-logo"
                key={key}
                aria-hidden={decorative || undefined}
                title={decorative ? undefined : partner.industry ? `${partner.name} — ${partner.industry}` : partner.name}
            >
                {content}
            </div>
        );
    };

    return (
        <section className="partners-section" style={{ padding: "64px 0", borderTop: "1px solid var(--border-light)" }}>
            <div className="container">
                <RevealOnScroll variant="fade-up">
                    <div style={{ textAlign: "center", marginBottom: "34px" }}>
                        <span className="section-badge" style={{ marginBottom: "8px" }}>
                            <i className="ph-fill ph-handshake"></i> {fallback("Đồng hành cùng phát triển", "Trusted Network")}
                        </span>
                        <h3 style={{ color: "var(--primary-color)", fontSize: "1.45rem", fontWeight: "800", margin: "8px 0 6px 0", fontFamily: "var(--font-display)" }}>
                            {fallback("Đối Tác & Khách Hàng Tiêu Biểu", "Our Trusted Partners & Clients")}
                        </h3>
                        <p style={{ color: "var(--text-muted)", fontSize: "0.95rem", margin: 0 }}>
                            {fallback(
                                "Được tin tưởng bởi các khu công nghiệp, tập đoàn sản xuất và doanh nghiệp hàng đầu trên toàn quốc.",
                                "Trusted by leading industrial parks, manufacturing groups, and enterprises nationwide."
                            )}
                        </p>
                    </div>
                </RevealOnScroll>

                <RevealOnScroll variant="fade-up" delay={100}>
                    <div className="partners-marquee-viewport">
                        <div className="partners-marquee-track">
                            {baseTrack.map((partner, idx) => renderPartnerTile(partner, `a-${partner.id}-${idx}`, false))}
                            {baseTrack.map((partner, idx) => renderPartnerTile(partner, `b-${partner.id}-${idx}`, true))}
                        </div>
                    </div>
                </RevealOnScroll>

                <RevealOnScroll variant="fade-up" delay={160}>
                    <div style={{ textAlign: "center", marginTop: "26px" }}>
                        <Link
                            href={`/${lang}/doi-tac`}
                            style={{
                                display: "inline-flex",
                                alignItems: "center",
                                gap: "8px",
                                padding: "9px 18px",
                                borderRadius: "6px",
                                border: "1px solid var(--brand-green-border)",
                                background: "#ffffff",
                                color: "var(--brand-green)",
                                fontSize: "0.88rem",
                                fontWeight: 700,
                                textDecoration: "none",
                                transition: "all 0.2s ease",
                            }}
                        >
                            <span>{fallback("Xem danh mục đối tác theo ngành nghề", "View Full Partner Directory")}</span>
                            <i className="ph-bold ph-arrow-right"></i>
                        </Link>
                    </div>
                </RevealOnScroll>
            </div>
        </section>
    );
}
