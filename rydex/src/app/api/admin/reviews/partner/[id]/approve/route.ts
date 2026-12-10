import { auth } from "@/auth";
import connectDb from "@/lib/db";
import PartnerBank from "@/models/partnerBank.model";
import PartnerDocs from "@/models/partnerDocs.model";
import User from "@/models/user.model";
import { NextRequest } from "next/server";

export async function GET(
    req: NextRequest,
    context: { params: Promise<{ id: string }> }
) {
    try {
        const session = await auth()
        if (!session || !session.user?.email || (session.user as { role?: string }).role !== "admin") {
            return Response.json({ message: "unauthorized" }, { status: 401 })
        }
        
        await connectDb()
        const partnerId = (await context.params).id
        const partner = await User.findById(partnerId)

        if (!partner || partner.role !== "partner") {
            return Response.json({ message: "partner not found" }, { status: 404 })
        }

        if (partner.partnerStatus === "approved") {
            return Response.json({ message: "partner already approved" }, { status: 200 })
        }

        const partnerDocs = await PartnerDocs.findOne({ owner: partner._id })
        if (partnerDocs) {
            partnerDocs.status = "approved"
            await partnerDocs.save()
        }

        const partnerBank = await PartnerBank.findOne({ owner: partner._id })
        if (partnerBank) {
            partnerBank.status = "verified"
            await partnerBank.save()
        }

        partner.partnerStatus = "approved"
        partner.videoKycStatus = "pending"
        partner.partnerOnBoardingSteps = 4 
        await partner.save()

        return Response.json(
            { message: "partner approved successfully." },
            { status: 200 }
        )

    } catch (error) {
        console.log("审批报错:", error);
        return Response.json(
            { message: `partner approved error ${error}.` },
            { status: 500 }
        )
    }
}