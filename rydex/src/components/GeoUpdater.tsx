/* eslint-disable @typescript-eslint/no-explicit-any */
'use client'

import { getSocket } from '@/lib/socket'
import axios from 'axios'
import React, { useEffect, useRef } from 'react'

const GeoUpdater = ({ userId }: { userId: string }) => {
    const socketRef = useRef<any>(null)
    const watcherRef = useRef<number | null>(null)

    useEffect(() => {
        if (!userId || !navigator.geolocation) return

        const socket = getSocket()
        socketRef.current = socket

        let lastCoords = { latitude: 0, longitude: 0 }
        let hasCoords = false

        const startTracking = () => {
            console.log("🔄 发送 identity:", userId)
            socket.emit("identity", userId)

            if (hasCoords) {
                socket.emit("update-location", {
                    userId,
                    latitude: lastCoords.latitude,
                    longitude: lastCoords.longitude
                })
            }

            if (watcherRef.current === null) {
                watcherRef.current = navigator.geolocation.watchPosition(
                    ({ coords }) => {
                        lastCoords = {
                            latitude: coords.latitude,
                            longitude: coords.longitude
                        }
                        hasCoords = true
                        
                        socket.emit("update-location", {
                            userId,
                            latitude: coords.latitude,
                            longitude: coords.longitude,
                        })
                    },
                    (err) => console.log("GPS Error:", err),
                    { 
                        enableHighAccuracy: true, 
                        maximumAge: 5000,
                        timeout: 10000 
                    }
                )
            }
        }

        if (socket.connected) {
            startTracking()
        } else {
            socket.on("connect", startTracking)
        }

        const httpHeartbeat = setInterval(async () => {
            try {
                await axios.post("/api/partner/ping", { userId })
                console.log("💓 HTTP 心跳发送成功")
            } catch (error) {
                console.log("💔 HTTP 心跳发送失败", error)
            }
        }, 30000)

        return () => {
            socket.off("connect", startTracking)
            clearInterval(httpHeartbeat)
            
            if (watcherRef.current !== null) {
                navigator.geolocation.clearWatch(watcherRef.current)
                watcherRef.current = null
            }
        }
    }, [userId])

    return null
}

export default GeoUpdater