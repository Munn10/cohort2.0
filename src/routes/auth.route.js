import { Router } from "express";
import {
  registerUser,
  loginUser,
  getUserDetails,
  logoutUser,
} from "../controllers/auth.controller.js";
import { authenticateUser } from "../middlewares/auth.middleware.js";
import {
  registerValidation,
  loginValidation,
  handleValidationErrors,
} from "../validations/auth.validation.js";
import { asyncHandler } from "../middlewares/errorHandler.js";

const authRouter = new Router();

authRouter.post(
  "/register",
  registerValidation,
  handleValidationErrors,
  asyncHandler(registerUser),
);

authRouter.post(
  "/login",
  loginValidation,
  handleValidationErrors,
  asyncHandler(loginUser),
);

authRouter.get("/get-me", authenticateUser, asyncHandler(getUserDetails));

authRouter.get("/logout", authenticateUser, asyncHandler(logoutUser));

export default authRouter;
