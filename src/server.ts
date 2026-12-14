import express from "express"
import cors from "cors"
import dotenv from "dotenv"
dotenv.config()

const app= express()
app.use(express.json())
app.use(cors())

app.listen(Number(process.env.PORT),()=>{
   console.log(`api server running on : ${process.env.PORT}`)
})

app.get("/",(req,res)=>{
    res.status(200).json("Taskflow API is running")
})