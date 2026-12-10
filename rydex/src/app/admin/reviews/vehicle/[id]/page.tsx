/* eslint-disable @next/next/no-img-element */
/* eslint-disable react-hooks/rules-of-hooks */
'use client'

import { IUser } from '@/models/user.model'
import { vehicleType } from '@/models/vehicle.model'
import axios from 'axios'
import { ArrowLeft, BadgeDollarSign, CheckCircle, CircleDashed, Clock, ImageIcon, ShieldCheck, Truck, XCircle } from 'lucide-react'
import { useParams, useRouter } from 'next/navigation'
import React, { useEffect, useState } from 'react'
import { AnimatePresence, motion } from "motion/react"
import Image from 'next/image'
import AnimatedCard from '@/components/AnimatedCard'

interface IVehicle{
    owner: IUser;
    type: vehicleType;
    vehicleModel: string;
    number: string;
    currency?: string;
    imageUrl?:string;
    baseFare?:number;
    pricePerKM?:number;
    waitingCharge?: number;
    status: "approved" | "pending" | "rejected";
    rejectionReason?: string;
    isActive: boolean;
    createdAt: Date;
    updatedAt: Date
}

const CURRENCY_SYMBOLS: Record<string, string> = {
    MYR: "RM",
    INR: "₹",
    USD: "$",
    SGD: "S$",
    THB: "฿",
    IDR: "Rp",
    CNY: "¥",
};

const getSymbol = (code?: string) => {
    if (!code) return "MYR";
    return CURRENCY_SYMBOLS[code] || code;
};

const page = () => {

    const {id} = useParams()
    const [data, setData] = useState<IVehicle>()

    const router = useRouter()

    const [showApprove, setShowApprove] = useState(false)
    const [showReject, setShowReject] = useState(false)
    const [rejectionReason, setRejectionReason] = useState("")
    const [approveLoading, setApproveLoading] = useState(false)
    const [rejectLoading, setRejectLoading] = useState(false)
    const [loading, setLoading] = useState()

    useEffect(() => {
        const load = async() => {
            try {
                const result = await axios.get(`/api/admin/reviews/vehicle/${id}`)
                setData(result.data)
            } catch (error: any) {
                console.log(error.response.data.message ?? error);
            }
        }
        load()
    }, [id])

    const handleApprove = async () => {
        setApproveLoading(true)
        try {
        const {data} = await axios.get(`/api/admin/reviews/vehicle/${id}/approve`)
        console.log(data);
        setApproveLoading(false)
        router.push("/")
        } catch (error: any) {
        console.log(error);
        setApproveLoading(false)
        alert("审批失败: " + (error.response?.data?.message || error.message))
        }
    }

    const handleReject = async () => {
        setRejectLoading(true)
        try {
        const {data} = await axios.post(`/api/admin/reviews/vehicle/${id}/reject`,{
            reason: rejectionReason
        })
        console.log(data);
        setRejectLoading(false)
        router.push("/")
        } catch (error) {
        console.log(error);
        setRejectLoading(false)
        }
    }

    return (
        <div className='min-h-screen bg-gray-50'>
            <div className='sticky top-0 z-40 backdrop-blur-xl bg-white/70 border-b'>
                <div className='max-w-7xl mx-auto px-4 h-16 flex items-center gap-4'>
                <button className='w-10 h-10 rounded-full border flex items-center justify-center hover:bg-gray-100 transition'
                onClick={() => router.back()}>
                    <ArrowLeft size={18}/>
                </button>
                <div className='flex-1'>
                    <div className='font-semibold text-lg'>{data?.owner.name}</div>
                    <div className='text-xs text-gray-500'>{data?.owner.email}</div>
                </div>
                {
                    data?.status === "approved" ? (
                    <div className='px-4 py-2 rounded-full txs\ font-semibold inline-flex items-center gap-2 bg-green-100 text-green-700'>
                        <CheckCircle size={14}/>
                        Approved
                    </div>
                    ) : data?.status === "rejected" ? 
                    (
                    <div className='px-4 py-2 rounded-full txs\ font-semibold inline-flex items-center gap-2 bg-red-100 text-red-700'>
                        <XCircle size={14}/>
                        Rejected
                    </div>
                    ) : (
                    <div className='px-4 py-2 rounded-full txs\ font-semibold inline-flex items-center gap-2 bg-yellow-100 text-yellow-700'>
                        <Clock size={14}/>
                        Pending
                    </div>
                    )
                }
                </div>
            </div>
            <main className='max-w-7xl mx-auto px-6 py-12 grid lg:grid-cols-2 gap-12'>
                <motion.div initial={{opacity: 0, y: 20}} animate={{opacity: 1, y: 0}}
                className='rounded-3xl overflow-hidden shadow-xl bg-white'>
                    {data?.imageUrl ? (
                        <Image src={data.imageUrl} alt="vehicle" width={1200} height={450} unoptimized
                        className='w-full h-112.5 object-cover' 
/>
                    ) : (
                        <div className='h-112.5px grid place-items-center text-gray-300'>
                            <ImageIcon size={25}/>
                        </div>
                    )}
                </motion.div>

                <div className='space-y-8'>
                    <AnimatedCard title={"Vehicle Details"} icon={<Truck size={18}/>}>
                        <div className='flex justify-between text-sm'>
                            <span className='text-gray-500'>Vehicle Type</span>
                            <span className='font-semibold'>{data?.type || "-"}</span>
                        </div>
                        <div className='flex justify-between text-sm'>
                            <span className='text-gray-500'>Registration Number</span>
                            <span className='font-semibold'>{data?.number || "-"}</span>
                        </div>
                        <div className='flex justify-between text-sm'>
                            <span className='text-gray-500'>Model</span>
                            <span className='font-semibold'>{data?.vehicleModel || "-"}</span>
                        </div>
                    </AnimatedCard>
                    <AnimatedCard title={"Pricing Configuration"} icon={<BadgeDollarSign size={18}/>}>
                        <div className="border-t border-gray-100 pt-4 mt-2 space-y-3">
                            <div className='flex justify-between text-sm'>
                                <span className='text-gray-500'>Base Fare</span>
                                <span className='font-semibold'>
                                    {/* 🚨 用 getSymbol 转换符号 */}
                                    {getSymbol(data?.currency)} {data?.baseFare?.toFixed(2) || "0.00"}
                                </span>
                            </div>
                            
                            <div className='flex justify-between text-sm'>
                                <span className='text-gray-500'>Price Per KM</span>
                                <span className='font-semibold'>
                                    {getSymbol(data?.currency)} {data?.pricePerKM?.toFixed(2) || "0.00"}
                                </span>
                            </div>
                            
                            <div className='flex justify-between text-sm'>
                                <span className='text-gray-500'>Waiting Charge (per min)</span>
                                <span className='font-semibold flex gap-2'>
                                    {getSymbol(data?.currency)} {data?.waitingCharge?.toFixed(2) || "0.00"}
                                </span>
                            </div>
                        </div>
                    </AnimatedCard>
                    {data?.status == "pending" && (
                        <motion.div
                        initial={{opacity: 0, y: 30}} animate={{opacity: 1, y: 0}}
                        className='bg-white rounded-4xl p-8 shadow-xl space-y-6'
                        >
                            <div className='flex items-center gap-2 font-semibold'>
                            <ShieldCheck size={18}/>
                            Admin Check
                            </div>
                            <p className='text-sm text-gray-500'>
                            Verify documents careully before approving.
                            </p>
                            <div className='flex flex-col gap-4'>
                            <button className='py-3 rounded-2xl bg-linear-to-r from-black to-gray-800 text-white font-semibold hover:opacity-90 transition'
                            onClick={() => setShowApprove(true)}>
                                Approve
                            </button>
                            <button className='py-3 rounded-2xl border font-semibold hover:bg-gray-100 transition'
                            onClick={() => setShowReject(true)}>
                                Reject
                            </button>
                            </div>
                        </motion.div>
                    )}
                </div>
            </main>
            <AnimatePresence>
                      {showApprove && (
                        <motion.div initial={{opacity: 0}} animate={{opacity: 1}} exit={{opacity: 0}}
                        className='fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center px-4'
                        >
                          <motion.div initial={{scale: 0.9}} animate={{scale: 1}}
                          className='bg-white rounded-3xl p-6 w-full max-w-sm'
                          >
                            <h2 className='text-lg font-bold'>Approve Vehicle ?</h2>
                            <p className='text-sm text-gray-500 mt-2'>Confirm all information has been verified.</p>
                            <div className='flex gap-3 mt-6'>
                              <button className='flex-1 py-2 rounded-xl border' onClick={() => setShowApprove(false)}>Cancel</button>
                              <button className='flex-1 py-2 items-center justify-center rounded-xl bg-black text-white' onClick={handleApprove} disabled={approveLoading}> 
                                {approveLoading ?<CircleDashed className='text-white animate-spin flex items-center justify-center'/> : "Yes, Approve"}
                              </button>
                            </div>
                          </motion.div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                    <AnimatePresence>
                        {showReject && (
                            <motion.div initial={{opacity: 0}} animate={{opacity: 1}} exit={{opacity: 0}}
                            className='fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center px-4'
                            >
                            <motion.div initial={{scale: 0.9}} animate={{scale: 1}}
                            className='bg-white rounded-3xl p-6 w-full max-w-sm'
                            >
                                <h2 className='text-lg font-bold'>Reject Vehicle ?</h2>
                                <p className='text-sm text-gray-500 mt-2'>
                                <textarea placeholder='Enter rejection reason (required).'
                                value={rejectionReason} onChange={(e) => setRejectionReason(e.target.value)}
                                className='w-full mt-3 border rounded-xl p-3 text-sm'/>
                                </p>
                                <div className='flex gap-3 mt-6'>
                                <button className='flex-1 py-2 rounded-xl border' onClick={() => setShowReject(false)}>Cancel</button>
                                <button className='flex-1 py-2 items-center justify-center rounded-xl bg-black text-white' onClick={handleReject} disabled={rejectLoading}>
                                    {rejectLoading ?<CircleDashed className='text-white animate-spin flex items-center justify-center'/> : "Yes, Reject"}
                                </button>
                                </div>
                            </motion.div>
                            </motion.div>
                        )}
                    </AnimatePresence>
        </div>
    )
}

export default page