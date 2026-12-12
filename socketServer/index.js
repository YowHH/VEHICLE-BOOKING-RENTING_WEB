import express from "express"
import dotenv from "dotenv"
import mongoose from "mongoose"
import http from "http"
import { Server } from "socket.io"
import User from "./models/user.model.js"

dotenv.config()

const port = process.env.PORT || 5000
const mongodbURI = process.env.MONGODB_URL

const connectDb = async() => {
    try {
        if (!mongodbURI) throw new Error("MONGODB_URL is not defined")
        await mongoose.connect(mongodbURI)
        console.log("db connected");
    } catch (error) {
        console.log("db not connected");
    }
}

const app = express()
const server = http.createServer(app)

const io = new Server(server, {
    cors: { origin: "*" }
})

io.on("connection", (socket) => {
    // 1. 身份绑定
    socket.on("identity", async (userId) => {
        socket.data.userId = userId
        await User.findByIdAndUpdate(userId, {
            socketId: socket.id,
            isOnline: true,
            lastActiveAt: new Date()
        })
    })

    // 2. GPS 实时更新
    socket.on("update-location", async ({userId, latitude, longitude}) => {
        await User.findByIdAndUpdate(userId, {
            location: {
                type: "Point",
                coordinates: [longitude, latitude]
            },
            lastActiveAt: new Date() // 🚨 每次上报位置都刷新活跃时间
        })
    })

    // 3. 终极心跳保活
    socket.on("heartbeat", async ({ userId, latitude, longitude }) => {
        if (!userId) return
        const updateData = {
            isOnline: true,
            lastActiveAt: new Date()
        }
        
        // 🚨 如果心跳包里带了坐标，顺便更新位置
        if (latitude && longitude) {
            updateData.location = {
                type: "Point",
                coordinates: [longitude, latitude]
            }
        }

        await User.findByIdAndUpdate(userId, updateData)
    })

    // 4. 断开连接
    socket.on("disconnect", async () => {
        if (!socket.data.userId) return
        await User.findByIdAndUpdate(socket.data.userId, {
            socketId: null,
            isOnline: false
        })
    })
})

server.listen(port, () => {
    console.log("server started");
    connectDb()
})