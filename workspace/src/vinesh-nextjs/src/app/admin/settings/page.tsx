import prisma from "@/lib/prisma";
import { updateSettings } from "../actions";
import SettingsForm from "./SettingsForm";

export default async function SettingsPage() {
    const [settingsArray, langRecords] = await Promise.all([
        prisma.setting.findMany({ select: { key: true, value: true } }).catch(() => []),
        prisma.language
            .findMany({ where: { isActive: true }, orderBy: [{ isDefault: "desc" }, { code: "asc" }] })
            .catch(() => []),
    ]);

    const settings = settingsArray.reduce((acc: Record<string, string>, current: { key: string; value: string }) => {
        acc[current.key] = current.value;
        return acc;
    }, {});

    const languages = langRecords.length > 0 ? langRecords.map((l) => l.code) : ["vi", "en"];

    return (
        <div className="admin-container-large">
            <SettingsForm settings={settings} languages={languages} action={updateSettings} />
        </div>
    );
}
