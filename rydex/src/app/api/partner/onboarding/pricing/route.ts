import { auth } from "@/auth";
import uploadOnCloudinary from "@/lib/cloudinary";
import connectDb from "@/lib/db";
import User from "@/models/user.model";
import Vehicle from "@/models/vehicle.model";
import { NextRequest } from "next/server";

export async function POST(req: NextRequest) {
    try {
        await connectDb()
        const session = await auth()
        if (!session || !session.user?.email) {
            return Response.json({ message: "unauthorized" }, { status: 401 })
        }
        
        const partner = await User.findOne({ email: session.user.email })
        if (!partner) {
            return Response.json({ message: "partner not found" }, { status: 404 })
        }

        const vehicle = await Vehicle.findOne({owner: partner._id})
        if (!vehicle) {
            return Response.json({ message: "vehicle not found" }, { status: 404 })
        }

        const formData = await req.formData()
        const image = formData.get("image") as File | null
        const baseFare = formData.get("baseFare")
        const pricePerKM = formData.get("pricePerKM")
        const waitingCharge = formData.get("waitingCharge")
        const currency = formData.get("currency") // 🚨 接收货币

        let updated:boolean = false

        if(image && image.size>0){
           const imageUrl = await uploadOnCloudinary(image)
           vehicle.imageUrl = imageUrl
           updated=true
        }

        if(baseFare !== null && baseFare !== ""){
            vehicle.baseFare = Number(baseFare)
            updated=true
        }
        if(waitingCharge !== null && waitingCharge !== ""){
            vehicle.waitingCharge = Number(waitingCharge)
            updated=true
        }
        if(pricePerKM !== null && pricePerKM !== ""){
            vehicle.pricePerKM = Number(pricePerKM)
            updated=true
        }
        if(currency !== null && currency !== ""){
            vehicle.currency = currency.toString() // 🚨 保存货币
            updated=true
        }

        if(updated == false){
            return Response.json({ message: "Nothing to update" }, { status: 400 })
        }

        vehicle.status = "pending"
        vehicle.rejectionReason = undefined
        await vehicle.save()
        
        partner.partnerOnBoardingSteps = 6
        await partner.save()

        return Response.json({ message: "price submitted" }, { status: 200 })

    } catch (error) {
        return Response.json({ message: `pricing error ${error}` }, { status: 400 })
    }
}

export async function GET() {
    try {
        await connectDb()
        const session = await auth()
        if (!session || !session.user?.email) {
            return Response.json({ message: "unauthorized" }, { status: 401 })
        }
        
        const partner = await User.findOne({ email: session.user.email })
        if (!partner) {
            return Response.json({ message: "partner not found" }, { status: 400 })
        }

        const vehicle = await Vehicle.findOne({owner: partner._id})
        if (!vehicle) {
            return Response.json({ message: "vehicle not found" }, { status: 400 })
        }

        return Response.json({ vehicle }, { status: 200 })

    } catch (error) {
        return Response.json({ message: `pricing get error ${error}` }, { status: 400 })
    }
}