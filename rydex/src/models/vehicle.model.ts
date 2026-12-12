import mongoose from "mongoose";

export type vehicleType = "motor" | "car" | "van" | "suv" | "lorry"

export interface IVehicle {
    _id: Key | null | undefined;
    owner: mongoose.Types.ObjectId;
    type: vehicleType;
    vehicleModel: string;
    number: string;
    imageUrl?: string;
    baseFare?: number;
    pricePerKM?: number;
    waitingCharge?: number;
    currency?: string; // 🚨 新增 currency
    status: "approved" | "pending" | "rejected";
    rejectionReason?: string;
    isActive: boolean;
    createdAt: Date;
    updatedAt: Date
}

const vehicleSchema = new mongoose.Schema<IVehicle>({
    owner: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    },
    type: {
        type: String,
        enum: ["motor", "car", "van", "suv", "lorry"],
        required: true
    },
    number: {
        type: String,
        required: true,
        unique: true
    },
    vehicleModel: {
        type: String,
        required: true,
    },
    imageUrl: String,
    baseFare: Number,
    pricePerKM: Number,
    waitingCharge: Number,
    currency: {
        type: String,
        default: "MYR", // 🚨 默认货币
        uppercase: true,
        trim: true,
    },
    status: {
        type: String,
        enum: ["approved", "pending", "rejected"],
        default: "pending"
    },
    rejectionReason: String,
    isActive: {
        type: Boolean,
        default: true
    }
}, {
    timestamps: true
})

const Vehicle = mongoose.models.Vehicle || mongoose.model<IVehicle>("Vehicle", vehicleSchema)

export default Vehicle