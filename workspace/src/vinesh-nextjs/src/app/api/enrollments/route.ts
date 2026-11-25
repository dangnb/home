import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";

/**
 * API Đăng ký khóa học — Bảo mật:
 * 1. Giới hạn Content-Length (chống payload quá lớn)
 * 2. Parse JSON an toàn, kiểm tra kiểu dữ liệu & khoảng giá trị
 * 3. Sanitize input (strip HTML tags + trim) trước khi validate bắt buộc/format/độ dài
 * 4. Xác thực khóa học tồn tại và đang mở đăng ký (isActive: true)
 * 5. Rate limiting đã xử lý tại src/proxy.ts
 */

function sanitizeInput(input: string): string {
  return input
    .replace(/<[^>]*>/g, "")
    .replace(/[<>]/g, "")
    .trim();
}

function isValidEmail(email: string): boolean {
  const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
  return emailRegex.test(email);
}

function isValidPhone(phone: string): boolean {
  const phoneRegex = /^[0-9+\s().-]{8,20}$/;
  return phoneRegex.test(phone);
}

const MAX_NAME_LENGTH = 100;
const MAX_EMAIL_LENGTH = 150;
const MAX_PHONE_LENGTH = 20;
const MAX_COMPANY_LENGTH = 150;
const MAX_NOTE_LENGTH = 1500;
const MIN_ATTENDEES = 1;
const MAX_ATTENDEES = 500;

export async function POST(req: Request) {
  try {
    const contentLength = req.headers.get("content-length");
    if (contentLength && parseInt(contentLength, 10) > 10_000) {
      return NextResponse.json(
        { error: "Request body quá lớn." },
        { status: 413 }
      );
    }

    let body: unknown;
    try {
      body = await req.json();
    } catch {
      return NextResponse.json(
        { error: "Dữ liệu gửi lên không hợp lệ." },
        { status: 400 }
      );
    }

    if (!body || typeof body !== "object" || Array.isArray(body)) {
      return NextResponse.json(
        { error: "Dữ liệu gửi lên không hợp lệ." },
        { status: 400 }
      );
    }

    const {
      courseId,
      fullName,
      email,
      phone,
      company,
      attendees,
      note,
    } = body as Record<string, unknown>;

    // Validate string types
    if (
      (courseId !== undefined && courseId !== null && typeof courseId !== "string") ||
      (fullName !== undefined && fullName !== null && typeof fullName !== "string") ||
      (email !== undefined && email !== null && typeof email !== "string") ||
      (phone !== undefined && phone !== null && typeof phone !== "string") ||
      (company !== undefined && company !== null && typeof company !== "string") ||
      (note !== undefined && note !== null && typeof note !== "string")
    ) {
      return NextResponse.json(
        { error: "Dữ liệu không hợp lệ." },
        { status: 400 }
      );
    }

    // Validate attendees (integer in 1..500, default 1)
    let parsedAttendees = 1;
    if (attendees !== undefined && attendees !== null && attendees !== "") {
      if (typeof attendees === "number") {
        if (!Number.isInteger(attendees) || attendees < MIN_ATTENDEES || attendees > MAX_ATTENDEES) {
          return NextResponse.json(
            { error: `Số lượng học viên phải là số nguyên từ ${MIN_ATTENDEES} đến ${MAX_ATTENDEES}.` },
            { status: 400 }
          );
        }
        parsedAttendees = attendees;
      } else if (typeof attendees === "string") {
        const trimmedAttendees = attendees.trim();
        if (!/^\d+$/.test(trimmedAttendees)) {
          return NextResponse.json(
            { error: `Số lượng học viên phải là số nguyên từ ${MIN_ATTENDEES} đến ${MAX_ATTENDEES}.` },
            { status: 400 }
          );
        }
        const num = parseInt(trimmedAttendees, 10);
        if (num < MIN_ATTENDEES || num > MAX_ATTENDEES) {
          return NextResponse.json(
            { error: `Số lượng học viên phải là số nguyên từ ${MIN_ATTENDEES} đến ${MAX_ATTENDEES}.` },
            { status: 400 }
          );
        }
        parsedAttendees = num;
      } else {
        return NextResponse.json(
          { error: `Số lượng học viên phải là số nguyên từ ${MIN_ATTENDEES} đến ${MAX_ATTENDEES}.` },
          { status: 400 }
        );
      }
    }

    // Sanitize & trim BEFORE required/format/length validation
    const sanitizedCourseId = typeof courseId === "string" ? sanitizeInput(courseId) : "";
    const sanitizedName = typeof fullName === "string" ? sanitizeInput(fullName) : "";
    const sanitizedEmail = typeof email === "string" ? sanitizeInput(email) : "";
    const sanitizedPhone = typeof phone === "string" ? sanitizeInput(phone) : "";
    const sanitizedCompany = typeof company === "string" ? sanitizeInput(company) || null : null;
    const sanitizedNote = typeof note === "string" ? sanitizeInput(note) || null : null;

    if (!sanitizedCourseId || !sanitizedName || !sanitizedEmail || !sanitizedPhone) {
      return NextResponse.json(
        { error: "Vui lòng điền đầy đủ Khóa học, Họ tên, Email và Số điện thoại." },
        { status: 400 }
      );
    }

    if (!isValidEmail(sanitizedEmail)) {
      return NextResponse.json(
        { error: "Định dạng email không hợp lệ." },
        { status: 400 }
      );
    }

    if (!isValidPhone(sanitizedPhone)) {
      return NextResponse.json(
        { error: "Định dạng số điện thoại không hợp lệ." },
        { status: 400 }
      );
    }

    if (sanitizedName.length > MAX_NAME_LENGTH) {
      return NextResponse.json(
        { error: `Họ tên không được vượt quá ${MAX_NAME_LENGTH} ký tự.` },
        { status: 400 }
      );
    }
    if (sanitizedEmail.length > MAX_EMAIL_LENGTH) {
      return NextResponse.json(
        { error: `Email không được vượt quá ${MAX_EMAIL_LENGTH} ký tự.` },
        { status: 400 }
      );
    }
    if (sanitizedPhone.length > MAX_PHONE_LENGTH) {
      return NextResponse.json(
        { error: `Số điện thoại không được vượt quá ${MAX_PHONE_LENGTH} ký tự.` },
        { status: 400 }
      );
    }
    if (sanitizedCompany && sanitizedCompany.length > MAX_COMPANY_LENGTH) {
      return NextResponse.json(
        { error: `Tên doanh nghiệp không được vượt quá ${MAX_COMPANY_LENGTH} ký tự.` },
        { status: 400 }
      );
    }
    if (sanitizedNote && sanitizedNote.length > MAX_NOTE_LENGTH) {
      return NextResponse.json(
        { error: `Ghi chú không được vượt quá ${MAX_NOTE_LENGTH} ký tự.` },
        { status: 400 }
      );
    }

    const course = await prisma.course.findFirst({
      where: { id: sanitizedCourseId, isActive: true },
      select: { id: true },
    });

    if (!course) {
      return NextResponse.json(
        { error: "Khóa học không tồn tại hoặc đã ngừng nhận đăng ký." },
        { status: 404 }
      );
    }

    const enrollment = await prisma.courseEnrollment.create({
      data: {
        courseId: course.id,
        fullName: sanitizedName,
        email: sanitizedEmail,
        phone: sanitizedPhone,
        company: sanitizedCompany,
        attendees: parsedAttendees,
        note: sanitizedNote,
        status: "NEW",
      },
      select: {
        id: true,
        status: true,
      },
    });

    return NextResponse.json(
      { success: true, enrollment: { id: enrollment.id, status: enrollment.status } },
      { status: 201 }
    );
  } catch (error) {
    console.error("Enrollment API error:", error);
    return NextResponse.json(
      { error: "Đã xảy ra lỗi. Vui lòng thử lại sau." },
      { status: 500 }
    );
  }
}
