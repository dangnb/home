"use client";

import { useState } from "react";

interface EnrollmentFormProps {
  courseId: string;
  courseTitle: string;
  lang: string;
}

export default function EnrollmentForm({
  courseId,
  courseTitle,
  lang,
}: EnrollmentFormProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [status, setStatus] = useState<"idle" | "success" | "error">("idle");
  const [errorMsg, setErrorMsg] = useState("");

  const isVi = lang === "vi";

  const t = {
    fullName: isVi ? "Họ và tên *" : "Full Name *",
    fullNamePlaceholder: isVi ? "Nguyễn Văn A" : "John Doe",
    phone: isVi ? "Số điện thoại *" : "Phone Number *",
    phonePlaceholder: isVi ? "0984 xxx xxx" : "+84 984 xxx xxx",
    email: isVi ? "Email *" : "Email Address *",
    emailPlaceholder: "name@company.com",
    company: isVi ? "Doanh nghiệp / Đơn vị" : "Company / Organization",
    companyPlaceholder: isVi ? "Tên công ty (tùy chọn)" : "Company name (optional)",
    attendees: isVi ? "Số học viên" : "Attendees",
    note: isVi ? "Ghi chú thêm" : "Additional Notes",
    notePlaceholder: isVi
      ? "Nhu cầu đào tạo tại nhà máy, thời gian dự kiến..."
      : "In-house training request, preferred schedule...",
    submit: isVi ? "Đăng Ký Ghi Danh Ngay" : "Enroll Now",
    submitting: isVi ? "Đang gửi đăng ký..." : "Submitting...",
    success: isVi
      ? `Đăng ký khóa học "${courseTitle}" thành công! Bộ phận đào tạo sẽ liên hệ xác nhận trong thời gian sớm nhất.`
      : `Successfully enrolled in "${courseTitle}"! Our training team will contact you shortly to confirm.`,
    errorFallback: isVi
      ? "Không thể gửi đăng ký lúc này. Vui lòng kiểm tra thông tin và thử lại."
      : "Unable to submit enrollment right now. Please check your details and try again.",
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    setIsSubmitting(true);
    setStatus("idle");
    setErrorMsg("");

    const formData = new FormData(form);
    const fullName = String(formData.get("fullName") ?? "").trim();
    const phone = String(formData.get("phone") ?? "").trim();
    const email = String(formData.get("email") ?? "").trim();
    const company = String(formData.get("company") ?? "").trim();
    const attendees = Number(formData.get("attendees")) || 1;
    const note = String(formData.get("note") ?? "").trim();

    try {
      const res = await fetch("/api/enrollments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          courseId,
          fullName,
          phone,
          email,
          company,
          attendees,
          note,
        }),
      });

      if (res.ok) {
        setStatus("success");
        form.reset();
      } else {
        const resData = await res.json().catch(() => null);
        setErrorMsg(
          typeof resData?.error === "string" && resData.error.trim()
            ? resData.error
            : t.errorFallback
        );
        setStatus("error");
      }
    } catch {
      setErrorMsg(t.errorFallback);
      setStatus("error");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form className="enroll-form" onSubmit={handleSubmit}>
      <div className="enroll-field">
        <label htmlFor="enroll-fullName" className="enroll-label">
          {t.fullName}
        </label>
        <input
          id="enroll-fullName"
          type="text"
          name="fullName"
          className="enroll-input"
          placeholder={t.fullNamePlaceholder}
          maxLength={100}
          required
        />
      </div>

      <div className="enroll-row">
        <div className="enroll-field">
          <label htmlFor="enroll-phone" className="enroll-label">
            {t.phone}
          </label>
          <input
            id="enroll-phone"
            type="tel"
            name="phone"
            className="enroll-input"
            placeholder={t.phonePlaceholder}
            maxLength={20}
            required
          />
        </div>

        <div className="enroll-field">
          <label htmlFor="enroll-attendees" className="enroll-label">
            {t.attendees}
          </label>
          <input
            id="enroll-attendees"
            type="number"
            name="attendees"
            className="enroll-input"
            min={1}
            max={500}
            defaultValue={1}
          />
        </div>
      </div>

      <div className="enroll-field">
        <label htmlFor="enroll-email" className="enroll-label">
          {t.email}
        </label>
        <input
          id="enroll-email"
          type="email"
          name="email"
          className="enroll-input"
          placeholder={t.emailPlaceholder}
          maxLength={150}
          required
        />
      </div>

      <div className="enroll-field">
        <label htmlFor="enroll-company" className="enroll-label">
          {t.company}
        </label>
        <input
          id="enroll-company"
          type="text"
          name="company"
          className="enroll-input"
          placeholder={t.companyPlaceholder}
          maxLength={150}
        />
      </div>

      <div className="enroll-field">
        <label htmlFor="enroll-note" className="enroll-label">
          {t.note}
        </label>
        <textarea
          id="enroll-note"
          name="note"
          className="enroll-textarea"
          placeholder={t.notePlaceholder}
          maxLength={1500}
          rows={3}
        ></textarea>
      </div>

      <button
        type="submit"
        className="enroll-submit-btn"
        disabled={isSubmitting}
      >
        {isSubmitting ? (
          <>
            <i className="ph ph-spinner" aria-hidden="true"></i> {t.submitting}
          </>
        ) : (
          <>
            {t.submit} <i className="ph-bold ph-paper-plane-right"></i>
          </>
        )}
      </button>

      {status === "success" && (
        <div className="enroll-message success" role="status">
          <i className="ph-fill ph-check-circle"></i>
          <span>{t.success}</span>
        </div>
      )}

      {status === "error" && (
        <div className="enroll-message error" role="alert">
          <i className="ph-fill ph-warning-circle"></i>
          <span>{errorMsg || t.errorFallback}</span>
        </div>
      )}
    </form>
  );
}
