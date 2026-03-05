import express from "express";
import { configDotenv } from "dotenv";
import prisma from "./config/prismaClient.js"
import userRouter from "./routes/userRouter.js";

configDotenv();

const app = express();
const PORT = process.env.PORT;

app.use(express.json());

app.listen(PORT,()=>{
    console.log(`server is running at PORT ${PORT}`);
})

app.use("/api/v1",userRouter);

app.get("/",(req,res)=>{
    res.send("Welcome to Bitespeed");
})

