/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable react-hooks/rules-of-hooks */
'use client'

import React, { useEffect, useState } from 'react'
import { AnimatePresence, motion } from "motion/react"
import { ArrowLeft, Car, CheckCircle, ChevronRight, LocateFixed, MapPin, Motorbike, Navigation, Phone, Truck, Van, Clock } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { vehicleType } from '@/models/vehicle.model'
import axios from 'axios'
import dynamic from 'next/dynamic'

const SearchMap = dynamic(() => import('@/components/SearchMap'), { 
  ssr: false,
  loading: () => <div className="hidden" />
})

const stepVariants = {
  hidden: {opacity: 0, y:16},
  visible: {opacity: 1, y:0}
}

const VEHICLES = [
  { id: "motor",   desc: "Quick & affordable",              Icon: Motorbike,     label: "Motor" },
  { id: "car",     desc: "Everyday rides",                  Icon: Car,           label: "Car" },
  { id: "van",     desc: "Small cargo",                     Icon: Van,           label: "Van" },
  { id: "suv",     desc: "Comfort rides",                   Icon: Car,           label: "SUV" },
  { id: "lorry",   desc: "Heavy transport",                 Icon: Truck,         label: "Lorry" },
]

const VEHICLE_SPEEDS: Record<string, number> = {
  motor: 60, car: 90, van: 40, "4wd": 80, lorry: 50,
}

const CURRENCY_TO_DIAL_CODE = {
  MYR: { code: "+60", country: "MY" },
  INR: { code: "+91", country: "IN" },
  USD: { code: "+1", country: "US" },
  SGD: { code: "+65", country: "SG" },
  THB: { code: "+66", country: "TH" },
  IDR: { code: "+62", country: "ID" },
  CNY: { code: "+86", country: "CN" },
} as const;

const DIAL_CODES = [
  { code: "+60", country: "MY", length: 9 }, 
  { code: "+91", country: "IN", length: 10 },
  { code: "+1",  country: "US", length: 10 },
  { code: "+65", country: "SG", length: 8 },
  { code: "+66", country: "TH", length: 9 },
  { code: "+62", country: "ID", length: 10 },
  { code: "+86", country: "CN", length: 11 },
  { code: "+44", country: "UK", length: 10 },
];

type Place = {
  id: string;
  name: string;
  city?: string;
  state?: string;
  country?: string;
  countrycode?: string;
  lat: number;
  lng: number
}

const page = () => {

  const router = useRouter()
  const [vehicle, setVehicle] = useState<vehicleType>()
  const [currency, setCurrency] = useState("MYR") 
  const [dialCode, setDialCode] = useState("+60")
  const [isManualDialCode, setIsManualDialCode] = useState(false)
  const [mobile, setMobile] = useState("")
  const [pickUp, setPickUp] = useState("")
  const [drop, setDrop] = useState("")
  const [pickUpCountry, setPickUpCountry]= useState("")
  const [pickUpLat, setPickUpLat]= useState<number>()
  const [pickUpLon, setPickUpLon]= useState<number>()
  const [dropCountry, setDropCountry]= useState("")
  const [dropLat, setDropLat]= useState<number>()
  const [dropLon, setDropLon]= useState<number>()
  const [locating, setLocating] = useState(false)
  
  const [realDistance, setRealDistance] = useState<number | null>(null)

  const [pickUpInput, setPickUpInput] = useState("")
  const [dropInput, setDropInput] = useState("")
  const [pickUpSuggestions, setPickUpSuggestions] = useState<Place[]>([])
  const [dropSuggestions, setDropSuggestions] = useState<Place[]>([])

  const currentMaxLength = DIAL_CODES.find(c => c.code === dialCode)?.length || 10;
  const progress = [!!vehicle, !!mobile, !!pickUp, !!drop].filter(Boolean).length
  const canContinue = !!(vehicle && mobile && pickUp && drop && pickUpLat && pickUpLon && dropLat && dropLon)

  const getEta = () => {
    if (!realDistance || !vehicle) return null
    let speed = VEHICLE_SPEEDS[vehicle] || 30
    if (realDistance > 40) {
      if (vehicle === 'lorry') speed = 60
      else if (vehicle === 'motor') speed = 80
      else speed = 90
    }
    return Math.max(3, Math.ceil((realDistance / speed) * 60) + 3)
  }

  const fetchAddress = async (q: string, restrict?: string | null) => {
    try {
      if (!q || q.trim().length < 3) return []
      
      const { data } = await axios.get(`https://api.mapricot.com/geocoding/v1/search`, {
        params: { q: q.trim(), limit: 8, lang: 'en' },
        headers: { 'Authorization': `Bearer ${process.env.NEXT_PUBLIC_MAPRICOT_KEY}` }
      })
      
       let results: Place[] = (data.results || []).map((f: any) => {
        const poiName = f.name || f.address?.poi || f.address?.street || f.address?.road || "Unknown Location";
        
        return {
          id: String(f.id),
          name: poiName,
          city: f.address?.locality || f.address?.city || "",
          state: f.address?.region || "",
          country: f.address?.country || "",
          countrycode: f.address?.countryCode,
          lat: Number(f.lat),
          lng: Number(f.lon)
        }
      })

      if (restrict) {
        results = results.filter(r => r.country == restrict)
      }
      return results
    } catch (error) {
      console.error("Mapricot 搜索失败:", error)
      return []
    }
  }

  useEffect(() => {
    if (pickUpInput.length < 3) {
      setPickUpSuggestions([])
      return
    }
    const timer = setTimeout(async () => {
      const results = await fetchAddress(pickUpInput)
      setPickUpSuggestions(results)
    }, 500)
    return () => clearTimeout(timer)
  }, [pickUpInput])

  useEffect(() => {
    if (dropInput.length < 3) {
      setDropSuggestions([])
      return
    }
    const timer = setTimeout(async () => {
      const results = await fetchAddress(dropInput, pickUpCountry)
      setDropSuggestions(results)
    }, 500)
    return () => clearTimeout(timer)
  }, [dropInput, pickUpCountry])

  useEffect(() => {
    if (!isManualDialCode) {
      const mappedDialCode = CURRENCY_TO_DIAL_CODE[currency as keyof typeof CURRENCY_TO_DIAL_CODE];
      if (mappedDialCode) {
        setDialCode(mappedDialCode.code);
      }
    }
  }, [currency, isManualDialCode]);

  const useCurrentLocation = () => {
    if(!navigator.geolocation) return
    setLocating(true)
    navigator.geolocation.getCurrentPosition(async (coords) => {
      try {
        const { data } = await axios.get(
          `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${coords.coords.latitude}&longitude=${coords.coords.longitude}&localityLanguage=en`
        )
        if(data) {
          const address = [
            data.locality || data.city, 
            data.principalSubdivision, 
            data.countryName
          ].filter(Boolean).join(", ")
          
          setPickUp(address)
          setPickUpInput(address)
          setPickUpCountry(data.countryName || "")
          setPickUpLat(coords.coords.latitude)
          setPickUpLon(coords.coords.longitude)
          setPickUpSuggestions([])
        }
        setLocating(false)
      } catch (error) {
        console.log("定位解析失败:", error)
        setLocating(false)
      }
    }, (err) => {
        console.log("获取 GPS 位置失败", err)
        setLocating(false)
    })
  }

  const handleContinue = () => {
    const eta = getEta()
    const query = new URLSearchParams({
      pickup: pickUp,
      drop: drop,
      vehicle: vehicle || "",
      mobile: mobile,
      pickuplat: String(pickUpLat),
      pickuplon: String(pickUpLon),
      droplat: String(dropLat),
      droplon: String(dropLon),
      eta: String(eta || ""),
      currency: currency
    }).toString();
    router.push(`/user/search?${query}`);
  }

  const suggestion = (p: Place) => {
    const rawParts = [p.name, p.city, p.state, p.country]
    return Array.from(new Set(rawParts.filter(Boolean))).join(", ")
  }

  return (
    <div className='min-h-screen bg-zinc-100 flex items-center justify-center px-4 py-10'>
        <motion.div initial={{opacity: 0, y: 32}} animate={{opacity: 1, y: 0}} transition={{duration: 0.5, ease: [0.22, 1, 0.36, 1 ]}}
        className='w-full max-w-md'
        >
          <div className='flex items-center gap-4 mb-6 px-1'>
            <motion.button whileTap={{scale: 0.88}} onClick={() => router.push("/")}
            className='w-11 h-11 rounded-2xl bg-white border border-zinc-200 shadow-sm flex items-center justify-center hover:bg-zinc-50 transition-colors shrink-0'
            >
              <ArrowLeft size={18} className='text-zinc-900'/>
            </motion.button>
            <div className='flex-1 min-w-0'>
              <h1 className='text-zinc-900 text-xl font-black tracking-tight'>Book a Ride</h1>
              <p className='text-zinc-400 text-xs mt-0.5'>Fill in the details</p>
            </div>
            <div className='flex items-center gap-1.5 shrink-0'>
              {
                [0, 1, 2, 3].map((d, i) => (
                  <motion.div key={i} transition={{duration: 0.3}} className='h-2 rounded-full'
                  animate={{width: i < progress ? 20 : 8, background: i < progress ? "#09090b" : "#d4d4d8"}}
                  />
                ))
              }
            </div>
          </div>

          <div className='bg-white rounded-3xl border border-zinc-200 shadow-[0_8px_40px_rgba(0,0,0,0.08)] overflow-visible'>
              <div className='h-1 bg-zinc-900 w-[90%] m-auto'/>
              <div className='p-6 space-y-7'>

                <motion.div variants={stepVariants} initial={"hidden"} animate={"visible"} transition={{delay: 0.05}}>
                  <div className='flex items-center gap-2 mb-3'>
                    <div className='w-5 h-5 rounded-full bg-zinc-900 flex items-center justify-center shrink-0'>
                      <span className='text-white text-[9px] font-black'>1</span>
                    </div>
                    <p className='text-xs font-bold text-zinc-500 uppercase tracking-widest'>
                      Choose Vehicle
                    </p>
                  </div>
                  <div className='grid grid-cols-2 gap-2.5'>
                    {VEHICLES.map((v, i) => {
                      const active = vehicle ==v.id
                      return (
                        <motion.div key={v.id} initial={{opacity: 0, y: 12}} animate={{opacity: 1, y: 0}} transition={{delay: 0.07 + i *0.05}} whileTap={{scale: 0.95}}
                        onClick={()=> setVehicle(v.id as vehicleType)}
                        className={`relative p-3.5 rounded-2xl border flex items-center gap-3 text-left transition-all duration-200
                        ${active ? "bg-zinc-900 border-zinc-900 shadow-lg" : "bg-zinc-50 border-zinc-200 hover:border-zinc-400"}`}
                        >
                          <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 transition-colors
                          ${active ? "bg-white" : "bg-zinc-200"}`}>
                            <v.Icon size={18} className={active ? "text-zinc-900" : "text-zinc-600"}/>
                          </div>
                          <div className='min-w-0'>
                            <p className={`text-sm font-bold truncate ${active ? "text-white" : "text-zinc-900"}`}>
                              {v.label}
                            </p>
                            <p className={`text-[10px] truncate ${active ? "text-zinc-400" : "text-zinc-400"}`}>
                              {v.desc}
                            </p>
                          </div>
                          <motion.div initial={{scale: 0}} animate={{scale: 1}}
                          className='absolute top-2.5 right-2.5'
                          >
                            <CheckCircle size={13} className='text-white fill-white/20'/>
                          </motion.div>
                        </motion.div>
                      )
                    })}
                  </div>
                </motion.div>

                <div className='h-px bg-zinc-200'/>

                <motion.div variants={stepVariants} initial={"hidden"} animate={"visible"} transition={{delay: 0.05}}>
                  <div className='flex items-center gap-2 mb-3'>
                    <div className='w-5 h-5 rounded-full bg-zinc-900 flex items-center justify-center shrink-0'>
                      <span className='text-white text-[9px] font-black'>2</span>
                    </div>
                    <p className='text-xs font-bold text-zinc-500 uppercase tracking-widest'>
                      Mobile
                    </p>
                  </div>
                  <div className='flex items-center gap-3 bg-zinc-50 border border-zinc-200 rounded-2xl px-4 py-3 focus-within:border-zinc-900 focus-within:bg-white transition-all'>
                    <div className='w-8 h-8 rounded-xl bg-zinc-200 flex items-center justify-center shrink-0'>
                      <Phone size={14} className='text-zinc-600'/>
                    </div>
                    
                    <select
                      value={dialCode}
                      onChange={(e) => {
                        setDialCode(e.target.value)
                        setIsManualDialCode(true)
                      }}
                      className='bg-transparent outline-none font-semibold text-zinc-700 cursor-pointer border-r border-zinc-200 pr-2 text-sm appearance-none'
                    >
                      {DIAL_CODES.map((dc) => (
                        <option key={dc.code} value={dc.code}>
                          {dc.country} {dc.code}
                        </option>
                      ))}
                    </select>

                    <input 
                      type="tel" 
                      value={mobile}
                      onChange={(e) => 
                        setMobile(e.target.value.replace(/\D/g, ''))
                      }
                      placeholder="12 345 6789"
                      maxLength={currentMaxLength}
                      className='flex-1 bg-transparent outline-none text-sm text-zinc-900 placeholder:text-zinc-400'
                    />
                    <AnimatePresence>
                      {mobile.length === currentMaxLength && (
                        <motion.div initial={{scale: 0}} animate={{scale: 1}} exit={{scale: 0}}>
                          <CheckCircle size={16} className='text-emerald-500 fill-emerald-50 shrink-0'/>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                  <p className='text-zinc-400 text-[10px] mt-1.5 ml-1'>
                      Ride updates will be sent to this number.
                  </p>
                </motion.div>

                <div className='h-px bg-zinc-200'/>

                <motion.div variants={stepVariants} initial={"hidden"} animate={"visible"} transition={{delay: 0.05}}>
                  <div className='flex items-center gap-2 mb-3'>
                    <div className='w-5 h-5 rounded-full bg-zinc-900 flex items-center justify-center shrink-0'>
                      <span className='text-white text-[9px] font-black'>3</span>
                    </div>
                    <p className='text-xs font-bold text-zinc-500 uppercase tracking-widest'>
                      Route
                    </p>
                  </div>
                  <div className='bg-zinc-50 border border-zinc-200 rounded-2xl overflow-visible'>
                      <div className='relative z-30'>
                        <div className='flex items-center gap-3 px-4 py-3.5 focus-within:bg-white rounded-t-2xl transition-colors'>
                          <div className='flex flex-col items-center shrink-0'>
                            <div className='w-3 h-3 rounded-full bg-zinc-900 border-2 border-white shadow'/>
                            <div className='w-px h-5 bg-zinc-300 mt-1'/>
                          </div>
                          <input 
                            placeholder='PickUp Location' 
                            onChange={(e)=> {
                              setPickUpInput(e.target.value) 
                              setPickUp(e.target.value)      
                            }} 
                            onFocus={() => setPickUpSuggestions([])}
                            value={pickUp}
                            className='flex-1 bg-transparent text-sm font-semibold text-zinc-900 placeholder:text-zinc-400 outline-none'
                          />
                          <motion.button whileTap={{scale: 0.88}} onClick={useCurrentLocation} disabled={locating}
                          className='w-8 h-8 rounded-xl bg-zinc-300 transition-colors flex items-center justify-center shrink-0'
                          >
                            <LocateFixed size={14} className={`text-zinc-700 ${locating ? "animate-spin" : ""}`}/>
                          </motion.button>
                        </div>
                        <AnimatePresence>
                          {(pickUpSuggestions?.length ?? 0) > 0 && (
                            <motion.div
                            initial={{opacity: 0, y: -4, scale: 0.98}} animate={{opacity: 1, y: 0, scale: 1}} exit={{opacity: 0, y: -4, scale: 0.98}}
                            transition={{duration: 0.2}}
                            className='absolute left-0 right-0 top-full mt-1 bg-white border border-zinc-200 rounded-2xl shadow-xl max-h-52 overflow-y-auto z-[999]'
                            >
                              {pickUpSuggestions.map((p, i) => (
                                <motion.div key={`${p.id}-${i}`}
                                onClick={() => {
                                  const full = suggestion(p)
                                  setPickUp(full)
                                  setPickUpInput(full)
                                  setPickUpCountry(p.country ?? "")
                                  setPickUpLat(p.lat)
                                  setPickUpLon(p.lng)
                                  setPickUpSuggestions([])
                                }}
                                className='flex items-center gap-3 w-full px-4 py-3 text-left hover:bg-zinc-50 transition-colors border-b border-zinc-100 last:border-0 cursor-pointer'
                                >
                                  <MapPin size={13} className='text-zinc-400 shrink-0'/>
                                  <div className="flex flex-col min-w-0 flex-1">
                                    <span className='text-sm text-zinc-900 font-bold truncate'>
                                      {p.name}
                                    </span>
                                    {(p.city || p.state || p.country) && (
                                      <span className='text-xs text-zinc-400 truncate mt-0.5'>
                                        {Array.from(new Set([p.city, p.state, p.country].filter(Boolean))).join(", ")}
                                      </span>
                                    )}
                                  </div>
                                  <ChevronRight size={13} className='text-zinc-300 shrink-0 ml-auto'/>
                                </motion.div>
                              ))}
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </div>

                      <div className='h-px bg-zinc-200'/>

                      <div className='relative z-10'>
                        <div className='flex items-center gap-3 px-4 py-3.5 focus-within:bg-white rounded-t-2xl transition-colors'>
                          <div className='flex flex-col items-center shrink-0'>
                            <div className='w-3 h-3 rounded-full bg-zinc-900 border-2 border-white shadow'/>
                          </div>
                          <input 
                            placeholder={pickUpCountry ? "Drop Location" : "Select PickUp Location First"}
                            onChange={(e)=> {
                              setDropInput(e.target.value) 
                              setDrop(e.target.value)
                            }} 
                            onFocus={() => setDropSuggestions([])}
                            disabled={!pickUpCountry}
                            value={drop}
                            className='flex-1 bg-transparent text-sm font-semibold text-zinc-900 placeholder:text-zinc-400 outline-none disabled:cursor-not-allowed'
                          />
                          <Navigation size={14} className='text-zinc-300 shrink-0'/>
                        </div>

                        <AnimatePresence>
                          {(dropSuggestions?.length ?? 0) > 0 && (
                            <motion.div
                            initial={{opacity: 0, y: -4, scale: 0.98}} animate={{opacity: 1, y: 0, scale: 1}} exit={{opacity: 0, y: -4, scale: 0.98}}
                            transition={{duration: 0.2}}
                            className='absolute left-0 right-0 top-full mt-1 bg-white border border-zinc-200 rounded-2xl shadow-xl max-h-52 overflow-y-auto z-[999]'
                            >
                              {dropSuggestions.map((p, i) => (
                                <motion.div key={`${p.id}-${i}`}
                                onClick={() => {
                                  const full = suggestion(p)
                                  setDrop(full)
                                  setDropInput(full)
                                  setDropCountry(p.country ?? "")
                                  setDropLat(p.lat)
                                  setDropLon(p.lng)
                                  setDropSuggestions([])
                                }}
                                className='flex items-center gap-3 w-full px-4 py-3 text-left hover:bg-zinc-50 transition-colors border-b border-zinc-100 last:border-0 cursor-pointer'
                                >
                                  <Navigation size={14} className='text-zinc-300 shrink-0'/>
                                  <div className="flex flex-col min-w-0 flex-1">
                                    <span className='text-sm text-zinc-900 font-bold truncate'>
                                      {p.name}
                                    </span>
                                    {(p.city || p.state || p.country) && (
                                      <span className='text-xs text-zinc-400 truncate mt-0.5'>
                                        {Array.from(new Set([p.city, p.state, p.country].filter(Boolean))).join(", ")}
                                      </span>
                                    )}
                                  </div>
                                  <ChevronRight size={13} className='text-zinc-300 shrink-0 ml-auto'/>
                                </motion.div>
                              ))}
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </div>
                  </div>
                </motion.div>

                <motion.div variants={stepVariants} initial="hidden" animate="visible" transition={{delay: 0.3}}>
                  <motion.button whileTap={{scale: 0.97}} whileHover={canContinue ? {scale: 1.02} : {}} disabled={!canContinue} 
                  onClick={handleContinue}
                  className='w-full h-14 rounded-2xl bg-zinc-900 hover:bg-black disabled:opacity-35 text-white font-black text-sm tracking-wide flex items-center justify-center gap-2.5 transition-colors shadow-lg disabled:shadow-none'
                  >
                    <span>Continue</span>
                  </motion.button>
                </motion.div>
                
              </div>
          </div>

        </motion.div>
        {pickUp && drop && (
          <div className="hidden">
            <SearchMap 
              pickUp={pickUp} 
              drop={drop} 
              vehicle={vehicle} 
              onChange={() => {}} 
              onDistance={setRealDistance}
            />
          </div>
        )}
    </div>
  )
}

export default page