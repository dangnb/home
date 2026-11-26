"use client";

import { Category } from "@prisma/client";
import ServiceEditorForm from "../ServiceEditorForm";

interface NewServiceFormProps {
    languages: string[];
    categories: Category[];
    action: (payload: FormData) => Promise<{ success?: boolean; id?: string; error?: string } | void>;
}

export default function NewServiceForm({ languages, categories, action }: NewServiceFormProps) {
    return (
        <ServiceEditorForm
            mode="create"
            languages={languages.map((code) => ({
                code,
                name: code === "vi" ? "Tiếng Việt" : code === "en" ? "English" : code.toUpperCase(),
                isDefault: code === "vi",
            }))}
            categories={categories}
            action={action}
        />
    );
}
