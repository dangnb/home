import prisma from "@/lib/prisma";
import { saveService } from "../../actions";
import ServiceEditorForm, { EditorLanguage } from "../ServiceEditorForm";

const FALLBACK_LANGUAGES: EditorLanguage[] = [
    { code: "vi", name: "Tiếng Việt", isDefault: true },
    { code: "en", name: "English", isDefault: false },
];

export default async function NewServicePage() {
    const createAction = saveService.bind(null, undefined);

    const [langRecords, categories, orderAgg] = await Promise.all([
        prisma.language
            .findMany({ where: { isActive: true }, orderBy: [{ isDefault: "desc" }, { code: "asc" }] })
            .catch(() => []),
        prisma.category
            .findMany({ where: { isActive: true }, orderBy: { order: "asc" } })
            .catch(() => []),
        prisma.service
            .aggregate({ _max: { order: true } })
            .catch(() => ({ _max: { order: 0 } })),
    ]);

    const languages: EditorLanguage[] =
        langRecords.length > 0
            ? langRecords.map((l) => ({ code: l.code, name: l.name, isDefault: l.isDefault }))
            : FALLBACK_LANGUAGES;

    const suggestedOrder = (orderAgg._max.order ?? 0) + 1;

    return (
        <ServiceEditorForm
            mode="create"
            languages={languages}
            categories={categories}
            defaultOrder={suggestedOrder}
            action={createAction}
        />
    );
}
