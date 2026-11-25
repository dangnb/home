import Image from "next/image";
import TiltCard3D from "@/components/ui/TiltCard3D";
import RevealOnScroll from "@/components/ui/RevealOnScroll";

interface TestimonialItem {
    name: string;
    role_vi?: string;
    role_en?: string;
    content_vi?: string;
    content_en?: string;
    avatar: string;
    [key: string]: string | undefined;
}

interface TestimonialsProps {
    lang: string;
    settings?: Record<string, string>;
}

export default function Testimonials({ lang, settings }: TestimonialsProps) {
    const fallback = (vi: string, en: string) => lang === "vi" ? vi : en;

    let testimonials: TestimonialItem[] = [];
    try {
        if (settings?.testimonialsData) {
            testimonials = JSON.parse(settings.testimonialsData);
        }
    } catch (_e) { }

    if (testimonials.length === 0) {
        testimonials = [
            {
                name: "Nguyễn Văn A",
                role_vi: "Giám đốc Cty ABC",
                role_en: "CEO of ABC Corp",
                content_vi: "Chất lượng dịch vụ tuyệt vời, đội ngũ hỗ trợ nhiệt tình. Chúng tôi rất hài lòng khi hợp tác.",
                content_en: "Excellent service quality, enthusiastic support team. We are very satisfied with our partnership.",
                avatar: "https://randomuser.me/api/portraits/men/32.jpg"
            },
            {
                name: "Trần Thị B",
                role_vi: "Trưởng phòng Marketing",
                role_en: "Marketing Manager",
                content_vi: "Giải pháp công nghệ mà công ty cung cấp đã giúp chúng tôi tối ưu 30% chi phí vận hành.",
                content_en: "The technology solution provided by the company helped us optimize operating costs by 30%.",
                avatar: "https://randomuser.me/api/portraits/women/44.jpg"
            }
        ];
    }

    return (
        <section className="testimonials-section section-padding">
            <div className="container">
                <RevealOnScroll variant="fade-up">
                    <div className="section-header text-center">
                        <span className="section-badge">
                            <i className="ph-fill ph-chat-centered-text"></i> {fallback("Đánh giá thực tế", "Testimonials")}
                        </span>
                        <h2 className="section-title">{fallback("Khách Hàng Nói Gì Về Chúng Tôi", "Client Testimonials")}</h2>
                        <div className="divider"></div>
                        <p className="section-subtitle">
                            {fallback("Sự hài lòng của khách hàng là thước đo thành công lớn nhất của chúng tôi.", "Customer satisfaction is our greatest measure of success.")}
                        </p>
                    </div>
                </RevealOnScroll>

                <div className="testimonials-grid">
                    {testimonials.map((item, idx) => (
                        <RevealOnScroll key={idx} variant="fade-up" delay={idx * 100}>
                            <TiltCard3D className="testimonial-card" maxTilt={5} style={{ height: "100%" }}>
                                <div>
                                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "16px" }}>
                                        <div className="testi-stars">
                                            <i className="ph-fill ph-star"></i>
                                            <i className="ph-fill ph-star"></i>
                                            <i className="ph-fill ph-star"></i>
                                            <i className="ph-fill ph-star"></i>
                                            <i className="ph-fill ph-star"></i>
                                        </div>
                                        <i className="ph-fill ph-quotes" style={{ fontSize: "28px", color: "var(--brand-green)", opacity: 0.5 }}></i>
                                    </div>
                                    <p className="testi-content">&ldquo;{lang === 'vi' ? item.content_vi : (item[`content_${lang}`] || item.content_en)}&rdquo;</p>
                                </div>
                                <div className="testi-author">
                                    <Image src={item.avatar} alt={item.name} className="testi-avatar" width={60} height={60} unoptimized />
                                    <div className="testi-info">
                                        <h4>{item.name}</h4>
                                        <span>{lang === 'vi' ? item.role_vi : (item[`role_${lang}`] || item.role_en)}</span>
                                    </div>
                                </div>
                            </TiltCard3D>
                        </RevealOnScroll>
                    ))}
                </div>
            </div>
        </section>
    );
}
