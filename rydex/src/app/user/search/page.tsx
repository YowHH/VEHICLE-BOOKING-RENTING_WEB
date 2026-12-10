/* eslint-disable react-hooks/rules-of-hooks */
'use client'

import React, { useState } from 'react'
import { motion } from "motion/react"
import { ArrowLeft, MapPin, Navigation } from 'lucide-react'
import { useRouter, useSearchParams } from 'next/navigation'
import dynamic from 'next/dynamic' // 🚨 1. 引入 dynamic

const SearchMap = dynamic(() => import('@/components/SearchMap'), { 
    ssr: false,
    loading: () => <div className="w-full h-full bg-zinc-200 animate-pulse flex items-center justify-center text-zinc-400">Loading Map...</div>
})

const page = () => {
    const router = useRouter()
    const params = useSearchParams()
    const [kM, setKM] = useState<number>()
    const [pickUp, setPickUp] = useState(params.get("pickup") || "")
    const [drop, setDrop] = useState(params.get("drop") || "")
    const mobile = params.get("mobile")
    
    const pickUpLat = Number(params.get("pickuplat"))
    const pickUpLon = Number(params.get("pickuplon"))
    const dropLat = Number(params.get("droplat"))
    const dropLon = Number(params.get("droplon"))
    const vehicle = params.get("vehicle")

    return (
        <div className='min-h-screen bg-zinc-100 text-zinc-900 overflow-x-hidden relative'>
            <div className='absolute top-5 left-5 z-50'>
                <motion.button whileTap={{scale: 0.88 }} onClick={() => router.back()}
                className='w-11 h-11 rounded-full bg-white border border-zinc-200 shadow-md flex items-center justify-center hover:bg-zinc-50 transition-colors'
                >
                    <ArrowLeft size={17} className='text-zinc-900'/>
                </motion.button>
            </div>

            <div className='relative w-full h-[52vh] z-0'>
                <SearchMap 
                    pickUp={pickUp} 
                    drop={drop} 
                    onChange={(p, d) => {setPickUp(p); setDrop(d)}} 
                    onDistance={setKM}
                />
            </div>

            <motion.div initial={{y: 60, opacity: 0}} animate={{y: 0, opacity: 1}} transition={{type: "spring", stiffness: 160, damping: 22}}
            className='relative z-20 -mt-10 bg-white rounded-t-[28px] border-t border-zinc-200 shadow-[0_-8px_40px_rgba(0,0,0,0.08)] pt-5 pb-20 min-h-[52vh]'
            >
                <div className='px-5 lg:px-8 max-w-6xl mx-auto'>
                    <motion.div initial={{y: 12, opacity: 0}} animate={{y: 0, opacity: 1}} transition={{delay: 0.12}}
                    className='bg-zinc-50 border border-zinc-200 rounded-2xl overflow-hidden mb-5'
                    >
                        <div className='flex gap-3 px-4 py-3 border-b border-zinc-100'>
                            <div className='flex flex-col items-center pt-1.5 shrink-0'>
                                <div className='flex flex-col items-center pt-1.5 shrink-0'/>
                                <div className='w-2.5 h-2.5 rounded-full bg-zinc-900'/>
                                <div className='w-px flex-1 bg-zinc-300 my-1' style={{minHeight: 14}}/>
                            </div>

                            <div className='flex-1 min-w-0'>
                                <p className='text-[10px] text-zinc-400 uppercase tracking-widest  font-semibold mb-0.5'>
                                    Pickup
                                </p>
                                <p className='text-sm text-zinc-900 font-semibold leading-snug truncate'>
                                    {pickUp || "-"}
                                </p>
                                <MapPin size={14} className='text-zinc-400 shrink-0 mt-1.5'/>
                            </div>
                        </div>
                        
                        <div className='flex gap-3 px-4 py-3 border-b border-zinc-100'>
                            <div className='flex flex-col items-center pt-1.5 shrink-0'>
                                <div className='flex flex-col items-center pt-1.5 shrink-0'/>
                                <div className='w-2.5 h-2.5 rounded-full bg-zinc-900'/>
                            </div>

                            <div className='flex-1 min-w-0'>
                                <p className='text-[10px] text-zinc-400 uppercase tracking-widest  font-semibold mb-0.5'>
                                    Drop
                                </p>
                                <p className='text-sm text-zinc-900 font-semibold leading-snug truncate'>
                                    {drop || "-"}
                                </p>
                                <Navigation size={14} className='text-zinc-400 shrink-0 mt-1.5'/>
                            </div>
                        </div>
                    </motion.div>
                </div>
            </motion.div>
        </div>
    )
}

export default page