import prisma from "@/lib/prisma";
import { redirect } from "next/navigation";
import PartnerForm from "../PartnerForm";

export default async function EditPartnerPage({ params }: { params: Promise<{ id: string }> }) {
    const { id } = await params;
    const partner = await prisma.partner.findUnique({ where: { id } }).catch(() => null);
    if (!partner) redirect("/admin/partners");

    return <PartnerForm partner={partner} />;
}
