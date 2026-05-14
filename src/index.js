
import dotenv from "dotenv"
import { app } from "./app.js"
import connectDB from "./db/index.js"

dotenv.config({
    path:"./.env"
})


connectDB()
.then(()=>{
    app.listen(process.env.PORT || 8000,()=>{
        console.log(`server connected at PORT:${process.env.PORT}`)
    })

})
.catch((error)=>{
    console.log("Mongodb connection failed",error)
    process.exit(1)
})