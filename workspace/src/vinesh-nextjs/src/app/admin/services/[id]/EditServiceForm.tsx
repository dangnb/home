"use client";

import { Category, Service } from "@prisma/client";
import ServiceEditorForm from "../ServiceEditorForm";

interface EditServiceFormProps {
    service: Service;
    languages: string[];
    categories: Category[];
    translations: Record<string, { title?: string; description?: string }>;
    action: (payload: FormData) => Promise<{ success?: boolean; id?: string; error?: string } | void>;
}

export default function EditServiceForm({
    service,
    languages,
    categories,
    translations,
    action,
}: EditServiceFormProps) {
    return (
        <ServiceEditorForm
            mode="edit"
            service={service}
            languages={languages.map((code) => ({
                code,
                name: code === "vi" ? "Tiếng Việt" : code === "en" ? "English" : code.toUpperCase(),
                isDefault: code === "vi",
            }))}
            categories={categories}
            translations={translations}
            action={action}
        />
    );
}
