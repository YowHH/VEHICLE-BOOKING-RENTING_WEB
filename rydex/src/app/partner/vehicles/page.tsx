/* eslint-disable react-hooks/rules-of-hooks */
/* eslint-disable react-hooks/set-state-in-effect */
'use client'

import React, { useEffect, useState } from 'react'
import axios from 'axios'
import { Plus, Car, CheckCircle2, Clock, XCircle, ArrowLeft, DollarSign } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { IVehicle } from '@/models/vehicle.model'
import PricingModal from '@/components/PricingModal' // 🚨 引入你现有的定价组件

const page = () => {
    const router = useRouter()
    const [vehicles, setVehicles] = useState<IVehicle[]>([])
    const [loading, setLoading] = useState(true)

    // 🚨 控制定价弹窗的状态
    const [selectedVehicleForPricing, setSelectedVehicleForPricing] = useState<IVehicle | null>(null)

    const fetchVehicles = async () => {
        try {
            const { data } = await axios.get("/api/partner/vehicles")
            setVehicles(data)
        } catch (error) {
            console.log(error)
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        fetchVehicles()
    }, [])

    return (
        <div className="min-h-screen bg-zinc-50 p-6">
            <div className="max-w-4xl mx-auto">
                <div className="flex items-center justify-between mb-8">
                    <div className="flex items-center gap-4">
                        <button onClick={() => router.back()} className="w-10 h-10 bg-white border rounded-full flex items-center justify-center hover:bg-zinc-100">
                            <ArrowLeft size={18} />
                        </button>
                        <div>
                            <h1 className="text-2xl font-black text-zinc-900 tracking-tight">My Fleet</h1>
                            <p className="text-zinc-500 text-sm mt-1">Manage all your vehicles</p>
                        </div>
                    </div>
                    <button 
                        onClick={() => router.push('/partner/onboarding/vehicle?addNew=true')}
                        className="flex items-center gap-2 bg-zinc-900 hover:bg-black text-white px-5 py-2.5 rounded-xl font-bold text-sm transition"
                    >
                        <Plus size={16} /> Add Vehicle
                    </button>
                </div>

                {loading ? (
                    <div className="text-center py-10 text-zinc-500">Loading vehicles...</div>
                ) : vehicles.length === 0 ? (
                    <div className="bg-white border text-center py-20 rounded-3xl border-dashed">
                        <Car size={40} className="mx-auto text-zinc-300 mb-4" />
                        <p className="text-zinc-900 font-bold mb-1">No vehicles yet</p>
                        <p className="text-sm text-zinc-500">Click &ldquo;Add Vehicle&ldquo; to register your first vehicle.</p>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {vehicles.map((v) => (
                            <div key={v._id as any} className="bg-white rounded-2xl border border-zinc-200 p-5 flex gap-4">
                                <img src={v.imageUrl || "/placeholder-car.jpg"} alt="car" className="w-24 h-24 rounded-xl object-cover bg-zinc-100" />
                                <div className="flex-1">
                                    <div className="flex justify-between items-start">
                                        <div>
                                            <h3 className="font-bold text-zinc-900">{v.vehicleModel}</h3>
                                            <p className="text-sm text-zinc-500 font-mono mt-0.5">{v.number}</p>
                                        </div>
                                        {v.status === 'approved' && <span className="flex items-center gap-1 text-xs font-bold text-emerald-600 bg-emerald-50 px-2 py-1 rounded-md"><CheckCircle2 size={12}/>Approved</span>}
                                        {v.status === 'pending' && <span className="flex items-center gap-1 text-xs font-bold text-amber-600 bg-amber-50 px-2 py-1 rounded-md"><Clock size={12}/>Pending</span>}
                                        {v.status === 'rejected' && <span className="flex items-center gap-1 text-xs font-bold text-red-600 bg-red-50 px-2 py-1 rounded-md"><XCircle size={12}/>Rejected</span>}
                                    </div>
                                    
                                    <div className="mt-4 flex items-center justify-between">
                                        <div className="flex items-center gap-4 text-sm">
                                            {v.pricePerKM ? (
                                                <div>
                                                    <span className="text-zinc-400 text-xs">Rate</span>
                                                    <p className="font-bold">{v.currency || "MYR"} {v.pricePerKM}/km</p>
                                                </div>
                                            ) : (
                                                <div>
                                                    <span className="text-zinc-400 text-xs">Rate</span>
                                                    <p className="font-bold text-red-500">Not set</p>
                                                </div>
                                            )}
                                            <div>
                                                <span className="text-zinc-400 text-xs">Type</span>
                                                <p className="font-bold capitalize">{v.type}</p>
                                            </div>
                                        </div>

                                        {(!v.pricePerKM || v.status === 'rejected') && (
                                            <button 
                                                onClick={() => setSelectedVehicleForPricing(v)}
                                                className="flex items-center gap-1.5 text-xs font-bold bg-zinc-900 text-white px-3 py-2 rounded-lg hover:bg-black"
                                            >
                                                <DollarSign size={14}/> Set Pricing
                                            </button>
                                        )}
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>

            {/* 🚨 挂载 PricingModal，把选中的车传给它 */}
            {selectedVehicleForPricing && (
                <PricingModal 
                    open={!!selectedVehicleForPricing} 
                    onClose={() => {
                        setSelectedVehicleForPricing(null)
                        fetchVehicles() // 关闭后刷新列表，更新状态
                    }} 
                    data={selectedVehicleForPricing}
                />
            )}
        </div>
    )
}

export default page