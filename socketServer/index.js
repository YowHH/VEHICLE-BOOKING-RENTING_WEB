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
        if (!mongodbURI) {
            throw new Error("MONGODB_URL is not defined")
        }
        await mongoose.connect(mongodbURI)
        console.log("db connected");
    } catch (error) {
        console.log("db not connected");
    }
}

const app = express()

const server = http.createServer(app)

const io = new Server(server, {
    cors: {
        origin: process.env.NEXT_BASE_URL
    }
})

io.on("connection", (socket) => {
    socket.on("identity", async (userId) => {
        socket.data.userId = userId
        await User.findByIdAndUpdate(userId, {
            socketId: socket.id,
            isOnline: true
        })
    })

    socket.on("update-location", async ({userId, latitude, longitude}) => {
        await User.findByIdAndUpdate(userId, {
            location:{
                type: "Point",
                coordinates: [longitude, latitude]
            }
        })
    })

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