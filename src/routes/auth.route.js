import { Router } from "express";
import { registerUser } from "../controllers/auth.controller.js";

const authRouter = new Router();

authRouter.post("/register", registerUser);

export default authRouter;
