/* eslint-disable react-hooks/set-state-in-effect */
'use client'

import axios from 'axios'
import { CheckCircle2, Clock, LogOut, Truck, User, Users, Video, XCircle, ChevronDown } from 'lucide-react'
import Image from 'next/image'
import React, { useEffect, useState, useRef } from 'react'
import Kpi from './Kpi'
import TabButton from './TabButton'
import { AnimatePresence, motion } from 'motion/react'
import ContentList from './ContentList'
import { signOut } from 'next-auth/react'
import { useRouter } from 'next/navigation'

type Stats = {
  totalApprovedPartners: number
  totalPartners: number
  totalPendingPartners: number
  totalRejectedPartners: number
}

type Tab = "partner" | "kyc" | "vehicle"

const AdminDashboard = () => {
  const router = useRouter()

  const [stats, setStats] = useState<Stats | null>(null)
  const [activeTab, setActiveTab] = useState<Tab>("partner")
  const [partnerReviews, setPartnerReviews] = useState<any>([])
  const [pendingkyc, setPendingkyc] = useState<any>([])
  const [vehicleReviews, setVehicleReviews] = useState<any>([]) // 🚨 确保初始化是空数组

  const [isDropdownOpen, setIsDropdownOpen] = useState(false)
  const dropdownRef = useRef<HTMLDivElement>(null)

  const handleGetData = async () => {
    try {
      const { data } = await axios.get("/api/admin/dashboard?t=" + Date.now())
      setStats(data.stats)
      setPartnerReviews(data.pendingPartnerReviews || [])
      setPendingkyc(data.pendingKycReviews || [])
      setVehicleReviews(data.pendingVehicleReviews || []) // 🚨 接收车辆审核数据
    } catch (error) {
      console.log(error);
    }
  }

  useEffect(() => {
    handleGetData()
  }, [])

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsDropdownOpen(false)
      }
    }
    document.addEventListener("mousedown", handleClickOutside)
    return () => document.removeEventListener("mousedown", handleClickOutside)
  }, [])

  const handleLogout = async () => {
    await signOut({ redirect: false })
    window.location.href = "/"
  }

  return (
    <div className='min-h-screen bg-linear-to-br from-gray-100 to-gray-200'>
      <div className='sticky top-0 bg-white/80 backdrop-blur-lg border-b z-40'>
        <div className='max-w-7xl mx-auto h-16 px-16 flex items-center justify-between'>
          <div className='flex items-center gap-3'>
            <Image src={"/logo.png"} alt='logo' width={44} height={44} priority/>
          </div>
          
          <div className='relative' ref={dropdownRef}>
            <button 
              onClick={() => setIsDropdownOpen(!isDropdownOpen)}
              className='flex items-center gap-2 text-xs px-3 py-1.5 rounded-full bg-black text-white hover:bg-gray-800 transition-colors'
            >
              <User size={14}/>
              Admin Dashboard
              <ChevronDown size={14} className={`transition-transform duration-200 ${isDropdownOpen ? 'rotate-180' : ''}`} />
            </button>

            <AnimatePresence>
              {isDropdownOpen && (
                <motion.div 
                  initial={{ opacity: 0, y: 10, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 10, scale: 0.95 }}
                  transition={{ duration: 0.15 }}
                  className='absolute right-0 mt-2 w-40 bg-white border border-gray-100 rounded-xl shadow-xl overflow-hidden py-1 z-50'
                >
                  <button 
                    onClick={handleLogout}
                    className='w-full flex items-center gap-2 px-4 py-2.5 text-sm text-red-600 hover:bg-red-50 transition-colors text-left font-medium'
                  >
                    <LogOut size={16} />
                    Logout
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

        </div>
      </div>
      <main className='max-w-7xl mx-auto px-6 py-12 space-y-16'>
        <div className='grid grid-cols-2 sm:grid-cols-4 gap-6'>
          <Kpi label="Total Partners" value={stats?.totalPartners} icon={<Users/>} variant={"totalPartners"}/>
          <Kpi label="Approved Partners" value={stats?.totalApprovedPartners} icon={<CheckCircle2/>} variant={"approved"}/>
          <Kpi label="Pending Partners" value={stats?.totalPendingPartners} icon={<Clock/>} variant={"pending"}/>
          <Kpi label="Rejected Partners" value={stats?.totalRejectedPartners} icon={<XCircle/>} variant={"rejected"}/>
        </div>
        <div className='bg-white rounded-2xl p-2 shadow-lg border border-gray-100 flex flex-wrap gap-2'>
          <TabButton active={activeTab == "partner"} count={partnerReviews?.length ?? 0}
          icon={<Users/>} onClick={() => setActiveTab("partner")}>
            Pending Partner Reviews
          </TabButton>
          <TabButton active={activeTab == "kyc"} count={pendingkyc?.length ?? 0}
          icon={<Video size={15}/>} onClick={() => setActiveTab("kyc")}>
            Pending Video KYC
          </TabButton>
          <TabButton active={activeTab == "vehicle"} count={vehicleReviews?.length ?? 0}
          icon={<Truck/>} onClick={() => setActiveTab("vehicle")}>
            Partner Vehicle Reviews
          </TabButton>
        </div>
        <AnimatePresence mode='wait'>
          <motion.div key={activeTab} initial={{opacity: 0, y: 16}} animate={{opacity: 1, y: 0}} exit={{opacity: 0, y: -8}}
          className='space-y-3'>
            {activeTab == "partner" && <ContentList data={partnerReviews} type={"partner"}/>}
            {activeTab == "kyc" && <ContentList data={pendingkyc} type={"kyc"}/>}
            {activeTab == "vehicle" && <ContentList data={vehicleReviews} type={"vehicle"}/>}
          </motion.div>
        </AnimatePresence>
      </main>

    </div>
  )
}

export default AdminDashboard