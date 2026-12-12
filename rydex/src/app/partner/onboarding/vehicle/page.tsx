/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable react-hooks/rules-of-hooks */
"use client"

import React, { useEffect, useState } from 'react'
import { motion } from "motion/react"
import { ArrowLeft, Car, CircleDashed, Motorbike, Truck, Van } from 'lucide-react'
import { useRouter, useSearchParams } from 'next/navigation'
import axios from 'axios'

const VEHICLES = [
  { id: "motor",   desc: "2-wheeler",          icon: Motorbike,    label: "Motor" },
  { id: "car",     desc: "4-wheeler ride",     icon: Car, label: "Car" },
  { id: "van",     desc: "Small goods / MPV",  icon: Van, label: "Van" },
  { id: "suv",     desc: "Pickup / off-road",  icon: Car, label: "SUV" },
  { id: "lorry",   desc: "Heavy transport",    icon: Truck, label: "Lorry" },
]

const page = () => {
 
  const router = useRouter()
  const params = useSearchParams()
  
  const isAddNew = params.get("addNew") === "true"

  const [vehicleType, setVehicleType] = useState("")
  const [vehicleNumber, setVehicleNumber] = useState("")
  const [vehicleModel, setVehicleModel] = useState("")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")

  const handleVehicle = async () => {
    setError("")
    if(!vehicleType || !vehicleNumber || !vehicleModel) {
        setError("Please fill in all vehicle details")
        return
    }

    try {
      setLoading(true)
      
      if (isAddNew) {
        await axios.post("/api/partner/vehicles", {
          type: vehicleType, 
          number: vehicleNumber, 
          vehicleModel
        })
        router.push("/partner/vehicles")
      } else {
        await axios.post("/api/partner/onboarding/vehicle", {
          type: vehicleType, 
          number: vehicleNumber, 
          vehicleModel
        })
        router.push("/partner/onboarding/documents")
      }
      
      setLoading(false)
      router.refresh() 
      
    } catch (error:any) {
      setError(error?.response?.data?.message ?? "something went wrong")
      setLoading(false)
    }
  }

  useEffect(() => {
    if (isAddNew) return;

    const handleGetVehicle = async () => {
      try {
        const {data} = await axios.get("/api/partner/onboarding/vehicle")
        setVehicleType(data.type || "")
        setVehicleNumber(data.number || "")
        setVehicleModel(data.vehicleModel || "")
      } catch (error:any) {
        console.log(error);
      }
    }
    handleGetVehicle()
  },[isAddNew])

  return (
    <div className='min-h-screen bg-white flex items-center justify-center px-4'>
        <motion.div initial={{ opacity: 0, y: 30}} animate={{ opacity: 1, y: 0}} transition={{duration: 0.4}}
        className='w-full max-w-xl bg-white rounded-3xl border border-gray-200 shadow-[0_25px_70px_rgba(0,0,0,0.15)] p-6 sm:p-8'>
          <div className='relative text-center'>
            <button className='absolute left-0 top-0 w-9 h-9 rounded-full border border-gray-300 flex items-center justify-center
            hover:bg-gray-100 transition' onClick={() => router.back()}>
              <ArrowLeft size={18}/>
            </button>
            <p className='text-xs text-gray-500 font-medium'>
              {isAddNew ? "Fleet Management" : "Step 1 of 3"}
            </p>
            <h1 className='text-2xl font-bold mt-1'>
              {isAddNew ? "Add New Vehicle" : "Vehicle Details"}
            </h1>
            <p className='text-sm text-gray-500 mt-2'>
              {isAddNew ? "Register a new vehicle to your fleet" : "Add your vehicle information"}
            </p>
          </div>
          <div className='mt-8 space-y-6'>
            <div>
              <p className='text-xs text-gray-500 font-semibold mb-3'>Vehicle Type</p>
              <div className='grid grid-cols-2 sm:grid-cols-3 gap-3'>
                {VEHICLES.map((v,i)=>{
                const Icon = v.icon
                const active = vehicleType == v.id
                  return(
                    <motion.div key={v.id}
                    whileHover={{scale: 1.05}} whileTap={{scale: 0.96}} onClick={() => setVehicleType(v.id)}
                    className={`rounded-2xl border p-4 flex flex-col items-center gap-2 transition cursor-pointer
                    ${active ? "bg-black text-white border-black" : "border-gray-200 hover:border-black"}`}>
                      <div className={`w-11 h-11 rounded-full flex items-center justify-center 
                      ${active ? "bg-white text-black" : "bg-black text-white"}`}>
                        <Icon/>
                      </div>
                      <div className='text-sm font-semibold'>
                        {v.label}
                      </div>
                      <p className={`text-xs ${active ? "text-gray-300" : "text-gray-500"}`}>
                        {v.desc}
                      </p>
                    </motion.div>
                  )
                })}
              </div>
            </div>
            <div>
              <label htmlFor="vn" className='text-xs font-semibold text-gray-500'>
                Vehicle Number
              </label>
              <input type='text' value={vehicleNumber} id='vn' placeholder='W123A' onChange={(e) => setVehicleNumber(e.target.value.toUpperCase())}
              className='mt-2 w-full border-b border-gray-300 pb-2 text-sm focus:outline-none focus:border-black transition'/>
            </div>
            <div>
              <label htmlFor="vm" className='text-xs font-semibold text-gray-500'>
                Vehicle Model
              </label>
              <input type='text' value={vehicleModel} id='vm' placeholder='Honda CRV' onChange={(e) => setVehicleModel(e.target.value)}
              className='mt-2 w-full border-b border-gray-300 pb-2 text-sm focus:outline-none focus:border-black transition'/>
            </div>
          </div>
          {error && <p className='text-red-500 mt-4'>*{error}</p>}
          <motion.button whileHover={{scale: 1.02}} whileTap={{scale: 0.97}} disabled={loading}
          className='mt-8 w-full h-14 rounded-2xl bg-black text-white font-semibold flex items-center justify-center gap-2 
          disabled:opacity-40 transition' onClick={handleVehicle}
          >
            {loading ? <CircleDashed className='text-white animate-spin'/> : (isAddNew ? "Add Vehicle" : "Continue")}
          </motion.button>
        </motion.div>
    </div>
  )
}

export default page