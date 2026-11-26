import prisma from "@/lib/prisma";
import { notFound } from "next/navigation";
import SlideForm from "../SlideForm";

export default async function EditSlidePage({ params }: { params: Promise<{ id: string }> }) {
    const { id } = await params;
    const [slide, langRecords] = await Promise.all([
        prisma.slide.findUnique({ where: { id } }).catch(() => null),
        prisma.language.findMany({ where: { isActive: true }, orderBy: [{ isDefault: "desc" }, { code: "asc" }] }).catch(() => []),
    ]);

    if (!slide) notFound();

    const languages = langRecords.length > 0 ? langRecords.map((l) => l.code) : ["vi", "en"];

    return <SlideForm slide={slide} languages={languages} />;
}
