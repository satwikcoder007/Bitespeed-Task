import express from "express"
import { identifyUser } from "../controllers/userController.js";


const userRouter = express.Router();

userRouter.post("/identify",identifyUser);

export default userRouter
