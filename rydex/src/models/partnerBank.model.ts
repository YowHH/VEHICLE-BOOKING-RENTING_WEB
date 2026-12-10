import mongoose from "mongoose";

export interface IPartnerBank {
    owner: mongoose.Types.ObjectId;
    accountHolder: string;
    
    accountNumberRaw?: string; 
    
    accountNumberMasked?: string;
    accountNumberHash: string;
    
    bankCode?: string;
    
    iban?: string;
    
    paymentHandle?: string;
    paymentHandleType?: "duitnow" | "upi" | "paynow" | "promptpay" | "phone" | "email" | "other";
    verificationProvider?: "cashfree" | "setu" | "razorpay" | "other";
    nameMatchScore?: number;
    accountStatus?: "active" | "invalid" | "unknown";
    verifiedAt?: Date;
    status: "not_added" | "added" | "verified";
    createdAt: Date;
    updatedAt: Date;
}

const partnerBankSchema = new mongoose.Schema<IPartnerBank>({
    owner: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    },
    accountHolder: {
        type: String,
        required: true,
        trim: true
    },

    accountNumberRaw: {
        type: String,
    },
    accountNumberMasked: {
        type: String,
    },
    accountNumberHash: {
        type: String,
        required: true,
        unique: true
    },

    bankCode: {
        type: String,
        uppercase: true,
        trim: true,
    },
    iban: {
        type: String,
        uppercase: true,
        trim: true,
    },
    paymentHandle: String,
    paymentHandleType: {
        type: String,
        enum: ["duitnow", "upi", "paynow", "promptpay", "phone", "email", "other"]
    },
    verificationProvider: {
        type: String,
        enum: ["cashfree", "setu", "razorpay", "other"]
    },
    nameMatchScore: Number,
    accountStatus: {
        type: String,
        enum: ["active", "invalid", "unknown"]
    },
    verifiedAt: Date,
    status: {
        type: String,
        enum: ["not_added", "added", "verified"],
        default: "not_added"
    },
}, {
    timestamps: true,
    toJSON: { virtuals: true }, 
    toObject: { virtuals: true }
})

partnerBankSchema.index({ owner: 1 }, { unique: true });

const PartnerBank = mongoose.models.PartnerBank || mongoose.model<IPartnerBank>("PartnerBank", partnerBankSchema)

export default PartnerBank