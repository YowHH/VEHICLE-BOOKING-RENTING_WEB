/* eslint-disable react-hooks/exhaustive-deps */
/* eslint-disable react-hooks/rules-of-hooks */
/* eslint-disable @typescript-eslint/no-unused-expressions */
/* eslint-disable react-hooks/set-state-in-effect */
"use client"

import React, { useEffect, useState } from 'react'
import 'leaflet/dist/leaflet.css'
import axios from 'axios'
import { MapContainer, Marker, Polyline, TileLayer, useMap } from 'react-leaflet'
import L from 'leaflet'
import { AnimatePresence, motion } from 'motion/react'
import { MapPin, Navigation2, Clock } from 'lucide-react'


type props = {
  pickUp: string,
  drop: string,
  eta?: number | null,
  vehicle?: string,
  onChange: (p: string, d: string) => void,
  onDistance: (d: number) => void
}

function FitBounds({p1, p2}: {p1:[number, number], p2:[number, number]}){
  const map = useMap()
  useEffect(() => {
    map.invalidateSize()
    map.fitBounds([p1, p2], {padding: [72, 72], maxZoom:15, animate:true, duration: 1})
  },[p1,p2,map])
  
  return null
}


const pickUpIcon = new L.DivIcon({
  html:`
  <div style="display: flex; flex-direction: column; align-items: center; filter: drop-shadow(0 6px 18px rgba(0, 0, 0, 0.22))">
    <div style="background: #0a0a0a; color: #fff; padding: 5px 14px; border-radius: 100px; font-size: 10px; font-weight: 800; letter-spacing: 0.14em; text-transform: uppercase;
    white-space:nowrap; font-family: -apple-system, system-ui, sans-serif; box-shadow: 0 2px 12px rgba(0,0,0,0.25)">
      PICKUP
    </div>
    <div style="width: 2px; height: 10px; background: #0a0a0a; opacity: 0.4"></div>
    <div style="width: 13px; height: 13px; background: #0a0a0a; border-radius: 50%; border: 3px solid #fff;
    box-shadow: 0 0 0 2px rgba(0,0,0,0.15), 0 3px 10px rgba(0,0,0,0.3)"></div>
  </div>`,
  className: "",
  iconSize: [90, 58],
  iconAnchor: [45, 58]
})

const dropIcon = new L.DivIcon({
  html:`
  <div style="display: flex; flex-direction: column; align-items: center; filter: drop-shadow(0 6px 18px rgba(0, 0, 0, 0.22))">
    <div style="background: #0a0a0a; color: #fff; padding: 5px 14px; border-radius: 100px; font-size: 10px; font-weight: 800; letter-spacing: 0.14em; text-transform: uppercase;
    white-space:nowrap; font-family: -apple-system, system-ui, sans-serif; box-shadow: 0 2px 12px rgba(0,0,0,0.25)">
      DROP
    </div>
    <div style="width: 2px; height: 10px; background: #0a0a0a; opacity: 0.4"></div>
    <div style="width: 13px; height: 13px; background: #0a0a0a; border-radius: 50%; border: 3px solid #fff;
    box-shadow: 0 0 0 2px rgba(0,0,0,0.15), 0 3px 10px rgba(0,0,0,0.3)"></div>
  </div>`,
  className: "",
  iconSize: [90, 58],
  iconAnchor: [45, 58]
})

const SearchMap = ({ pickUp, drop, eta, vehicle, onChange, onDistance }: props) => {

  const [p1, setP1] = useState<[number, number]>()
  const [p2, setP2] = useState<[number, number]>()
  const [route, setRoute] = useState<[number, number][]>([])
  const [km, setKm] =  useState<number | null>()
  const [ready, setReady] = useState(false)

  const geoCoding = async (q: string): Promise<[number, number] | null> => {
    try {
      const { data } = await axios.get(`https://api.mapricot.com/geocoding/v1/search`, {
        params: { q, limit: 1 },
        headers: { 'Authorization': `Bearer ${process.env.NEXT_PUBLIC_MAPRICOT_KEY}` }
      })
      if (!data.results || data.results.length === 0) return null
      return [Number(data.results[0].lat), Number(data.results[0].lon)]
    } catch (error) {
      console.warn("Mapricot 坐标获取失败:", error)
      return null
    }
  }

  const reverseGeoCoding = async(lat: number, lon:number) => {
      const { data } = await axios.get(
          `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${lat}&longitude=${lon}&localityLanguage=en`
        )
        if(!data) return
        return [
          data.locality || data.city, 
          data.principalSubdivision, 
          data.countryName
        ].filter(Boolean).join(", ")
        
  }

  const loadRoute = async(p:[number, number],d:[number, number]) => {
    try {
      const {data} = await axios.get(`https://router.project-osrm.org/route/v1/driving/${p[1]},${p[0]};${d[1]},${d[0]}?overview=full&geometries=geojson`)
      if (!data || !data.routes || data.routes.length === 0) return
      setRoute(data.routes[0].geometry.coordinates.map(([lon, lat]: number[])=>[lat, lon] as [number, number]))
      const distKm = +((data.routes[0].distance)/1000).toFixed(2)
      setKm(distKm)
      onDistance(distKm)
    } catch (error) {
      console.log(error);
    }
  }

  const dragPickUp = async (lat: number, lon: number) => {
    const addr = await reverseGeoCoding(lat, lon)
    setP1([lat, lon])
    if(p2){
      loadRoute([lat, lon], p2)
    }
    onChange?.(addr!, drop)
  }

  const dragDrop = async (lat: number, lon: number) => {
    const addr = await reverseGeoCoding(lat, lon)
    setP2([lat, lon])
    if(p1){
      loadRoute(p1, [lat, lon])
    }
    onChange?.(pickUp, addr!)
  }
  
  useEffect(() => {
    setReady(false)
    if (pickUp && drop) {
      (async () => {
        const a = await geoCoding(pickUp)
        const b = await geoCoding(drop)
        if (!a || !b) {
          return
        }
        await loadRoute(a, b)
        setP1(a)
        setP2(b)
        setReady(true)
      })()
    }
  }, [pickUp, drop])

  const calculateFallbackEta = () => {
    if (!km) return null
    const base = vehicle === "motor" ? 30 : vehicle === "lorry" ? 15 : 25
    const highway = vehicle === "motor" ? 80 : vehicle === "lorry" ? 70 : 100
    
    let speed = base
    if (km > 30) {
      const ratio = Math.min((km - 30) / 70, 1)
      speed = base + (highway - base) * ratio
    }

    const hour = new Date().getHours()
    let timeMultiplier = 1.0
    if ((hour >= 7 && hour <= 9) || (hour >= 17 && hour <= 19)) timeMultiplier = 0.7
    if (hour >= 22 || hour <= 6) timeMultiplier = 1.2

    const drivingTime = (km / (speed * timeMultiplier)) * 60
    const penalty = km > 30 ? 2 : (km * 0.25)

    return Math.max(3, Math.ceil(drivingTime + penalty))
  }

  const finalEta = eta && eta > 0 ? eta : calculateFallbackEta()

  return (
    <div className='relative h-full w-full bg-zinc-100 rounded-2xl overflow-hidden'>
      <MapContainer style={{ width: '100%', height: '100%', zIndex: 0 }} center={p1 ?? [3.1390, 101.6869]}
        zoom={13} maxBounds={[[-90, -180], [90, 180]]} maxBoundsViscosity={1.0} minZoom={3}
        zoomControl={false}
      >
        <TileLayer
          attribution={'&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'}
          url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
          {p1 && p2 && <FitBounds p1={p1} p2={p2}/>}
          {p1 && <Marker position={p1} icon={pickUpIcon} draggable 
          eventHandlers={{
            dragend: e => {
              const m = e.target.getLatLng()
              dragPickUp(m.lat, m.lng)
            }
          }}/> 
          }
          {p2 && <Marker position={p2} icon={dropIcon} draggable
          eventHandlers={{
            dragend: e => {
              const m = e.target.getLatLng()
              dragDrop(m.lat, m.lng)
            }
          }}/> 
          }

          {route?.length > 0 && (
            <>
              <Polyline positions={route} pathOptions={{color: "#0a0a0a", weight: 4, lineCap: "round", lineJoin: "round"}}/>
            </>
          )}
      </MapContainer>
      
      <AnimatePresence>
        {!ready && (
          <motion.div initial={{opacity: 1}} exit={{opacity: 0}} transition={{duration: 0.45}}
          className='absolute inset-0 z-[999] bg-white/90 backdrop-blur-md flex flex-col items-center justify-center gap-4'
          >
            <div className='relative w-14 h-14 flex items-center justify-center'>
              <motion.div animate={{rotate: 360}} transition={{duration: 1.1, repeat: Infinity, ease: "linear"}}
              className='absolute inset-0 rounded-full border-2 border-transparent border-t-zinc-900'
              />
              <motion.div animate={{rotate: -360}} transition={{duration: 1.1, repeat: Infinity, ease: "linear"}}
              className='absolute inset-2 rounded-full border-2 border-transparent border-t-zinc-300'
              />
              <MapPin size={15} className='text-zinc-800'/>
            </div>
            <div className='text-center'>
              <p className='text-zinc-900 text-xs font-black tracking-[0.22em] uppercase'>
                Loading Map
              </p>
              <p className='text-zinc-400 text-[10px] font-medium tracking-wider mt-0.5'>
                Plotting your route...
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
      
      <AnimatePresence>
        {ready && km !== null && (
          <motion.div initial={{opacity: 0, y: 8, scale: 0.95}} animate={{opacity: 1, y: 0, scale: 1}} exit={{opacity: 0}} transition={{duration: 0.4, ease:[0.22, 1, 0.36, 1]}}
          className='absolute bottom-20 left-4 z-500 flex items-center gap-2 bg-white border border-zinc-200 px-3.5 py-2 rounded-xl shadow-lg'
          >
            <Navigation2 size={13} className='text-zinc-900'/>
            <span className='text-zinc-900 text-xs font-bold'>{km} km</span>

            {finalEta && (
              <>
                <span className='w-px h-3 bg-zinc-200'/>
                <Clock size={12} className='text-zinc-400 ml-0.5' />
                <span className='text-zinc-500 text-xs font-semibold'>~ {finalEta} min</span>
              </>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

export default SearchMap