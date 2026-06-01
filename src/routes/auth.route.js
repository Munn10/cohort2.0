import { Router } from "express";
import {
  registerUser,
  loginUser,
  logoutUser,
  getUserData,
  deleteUser,
} from "../controllers/auth.controller.js";
import { authenticateUser } from "../middlewares/auth.middleware.js";

const authRouter = new Router();

authRouter.post("/register", registerUser);
authRouter.post("/login", loginUser);
authRouter.get("/get-me", authenticateUser, getUserData);
authRouter.get("/logout", authenticateUser, logoutUser);
authRouter.delete("/delete", authenticateUser, deleteUser);

export default authRouter;
