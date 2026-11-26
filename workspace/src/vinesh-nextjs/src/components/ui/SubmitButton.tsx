"use client";

import { useFormStatus } from "react-dom";

interface SubmitButtonProps {
    children: React.ReactNode;
    className?: string;
    icon?: React.ReactNode;
}

export default function SubmitButton({ children, className, icon }: SubmitButtonProps) {
    const { pending } = useFormStatus();

    return (
        <button
            type="submit"
            className={className || "admin-btn btn-primary"}
            disabled={pending}
        >
            {pending ? (
                <>
                    <i className="ph ph-spinner ph-spin"></i>
                    <span>Đang lưu...</span>
                </>
            ) : (
                <>
                    {icon}
                    <span>{children}</span>
                </>
            )}
        </button>
    );
}
