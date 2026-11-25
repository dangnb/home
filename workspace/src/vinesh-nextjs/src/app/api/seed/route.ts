import { NextResponse } from 'next/server';
import { seedDemoData } from '@/lib/seedDemoData';

export async function GET(request: Request) {
    if (process.env.NODE_ENV === "production") {
        return NextResponse.json(
            { error: "API này bị vô hiệu hóa trên production." },
            { status: 403 }
        );
    }

    const { searchParams } = new URL(request.url);
    const force = searchParams.get('force') === 'true';

    try {
        const result = await seedDemoData(force);
        return NextResponse.json({
            success: true,
            message: "Đã khởi tạo và đồng bộ đầy đủ dữ liệu demo song ngữ (VI & EN) thành công!",
            result
        });
    } catch (e) {
        console.error("❌ Seed API error:", e);
        return NextResponse.json(
            { success: false, error: "Đã xảy ra lỗi khi khởi tạo dữ liệu." },
            { status: 500 }
        );
    }
}
