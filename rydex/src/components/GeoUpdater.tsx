/* eslint-disable @typescript-eslint/no-explicit-any */
'use client'

import { getSocket } from '@/lib/socket'
import React, { useEffect, useRef } from 'react'

const GeoUpdater = ({userId}:{userId: string}) => {

    const socketRef = useRef<any>(null)

    useEffect(() => {
        if(!userId) return
        if(!navigator.geolocation) return

        socketRef.current = getSocket()
        socketRef.current.emit("identity", userId)

        const watcher = navigator.geolocation.watchPosition(({coords}) => {
            socketRef.current.emit("update-location", {
                userId,
                latitude: coords.latitude,
                longitude: coords.longitude,
            })
        },(err) => {
            console.log(err);
        }, {
            enableHighAccuracy: true,
            maximumAge: 5000
        })

        return() => {
            navigator.geolocation.clearWatch(watcher)
        }

    },[userId])

    return null
}

export default GeoUpdater