import mongoose from "mongoose"
import { DB_NAME } from "../constance.js"

const connectDB=async()=>{
    try {
        const connectionInstance=await mongoose.connect(`${process.env.MONGODB_URL}/${DB_NAME}`)
        console.log(`MongoDb connected DB HOST:${connectionInstance.connection.host}`)
    } catch (error) {
        
       console.log("MongoDB connection error:", error.message)
    }
}

export default connectDB
