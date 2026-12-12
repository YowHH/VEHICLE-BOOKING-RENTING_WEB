import { auth } from "@/auth";
import connectDb from "@/lib/db";
import uploadOnCloudinary from "@/lib/cloudinary";
import User from "@/models/user.model";
import Vehicle from "@/models/vehicle.model";
import { NextRequest, NextResponse } from "next/server";

export async function POST(
    req: NextRequest,
    context: { params: Promise<{ id: string }> }
) {
    try {
        await connectDb()
        const session = await auth()
        if (!session?.user?.email) return NextResponse.json({ message: "Unauthorized" }, { status: 401 })

        const partner = await User.findOne({ email: session.user.email })
        if (!partner) return NextResponse.json({ message: "Partner not found" }, { status: 404 })

        const vehicleId = (await context.params).id

        // 确认这辆车是该司机的
        const vehicle = await Vehicle.findOne({ _id: vehicleId, owner: partner._id })
        if (!vehicle) return NextResponse.json({ message: "Vehicle not found" }, { status: 404 })

        const formData = await req.formData()
        const image = formData.get("image") as File | null
        const baseFare = formData.get("baseFare")
        const pricePerKM = formData.get("pricePerKM")
        const waitingCharge = formData.get("waitingCharge")
        const currency = formData.get("currency")

        if (image && image.size > 0) {
            const imageUrl = await uploadOnCloudinary(image)
            vehicle.imageUrl = imageUrl
        }

        if (baseFare) vehicle.baseFare = Number(baseFare)
        if (pricePerKM) vehicle.pricePerKM = Number(pricePerKM)
        if (waitingCharge) vehicle.waitingCharge = Number(waitingCharge)
        if (currency) vehicle.currency = currency.toString()

        // 设定完价格后，状态回到 pending 等待 Admin 审核
        vehicle.status = "pending"
        await vehicle.save()

        return NextResponse.json({ message: "Pricing saved successfully", vehicle }, { status: 200 })

    } catch (error) {
        return NextResponse.json({ message: `pricing error ${error}` }, { status: 500 })
    }
}