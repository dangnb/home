import SlideForm from "../SlideForm";
import prisma from "@/lib/prisma";

export default async function NewSlidePage() {
    const [langRecords, orderAgg] = await Promise.all([
        prisma.language.findMany({ where: { isActive: true }, orderBy: [{ isDefault: "desc" }, { code: "asc" }] }).catch(() => []),
        prisma.slide.aggregate({ _max: { order: true } }).catch(() => ({ _max: { order: 0 } })),
    ]);
    const languages = langRecords.length > 0 ? langRecords.map((l) => l.code) : ["vi", "en"];
    const suggestedOrder = (orderAgg._max.order ?? 0) + 1;

    return <SlideForm languages={languages} defaultOrder={suggestedOrder} />;
}
