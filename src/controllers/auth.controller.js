import usersModel from "../models/users.model.js";
import jwt from "jsonwebtoken";
import bcrypt from "bcrypt";
import redis from "../config/cache/redis.cache.js";
import { sendMail } from "../services/email.service.js";

export const registerUser = async (req, res) => {
  const { username, email, password } = req.body;

  // Check if user already exists
  const userExists = await usersModel.findOne({
    $or: [{ username }, { email }],
  });

  if (userExists) {
    return res.status(409).json({
      status: "Conflict",
      message: "User already registered with this email/username",
    });
  }

  // Create new user
  const user = await usersModel.create({ username, email, password });

  // Generate JWT token
  const token = jwt.sign(
    {
      id: user._id,
      username: user.username,
    },
    process.env.JWT_SECRET,
    { expiresIn: "7d" },
  );

  // Send welcome email
  try {
    await sendMail(
      email,
      "Welcome On Board!",
      `<p>Hello ${username},</p>\n\n<p>Welcome and thank you for creating an account with us! We are thrilled to have you on board.</p>\n\n<p>Best Regards,</p>\n\n<p>Team</p>`,
      "",
    );
  } catch (emailError) {
    console.error("Email sending failed:", emailError);
    // Don't fail registration if email fails, but log it
  }

  // Set cookie and respond
  res.cookie("token", token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
  });

  return res.status(201).json({
    status: "Success",
    message: "User registered successfully",
    user: {
      id: user._id,
      username: user.username,
      email: user.email,
    },
  });
};

export const loginUser = async (req, res) => {
  const { username, email, password } = req.body;

  // Find user by username or email
  const userExists = await usersModel
    .findOne({
      $or: [{ username }, { email }],
    })
    .select("+password");

  if (!userExists) {
    return res.status(404).json({
      status: "Not Found",
      message: "User not found",
    });
  }

  // Compare passwords
  const isPasswordValid = await bcrypt.compare(password, userExists.password);

  if (!isPasswordValid) {
    return res.status(401).json({
      status: "Unauthorized",
      message: "Invalid credentials",
    });
  }

  // Generate JWT token
  const token = jwt.sign(
    {
      id: userExists._id,
      username: userExists.username,
    },
    process.env.JWT_SECRET,
    { expiresIn: "7d" },
  );

  // Set cookie and respond
  res.cookie("token", token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
  });

  return res.status(200).json({
    status: "Success",
    message: "User logged in successfully",
    user: {
      id: userExists._id,
      username: userExists.username,
      email: userExists.email,
    },
  });
};

export const getUserDetails = async (req, res) => {
  const userId = req.user.id;

  if (!userId) {
    return res.status(401).json({
      status: "Unauthorized",
      message: "User not authenticated",
    });
  }

  const user = await usersModel.findById(userId).select("-password");

  if (!user) {
    return res.status(404).json({
      status: "Not Found",
      message: "User not found",
    });
  }

  return res.status(200).json({
    status: "Success",
    message: "User details retrieved successfully",
    user,
  });
};

export const logoutUser = async (req, res) => {
  const token = req.cookies.token;

  if (!token) {
    return res.status(400).json({
      status: "Bad Request",
      message: "No token provided",
    });
  }

  // Blacklist token in Redis (expire in 7 days)
  await redis.set(token, Date.now().toString(), "EX", 7 * 24 * 60 * 60);

  // Clear cookie
  res.clearCookie("token", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
  });

  return res.status(200).json({
    status: "Success",
    message: "User logged out successfully",
  });
};
