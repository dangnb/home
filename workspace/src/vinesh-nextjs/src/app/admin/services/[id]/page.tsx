import prisma from "@/lib/prisma";
import { saveService } from "../../actions";
import { redirect } from "next/navigation";
import ServiceEditorForm, { EditorLanguage } from "../ServiceEditorForm";

const FALLBACK_LANGUAGES: EditorLanguage[] = [
    { code: "vi", name: "Tiếng Việt", isDefault: true },
    { code: "en", name: "English", isDefault: false },
];

export default async function EditServicePage({ params }: { params: Promise<{ id: string }> }) {
    const { id } = await params;
    const service = await prisma.service.findUnique({ where: { id } }).catch(() => null);

    if (!service) {
        redirect("/admin/services");
    }

    const [langRecords, categories] = await Promise.all([
        prisma.language
            .findMany({ where: { isActive: true }, orderBy: [{ isDefault: "desc" }, { code: "asc" }] })
            .catch(() => []),
        prisma.category
            .findMany({ where: { isActive: true }, orderBy: { order: "asc" } })
            .catch(() => []),
    ]);

    const languages: EditorLanguage[] =
        langRecords.length > 0
            ? langRecords.map((l) => ({ code: l.code, name: l.name, isDefault: l.isDefault }))
            : FALLBACK_LANGUAGES;

    let translations: Record<string, { title?: string; description?: string }> = {};
    if (service.translations) {
        try {
            translations = JSON.parse(service.translations);
        } catch {
            translations = {};
        }
    }

    const updateAction = saveService.bind(null, service.id);

    return (
        <ServiceEditorForm
            mode="edit"
            service={service}
            languages={languages}
            translations={translations}
            categories={categories}
            action={updateAction}
        />
    );
}
