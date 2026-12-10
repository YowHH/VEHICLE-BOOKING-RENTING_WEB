import express from "express"
import dotenv from "dotenv"
import mongoose from "mongoose"
import http from "http"
import { Server } from "socket.io"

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

io.on("connection",(socket) => {
    console.log(socket.id);
    socket.on("identity",(data) => {
        console.log(data);
    })
})

server.listen(port, () => {
    console.log("server started");
    connectDb()
})