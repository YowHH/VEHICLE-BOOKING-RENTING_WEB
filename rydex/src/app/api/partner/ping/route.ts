import connectDb from "@/lib/db";
import User from "@/models/user.model";
import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
    try {
        await connectDb();
        const { userId } = await req.json();
        if (!userId) return NextResponse.json({ error: "no id" }, { status: 400 });

        await User.findByIdAndUpdate(userId, {
            isOnline: true,
            lastActiveAt: new Date()
        });

        return NextResponse.json({ success: true });
    } catch (error) {
        return NextResponse.json({ error }, { status: 500 });
    }
}