import { auth } from "@/auth";
import connectDb from "@/lib/db";
import User from "@/models/user.model";
import Vehicle from "@/models/vehicle.model";
import { NextRequest, NextResponse } from "next/server";

export async function DELETE(
    req: NextRequest,
    context: { params: Promise<{ id: string }> }
) {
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

        const vehicleId = (await context.params).id

        // 🚨 核心安全：通过 owner 和 _id 联合查询，防止越权删除别人的车
        const vehicle = await Vehicle.findOne({ _id: vehicleId, owner: partner._id })
        if (!vehicle) {
            return NextResponse.json({ message: "Vehicle not found or unauthorized" }, { status: 404 })
        }

        // 🚨 业务逻辑：如果车辆正在被用于跑单（比如你未来加了订单系统），可以在这里拦截
        // if (vehicle.status === "in_ride") return ... 

        // 物理删除这辆车
        await Vehicle.findByIdAndDelete(vehicleId)
        return NextResponse.json({ message: "Vehicle deleted successfully" }, { status: 200 })

    } catch (error) {
        return NextResponse.json({ message: `delete vehicle error ${error}` }, { status: 500 })
    }
}