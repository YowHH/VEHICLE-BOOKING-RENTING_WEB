'use client'

import { IVehicle } from '@/models/vehicle.model'
import React from 'react'
import { motion } from "motion/react"
import { Car, Clock, Gauge, Motorbike, Star, Truck, Van } from 'lucide-react'

const TYPE_CONFIG = {
    motor: { label: "Motor", Icon: Motorbike},
    car :{ label: "Car", Icon: Car},
    van: { label: "Van", Icon: Van},
    suv: { label: "SUV", Icon: Car},
    lorry: {label: "Lorry", Icon: Truck}
}

// 货币符号映射
const CURRENCY_SYMBOLS: Record<string, string> = {
    MYR: "RM",
    INR: "₹",
    USD: "$",
    SGD: "S$",
    THB: "฿",
    IDR: "Rp",
    CNY: "¥",
}

const VehicleCard = ({vehicle, distance}: {vehicle:IVehicle, distance: number|undefined}) => {

    const {Icon, label} = TYPE_CONFIG[vehicle.type]
    
    const currency = vehicle.currency || "MYR" 
    const symbol = CURRENCY_SYMBOLS[currency] || currency

    return (
        <motion.div initial={{y: 20, opacity: 0}} animate={{y: 0, opacity: 1}} whileHover={{ y: -6}} transition={{duration: 0.28, ease: [0.22, 1, 0.36, 1]}}
        style={{boxShadow: "0 2px 16px rgba(0,0,0,0.06)"}}
        className='relative bg-white border border-zinc-200 rounded-3xl overflow-hidden flex flex-col group cursor-default'
        >
            <div className='relative h-48 bg-zinc-50 flex items-center justify-center overflow-hidden'>
                <div className='absolute inset-0 opacity-[0.04]'
                style={{backgroundImage: "linear-gradient(#000 1px, transparent 1px), linear-gradient(90deg, #000 1px, transparent 1px)",
                backgroundSize: "24px 24px"
                }}
                />
                <motion.img src={vehicle.imageUrl} alt={vehicle.vehicleModel}
                className='relative z-10 h-32 w-full object-contain' style={{filter: "drop-shadow(0 8px 24px rgba(0,0,0,0.14))"}}
                whileHover={{scale: 1.06, filter: "drop-shadow(0 12px 32px rgba(0,0,0,0.22))"}} transition={{duration: 0.35}}
                />
                <div className='absolute bottom-3 right-3 z-20 flex items-center gap-1.5 bg-zinc-900 text-white text-[10px] font-bold uppercase tracking-wider px-2.5 py-2.5 rounded-full'>
                    <Icon size={10}/>
                    {label}
                </div>
                <div className='absolute bottom-3 left-3 z-20 flex items-center gap-1 bg-white border border-zinc-200 text-zinc-700 text-[10px] font-bold px-1.5 py-1.5 rounded-full shadow-sm'>
                    <Star size={9} className='fill-zinc-900 text-zinc-900'/>4.8
                </div>
            </div>

            <div className='h-px bg-zinc-100'/>

            <div className='flex flex-col flex-1 p-5 gap-4'>
                <div className='flex items-start justify-between gap-3'>
                    <div className='min-w-0'>
                        <h3 className='text-zinc-900 text-base font-black tracking-tight leading-tight truncate'>
                            {vehicle.vehicleModel}
                        </h3>
                        <div className='mt-1.5 inline-flex items-center bg-zinc-100 px-2.5 py-1 rounded-lg border border-zinc-200'>
                            <span className='text-zinc-500 text-xs font-black tracking-[0.2em] font-mono uppercase'>
                                {vehicle.number}
                            </span>
                        </div>
                    </div>
                    <div className='shrink-0 w-10 h-10 rounded-2xl bg-zinc-100 border border-zinc-200 flex items-center justify-center'>
                        <Icon size={17} className='text-zinc-700'/>
                    </div>
                </div>
                <div className='grid grid-cols-2 gap-2'>
                    <div className='bg-zinc-50 border-zinc-100 rounded-2xl px-3.5 py-3'>
                        <div className='flex items-center gap-1.5 mb-1'>
                            <Gauge size={11} className='text-zinc-400'/>
                            <p className='text-zinc-400 text-[9px] uppercase tracking-widest font-bold'>
                                per KM
                            </p>
                        </div>
                        <p className='text-zinc-900 text-sm flex items-center font-black'>
                            {symbol}{vehicle.pricePerKM}
                        </p>
                    </div>
                    <div className='bg-zinc-50 border-zinc-100 rounded-2xl px-3.5 py-3'>
                        <div className='flex items-center gap-1.5 mb-1'>
                            <Clock size={11} className='text-zinc-400'/>
                            <p className='text-zinc-400 text-[9px] uppercase tracking-widest font-bold'>Waiting</p>
                        </div>
                        <div className='text-zinc-900 text-sm font-black flex items-center'>
                            {symbol}{vehicle.waitingCharge}
                            <span>/min</span>
                        </div>
                    </div>
                </div>
                <div className='flex items-end justify-between pt-3 border-t border-zinc-100'>
                    <p className='text-zinc-400 text-[9px] uppercase tracking-widest font-bold mb-0.5'>
                        Est. Fare
                    </p>
                    <motion.div>
                    
                    </motion.div>
                </div>
            </div>
        </motion.div>
    )
}

export default VehicleCard