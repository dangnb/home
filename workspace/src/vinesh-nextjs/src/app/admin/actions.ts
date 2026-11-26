"use server";

import prisma from "@/lib/prisma";
import { revalidatePath, updateTag } from "next/cache";
import bcrypt from "bcrypt";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import cloudinary from "@/lib/cloudinary";

interface CloudinaryUploadResult {
    secure_url: string;
    [key: string]: unknown;
}

const ALLOWED_ROLES = new Set(["USER", "EDITOR", "ADMIN"]);
const ALLOWED_COURSE_FORMATS = new Set(["OFFLINE", "ONLINE", "HYBRID"]);
const ALLOWED_ENROLLMENT_STATUSES = new Set(["NEW", "CONTACTED", "CONFIRMED", "CANCELLED"]);
const ALLOWED_IMAGE_TYPES = new Set([
    "image/jpeg",
    "image/png",
    "image/webp",
    "image/gif",
    "image/avif",
]);

function validateImageFile(file: File, label: string = "ảnh") {
    if (file.size > 5 * 1024 * 1024) {
        throw new Error(`Kích thước file ${label} vượt quá 5MB`);
    }
    if (!ALLOWED_IMAGE_TYPES.has(file.type)) {
        throw new Error(`Định dạng file ${label} không hợp lệ (chỉ chấp nhận JPEG, PNG, WebP, GIF, AVIF)`);
    }
}

const uploadImageToCloudinary = (buffer: Buffer, folderName: string = "nextjs_uploads"): Promise<CloudinaryUploadResult> => {
    return new Promise((resolve, reject) => {
        const uploadStream = cloudinary.uploader.upload_stream(
            { folder: folderName, resource_type: "image" },
            (error, result) => {
                if (error) return reject(error);
                resolve(result as CloudinaryUploadResult);
            }
        );
        uploadStream.end(buffer);
    });
};

async function requireAdmin() {
    const session = await getServerSession(authOptions);
    if (!session || !session.user) {
        throw new Error("Unauthorized: Bạn chưa đăng nhập");
    }
    const role = (session.user as { role?: string }).role;
    if (role !== "ADMIN" && role !== "EDITOR") {
        throw new Error("Forbidden: Bạn không có quyền thực hiện hành động này");
    }
    return session;
}

async function requireSuperAdmin() {
    const session = await getServerSession(authOptions);
    if (!session || !session.user) {
        throw new Error("Unauthorized: Bạn chưa đăng nhập");
    }
    const role = (session.user as { role?: string }).role;
    if (role !== "ADMIN") {
        throw new Error("Forbidden: Chỉ Quản trị viên (ADMIN) mới có quyền thực hiện thao tác này");
    }
    return session;
}

export async function updateSettings(formData: FormData) {
    await requireAdmin();
    const entries = Array.from(formData.entries());

    for (const [key, value] of entries) {
        if (key.startsWith("$ACTION_")) continue;

        if (typeof value === "object" && value !== null && "size" in value && (value as File).size > 0) {
            const file = value as File;
            validateImageFile(file, "ảnh Cấu hình");

            const bytes = await file.arrayBuffer();
            const buffer = Buffer.from(bytes);

            const cloudinaryResult = await uploadImageToCloudinary(buffer, "settings");
            const publicUrl = cloudinaryResult.secure_url;
            await prisma.setting.upsert({
                where: { key: key },
                update: { value: publicUrl },
                create: { key, value: publicUrl }
            });
        } else if (typeof value === "string") {
            await prisma.setting.upsert({
                where: { key: key },
                update: { value: value },
                create: { key, value: value }
            });
        }
    }

    updateTag("settings");
    updateTag("site-data");
    revalidatePath("/", "layout");
    revalidatePath("/admin/settings");
}

export async function deleteService(id: string) {
    await requireAdmin();
    await prisma.service.delete({ where: { id } });
    updateTag("services");
    updateTag("site-data");
    revalidatePath("/", "layout");
    revalidatePath("/admin/services");
    revalidatePath("/admin");
}

export async function saveService(id: string | undefined, formData: FormData) {
    await requireAdmin();
    const rawTitle = (formData.get("title") as string | null) ?? "";
    const title = rawTitle.trim();
    if (!title) {
        throw new Error("Tiêu đề bài viết / dịch vụ không được để trống");
    }
    const description = (formData.get("description") as string | null) ?? "";
    const rawLinkUrl = ((formData.get("linkUrl") as string | null) ?? "").trim();
    const linkUrl = rawLinkUrl || "#";
    if (
        linkUrl !== "#" &&
        !linkUrl.startsWith("/") &&
        !/^https?:\/\//i.test(linkUrl)
    ) {
        throw new Error("Liên kết tùy chọn không hợp lệ (chỉ chấp nhận #, đường dẫn /... hoặc http(s)://...)");
    }

    const orderStr = formData.get("order") as string;
    const parsedOrder = orderStr ? parseInt(orderStr, 10) : 0;
    const order = Number.isNaN(parsedOrder) ? 0 : Math.max(0, parsedOrder);

    let imageUrl = ((formData.get("existingImageUrl") as string | null) ?? "").trim();
    const manualImageUrl = ((formData.get("imageUrl") as string | null) ?? "").trim();
    const imageFile = formData.get("imageFile") as File | null;

    if (imageFile && typeof imageFile === "object" && imageFile.size > 0) {
        validateImageFile(imageFile, "ảnh Dịch vụ");
        const bytes = await imageFile.arrayBuffer();
        const buffer = Buffer.from(bytes);
        const cloudinaryResult = await uploadImageToCloudinary(buffer, "services");
        imageUrl = cloudinaryResult.secure_url;
    } else if (manualImageUrl) {
        if (!manualImageUrl.startsWith("/") && !/^https?:\/\//i.test(manualImageUrl)) {
            throw new Error("URL ảnh đại diện không hợp lệ (chỉ chấp nhận đường dẫn /... hoặc http(s)://...)");
        }
        imageUrl = manualImageUrl;
    }

    if (!imageUrl) {
        imageUrl = "/assets/service1.png";
    }

    const rawCategoryId = formData.get("categoryId") as string;
    const categoryId = rawCategoryId && rawCategoryId.trim() !== "" ? rawCategoryId.trim() : null;

    const translations: Record<string, { title: string; description: string }> = {};

    const entries = Array.from(formData.entries());
    entries.forEach(([key, value]) => {
        if (typeof value !== "string") return;
        if (key.startsWith("title_")) {
            const code = key.replace("title_", "");
            if (!translations[code]) translations[code] = { title: "", description: "" };
            translations[code].title = value.trim();
        }
        if (key.startsWith("desc_")) {
            const code = key.replace("desc_", "");
            if (!translations[code]) translations[code] = { title: "", description: "" };
            translations[code].description = value;
        }
    });

    translations.vi = { title, description: description || "" };

    const translationsString = JSON.stringify(translations);

    let savedId: string;
    if (id) {
        const updated = await prisma.service.update({
            where: { id },
            data: { title, description, translations: translationsString, imageUrl, linkUrl, order, categoryId }
        });
        savedId = updated.id;
    } else {
        const created = await prisma.service.create({
            data: { title, description, translations: translationsString, imageUrl, linkUrl, order, categoryId }
        });
        savedId = created.id;
    }

    updateTag("services");
    updateTag("site-data");
    revalidatePath("/", "layout");
    revalidatePath("/admin/services");
    revalidatePath("/admin");
    return { success: true, id: savedId };
}

export async function saveLanguage(formData: FormData) {
    await requireSuperAdmin();
    const rawCode = (formData.get("code") as string | null)?.trim() ?? "";
    const name = (formData.get("name") as string | null)?.trim() ?? "";

    if (!/^[a-z]{2}(-[a-z]{2})?$/i.test(rawCode)) {
        throw new Error("Mã ngôn ngữ không hợp lệ (VD: vi, en, ja, en-US)");
    }
    if (!name) {
        throw new Error("Tên ngôn ngữ không được để trống");
    }

    const code = rawCode.toLowerCase();
    await prisma.language.upsert({
        where: { code },
        create: { code, name },
        update: { name }
    });
    updateTag("languages");
    updateTag("site-data");
    revalidatePath("/", "layout");
}

export async function toggleLanguage(code: string, isActive: boolean) {
    await requireSuperAdmin();
    const lang = await prisma.language.findUnique({ where: { code } });
    if (!lang) {
        throw new Error("Ngôn ngữ không tồn tại");
    }
    if (lang.isDefault && isActive === true) {
        throw new Error("Không thể tắt ngôn ngữ mặc định");
    }
    await prisma.language.update({ where: { code }, data: { isActive: !isActive } });
    updateTag("languages");
    updateTag("site-data");
    revalidatePath("/", "layout");
}

export async function deleteLanguage(code: string) {
    await requireSuperAdmin();
    const lang = await prisma.language.findUnique({ where: { code } });
    if (!lang) {
        throw new Error("Ngôn ngữ không tồn tại");
    }
    if (lang.isDefault) {
        throw new Error("Không thể xóa ngôn ngữ mặc định");
    }
    await prisma.language.delete({ where: { code } });
    updateTag("languages");
    updateTag("site-data");
    revalidatePath("/", "layout");
}

export async function updateUserRole(userId: string, role: string) {
    const session = await requireSuperAdmin();
    if (!ALLOWED_ROLES.has(role)) {
        throw new Error("Quyền không hợp lệ (chỉ chấp nhận USER, EDITOR, ADMIN)");
    }
    const currentUserId = (session.user as { id?: string }).id;
    if (currentUserId === userId && role !== "ADMIN") {
        throw new Error("Không thể tự hạ quyền của chính bạn");
    }
    await prisma.user.update({
        where: { id: userId },
        data: { role },
    });
    revalidatePath("/admin/users");
}

export async function deleteUser(userId: string) {
    const session = await requireSuperAdmin();
    const currentUserId = (session.user as { id?: string }).id;
    if (currentUserId === userId) {
        throw new Error("Không thể tự xóa tài khoản của chính bạn");
    }
    await prisma.user.delete({
        where: { id: userId },
    });
    revalidatePath("/admin/users");
}

export async function createUser(formData: FormData) {
    // Only full admin can create users
    await requireSuperAdmin();

    const email = (formData.get("email") as string)?.trim();
    const name = (formData.get("name") as string)?.trim();
    const password = formData.get("password") as string;
    const role = (formData.get("role") as string)?.trim();

    if (!email || !password) return { success: false, error: "Thiếu email hoặc mật khẩu" };
    if (password.length < 6) return { success: false, error: "Mật khẩu phải từ 6 ký tự trở lên" };
    if (!ALLOWED_ROLES.has(role)) return { success: false, error: "Quyền không hợp lệ (chỉ chấp nhận USER, EDITOR, ADMIN)" };

    try {
        const existing = await prisma.user.findUnique({ where: { email } });
        if (existing) return { success: false, error: "Email đã tồn tại trong hệ thống" };

        const hashedPassword = await bcrypt.hash(password, 10);
        await prisma.user.create({
            data: { email, name, password: hashedPassword, role }
        });

        revalidatePath("/admin/users");
        return { success: true };
    } catch (e) {
        console.error("❌ createUser error:", e);
        return { success: false, error: "Lỗi tạo tài khoản. Vui lòng thử lại." };
    }
}

export async function saveCategory(id: string | undefined, formData: FormData) {
    await requireAdmin();
    const slug = (formData.get("slug") as string | null)?.trim() ?? "";
    if (!slug) {
        throw new Error("Đường dẫn (Slug) không được để trống");
    }
    const orderStr = formData.get("order") as string;
    const order = orderStr ? parseInt(orderStr, 10) : 0;
    const isActiveStr = formData.get("isActive") as string;
    const isActive = isActiveStr === "true";
    const isMenuStr = formData.get("isMenu") as string;
    const isMenu = isMenuStr === "true";
    const parentIdRaw = formData.get("parentId") as string;
    const parentId = parentIdRaw && parentIdRaw.trim() !== "" ? parentIdRaw.trim() : null;

    if (id && id !== "new" && parentId) {
        if (parentId === id) {
            throw new Error("Danh mục không thể chọn chính nó làm danh mục cha");
        }
        const allCategories = await prisma.category.findMany({
            select: { id: true, parentId: true },
        });
        const parentMap = new Map(allCategories.map((c) => [c.id, c.parentId]));
        const visited = new Set<string>();
        let current: string | null | undefined = parentId;
        while (current && !visited.has(current)) {
            if (current === id) {
                throw new Error("Không thể chọn danh mục con làm danh mục cha");
            }
            visited.add(current);
            current = parentMap.get(current);
        }
    }

    const translations: Record<string, { title: string }> = {};
    const entries = Array.from(formData.entries());
    entries.forEach(([key, value]) => {
        if (key.startsWith("title_")) {
            const code = key.replace("title_", "");
            translations[code] = { title: value.toString() };
        }
    });

    const parsedTranslations = JSON.stringify(translations);

    try {
        if (id && id !== "new") {
            await prisma.category.update({
                where: { id },
                data: { slug, order, isActive, isMenu, parentId, translations: parsedTranslations }
            });
        } else {
            await prisma.category.create({
                data: { slug, order, isActive, isMenu, parentId, translations: parsedTranslations }
            });
        }
    } catch (err) {
        if (
            typeof err === "object" &&
            err !== null &&
            "code" in err &&
            (err as { code?: string }).code === "P2002"
        ) {
            throw new Error("Đường dẫn (Slug) danh mục này đã tồn tại.");
        }
        console.error("❌ saveCategory error:", err);
        throw new Error("Lỗi lưu danh mục. Vui lòng thử lại.");
    }
    updateTag("categories");
    updateTag("site-data");
    revalidatePath("/", "layout");
    revalidatePath("/admin/categories");
    revalidatePath("/admin");
    return { success: true };
}

export async function deleteCategory(id: string) {
    await requireAdmin();
    const [childCount, serviceCount] = await Promise.all([
        prisma.category.count({ where: { parentId: id } }),
        prisma.service.count({ where: { categoryId: id } }),
    ]);
    if (childCount > 0 || serviceCount > 0) {
        throw new Error("Không thể xóa danh mục đang chứa danh mục con hoặc bài viết/dịch vụ.");
    }
    await prisma.category.delete({ where: { id } });
    updateTag("categories");
    updateTag("site-data");
    revalidatePath("/", "layout");
    revalidatePath("/admin/categories");
    revalidatePath("/admin");
}

export async function deleteSlide(id: string) {
    await requireAdmin();
    await prisma.slide.delete({ where: { id } });
    updateTag("slides");
    updateTag("site-data");
    revalidatePath("/", "layout");
    revalidatePath("/admin/slides");
    revalidatePath("/admin");
}

export async function saveSlide(id: string | undefined, formData: FormData) {
    await requireAdmin();
    const orderStr = formData.get("order") as string;
    const parsedOrder = orderStr ? parseInt(orderStr, 10) : 0;
    const order = Number.isNaN(parsedOrder) ? 0 : Math.max(0, parsedOrder);
    const isActiveVal = formData.get("isActive");
    const isActive = isActiveVal === "on" || isActiveVal === "true";
    const rawLinkUrl = ((formData.get("linkUrl") as string | null) ?? "").trim();
    const linkUrl = rawLinkUrl || "#";
    if (linkUrl !== "#" && !linkUrl.startsWith("/") && !/^https?:\/\//i.test(linkUrl)) {
        throw new Error("Đường dẫn liên kết Slide không hợp lệ (chỉ chấp nhận #, /... hoặc http(s)://...)");
    }

    // Handle Secure File Upload or Validated Manual URL
    let imageUrl = ((formData.get("existingImageUrl") as string | null) ?? "").trim();
    const manualImageUrl = ((formData.get("imageUrl") as string | null) ?? "").trim();
    const imageFile = formData.get("imageFile") as File | null;

    if (imageFile && typeof imageFile === "object" && imageFile.size > 0) {
        validateImageFile(imageFile, "ảnh Slide");

        const bytes = await imageFile.arrayBuffer();
        const buffer = Buffer.from(bytes);

        const cloudinaryResult = await uploadImageToCloudinary(buffer, "slides");
        imageUrl = cloudinaryResult.secure_url;
    } else if (manualImageUrl) {
        if (!manualImageUrl.startsWith("/") && !/^https?:\/\//i.test(manualImageUrl)) {
            throw new Error("URL ảnh Banner không hợp lệ (chỉ chấp nhận /... hoặc http(s)://...)");
        }
        imageUrl = manualImageUrl;
    }

    if (!imageUrl) {
        throw new Error("Vui lòng chọn hoặc tải lên ảnh Banner cho Slide.");
    }

    const translations: Record<string, { title: string; subtitle: string; desc: string }> = {};
    const entries = Array.from(formData.entries());
    entries.forEach(([key, value]) => {
        if (key.startsWith("title_")) {
            const code = key.replace("title_", "");
            if (!translations[code]) translations[code] = { title: "", subtitle: "", desc: "" };
            translations[code].title = value.toString();
        }
        if (key.startsWith("subtitle_")) {
            const code = key.replace("subtitle_", "");
            if (!translations[code]) translations[code] = { title: "", subtitle: "", desc: "" };
            translations[code].subtitle = value.toString();
        }
        if (key.startsWith("desc_")) {
            const code = key.replace("desc_", "");
            if (!translations[code]) translations[code] = { title: "", subtitle: "", desc: "" };
            translations[code].desc = value.toString();
        }
    });

    const parsedTranslations = JSON.stringify(translations);

    if (id && id !== "new") {
        await prisma.slide.update({
            where: { id },
            data: { imageUrl, linkUrl, order, isActive, translations: parsedTranslations }
        });
    } else {
        await prisma.slide.create({
            data: { imageUrl, linkUrl, order, isActive, translations: parsedTranslations }
        });
    }

    updateTag("slides");
    updateTag("site-data");
    revalidatePath("/", "layout");
    revalidatePath("/admin/slides");
    revalidatePath("/admin");
    return { success: true };
}

export async function deletePage(id: string) {
    await requireAdmin();
    await prisma.page.delete({ where: { id } });
    revalidatePath("/", "layout");
    revalidatePath("/admin/pages");
    revalidatePath("/admin");
}

export async function savePage(id: string | undefined, formData: FormData) {
    await requireAdmin();
    const slug = ((formData.get("slug") as string | null) ?? "").trim().toLowerCase();
    const title = ((formData.get("title") as string | null) ?? "").trim();
    const content = (formData.get("content") as string | null) ?? "";
    const isActiveStr = formData.get("isActive") as string;
    const isActive = isActiveStr === "true";

    if (!title) {
        throw new Error("Tiêu đề trang không được để trống.");
    }
    if (!slug || !/^[a-z0-9-]+$/.test(slug)) {
        throw new Error("Đường dẫn (Slug) không hợp lệ (chỉ gồm chữ thường, số và dấu gạch ngang).");
    }

    try {
        if (id && id !== "new") {
            await prisma.page.update({
                where: { id },
                data: { slug, title, content, isActive }
            });
        } else {
            await prisma.page.create({
                data: { slug, title, content, isActive }
            });
        }
    } catch (err) {
        if (
            typeof err === "object" &&
            err !== null &&
            "code" in err &&
            (err as { code?: string }).code === "P2002"
        ) {
            throw new Error("Đường dẫn (Slug) trang này đã tồn tại.");
        }
        console.error("❌ savePage error:", err);
        throw new Error("Lỗi lưu trang nội dung. Vui lòng thử lại.");
    }

    revalidatePath("/", "layout");
    revalidatePath("/admin/pages");
    revalidatePath("/admin");
    return { success: true };
}

export async function uploadEditorImage(formData: FormData) {
    await requireAdmin();
    const imageFile = formData.get("file") as File | null;

    if (imageFile && typeof imageFile === "object" && imageFile.size > 0) {
        validateImageFile(imageFile, "ảnh");

        const bytes = await imageFile.arrayBuffer();
        const buffer = Buffer.from(bytes);

        const cloudinaryResult = await uploadImageToCloudinary(buffer, "editor");
        return { success: true, url: cloudinaryResult.secure_url };
    }

    return { success: false, error: "Upload failed" };
}

export async function saveCourse(id: string | undefined, formData: FormData) {
    await requireAdmin();

    const slug = ((formData.get("slug") as string | null) ?? "").trim().toLowerCase();
    if (!slug || !/^[a-z0-9-]+$/.test(slug)) {
        throw new Error("Đường dẫn (Slug) không hợp lệ (chỉ gồm chữ thường, số và dấu gạch ngang).");
    }

    const title = ((formData.get("title") as string | null) ?? "").trim();
    if (!title) {
        throw new Error("Tên khóa học không được để trống.");
    }

    const summary = ((formData.get("summary") as string | null) ?? "").trim();
    const content = (formData.get("content") as string | null) ?? "";
    const duration = ((formData.get("duration") as string | null) ?? "").trim() || null;
    const schedule = ((formData.get("schedule") as string | null) ?? "").trim() || null;
    const certificate = ((formData.get("certificate") as string | null) ?? "").trim() || null;

    const priceRaw = ((formData.get("price") as string | null) ?? "").trim();
    let price = 0;
    if (priceRaw !== "") {
        const parsedPrice = Number(priceRaw);
        if (!Number.isInteger(parsedPrice) || parsedPrice < 0) {
            throw new Error("Học phí phải là số nguyên lớn hơn hoặc bằng 0.");
        }
        price = parsedPrice;
    }

    const orderRaw = ((formData.get("order") as string | null) ?? "").trim();
    const order = orderRaw ? parseInt(orderRaw, 10) || 0 : 0;

    const formatRaw = ((formData.get("format") as string | null) ?? "").trim().toUpperCase();
    const format = formatRaw || "OFFLINE";
    if (!ALLOWED_COURSE_FORMATS.has(format)) {
        throw new Error("Hình thức đào tạo không hợp lệ (chỉ chấp nhận OFFLINE, ONLINE, HYBRID).");
    }

    const isFeaturedVal = formData.get("isFeatured");
    const isFeatured = isFeaturedVal === "true" || isFeaturedVal === "on";
    const isActiveVal = formData.get("isActive");
    const isActive = isActiveVal === "true" || isActiveVal === "on";

    let imageUrl = ((formData.get("existingImageUrl") as string | null) ?? "").trim();
    const imageFile = formData.get("imageFile") as File | null;

    if (imageFile && typeof imageFile === "object" && imageFile.size > 0) {
        validateImageFile(imageFile, "Khóa học");
        const bytes = await imageFile.arrayBuffer();
        const buffer = Buffer.from(bytes);
        const cloudinaryResult = await uploadImageToCloudinary(buffer, "courses");
        imageUrl = cloudinaryResult.secure_url;
    }

    if (!imageUrl) {
        imageUrl = ((formData.get("imageUrl") as string | null) ?? "").trim() || "/assets/service1.png";
    }

    const translations: Record<
        string,
        { title: string; summary: string; content: string; schedule: string; certificate: string }
    > = {};

    const ensureLocale = (code: string) => {
        if (!translations[code]) {
            translations[code] = { title: "", summary: "", content: "", schedule: "", certificate: "" };
        }
        return translations[code];
    };

    const entries = Array.from(formData.entries());
    entries.forEach(([key, value]) => {
        if (typeof value !== "string") return;
        if (key.startsWith("title_")) {
            ensureLocale(key.replace("title_", "")).title = value.trim();
        } else if (key.startsWith("summary_")) {
            ensureLocale(key.replace("summary_", "")).summary = value.trim();
        } else if (key.startsWith("content_")) {
            ensureLocale(key.replace("content_", "")).content = value;
        } else if (key.startsWith("schedule_")) {
            ensureLocale(key.replace("schedule_", "")).schedule = value.trim();
        } else if (key.startsWith("certificate_")) {
            ensureLocale(key.replace("certificate_", "")).certificate = value.trim();
        }
    });

    translations.vi = {
        title,
        summary: summary || "",
        content: content || "",
        schedule: schedule || "",
        certificate: certificate || "",
    };

    const translationsString = JSON.stringify(translations);
    const data = {
        slug,
        title,
        summary: summary || null,
        content: content || null,
        translations: translationsString,
        imageUrl,
        price,
        duration,
        schedule,
        format,
        certificate,
        isFeatured,
        isActive,
        order,
    };

    try {
        if (id && id !== "new") {
            await prisma.course.update({
                where: { id },
                data,
            });
        } else {
            await prisma.course.create({
                data,
            });
        }
    } catch (err) {
        if (
            typeof err === "object" &&
            err !== null &&
            "code" in err &&
            (err as { code?: string }).code === "P2002"
        ) {
            throw new Error("Đường dẫn (Slug) khóa học này đã tồn tại.");
        }
        console.error("❌ saveCourse error:", err);
        throw new Error("Lỗi lưu khóa học. Vui lòng thử lại.");
    }

    updateTag("courses");
    updateTag("site-data");
    revalidatePath("/", "layout");
    revalidatePath("/admin/courses");
    revalidatePath("/admin");
    return { success: true };
}

export async function deleteCourse(id: string) {
    await requireAdmin();
    await prisma.course.delete({ where: { id } });
    updateTag("courses");
    updateTag("site-data");
    revalidatePath("/", "layout");
    revalidatePath("/admin/courses");
    revalidatePath("/admin/enrollments");
    revalidatePath("/admin");
}

export async function updateEnrollmentStatus(id: string, status: string) {
    await requireAdmin();
    if (!ALLOWED_ENROLLMENT_STATUSES.has(status)) {
        throw new Error("Trạng thái đăng ký không hợp lệ (chỉ chấp nhận NEW, CONTACTED, CONFIRMED, CANCELLED).");
    }
    await prisma.courseEnrollment.update({
        where: { id },
        data: { status },
    });
    revalidatePath("/admin/enrollments");
    revalidatePath("/admin");
}

export async function deleteEnrollment(id: string) {
    await requireAdmin();
    await prisma.courseEnrollment.delete({ where: { id } });
    revalidatePath("/admin/enrollments");
    revalidatePath("/admin");
}

export async function toggleContactRead(id: string, isRead: boolean) {
    await requireAdmin();
    await prisma.contact.update({
        where: { id },
        data: { isRead },
    });
    revalidatePath("/admin/contacts");
    revalidatePath("/admin");
}

export async function deleteContact(id: string) {
    await requireAdmin();
    await prisma.contact.delete({ where: { id } });
    revalidatePath("/admin/contacts");
    revalidatePath("/admin");
}

export async function markAllContactsRead() {
    await requireAdmin();
    await prisma.contact.updateMany({
        where: { isRead: false },
        data: { isRead: true },
    });
    revalidatePath("/admin/contacts");
    revalidatePath("/admin");
}

export async function toggleCategoryFlag(
    id: string,
    field: "isActive" | "isMenu",
    nextValue: boolean
) {
    await requireAdmin();
    if (field !== "isActive" && field !== "isMenu") {
        throw new Error("Trường cập nhật không hợp lệ.");
    }
    await prisma.category.update({
        where: { id },
        data: { [field]: nextValue },
    });
    updateTag("categories");
    updateTag("site-data");
    revalidatePath("/", "layout");
    revalidatePath("/admin/categories");
    revalidatePath("/admin");
}

export async function toggleSlideActive(id: string, nextValue: boolean) {
    await requireAdmin();
    await prisma.slide.update({
        where: { id },
        data: { isActive: nextValue },
    });
    updateTag("slides");
    updateTag("site-data");
    revalidatePath("/", "layout");
    revalidatePath("/admin/slides");
    revalidatePath("/admin");
}

export async function togglePageActive(id: string, nextValue: boolean) {
    await requireAdmin();
    await prisma.page.update({
        where: { id },
        data: { isActive: nextValue },
    });
    revalidatePath("/", "layout");
    revalidatePath("/admin/pages");
}

export async function toggleCourseFlag(
    id: string,
    field: "isActive" | "isFeatured",
    nextValue: boolean
) {
    await requireAdmin();
    if (field !== "isActive" && field !== "isFeatured") {
        throw new Error("Trường cập nhật không hợp lệ.");
    }
    await prisma.course.update({
        where: { id },
        data: { [field]: nextValue },
    });
    updateTag("courses");
    updateTag("site-data");
    revalidatePath("/", "layout");
    revalidatePath("/admin/courses");
    revalidatePath("/admin");
}

export async function savePartner(id: string | undefined, formData: FormData) {
    await requireAdmin();

    const name = ((formData.get("name") as string | null) ?? "").trim();
    if (!name) {
        throw new Error("Tên đối tác / khách hàng không được để trống.");
    }

    const industry = ((formData.get("industry") as string | null) ?? "").trim() || null;
    const description = ((formData.get("description") as string | null) ?? "").trim() || null;

    const rawWebsite = ((formData.get("websiteUrl") as string | null) ?? "").trim();
    let websiteUrl: string | null = null;
    if (rawWebsite) {
        if (!/^https?:\/\//i.test(rawWebsite)) {
            throw new Error("Website đối tác phải bắt đầu bằng http:// hoặc https://");
        }
        websiteUrl = rawWebsite;
    }

    const orderStr = ((formData.get("order") as string | null) ?? "").trim();
    const parsedOrder = orderStr ? parseInt(orderStr, 10) : 0;
    const order = Number.isNaN(parsedOrder) ? 0 : Math.max(0, parsedOrder);

    const isActiveVal = formData.get("isActive");
    const isActive = isActiveVal === "true" || isActiveVal === "on";
    const isFeaturedVal = formData.get("isFeatured");
    const isFeatured = isFeaturedVal === "true" || isFeaturedVal === "on";

    let logoUrl = ((formData.get("existingLogoUrl") as string | null) ?? "").trim();
    const manualLogoUrl = ((formData.get("logoUrl") as string | null) ?? "").trim();
    const imageFile = formData.get("imageFile") as File | null;

    if (imageFile && typeof imageFile === "object" && imageFile.size > 0) {
        validateImageFile(imageFile, "logo Đối tác");
        const bytes = await imageFile.arrayBuffer();
        const buffer = Buffer.from(bytes);
        const cloudinaryResult = await uploadImageToCloudinary(buffer, "partners");
        logoUrl = cloudinaryResult.secure_url;
    } else if (manualLogoUrl) {
        if (!manualLogoUrl.startsWith("/") && !/^https?:\/\//i.test(manualLogoUrl)) {
            throw new Error("Đường dẫn logo không hợp lệ (chỉ chấp nhận /... hoặc http(s)://...)");
        }
        logoUrl = manualLogoUrl;
    }

    if (!logoUrl) {
        throw new Error("Vui lòng tải lên logo hoặc chọn logo đối tác.");
    }

    const data = {
        name,
        logoUrl,
        websiteUrl,
        industry,
        description,
        isFeatured,
        isActive,
        order,
    };

    let savedId: string;
    if (id && id !== "new") {
        const updated = await prisma.partner.update({
            where: { id },
            data,
        });
        savedId = updated.id;
    } else {
        const created = await prisma.partner.create({
            data,
        });
        savedId = created.id;
    }

    updateTag("partners");
    updateTag("site-data");
    revalidatePath("/", "layout");
    revalidatePath("/admin/partners");
    revalidatePath("/admin");
    return { success: true, id: savedId };
}

export async function deletePartner(id: string) {
    await requireAdmin();
    await prisma.partner.delete({ where: { id } });
    updateTag("partners");
    updateTag("site-data");
    revalidatePath("/", "layout");
    revalidatePath("/admin/partners");
    revalidatePath("/admin");
}

export async function togglePartnerFlag(
    id: string,
    field: "isActive" | "isFeatured",
    nextValue: boolean
) {
    await requireAdmin();
    if (field !== "isActive" && field !== "isFeatured") {
        throw new Error("Trường cập nhật không hợp lệ.");
    }
    await prisma.partner.update({
        where: { id },
        data: { [field]: nextValue },
    });
    updateTag("partners");
    updateTag("site-data");
    revalidatePath("/", "layout");
    revalidatePath("/admin/partners");
    revalidatePath("/admin");
}

