import { auth } from "@/auth";
import connectDb from "@/lib/db";
import User from "@/models/user.model";
import { NextRequest } from "next/server";

export async function POST(req: NextRequest) {
    try {
        await connectDb()
        const session = await auth()
        if (!session || !session.user?.email || (session.user as { role?: string }).role !== "admin") {
            return Response.json({ message: "unauthorized" }, { status: 401 })
        }

        const {roomId, action, reason} = await req.json()
        
        if(!roomId){
            return Response.json({ message: "roomId is required" }, { status: 400 })
        }

        // 🚨 修复 1：加上了 !，如果传的 action 不是 approved 或 rejected，才报错
        if(!["approved","rejected"].includes(action)){
            return Response.json({ message: "invalid action" }, { status: 400 })
        }

        const partner = await User.findOne({
            videoKycRoomId: roomId,
            role: "partner"
        })

        if(!partner){
            return Response.json({ message: "partner not found" }, { status: 400 })
        }

        if(action === "approved"){
            partner.videoKycStatus = "approved"
            partner.videoKycRejectionReason = undefined
            partner.partnerOnBoardingSteps = 5
            partner.videoKycRoomId = undefined // 🚨 清空房间号，防止重复进入
        }

        // 🚨 修复 2：把 "reject" 改成了 "rejected"
        if(action === "rejected"){
            if(!reason){
                return Response.json({ message: "rejection reason is required." }, { status: 400 })
            }
            partner.videoKycStatus = "rejected"
            partner.videoKycRejectionReason = reason.trim()
            partner.videoKycRoomId = undefined // 🚨 清空房间号，防止重复进入
        }

        await partner.save()

        return Response.json({ status: partner.videoKycStatus }, { status: 200 })

    } catch (error) {
        return Response.json({ message: `kyc complete error ${error}` }, { status: 500 })
    }
}