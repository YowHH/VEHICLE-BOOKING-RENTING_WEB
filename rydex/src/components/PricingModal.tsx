/* eslint-disable react-hooks/set-state-in-effect */
/* eslint-disable @next/next/no-img-element */
/* eslint-disable jsx-a11y/alt-text */
'use client'

import { IVehicle } from '@/models/vehicle.model'
import React, { useEffect, useState } from 'react'
import { AnimatePresence, motion } from "motion/react"
import { ImagePlus, Clock, Milestone } from 'lucide-react'
import axios from 'axios'

type PropsType = {
    open: boolean,
    onClose: ()=> void
    data: IVehicle | null
}

const CURRENCIES = [
    { code: "MYR", symbol: "RM" },
    { code: "INR", symbol: "₹" },
    { code: "USD", symbol: "$" },
    { code: "SGD", symbol: "S$" },
    { code: "THB", symbol: "฿" },
    { code: "IDR", symbol: "Rp" },
    { code: "CNY", symbol: "¥"}
]

const PricingModal = ({open, onClose, data}: PropsType) => {
    const [image, setImage] = useState<File | null>(null)
    const [preview, setPreview] = useState<string | null>(null)
    const [currency, setCurrency] = useState("MYR") 
    const [baseFare, setBaseFare] = useState("")
    const [pricePerKM, setPricePerKM] = useState("")
    const [waitingCharge, setWaitingCharge] = useState("")
    const currentSymbol = CURRENCIES.find(c => c.code === currency)?.symbol || "$"
    const [loading, setLoading] = useState(false)

    useEffect(() => {
        if(data){
            setPreview(data?.imageUrl || null)
            setBaseFare(data?.baseFare?.toString() || "")
            setPricePerKM(data?.pricePerKM?.toString() || "")
            setWaitingCharge(data?.waitingCharge?.toString() || "")
        }
    }, [data])

    const handleSubmit = async () => {
        setLoading(true)
        try {
            const formData = new FormData()
            formData.append("baseFare", baseFare) 
            formData.append("pricePerKM", pricePerKM)
            formData.append("waitingCharge", waitingCharge)
            formData.append("currency", currency)
            
            if(image){
                formData.append("image", image)
            }
            
            const {data} = await axios.post("/api/partner/onboarding/pricing", formData)
            console.log(data);
            
            onClose() 
            setLoading(false)
            onClose()
        } catch (error: any) {
            console.log(error.response?.data?.message ?? error)
            setLoading(false)
        } 
    }

    return (
        <AnimatePresence>
            {open && (
                <motion.div className='fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 px-4 py-8 overflow-y-auto'
                initial={{opacity: 0}} animate={{opacity: 1}} exit={{opacity: 0}}
                >
                    <motion.div className='bg-white w-full max-w-lg rounded-3xl shadow-2xl overflow-hidden my-auto'
                    initial={{scale: 0.85}} animate={{scale: 1}}
                    >
                        <div className='p-6 border-b flex justify-between items-center'>
                            <h2 className='text-xl font-bold'>Price and Vehicle Image</h2>
                        </div>
                        
                        <div className='p-6 space-y-6'>
                            <label htmlFor='imageLabel'
                            className='relative h-44 border-2 border-dashed rounded-2xl flex items-center justify-center cursor-pointer overflow-hidden hover:bg-gray-50 transition'>
                                {!preview ? (
                                    <div className='flex flex-col items-center text-gray-400'>
                                        <ImagePlus size={28}/>
                                        <span className='text-xs mt-2 font-medium'>Click to upload vehicle image</span>
                                    </div>
                                ) : (
                                    <img src={preview} className='absolute inset-0 w-full h-full object-cover'/>
                                )} 
                                <input type="file" accept='image/*' hidden id='imageLabel'
                                onChange={(e) => {if (e.target.files?.[0]){
                                    setImage(e.target.files[0])
                                    setPreview(URL.createObjectURL(e.target.files[0]))
                                }}}/>
                            </label>

                            <div>
                                <p className='text-sm font-semibold mb-1'>Base Fare</p>
                                <div className='flex items-center border rounded-xl px-4 py-3 bg-white focus-within:border-black transition-colors'>
                                    <select 
                                        value={currency}
                                        onChange={(e) => setCurrency(e.target.value)}
                                        className='bg-transparent outline-none font-semibold text-gray-700 cursor-pointer border-r border-gray-200 pr-3 mr-3'
                                    >
                                        {CURRENCIES.map((c) => (
                                            <option key={c.code} value={c.code}>
                                                {c.code}
                                            </option>
                                        ))}
                                    </select>
                                    <span className='font-semibold text-gray-500 mr-2'>
                                        {currentSymbol}
                                    </span>
                                    <input 
                                        type="number" 
                                        placeholder='0.00' 
                                        value={baseFare}
                                        onChange={(e) => setBaseFare(e.target.value)}
                                        className='flex-1 bg-transparent outline-none text-sm w-full'
                                    />
                                </div>
                            </div>

                            <div>
                                <p className='text-sm font-semibold mb-1'>Price Per KM</p>
                                <div className='flex items-center border rounded-xl px-4 py-3 bg-white focus-within:border-black transition-colors'>
                                    <Milestone size={18} className='text-gray-400 mr-3'/>
                                    <span className='font-semibold text-gray-500 mr-2'>
                                        {currentSymbol}
                                    </span>
                                    <input 
                                        type="number" 
                                        placeholder='0.00' 
                                        value={pricePerKM}
                                        onChange={(e) => setPricePerKM(e.target.value)}
                                        className='flex-1 bg-transparent outline-none text-sm w-full'
                                    />
                                </div>
                            </div>

                            <div>
                                <p className='text-sm font-semibold mb-1'>Waiting Charge</p>
                                <div className='flex items-center border rounded-xl px-4 py-3 bg-white focus-within:border-black transition-colors'>
                                    <Clock size={18} className='text-gray-400 mr-3'/>
                                    <span className='font-semibold text-gray-500 mr-2'>
                                        {currentSymbol}
                                    </span>
                                    <input 
                                        type="number" 
                                        placeholder='0.00' 
                                        value={waitingCharge}
                                        onChange={(e) => setWaitingCharge(e.target.value)}
                                        className='flex-1 bg-transparent outline-none text-sm w-full'
                                    />
                                </div>
                            </div>
                        </div>

                        <div className='p-6 border-t flex gap-3 bg-gray-50'>
                            <button className='flex-1 border border-gray-300 rounded-xl py-3 text-sm font-semibold hover:bg-gray-100 transition' onClick={onClose} disabled={loading}>Cancel</button>
                            <button onClick={handleSubmit} disabled={loading}
                            className='flex-1 bg-black text-white rounded-xl py-3 text-sm font-semibold hover:bg-gray-800 transition'>
                                {loading ? "Saving..." : "Save"}
                            </button>
                        </div>
                    </motion.div>
                </motion.div>
            )}
        </AnimatePresence>
    )
}

export default PricingModal