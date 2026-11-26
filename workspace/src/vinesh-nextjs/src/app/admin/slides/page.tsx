import prisma from "@/lib/prisma";
import Link from "next/link";
import Image from "next/image";
import DeleteButton from "../services/DeleteButton";
import SlideStatusToggle from "./SlideStatusToggle";
import { deleteSlide } from "../actions";
import { getTranslation } from "@/lib/utils";
import { sanitizeServiceImageUrl } from "@/lib/queries";

export default async function SlidesList() {
    const slides = await prisma.slide
        .findMany({
            orderBy: { order: "asc" },
        })
        .catch(() => []);

    const activeCount = slides.filter((s) => s.isActive).length;

    return (
        <div className="admin-container-large">
            <div className="admin-page-header">
                <div className="admin-page-header-left">
                    <h1 className="admin-page-title">Quản lý Slider &amp; Băng rôn</h1>
                    <p className="admin-page-subtitle">
                        Đang hiển thị <strong>{activeCount}/{slides.length}</strong> banner trên Hero trang chủ. Nhấn trực tiếp vào nhãn trạng thái để bật/tắt nhanh.
                    </p>
                </div>
                <Link href="/admin/slides/new" className="admin-btn btn-primary">
                    <i className="ph ph-plus-circle"></i> Tạo Slide mới
                </Link>
            </div>

            {slides.length > 0 ? (
                <div className="admin-slides-grid">
                    {slides.map((slide) => {
                        const title = getTranslation(slide.translations, "vi", "title") || "Chưa có tiêu đề";
                        const subtitle = getTranslation(slide.translations, "vi", "subtitle") || "";
                        const desc = getTranslation(slide.translations, "vi", "desc") || "";
                        const safeImg = sanitizeServiceImageUrl(slide.imageUrl);

                        return (
                            <article key={slide.id} className="admin-slide-card">
                                <div className="admin-slide-media">
                                    <Image
                                        src={safeImg}
                                        alt={title}
                                        fill
                                        unoptimized
                                        sizes="(max-width: 768px) 100vw, 380px"
                                        style={{ objectFit: "cover" }}
                                    />
                                    <div className="admin-slide-overlay" />
                                    <div className="admin-slide-badges-left">
                                        <span className="admin-slide-pill">
                                            <i className="ph ph-hash"></i> Thứ tự {slide.order}
                                        </span>
                                    </div>
                                    <div className="admin-slide-badges-right">
                                        <SlideStatusToggle id={slide.id} isActive={slide.isActive} title={title} />
                                    </div>
                                </div>

                                <div className="admin-slide-body">
                                    {subtitle && (
                                        <span style={{ fontSize: "0.74rem", fontWeight: 700, color: "#059669", textTransform: "uppercase", letterSpacing: "0.04em" }}>
                                            {subtitle}
                                        </span>
                                    )}
                                    <h3 className="admin-slide-title">{title}</h3>
                                    <p className="admin-slide-desc">
                                        {desc || "Chưa có mô tả ngắn cho slide này."}
                                    </p>
                                </div>

                                <div className="admin-slide-footer">
                                    <span style={{ fontSize: "0.78rem", color: "#64748b", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                                        {slide.linkUrl && slide.linkUrl !== "#" ? (
                                            <span className="admin-code">{slide.linkUrl}</span>
                                        ) : (
                                            "Mặc định (#services)"
                                        )}
                                    </span>
                                    <div className="td-actions">
                                        <Link href={`/admin/slides/${slide.id}`} className="admin-btn btn-outline btn-sm">
                                            <i className="ph ph-pencil-simple"></i> Sửa
                                        </Link>
                                        <DeleteButton
                                            action={deleteSlide.bind(null, slide.id)}
                                            title="Xóa Slide?"
                                            description={`Bạn có chắc muốn xóa slide "${title}"? Hành động này không thể hoàn tác.`}
                                        />
                                    </div>
                                </div>
                            </article>
                        );
                    })}
                </div>
            ) : (
                <div className="admin-card">
                    <div className="admin-empty-state">
                        <i className="ph ph-images"></i>
                        <p style={{ margin: "0 0 16px" }}>Chưa có Slide nào được tạo.</p>
                        <Link href="/admin/slides/new" className="admin-btn btn-primary">
                            <i className="ph ph-plus-circle"></i> Tạo Slide đầu tiên
                        </Link>
                    </div>
                </div>
            )}
        </div>
    );
}
