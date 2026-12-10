/* eslint-disable @typescript-eslint/no-unused-expressions */
"use client"

import React from 'react'
import { motion } from "motion/react"
import {  Bus, Car, Motorbike, Truck } from 'lucide-react'
import { useSelector } from 'react-redux'
import { RootState } from '@/redux/store'
import { useRouter } from 'next/navigation'

const HeroSection = ({onAuthRequired}:{onAuthRequired:()=>void}) => {

  const {userData} = useSelector((state: RootState) => state.user)
  const router = useRouter()

  return (
    <div className='relative min-h-dvh w-full overflow-hidden'>
      <div 
        className='absolute inset-0 bg-cover bg-center' 
        style={{ backgroundImage:"url('/heroImage.jpg')" }} 
      />
      <div className='absolute inset-0 bg-black/80'/>
      
      <div className='relative z-10 min-h-dvh flex flex-col items-center justify-center px-4 py-20 text-center'>
        <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}
        className='text-white font-extrabold text-4xl sm:text-5xl md:text-7xl'
        >
          Book Any Vehicle
        </motion.div>
        <motion.p initial={{ opacity: 0}} animate={{ opacity: 1}} transition={{ delay: 0.6 }}
        className='mt-4 max-w-xl text-gray-300'
        >
            From daily rides to heavy transport - all in one platform.
        </motion.p>
        <motion.div initial={{ opacity: 0}} animate={{ opacity: 1}} transition={{ delay: 0.3 }}
        className='mt-4 flex gap-8 text-gray-300'
        >
            <Motorbike size={30}/>
            <Car size={30}/>
            <Bus size={30}/>
            <Truck size={30}/>
        </motion.div>
        <motion.button whileHover={{scale:1.05}} whileTap={{scale:0.95}} onClick={() => {!userData?onAuthRequired():router.push("/user/book")}}
        className='mt-12 px-10 py-4 bg-white text-black rounded-full font-semibold shadow-xl'
        >
            Book Now
        </motion.button>
      </div>
    </div>
  )
}

export default HeroSection