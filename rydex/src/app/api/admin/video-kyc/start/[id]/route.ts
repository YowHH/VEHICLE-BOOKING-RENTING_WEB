import { auth } from "@/auth"
import connectDb from "@/lib/db"
import User from "@/models/user.model"
import { NextRequest, NextResponse } from "next/server"

export async function GET(
    req: NextRequest,
    context: { params: Promise<{ id: string }> }
) {
    try {
        const session = await auth()
        if (!session || !session.user?.email || (session.user as { role?: string }).role !== "admin") {
            return NextResponse.json({ message: "unauthorized" }, { status: 401 })
        }
                
        await connectDb()
        const partnerId = (await context.params).id
        
        const partner = await User.findById(partnerId)

        if (!partner || partner.role !== "partner") {
            return NextResponse.json({ message: "partner not found" }, { status: 404 })
        }

        // 1. 生成房间号
        const roomId = `kyc-${partner._id}-${Date.now()}`
        
        // 2. 更新状态和房间号 (使用 updateOne 更安全)
        await User.updateOne(
            { _id: partnerId },
            { 
                $set: { 
                    videoKycRoomId: roomId,
                    videoKycStatus: "in_progress"
                    // 🚨 删掉了 partnerOnBoardingSteps = 4，防止进度条倒退
                } 
            }
        )

        return NextResponse.json({ roomId }, { status: 200 })

    } catch (error) {
        console.error("KYC Start Error:", error) // 打印错误日志，方便排查
        return NextResponse.json({ message: "video kyc start error" }, { status: 500 })
    }
}