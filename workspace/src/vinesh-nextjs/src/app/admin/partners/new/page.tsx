import prisma from "@/lib/prisma";
import PartnerForm from "../PartnerForm";

export default async function NewPartnerPage() {
    const agg = await prisma.partner.aggregate({ _max: { order: true } }).catch(() => ({ _max: { order: 0 } }));
    const suggestedOrder = (agg._max.order ?? 0) + 1;
    return <PartnerForm defaultOrder={suggestedOrder} />;
}
