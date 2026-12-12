import { auth } from "@/auth";
import connectDb from "@/lib/db";
import User from "@/models/user.model";
import Vehicle from "@/models/vehicle.model";
import { NextRequest, NextResponse } from "next/server";

// 🚨 GET：获取该司机名下的所有车辆
export async function GET(req: NextRequest) {
    try {
        await connectDb()
        const session = await auth()
        if (!session?.user?.email) {
            return NextResponse.json({ message: "Unauthorized" }, { status: 401 })
        }

        const partner = await User.findOne({ email: session.user.email })
        if (!partner) {
            return NextResponse.json({ message: "Partner not found" }, { status: 404 })
        }

        // 按创建时间倒序查列表
        const vehicles = await Vehicle.find({ owner: partner._id }).sort({ createdAt: -1 }).lean()
        return NextResponse.json(vehicles, { status: 200 })

    } catch (error) {
        return NextResponse.json({ message: `get vehicles error ${error}` }, { status: 500 })
    }
}

// 🚨 POST：添加一辆新车
export async function POST(req: NextRequest) {
    try {
        await connectDb()
        const session = await auth()
        if (!session?.user?.email) {
            return NextResponse.json({ message: "Unauthorized" }, { status: 401 })
        }

        const partner = await User.findOne({ email: session.user.email })
        if (!partner) {
            return NextResponse.json({ message: "Partner not found" }, { status: 404 })
        }

        const body = await req.json()
        const { type, number, vehicleModel, pricePerKM, waitingCharge, baseFare, currency, imageUrl } = body

        // 必填项校验
        if (!type || !number || !vehicleModel) {
            return NextResponse.json({ message: "Missing required fields" }, { status: 400 })
        }

        // 🚨 校验车牌号是否已被占用（防止重复录入）
        const existingVehicle = await Vehicle.findOne({ number: number.toUpperCase() })
        if (existingVehicle) {
            return NextResponse.json({ message: "This license plate is already registered." }, { status: 400 })
        }

        // 创建新车，强制状态为 pending 等待 Admin 审核
        const newVehicle = new Vehicle({
            owner: partner._id,
            type,
            number: number.toUpperCase(),
            vehicleModel,
            pricePerKM,
            waitingCharge,
            baseFare,
            currency: currency || "MYR",
            imageUrl,
            status: "pending", 
            isActive: true
        })

        await newVehicle.save()
        return NextResponse.json(newVehicle, { status: 201 })

    } catch (error) {
        return NextResponse.json({ message: `create vehicle error ${error}` }, { status: 500 })
    }
}