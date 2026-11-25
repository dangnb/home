import prisma from "@/lib/prisma";
import bcrypt from "bcrypt";

export async function seedDemoData(force = false) {
    console.log("🌱 Starting bilingual demo data seeding...");

    // 1. NGÔN NGỮ (Languages)
    const languages = [
        { code: "vi", name: "Tiếng Việt", isDefault: true, isActive: true },
        { code: "en", name: "English", isDefault: false, isActive: true },
    ];

    for (const lang of languages) {
        await prisma.language.upsert({
            where: { code: lang.code },
            update: { name: lang.name, isDefault: lang.isDefault, isActive: true },
            create: lang,
        });
    }
    console.log("✅ Languages seeded: vi & en");

    // 2. TÀI KHOẢN QUẢN TRỊ (Admin User)
    const adminEmail = process.env.ADMIN_EMAIL || "admin@example.com";
    const adminPassword = process.env.ADMIN_PASSWORD || "admin123456";

    const existingAdmin = await prisma.user.findUnique({ where: { email: adminEmail } });
    if (!existingAdmin) {
        const hashedPassword = await bcrypt.hash(adminPassword, 10);
        await prisma.user.create({
            data: {
                name: "WebCare Administrator",
                email: adminEmail,
                password: hashedPassword,
                role: "ADMIN",
            },
        });
        console.log(`✅ Admin user created: ${adminEmail}`);
    }

    // 3. CẤU HÌNH HỆ THỐNG SONG NGỮ (Bilingual Settings)
    const settings = [
        { key: "siteName", value: "WebCare" },
        { key: "phone", value: "0984 929 693" },
        { key: "email", value: "info@webcare.vn" },
        { key: "address", value: "Khu Công nghiệp VSIP I, TP. Thuận An, Bình Dương" },
        { key: "address_en", value: "VSIP I Industrial Park, Thuan An City, Binh Duong Province, Vietnam" },

        // Hero section
        { key: "heroTitle", value: "GIẢI PHÁP CHĂM SÓC & VẬN HÀNH DOANH NGHIỆP" },
        { key: "heroTitle_en", value: "ENTERPRISE CARE & OPERATIONAL EXCELLENCE" },
        { key: "heroSubtitle", value: "WebCare - An Toàn, Chất Lượng & Bền Vững" },
        { key: "heroSubtitle_en", value: "WebCare - Safety, Quality & Sustainable Growth" },
        { key: "heroDesc", value: "Đồng hành cùng doanh nghiệp phát triển bền vững với các giải pháp tư vấn toàn diện, dịch vụ kỹ thuật và hỗ trợ chuyên nghiệp hàng đầu." },
        { key: "heroDesc_en", value: "Partnering with enterprises for sustainable growth through leading comprehensive consulting solutions, technical inspection, and professional services." },

        // About Us section
        { key: "aboutTitle", value: "Về Chúng Tôi" },
        { key: "aboutTitle_en", value: "About Us" },
        { key: "aboutSubtitle", value: "Chúng tôi là đối tác tin cậy trong sự phát triển bền vững của bạn" },
        { key: "aboutSubtitle_en", value: "We are your trusted partner in sustainable business growth" },
        { key: "aboutDesc1", value: "Với hơn 10 năm kinh nghiệm trong ngành, WebCare tự hào cung cấp các giải pháp tối ưu giúp hàng trăm doanh nghiệp tuân thủ pháp luật, bảo vệ người lao động và nâng cao năng suất." },
        { key: "aboutDesc1_en", value: "With over 10 years of industry experience, WebCare proudly delivers optimal solutions helping hundreds of enterprises achieve regulatory compliance, worker protection, and peak productivity." },
        { key: "aboutDesc2", value: "Đội ngũ chuyên gia và kỹ sư được đào tạo chuyên sâu của chúng tôi luôn tận tâm, sáng tạo và ứng dụng công nghệ hiện đại nhất để mang lại giá trị cao nhất cho khách hàng." },
        { key: "aboutDesc2_en", value: "Our team of certified experts and engineers is dedicated, innovative, and applies state-of-the-art technology to deliver maximum value to every client." },

        // Footer section
        { key: "footerDesc", value: "Công ty TNHH WebCare Việt Nam chuyên cung cấp các giải pháp quan trắc môi trường, kiểm định an toàn, chứng nhận hệ thống và đào tạo kỹ thuật toàn diện cho doanh nghiệp." },
        { key: "footerDesc_en", value: "WebCare Vietnam Co., Ltd specializes in comprehensive environmental monitoring, safety inspection, system certification, and technical training solutions for enterprises." },

        // Socials & Map
        { key: "facebook", value: "https://facebook.com/webcare.vn" },
        { key: "youtube", value: "https://youtube.com/@webcare.vn" },
        { key: "linkedin", value: "https://linkedin.com/company/webcare-vietnam" },
        { key: "mapIframe", value: "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3918.427618995574!2d106.70295191533423!3d10.855047292268482!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x317528e1d5a7d5b1%3A0x6e9f9024f0e5b7b0!2sVSIP%20I!5e0!3m2!1sen!2svn!4v1622616854992!5m2!1sen!2svn" },
        {
            key: "partnerLogos",
            value: [
                "/assets/partners/vsip-industrial.svg",
                "/assets/partners/petro-tech.svg",
                "/assets/partners/vinasteel.svg",
                "/assets/partners/mekong-food.svg",
                "/assets/partners/saigon-logistics.svg",
                "/assets/partners/pacific-pharma.svg",
                "/assets/partners/vietbuild-mep.svg",
                "/assets/partners/greenpower-vn.svg",
            ].join("\n"),
        },
    ];

    for (const s of settings) {
        await prisma.setting.upsert({
            where: { key: s.key },
            update: { value: s.value },
            create: s,
        });
    }
    console.log("✅ Settings seeded with bilingual keys");

    // 4. SLIDES BANNER CHÍNH (Hero Slides - Song ngữ)
    const existingSlides = await prisma.slide.count();
    if (existingSlides === 0 || force) {
        await prisma.slide.deleteMany({});
        const slidesData = [
            {
                imageUrl: "https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?q=80&w=2000&auto=format&fit=crop",
                linkUrl: "#services",
                order: 1,
                isActive: true,
                translations: JSON.stringify({
                    vi: {
                        title: "Kiểm Định Thiết Bị Chuẩn Quốc Gia",
                        subtitle: "Kiểm định kỹ thuật an toàn",
                        desc: "Quy trình đo kiểm chính xác, khách quan và cấp chứng nhận nhanh chóng cho doanh nghiệp.",
                    },
                    en: {
                        title: "Certified Equipment Inspection",
                        subtitle: "Safety Technical Inspection",
                        desc: "Accurate, objective testing and rapid regulatory certification for industrial facilities.",
                    },
                }),
            },
            {
                imageUrl: "https://images.unsplash.com/photo-1504384308090-c894fdcc538d?q=80&w=2000&auto=format&fit=crop",
                linkUrl: "#services",
                order: 2,
                isActive: true,
                translations: JSON.stringify({
                    vi: {
                        title: "Đánh Giá Môi Trường Lao Động",
                        subtitle: "Quan trắc môi trường",
                        desc: "Đo kiểm vi khí hậu, bụi mịn, tiếng ồn và lập hồ sơ chuẩn Thông tư Bộ Y tế.",
                    },
                    en: {
                        title: "Workplace Environmental Assessment",
                        subtitle: "Environmental Monitoring",
                        desc: "Precise measurement of microclimate, dust, and noise aligned with health regulations.",
                    },
                }),
            },
            {
                imageUrl: "https://images.unsplash.com/photo-1517048676732-d65bc937f952?q=80&w=2000&auto=format&fit=crop",
                linkUrl: "#services",
                order: 3,
                isActive: true,
                translations: JSON.stringify({
                    vi: {
                        title: "Chứng Nhận ISO & Huấn Luyện ATVSLĐ",
                        subtitle: "Chứng nhận & Đào tạo",
                        desc: "Tư vấn ISO 9001, 14001, 45001 và đào tạo cấp thẻ an toàn nhóm 1–6 toàn diện.",
                    },
                    en: {
                        title: "ISO Standards & Safety Training",
                        subtitle: "Certification & Training",
                        desc: "Comprehensive ISO 9001, 14001, 45001 auditing and occupational safety certification.",
                    },
                }),
            },
        ];

        for (const slide of slidesData) {
            await prisma.slide.create({ data: slide });
        }
        console.log("✅ Hero Slides seeded");
    }

    // 5. DANH MỤC & MENU ĐIỀU HƯỚNG (Categories - Song ngữ)
    const existingCategories = await prisma.category.count();
    if (existingCategories === 0 || force) {
        // Xóa sạch để tạo bộ menu chuẩn nếu force = true
        if (force) {
            await prisma.service.deleteMany({});
            await prisma.category.deleteMany({});
        }

        // C1: Về WebCare
        const catAbout = await prisma.category.upsert({
            where: { slug: "ve-webcare" },
            update: {
                translations: JSON.stringify({
                    vi: { title: "Về WebCare" },
                    en: { title: "About WebCare" },
                }),
                isMenu: true,
                order: 1,
            },
            create: {
                slug: "ve-webcare",
                order: 1,
                isActive: true,
                isMenu: true,
                translations: JSON.stringify({
                    vi: { title: "Về WebCare" },
                    en: { title: "About WebCare" },
                }),
            },
        });

        await prisma.category.upsert({
            where: { slug: "gioi-thieu-chung" },
            update: { parentId: catAbout.id },
            create: {
                slug: "gioi-thieu-chung",
                order: 1,
                isActive: true,
                isMenu: true,
                parentId: catAbout.id,
                translations: JSON.stringify({
                    vi: { title: "Giới thiệu chung" },
                    en: { title: "General Overview" },
                }),
            },
        });

        await prisma.category.upsert({
            where: { slug: "tam-nhin-su-menh" },
            update: { parentId: catAbout.id },
            create: {
                slug: "tam-nhin-su-menh",
                order: 2,
                isActive: true,
                isMenu: true,
                parentId: catAbout.id,
                translations: JSON.stringify({
                    vi: { title: "Tầm nhìn & Sứ mệnh" },
                    en: { title: "Vision & Mission" },
                }),
            },
        });

        // C2: Kiểm định an toàn
        const catInspection = await prisma.category.upsert({
            where: { slug: "kiem-dinh-an-toan" },
            update: {
                translations: JSON.stringify({
                    vi: { title: "Kiểm định an toàn" },
                    en: { title: "Safety Inspection" },
                }),
                isMenu: true,
                order: 2,
            },
            create: {
                slug: "kiem-dinh-an-toan",
                order: 2,
                isActive: true,
                isMenu: true,
                translations: JSON.stringify({
                    vi: { title: "Kiểm định an toàn" },
                    en: { title: "Safety Inspection" },
                }),
            },
        });

        await prisma.category.upsert({
            where: { slug: "thiet-bi-ap-luc" },
            update: { parentId: catInspection.id },
            create: {
                slug: "thiet-bi-ap-luc",
                order: 1,
                isActive: true,
                isMenu: true,
                parentId: catInspection.id,
                translations: JSON.stringify({
                    vi: { title: "Nồi hơi & Thiết bị áp lực" },
                    en: { title: "Boilers & Pressure Vessels" },
                }),
            },
        });

        await prisma.category.upsert({
            where: { slug: "thiet-bi-nang" },
            update: { parentId: catInspection.id },
            create: {
                slug: "thiet-bi-nang",
                order: 2,
                isActive: true,
                isMenu: true,
                parentId: catInspection.id,
                translations: JSON.stringify({
                    vi: { title: "Thiết bị nâng hạ & Xe nâng" },
                    en: { title: "Lifting Gear & Forklifts" },
                }),
            },
        });

        // C3: Quan trắc môi trường
        const catEnvironment = await prisma.category.upsert({
            where: { slug: "quan-trac-moi-truong" },
            update: {
                translations: JSON.stringify({
                    vi: { title: "Quan trắc môi trường" },
                    en: { title: "Environmental Monitoring" },
                }),
                isMenu: true,
                order: 3,
            },
            create: {
                slug: "quan-trac-moi-truong",
                order: 3,
                isActive: true,
                isMenu: true,
                translations: JSON.stringify({
                    vi: { title: "Quan trắc môi trường" },
                    en: { title: "Environmental Monitoring" },
                }),
            },
        });

        await prisma.category.upsert({
            where: { slug: "moi-truong-lao-dong" },
            update: { parentId: catEnvironment.id },
            create: {
                slug: "moi-truong-lao-dong",
                order: 1,
                isActive: true,
                isMenu: true,
                parentId: catEnvironment.id,
                translations: JSON.stringify({
                    vi: { title: "Môi trường lao động" },
                    en: { title: "Workplace Environment" },
                }),
            },
        });

        await prisma.category.upsert({
            where: { slug: "khi-thai-nuoc-thai" },
            update: { parentId: catEnvironment.id },
            create: {
                slug: "khi-thai-nuoc-thai",
                order: 2,
                isActive: true,
                isMenu: true,
                parentId: catEnvironment.id,
                translations: JSON.stringify({
                    vi: { title: "Khí thải & Nước thải" },
                    en: { title: "Emission & Wastewater" },
                }),
            },
        });

        // C4: Chứng nhận hệ thống
        const catCert = await prisma.category.upsert({
            where: { slug: "chung-nhan-he-thong" },
            update: {
                translations: JSON.stringify({
                    vi: { title: "Chứng nhận hệ thống" },
                    en: { title: "System Certification" },
                }),
                isMenu: true,
                order: 4,
            },
            create: {
                slug: "chung-nhan-he-thong",
                order: 4,
                isActive: true,
                isMenu: true,
                translations: JSON.stringify({
                    vi: { title: "Chứng nhận hệ thống" },
                    en: { title: "System Certification" },
                }),
            },
        });

        await prisma.category.upsert({
            where: { slug: "chung-nhan-iso" },
            update: { parentId: catCert.id },
            create: {
                slug: "chung-nhan-iso",
                order: 1,
                isActive: true,
                isMenu: true,
                parentId: catCert.id,
                translations: JSON.stringify({
                    vi: { title: "Chứng nhận ISO 9001 / 14001 / 45001" },
                    en: { title: "ISO 9001 / 14001 / 45001" },
                }),
            },
        });

        // C5: Đào tạo huấn luyện
        const catTraining = await prisma.category.upsert({
            where: { slug: "dao-tao-huan-luyen" },
            update: {
                translations: JSON.stringify({
                    vi: { title: "Huấn luyện an toàn" },
                    en: { title: "Safety Training" },
                }),
                isMenu: true,
                order: 5,
            },
            create: {
                slug: "dao-tao-huan-luyen",
                order: 5,
                isActive: true,
                isMenu: true,
                translations: JSON.stringify({
                    vi: { title: "Huấn luyện an toàn" },
                    en: { title: "Safety Training" },
                }),
            },
        });

        await prisma.category.upsert({
            where: { slug: "an-toan-lao-dong" },
            update: { parentId: catTraining.id },
            create: {
                slug: "an-toan-lao-dong",
                order: 1,
                isActive: true,
                isMenu: true,
                parentId: catTraining.id,
                translations: JSON.stringify({
                    vi: { title: "Huấn luyện Nhóm 1 - 6" },
                    en: { title: "Groups 1 - 6 Training" },
                }),
            },
        });

        console.log("✅ Categories & Submenus seeded");

        // 6. DỊCH VỤ CHI TIẾT (Services - Song ngữ)
        const servicesData = [
            // Dịch vụ cho Kiểm định an toàn
            {
                title: "Kiểm định Nồi hơi & Nồi đun nước nóng",
                description: "Kiểm tra kỹ thuật an toàn định kỳ, bất thường nồi hơi và thiết bị sinh hơi theo QCVN 01:2008/BLĐTBXH.",
                imageUrl: "https://images.unsplash.com/photo-1581092160607-ee22621dd758?q=80&w=800&auto=format&fit=crop",
                linkUrl: "#",
                order: 1,
                categoryId: catInspection.id,
                translations: JSON.stringify({
                    vi: {
                        title: "Kiểm định Nồi hơi & Nồi đun nước nóng",
                        description: "Kiểm tra kỹ thuật an toàn định kỳ, bất thường nồi hơi và thiết bị sinh hơi theo QCVN 01:2008/BLĐTBXH.",
                    },
                    en: {
                        title: "Boilers & Water Heaters Inspection",
                        description: "Periodic technical safety inspection and compliance testing for industrial boilers under national regulations.",
                    },
                }),
            },
            {
                title: "Kiểm định Bình chịu áp lực & Bồn chứa khí",
                description: "Thử thủy lực, siêu âm kiểm tra khuyết tật đường hàn và xác định áp suất làm việc tối đa an toàn.",
                imageUrl: "/assets/service2.png",
                linkUrl: "#",
                order: 2,
                categoryId: catInspection.id,
                translations: JSON.stringify({
                    vi: {
                        title: "Kiểm định Bình chịu áp lực & Bồn chứa khí",
                        description: "Thử thủy lực, siêu âm kiểm tra khuyết tật đường hàn và xác định áp suất làm việc tối đa an toàn.",
                    },
                    en: {
                        title: "Pressure Vessels & Gas Storage Tanks Inspection",
                        description: "Hydrostatic testing, weld ultrasonic inspection, and maximum safe operating pressure verification.",
                    },
                }),
            },
            {
                title: "Kiểm định Cần trục, Cổng trục & Xe nâng hàng",
                description: "Thử tải trọng tĩnh và động, kiểm tra hệ thống phanh an toàn, cơ cấu nâng hạ các thiết bị nâng công nghiệp.",
                imageUrl: "https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?q=80&w=800&auto=format&fit=crop",
                linkUrl: "#",
                order: 3,
                categoryId: catInspection.id,
                translations: JSON.stringify({
                    vi: {
                        title: "Kiểm định Cần trục, Cổng trục & Xe nâng hàng",
                        description: "Thử tải trọng tĩnh và động, kiểm tra hệ thống phanh an toàn, cơ cấu nâng hạ các thiết bị nâng công nghiệp.",
                    },
                    en: {
                        title: "Industrial Cranes, Hoists & Forklifts Inspection",
                        description: "Static and dynamic load testing, safety brakes inspection, and mechanical lifting system audits.",
                    },
                }),
            },

            // Dịch vụ cho Quan trắc môi trường
            {
                title: "Quan trắc Môi trường lao động định kỳ",
                description: "Đo đạc vi khí hậu, tiếng ồn, ánh sáng, rung chấn, bụi mịn và hơi khí độc hại tại các phân xưởng sản xuất.",
                imageUrl: "https://images.unsplash.com/photo-1579684385127-1ef15d508118?q=80&w=800&auto=format&fit=crop",
                linkUrl: "#",
                order: 1,
                categoryId: catEnvironment.id,
                translations: JSON.stringify({
                    vi: {
                        title: "Quan trắc Môi trường lao động định kỳ",
                        description: "Đo đạc vi khí hậu, tiếng ồn, ánh sáng, rung chấn, bụi mịn và hơi khí độc hại tại các phân xưởng sản xuất.",
                    },
                    en: {
                        title: "Periodic Workplace Environmental Monitoring",
                        description: "Comprehensive measurement of microclimate, noise levels, illumination, dust, and toxic fumes across factories.",
                    },
                }),
            },
            {
                title: "Đo kiểm Phân loại điều kiện lao động",
                description: "Đánh giá và lập hồ sơ phân loại điều kiện lao động nặng nhọc, độc hại, nguy hiểm theo Thông tư 29/2021/TT-BLĐTBXH.",
                imageUrl: "https://images.unsplash.com/photo-1532187863486-abf9dbad1b69?q=80&w=800&auto=format&fit=crop",
                linkUrl: "#",
                order: 2,
                categoryId: catEnvironment.id,
                translations: JSON.stringify({
                    vi: {
                        title: "Đo kiểm Phân loại điều kiện lao động",
                        description: "Đánh giá và lập hồ sơ phân loại điều kiện lao động nặng nhọc, độc hại, nguy hiểm theo Thông tư 29/2021/TT-BLĐTBXH.",
                    },
                    en: {
                        title: "Working Condition Hazard Classification",
                        description: "Professional profiling and assessment of hazardous, strenuous, and dangerous occupational conditions.",
                    },
                }),
            },
            {
                title: "Đo kiểm Khí thải & Nước thải công nghiệp",
                description: "Lấy mẫu và phân tích các chỉ tiêu lý hóa của nguồn thải nhà máy đạt chuẩn QCVN trước khi xả thải ra môi trường.",
                imageUrl: "https://images.unsplash.com/photo-1518770660439-4636190af475?q=80&w=800&auto=format&fit=crop",
                linkUrl: "#",
                order: 3,
                categoryId: catEnvironment.id,
                translations: JSON.stringify({
                    vi: {
                        title: "Đo kiểm Khí thải & Nước thải công nghiệp",
                        description: "Lấy mẫu và phân tích các chỉ tiêu lý hóa của nguồn thải nhà máy đạt chuẩn QCVN trước khi xả thải ra môi trường.",
                    },
                    en: {
                        title: "Industrial Emission & Wastewater Testing",
                        description: "Sampling and laboratory physicochemical analysis of factory emissions to meet strict regulatory discharge limits.",
                    },
                }),
            },

            // Dịch vụ cho Chứng nhận hệ thống
            {
                title: "Chứng nhận ISO 9001:2015 & ISO 14001:2015",
                description: "Tư vấn xây dựng, áp dụng và đánh giá cấp chứng chỉ Hệ thống Quản lý Chất lượng và Quản lý Môi trường quốc tế.",
                imageUrl: "https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?q=80&w=800&auto=format&fit=crop",
                linkUrl: "#",
                order: 1,
                categoryId: catCert.id,
                translations: JSON.stringify({
                    vi: {
                        title: "Chứng nhận ISO 9001:2015 & ISO 14001:2015",
                        description: "Tư vấn xây dựng, áp dụng và đánh giá cấp chứng chỉ Hệ thống Quản lý Chất lượng và Quản lý Môi trường quốc tế.",
                    },
                    en: {
                        title: "ISO 9001:2015 & ISO 14001:2015 Certification",
                        description: "Consulting, implementation, and audit for international Quality and Environmental Management Systems.",
                    },
                }),
            },
            {
                title: "Chứng nhận ISO 45001:2018 (An toàn Sức khỏe)",
                description: "Tiêu chuẩn quốc tế về hệ thống quản lý an toàn và sức khỏe nghề nghiệp, giảm thiểu rủi ro tai nạn lao động.",
                imageUrl: "https://images.unsplash.com/photo-1507679799987-c73779587ccf?q=80&w=800&auto=format&fit=crop",
                linkUrl: "#",
                order: 2,
                categoryId: catCert.id,
                translations: JSON.stringify({
                    vi: {
                        title: "Chứng nhận ISO 45001:2018 (An toàn Sức khỏe)",
                        description: "Tiêu chuẩn quốc tế về hệ thống quản lý an toàn và sức khỏe nghề nghiệp, giảm thiểu rủi ro tai nạn lao động.",
                    },
                    en: {
                        title: "ISO 45001:2018 Occupational Health & Safety",
                        description: "World-class standard for occupational health and safety management, minimizing workplace accidents.",
                    },
                }),
            },

            // Dịch vụ cho Đào tạo huấn luyện
            {
                title: "Huấn luyện An toàn vệ sinh lao động (Nhóm 1 - 6)",
                description: "Đào tạo nghiệp vụ an toàn định kỳ và cấp thẻ/chứng chỉ theo đúng quy định tại Nghị định 44/2016/NĐ-CP.",
                imageUrl: "https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?q=80&w=800&auto=format&fit=crop",
                linkUrl: "#",
                order: 1,
                categoryId: catTraining.id,
                translations: JSON.stringify({
                    vi: {
                        title: "Huấn luyện An toàn vệ sinh lao động (Nhóm 1 - 6)",
                        description: "Đào tạo nghiệp vụ an toàn định kỳ và cấp thẻ/chứng chỉ theo đúng quy định tại Nghị định 44/2016/NĐ-CP.",
                    },
                    en: {
                        title: "Occupational Safety & Health Training (Groups 1 - 6)",
                        description: "Standardized safety courses and official certification per governmental occupational safety regulations.",
                    },
                }),
            },
            {
                title: "Huấn luyện Sơ cấp cứu & Phòng cháy chữa cháy",
                description: "Thực hành băng bó cứu thương, hô hấp nhân tạo, kỹ năng thoát hiểm và sử dụng trang thiết bị chữa cháy tại chỗ.",
                imageUrl: "https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?q=80&w=800&auto=format&fit=crop",
                linkUrl: "#",
                order: 2,
                categoryId: catTraining.id,
                translations: JSON.stringify({
                    vi: {
                        title: "Huấn luyện Sơ cấp cứu & Phòng cháy chữa cháy",
                        description: "Thực hành băng bó cứu thương, hô hấp nhân tạo, kỹ năng thoát hiểm và sử dụng trang thiết bị chữa cháy tại chỗ.",
                    },
                    en: {
                        title: "Workplace First Aid & Fire Fighting Drills",
                        description: "Hands-on emergency wound care, CPR, building evacuation drills, and practical firefighting equipment handling.",
                    },
                }),
            },
        ];

        for (const s of servicesData) {
            const exists = await prisma.service.findFirst({ where: { title: s.title } });
            if (!exists) {
                await prisma.service.create({ data: s });
            } else {
                await prisma.service.update({
                    where: { id: exists.id },
                    data: {
                        description: s.description,
                        translations: s.translations,
                        imageUrl: s.imageUrl,
                        categoryId: s.categoryId,
                    },
                });
            }
        }
        console.log("✅ 10 Bilingual Services seeded successfully");
    }

    // 7. KHÓA HỌC ĐÀO TẠO SONG NGỮ (Bilingual Training Courses)
    const coursesData = [
        {
            slug: "huan-luyen-atvsld-nhom-1-2",
            title: "Huấn luyện ATVSLĐ Nhóm 1 & 2 (Quản lý & Cán bộ an toàn)",
            summary:
                "Trang bị hệ thống pháp luật, kỹ năng nhận diện mối nguy và tổ chức quản lý công tác an toàn vệ sinh lao động tại doanh nghiệp theo Nghị định 44/2016/NĐ-CP.",
            content:
                "<h3>1. Hệ thống pháp luật về An toàn Vệ sinh Lao động</h3><ul><li>Tổng quan Luật ATVSLĐ và Nghị định 44/2016/NĐ-CP, 140/2018/NĐ-CP.</li><li>Quyền, nghĩa vụ và trách nhiệm pháp lý của người sử dụng lao động và cán bộ chuyên trách.</li></ul><h3>2. Nghiệp vụ tổ chức & quản lý công tác ATVSLĐ</h3><ul><li>Xây dựng nội quy, quy trình làm việc an toàn và kế hoạch ATVSLĐ hằng năm.</li><li>Tổ chức bộ máy, phân định trách nhiệm và quản lý hồ sơ kiểm định, quan trắc.</li></ul><h3>3. Nhận diện mối nguy & đánh giá rủi ro</h3><ul><li>Phương pháp đánh giá rủi ro tại phân xưởng, kho bãi và công trường.</li><li>Quy trình điều tra, thống kê, báo cáo tai nạn lao động và ứng cứu sự cố khẩn cấp.</li></ul><h3>4. Kiểm tra sát hạch & cấp chứng nhận</h3><ul><li>Thực hành lập kế hoạch kiểm soát rủi ro tình huống thực tế và làm bài sát hạch cuối khóa.</li></ul>",
            imageUrl:
                "https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?q=80&w=1200&auto=format&fit=crop",
            price: 1200000,
            duration: "16 giờ (2 ngày)",
            schedule: "Khai giảng thứ 5 & thứ 6 hằng tuần (8:30 – 16:30)",
            format: "HYBRID",
            certificate: "Giấy chứng nhận huấn luyện ATVSLĐ Nhóm 1 & 2 (hiệu lực 2 năm)",
            isFeatured: true,
            isActive: true,
            order: 1,
            translations: JSON.stringify({
                vi: {
                    title: "Huấn luyện ATVSLĐ Nhóm 1 & 2 (Quản lý & Cán bộ an toàn)",
                    summary:
                        "Trang bị hệ thống pháp luật, kỹ năng nhận diện mối nguy và tổ chức quản lý công tác an toàn vệ sinh lao động tại doanh nghiệp theo Nghị định 44/2016/NĐ-CP.",
                    content:
                        "<h3>1. Hệ thống pháp luật về An toàn Vệ sinh Lao động</h3><ul><li>Tổng quan Luật ATVSLĐ và Nghị định 44/2016/NĐ-CP, 140/2018/NĐ-CP.</li><li>Quyền, nghĩa vụ và trách nhiệm pháp lý của người sử dụng lao động và cán bộ chuyên trách.</li></ul><h3>2. Nghiệp vụ tổ chức & quản lý công tác ATVSLĐ</h3><ul><li>Xây dựng nội quy, quy trình làm việc an toàn và kế hoạch ATVSLĐ hằng năm.</li><li>Tổ chức bộ máy, phân định trách nhiệm và quản lý hồ sơ kiểm định, quan trắc.</li></ul><h3>3. Nhận diện mối nguy & đánh giá rủi ro</h3><ul><li>Phương pháp đánh giá rủi ro tại phân xưởng, kho bãi và công trường.</li><li>Quy trình điều tra, thống kê, báo cáo tai nạn lao động và ứng cứu sự cố khẩn cấp.</li></ul><h3>4. Kiểm tra sát hạch & cấp chứng nhận</h3><ul><li>Thực hành lập kế hoạch kiểm soát rủi ro tình huống thực tế và làm bài sát hạch cuối khóa.</li></ul>",
                    schedule: "Khai giảng thứ 5 & thứ 6 hằng tuần (8:30 – 16:30)",
                    certificate: "Giấy chứng nhận huấn luyện ATVSLĐ Nhóm 1 & 2 (hiệu lực 2 năm)",
                },
                en: {
                    title: "OSH Training Groups 1 & 2 (Management & Safety Officers)",
                    summary:
                        "Equips managers and safety officers with regulatory compliance, hazard identification, and enterprise OSH management skills under Decree 44/2016/ND-CP.",
                    content:
                        "<h3>1. Occupational Safety & Health Legal Framework</h3><ul><li>Overview of the OSH Law and Decrees 44/2016/ND-CP & 140/2018/ND-CP.</li><li>Legal obligations and accountability of employers and safety officers.</li></ul><h3>2. Enterprise OSH Program Management</h3><ul><li>Drafting safety rules, safe operating procedures, and annual OSH plans.</li><li>Managing statutory inspection records and workplace environmental monitoring.</li></ul><h3>3. Hazard Identification & Risk Assessment</h3><ul><li>Practical risk assessment techniques across factory floors and warehouses.</li><li>Incident investigation, reporting procedures, and emergency preparedness.</li></ul><h3>4. Final Assessment & Certification</h3><ul><li>Case-study risk control workshop and official certification exam.</li></ul>",
                    schedule: "Weekly on Thu & Fri (8:30 AM – 4:30 PM)",
                    certificate: "Official OSH Group 1 & 2 Certificate (Valid for 2 years)",
                },
            }),
        },
        {
            slug: "huan-luyen-an-toan-lao-dong-nhom-3",
            title: "Huấn luyện An toàn Lao động Nhóm 3 (Thiết bị nghiêm ngặt)",
            summary:
                "Đào tạo chuyên sâu và cấp thẻ an toàn cho người lao động làm công việc có yêu cầu nghiêm ngặt về an toàn vệ sinh lao động như làm việc trên cao, điện, cơ khí, hóa chất.",
            content:
                "<h3>1. Quy định chung về ATVSLĐ cho Nhóm 3</h3><ul><li>Quyền và nghĩa vụ người lao động, chế độ bảo hộ lao động và phương tiện bảo vệ cá nhân (PPE).</li><li>Biển báo an toàn, khóa nguồn năng lượng (LOTO) và giấy phép làm việc (PTW).</li></ul><h3>2. Kiến thức chuyên ngành theo vị trí công việc</h3><ul><li>An toàn làm việc trên cao, không gian hạn chế, hàn cắt kim loại và an toàn điện công nghiệp.</li><li>Quy trình vận hành an toàn máy móc, thiết bị chịu áp lực và thiết bị nâng.</li></ul><h3>3. Thực hành xử lý sự cố & phòng ngừa tai nạn</h3><ul><li>Diễn tập nhận diện nguy cơ trực tiếp tại hiện trường và thao tác dừng khẩn cấp.</li></ul><h3>4. Sát hạch & cấp Thẻ An Toàn Lao Động</h3><ul><li>Đánh giá lý thuyết và thực hành theo chuẩn Bộ LĐTBXH.</li></ul>",
            imageUrl:
                "https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?q=80&w=1200&auto=format&fit=crop",
            price: 950000,
            duration: "24 giờ (3 ngày)",
            schedule: "Khai giảng ngày 10 & 25 hằng tháng hoặc tại nhà máy",
            format: "OFFLINE",
            certificate: "Thẻ An Toàn Lao Động Nhóm 3 theo Nghị định 44/2016/NĐ-CP",
            isFeatured: true,
            isActive: true,
            order: 2,
            translations: JSON.stringify({
                vi: {
                    title: "Huấn luyện An toàn Lao động Nhóm 3 (Thiết bị nghiêm ngặt)",
                    summary:
                        "Đào tạo chuyên sâu và cấp thẻ an toàn cho người lao động làm công việc có yêu cầu nghiêm ngặt về an toàn vệ sinh lao động như làm việc trên cao, điện, cơ khí, hóa chất.",
                    content:
                        "<h3>1. Quy định chung về ATVSLĐ cho Nhóm 3</h3><ul><li>Quyền và nghĩa vụ người lao động, chế độ bảo hộ lao động và phương tiện bảo vệ cá nhân (PPE).</li><li>Biển báo an toàn, khóa nguồn năng lượng (LOTO) và giấy phép làm việc (PTW).</li></ul><h3>2. Kiến thức chuyên ngành theo vị trí công việc</h3><ul><li>An toàn làm việc trên cao, không gian hạn chế, hàn cắt kim loại và an toàn điện công nghiệp.</li><li>Quy trình vận hành an toàn máy móc, thiết bị chịu áp lực và thiết bị nâng.</li></ul><h3>3. Thực hành xử lý sự cố & phòng ngừa tai nạn</h3><ul><li>Diễn tập nhận diện nguy cơ trực tiếp tại hiện trường và thao tác dừng khẩn cấp.</li></ul><h3>4. Sát hạch & cấp Thẻ An Toàn Lao Động</h3><ul><li>Đánh giá lý thuyết và thực hành theo chuẩn Bộ LĐTBXH.</li></ul>",
                    schedule: "Khai giảng ngày 10 & 25 hằng tháng hoặc tại nhà máy",
                    certificate: "Thẻ An Toàn Lao Động Nhóm 3 theo Nghị định 44/2016/NĐ-CP",
                },
                en: {
                    title: "Group 3 Occupational Safety Training (High-Risk Operations)",
                    summary:
                        "Intensive safety training and safety card issuance for workers performing strictly regulated jobs including working at height, electrical, welding, and machinery operations.",
                    content:
                        "<h3>1. Core Group 3 Safety Fundamentals</h3><ul><li>Worker rights, obligations, and proper Personal Protective Equipment (PPE) usage.</li><li>Safety signage, Lockout/Tagout (LOTO), and Permit-to-Work (PTW) systems.</li></ul><h3>2. Job-Specific Technical Safety</h3><ul><li>Working at height, confined space entry, hot work, and industrial electrical safety.</li><li>Safe operating standards for pressure equipment and lifting machinery.</li></ul><h3>3. Hands-On Hazard & Emergency Drills</h3><ul><li>On-site hazard spotting exercises and emergency shutdown procedures.</li></ul><h3>4. Assessment & Safety Card Issuance</h3><ul><li>Theory and practical examination aligned with MOLISA standards.</li></ul>",
                    schedule: "10th & 25th monthly or On-site corporate delivery",
                    certificate: "Official Group 3 Safety Card under Decree 44/2016/ND-CP",
                },
            }),
        },
        {
            slug: "huan-luyen-so-cap-cuu-pccc",
            title: "Huấn luyện Sơ cấp cứu & Phòng cháy Chữa cháy",
            summary:
                "Thực hành trực tiếp kỹ năng hô hấp nhân tạo (CPR), cầm máu, cố định gãy xương, thoát hiểm khi cháy nổ và sử dụng thành thạo bình chữa cháy tại cơ sở.",
            content:
                "<h3>1. Nguyên tắc cơ bản trong sơ cấp cứu tại nơi làm việc</h3><ul><li>Đánh giá hiện trường an toàn, tiếp cận nạn nhân và gọi hỗ trợ y tế khẩn cấp.</li><li>Quy định trang bị túi sơ cứu theo Thông tư 19/2016/TT-BYT.</li></ul><h3>2. Thực hành kỹ thuật sơ cấp cứu thiết yếu</h3><ul><li>Hồi sinh tim phổi (CPR) trên mô hình, xử lý dị vật đường thở, điện giật và bỏng hóa chất.</li><li>Băng bó vết thương, cầm máu khẩn cấp, cố định gãy xương và vận chuyển nạn nhân an toàn.</li></ul><h3>3. Nghiệp vụ Phòng cháy Chữa cháy & Thoát nạn</h3><ul><li>Phân loại đám cháy, thao tác dập lửa bằng bình bột/CO2 và lăng vòi chữa cháy vách tường.</li><li>Diễn tập phương án thoát hiểm khói độc và sơ tán tập trung.</li></ul>",
            imageUrl:
                "https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?q=80&w=1200&auto=format&fit=crop",
            price: 0,
            duration: "8 giờ (1 ngày)",
            schedule: "Tổ chức linh hoạt theo lịch doanh nghiệp (In-house)",
            format: "OFFLINE",
            certificate: "Giấy chứng nhận Sơ cấp cứu theo Thông tư 19/2016/TT-BYT",
            isFeatured: true,
            isActive: true,
            order: 3,
            translations: JSON.stringify({
                vi: {
                    title: "Huấn luyện Sơ cấp cứu & Phòng cháy Chữa cháy",
                    summary:
                        "Thực hành trực tiếp kỹ năng hô hấp nhân tạo (CPR), cầm máu, cố định gãy xương, thoát hiểm khi cháy nổ và sử dụng thành thạo bình chữa cháy tại cơ sở.",
                    content:
                        "<h3>1. Nguyên tắc cơ bản trong sơ cấp cứu tại nơi làm việc</h3><ul><li>Đánh giá hiện trường an toàn, tiếp cận nạn nhân và gọi hỗ trợ y tế khẩn cấp.</li><li>Quy định trang bị túi sơ cứu theo Thông tư 19/2016/TT-BYT.</li></ul><h3>2. Thực hành kỹ thuật sơ cấp cứu thiết yếu</h3><ul><li>Hồi sinh tim phổi (CPR) trên mô hình, xử lý dị vật đường thở, điện giật và bỏng hóa chất.</li><li>Băng bó vết thương, cầm máu khẩn cấp, cố định gãy xương và vận chuyển nạn nhân an toàn.</li></ul><h3>3. Nghiệp vụ Phòng cháy Chữa cháy & Thoát nạn</h3><ul><li>Phân loại đám cháy, thao tác dập lửa bằng bình bột/CO2 và lăng vòi chữa cháy vách tường.</li><li>Diễn tập phương án thoát hiểm khói độc và sơ tán tập trung.</li></ul>",
                    schedule: "Tổ chức linh hoạt theo lịch doanh nghiệp (In-house)",
                    certificate: "Giấy chứng nhận Sơ cấp cứu theo Thông tư 19/2016/TT-BYT",
                },
                en: {
                    title: "Workplace First Aid & Fire Fighting Training",
                    summary:
                        "Hands-on practice in CPR, bleeding control, fracture immobilization, fire evacuation drills, and fire extinguisher operation for corporate emergency teams.",
                    content:
                        "<h3>1. Workplace First Aid Fundamentals</h3><ul><li>Scene safety assessment, casualty evaluation, and emergency medical activation.</li><li>First-aid kit compliance under Circular 19/2016/TT-BYT.</li></ul><h3>2. Essential Hands-On First Aid Skills</h3><ul><li>CPR practice on manikins, choking response, electric shock, and chemical burns.</li><li>Wound dressing, bleeding control, splinting fractures, and safe casualty transport.</li></ul><h3>3. Fire Prevention, Fighting & Evacuation</h3><ul><li>Fire classification and live drills with powder/CO2 extinguishers and fire hoses.</li><li>Smoke escape techniques and emergency assembly drills.</li></ul>",
                    schedule: "Flexible corporate on-site scheduling (In-house)",
                    certificate: "First Aid Training Certificate per Circular 19/2016/TT-BYT",
                },
            }),
        },
        {
            slug: "danh-gia-vien-noi-bo-iso-9001-14001",
            title: "Đánh giá viên nội bộ ISO 9001:2015 & ISO 14001:2015",
            summary:
                "Nắm vững cấu trúc bậc cao HLS, yêu cầu tích hợp Hệ thống Quản lý Chất lượng & Môi trường cùng kỹ năng lập kế hoạch, phỏng vấn và viết báo cáo đánh giá nội bộ chuẩn ISO 19011.",
            content:
                "<h3>1. Cấu trúc bậc cao HLS & Yêu cầu ISO 9001:2015</h3><ul><li>Bối cảnh tổ chức, tư duy dựa trên rủi ro và kiểm soát quá trình vận hành.</li><li>Đo lường mục tiêu chất lượng, sự hài lòng khách hàng và cải tiến liên tục.</li></ul><h3>2. Yêu cầu Hệ thống Quản lý Môi trường ISO 14001:2015</h3><ul><li>Xác định khía cạnh môi trường có ý nghĩa và tuân thủ nghĩa vụ pháp luật môi trường.</li><li>Kiểm soát chất thải, khí thải và chuẩn bị ứng phó sự cố môi trường.</li></ul><h3>3. Kỹ năng đánh giá nội bộ theo ISO 19011</h3><ul><li>Lập chương trình đánh giá, xây dựng checklist và kỹ thuật đặt câu hỏi phỏng vấn khách quan.</li><li>Phân loại điểm không phù hợp (NCR), viết báo cáo đánh giá và theo dõi hành động khắc phục.</li></ul>",
            imageUrl:
                "https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?q=80&w=1200&auto=format&fit=crop",
            price: 2800000,
            duration: "24 giờ (3 ngày)",
            schedule: "Khai giảng tuần thứ 2 hằng tháng (Trực tuyến qua Zoom)",
            format: "ONLINE",
            certificate: "Chứng chỉ Đánh giá viên nội bộ tích hợp ISO 9001 & ISO 14001",
            isFeatured: true,
            isActive: true,
            order: 4,
            translations: JSON.stringify({
                vi: {
                    title: "Đánh giá viên nội bộ ISO 9001:2015 & ISO 14001:2015",
                    summary:
                        "Nắm vững cấu trúc bậc cao HLS, yêu cầu tích hợp Hệ thống Quản lý Chất lượng & Môi trường cùng kỹ năng lập kế hoạch, phỏng vấn và viết báo cáo đánh giá nội bộ chuẩn ISO 19011.",
                    content:
                        "<h3>1. Cấu trúc bậc cao HLS & Yêu cầu ISO 9001:2015</h3><ul><li>Bối cảnh tổ chức, tư duy dựa trên rủi ro và kiểm soát quá trình vận hành.</li><li>Đo lường mục tiêu chất lượng, sự hài lòng khách hàng và cải tiến liên tục.</li></ul><h3>2. Yêu cầu Hệ thống Quản lý Môi trường ISO 14001:2015</h3><ul><li>Xác định khía cạnh môi trường có ý nghĩa và tuân thủ nghĩa vụ pháp luật môi trường.</li><li>Kiểm soát chất thải, khí thải và chuẩn bị ứng phó sự cố môi trường.</li></ul><h3>3. Kỹ năng đánh giá nội bộ theo ISO 19011</h3><ul><li>Lập chương trình đánh giá, xây dựng checklist và kỹ thuật đặt câu hỏi phỏng vấn khách quan.</li><li>Phân loại điểm không phù hợp (NCR), viết báo cáo đánh giá và theo dõi hành động khắc phục.</li></ul>",
                    schedule: "Khai giảng tuần thứ 2 hằng tháng (Trực tuyến qua Zoom)",
                    certificate: "Chứng chỉ Đánh giá viên nội bộ tích hợp ISO 9001 & ISO 14001",
                },
                en: {
                    title: "ISO 9001:2015 & ISO 14001:2015 Internal Auditor",
                    summary:
                        "Master the High-Level Structure (HLS), integrated Quality & Environmental Management requirements, and ISO 19011 internal auditing techniques.",
                    content:
                        "<h3>1. High-Level Structure & ISO 9001:2015 Requirements</h3><ul><li>Context of the organization, risk-based thinking, and operational process controls.</li><li>Quality objectives, customer satisfaction tracking, and continual improvement.</li></ul><h3>2. ISO 14001:2015 Environmental Management</h3><ul><li>Identifying significant environmental aspects and environmental compliance obligations.</li><li>Waste/emission controls and environmental emergency response planning.</li></ul><h3>3. Internal Auditing Skills per ISO 19011</h3><ul><li>Audit planning, checklist preparation, and objective interviewing techniques.</li><li>Writing nonconformity reports (NCRs) and verifying corrective actions.</li></ul>",
                    schedule: "2nd week of every month (Live Online via Zoom)",
                    certificate: "Integrated ISO 9001 & ISO 14001 Internal Auditor Certificate",
                },
            }),
        },
        {
            slug: "chuyen-gia-he-thong-iso-45001",
            title: "Chuyên gia Hệ thống An toàn Sức khỏe ISO 45001:2018",
            summary:
                "Khóa học chuyên sâu giúp cán bộ HSE/QA xây dựng, vận hành và đánh giá Hệ thống Quản lý An toàn và Sức khỏe Nghề nghiệp theo tiêu chuẩn quốc tế ISO 45001:2018.",
            content:
                "<h3>1. Tổng quan & Diễn giải các điều khoản ISO 45001:2018</h3><ul><li>Vai trò lãnh đạo, sự tham gia của người lao động và thiết lập chính sách OH&S.</li><li>Tích hợp yêu cầu pháp luật Việt Nam về ATVSLĐ vào hệ thống ISO 45001.</li></ul><h3>2. Hoạch định nhận diện mối nguy & Kiểm soát rủi ro (HIRADC)</h3><ul><li>Áp dụng tháp kiểm soát rủi ro, quản lý thay đổi (MOC) và kiểm soát nhà thầu.</li></ul><h3>3. Đo lường hiệu suất, điều tra sự cố & Đánh giá nội bộ</h3><ul><li>Thiết lập KPI an toàn (LTIR, TRIR), điều tra nguyên nhân gốc rễ và đánh giá tuân thủ.</li></ul><h3>4. Bài tập tình huống xây dựng hồ sơ chứng nhận</h3><ul><li>Thực hành rà soát khoảng trống (Gap Analysis) và chuẩn bị đánh giá chứng nhận bên thứ 3.</li></ul>",
            imageUrl:
                "https://images.unsplash.com/photo-1507679799987-c73779587ccf?q=80&w=1200&auto=format&fit=crop",
            price: 3500000,
            duration: "32 giờ (4 ngày)",
            schedule: "Khai giảng cuối mỗi tháng (Kết hợp trực tiếp & trực tuyến)",
            format: "HYBRID",
            certificate: "Chứng chỉ Chuyên gia triển khai & Đánh giá ISO 45001:2018",
            isFeatured: false,
            isActive: true,
            order: 5,
            translations: JSON.stringify({
                vi: {
                    title: "Chuyên gia Hệ thống An toàn Sức khỏe ISO 45001:2018",
                    summary:
                        "Khóa học chuyên sâu giúp cán bộ HSE/QA xây dựng, vận hành và đánh giá Hệ thống Quản lý An toàn và Sức khỏe Nghề nghiệp theo tiêu chuẩn quốc tế ISO 45001:2018.",
                    content:
                        "<h3>1. Tổng quan & Diễn giải các điều khoản ISO 45001:2018</h3><ul><li>Vai trò lãnh đạo, sự tham gia của người lao động và thiết lập chính sách OH&S.</li><li>Tích hợp yêu cầu pháp luật Việt Nam về ATVSLĐ vào hệ thống ISO 45001.</li></ul><h3>2. Hoạch định nhận diện mối nguy & Kiểm soát rủi ro (HIRADC)</h3><ul><li>Áp dụng tháp kiểm soát rủi ro, quản lý thay đổi (MOC) và kiểm soát nhà thầu.</li></ul><h3>3. Đo lường hiệu suất, điều tra sự cố & Đánh giá nội bộ</h3><ul><li>Thiết lập KPI an toàn (LTIR, TRIR), điều tra nguyên nhân gốc rễ và đánh giá tuân thủ.</li></ul><h3>4. Bài tập tình huống xây dựng hồ sơ chứng nhận</h3><ul><li>Thực hành rà soát khoảng trống (Gap Analysis) và chuẩn bị đánh giá chứng nhận bên thứ 3.</li></ul>",
                    schedule: "Khai giảng cuối mỗi tháng (Kết hợp trực tiếp & trực tuyến)",
                    certificate: "Chứng chỉ Chuyên gia triển khai & Đánh giá ISO 45001:2018",
                },
                en: {
                    title: "ISO 45001:2018 OH&S Management System Specialist",
                    summary:
                        "Advanced program empowering HSE/QA professionals to design, implement, and audit an ISO 45001:2018 Occupational Health & Safety Management System.",
                    content:
                        "<h3>1. ISO 45001:2018 Clause-by-Clause Interpretation</h3><ul><li>Leadership commitment, worker participation, and OH&S policy formulation.</li><li>Aligning local OSH regulations with ISO 45001 requirements.</li></ul><h3>2. Hazard Identification & Risk Control (HIRADC)</h3><ul><li>Hierarchy of controls, Management of Change (MOC), and contractor safety management.</li></ul><h3>3. Performance Monitoring & Incident Investigation</h3><ul><li>Safety KPIs (LTIR, TRIR), root-cause analysis, and compliance evaluation.</li></ul><h3>4. Certification Readiness Workshop</h3><ul><li>Gap analysis workshop and third-party certification audit preparation.</li></ul>",
                    schedule: "End of every month (Hybrid classroom & live online)",
                    certificate: "ISO 45001:2018 Implementation & Internal Audit Certificate",
                },
            }),
        },
        {
            slug: "an-toan-van-hanh-noi-hoi-xe-nang",
            title: "An toàn Vận hành Nồi hơi, Bình áp lực & Xe nâng",
            summary:
                "Huấn luyện quy trình vận hành an toàn, kiểm tra trước ca, xử lý sự cố quá áp/cạn nước nồi hơi và kỹ thuật lái xe nâng an toàn trong kho xưởng công nghiệp.",
            content:
                "<h3>1. Cấu tạo & Nguyên lý an toàn thiết bị áp lực</h3><ul><li>Cấu tạo nồi hơi, bình chịu áp lực, van an toàn, áp kế và hệ thống ống thủy.</li><li>Các sự cố nguy hiểm thường gặp (cạn nước, quá áp, ăn mòn) và biện pháp xử lý khẩn cấp.</li></ul><h3>2. Quy trình vận hành an toàn Xe nâng hàng</h3><ul><li>Kiểm tra tình trạng kỹ thuật xe nâng trước ca làm việc (phanh, càng nâng, thủy lực).</li><li>Nguyên tắc cân bằng tải trọng, di chuyển tại khúc cua, dốc nghiêng và xếp dỡ hàng hóa.</li></ul><h3>3. Thực hành thao tác & Kiểm tra cuối khóa</h3><ul><li>Thực hành quy trình khởi động, vận hành, dừng máy an toàn và đánh giá cấp thẻ/chứng chỉ.</li></ul>",
            imageUrl:
                "https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?q=80&w=1200&auto=format&fit=crop",
            price: 1500000,
            duration: "16 giờ (2 ngày)",
            schedule: "Khai giảng ngày 15 hằng tháng hoặc đào tạo tại doanh nghiệp",
            format: "OFFLINE",
            certificate: "Chứng chỉ đào tạo nghề & Thẻ An Toàn vận hành thiết bị",
            isFeatured: false,
            isActive: true,
            order: 6,
            translations: JSON.stringify({
                vi: {
                    title: "An toàn Vận hành Nồi hơi, Bình áp lực & Xe nâng",
                    summary:
                        "Huấn luyện quy trình vận hành an toàn, kiểm tra trước ca, xử lý sự cố quá áp/cạn nước nồi hơi và kỹ thuật lái xe nâng an toàn trong kho xưởng công nghiệp.",
                    content:
                        "<h3>1. Cấu tạo & Nguyên lý an toàn thiết bị áp lực</h3><ul><li>Cấu tạo nồi hơi, bình chịu áp lực, van an toàn, áp kế và hệ thống ống thủy.</li><li>Các sự cố nguy hiểm thường gặp (cạn nước, quá áp, ăn mòn) và biện pháp xử lý khẩn cấp.</li></ul><h3>2. Quy trình vận hành an toàn Xe nâng hàng</h3><ul><li>Kiểm tra tình trạng kỹ thuật xe nâng trước ca làm việc (phanh, càng nâng, thủy lực).</li><li>Nguyên tắc cân bằng tải trọng, di chuyển tại khúc cua, dốc nghiêng và xếp dỡ hàng hóa.</li></ul><h3>3. Thực hành thao tác & Kiểm tra cuối khóa</h3><ul><li>Thực hành quy trình khởi động, vận hành, dừng máy an toàn và đánh giá cấp thẻ/chứng chỉ.</li></ul>",
                    schedule: "Khai giảng ngày 15 hằng tháng hoặc đào tạo tại doanh nghiệp",
                    certificate: "Chứng chỉ đào tạo nghề & Thẻ An Toàn vận hành thiết bị",
                },
                en: {
                    title: "Safe Operation of Boilers, Pressure Vessels & Forklifts",
                    summary:
                        "Practical training covering safe operating procedures, pre-shift inspections, boiler emergency handling, and safe industrial forklift operation in warehouses.",
                    content:
                        "<h3>1. Boiler & Pressure Vessel Safety Engineering</h3><ul><li>Structure of boilers, pressure vessels, safety valves, pressure gauges, and water level indicators.</li><li>Emergency procedures for low water level, overpressure, and leakage incidents.</li></ul><h3>2. Safe Industrial Forklift Operation</h3><ul><li>Pre-shift mechanical checks (brakes, forks, hydraulic cylinders, warning signals).</li><li>Load center stability, turning clearances, ramp navigation, and safe stacking.</li></ul><h3>3. Practical Drills & Operator Certification</h3><ul><li>Hands-on startup, operation, safe shutdown drills, and operator assessment.</li></ul>",
                    schedule: "15th of every month or On-site corporate delivery",
                    certificate: "Equipment Operator Vocational & Safety Card",
                },
            }),
        },
    ];

    for (const c of coursesData) {
        await prisma.course.upsert({
            where: { slug: c.slug },
            update: {
                title: c.title,
                summary: c.summary,
                content: c.content,
                translations: c.translations,
                imageUrl: c.imageUrl,
                price: c.price,
                duration: c.duration,
                schedule: c.schedule,
                format: c.format,
                certificate: c.certificate,
                isFeatured: c.isFeatured,
                isActive: c.isActive,
                order: c.order,
            },
            create: c,
        });
    }
    console.log("✅ 6 Bilingual Courses seeded successfully");

    console.log("🎉 Complete bilingual demo data ready!");
    return { success: true };
}
