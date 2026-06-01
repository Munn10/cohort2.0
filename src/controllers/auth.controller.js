import usersModel from "../models/users.model.js";
import jwt from "jsonwebtoken";
import redis from "../config/cache/redis.cache.js";
import { sendEmail } from "../services/gmail.service.js";

export const registerUser = async (req, res) => {
  try {
    const { username, email, password } = req.body;

    const userExists = await usersModel.findOne({
      $or: [{ username }, { email }],
    });

    if (userExists) {
      return res.status(401).json({
        message: "User already registered with us",
      });
    }

    const user = await usersModel.create({ username, email, password });

    if (!user) {
      return res.status(500).json({
        message: "Internal Server Error",
      });
    }

    await sendEmail(
      email,
      "Welcome On Board!",
      "This is a test email sent with Nodemailer using OAuth2.",
      `<p>Hello, ${username}!</p>\n\n<p>Welcome to a world of endless possibilities. Explore our selection of products and services crafted to enrich your life.</p>\n\n<p>Best Regards,</p>\n<p>Team Infinity Fashions</p>`,
    );

    res.status(201).json({
      message: "User Registered Successfully",
      user: {
        id: user._id,
        username: user.username,
      },
    });
  } catch (error) {
    console.error("Error in register user function", error);
    return res.status(500).json({
      message: "Something went wrong",
      error,
    });
  }
};

export const loginUser = async (req, res) => {
  try {
    const { username, email, password } = req.body;

    const userExists = await usersModel.findOne({
      $or: [{ username }, { email }],
    });

    if (!userExists) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    const token = jwt.sign(
      {
        id: userExists._id,
        email: userExists.email,
      },
      process.env.JWT_SECRET,
      { expiresIn: "1d" },
    );

    if (!token) {
      return res.status(500).json({
        message: "Internal Server Error",
      });
    }

    res.cookie("token", token);

    res.status(200).json({
      message: "User Logged In Successfully",
      token,
    });
  } catch (error) {
    console.error("Error in login user function", error);
    return res.status(500).json({
      message: "Something went wrong",
      error,
    });
  }
};

export const getUserData = async (req, res) => {
  try {
    const id = req.user.id;

    const user = await usersModel.findById(id);

    if (!user) {
      return res.status(500).json({
        message: "Internal Server Error",
      });
    }

    res.status(200).json({
      message: "Success",
      user,
    });
  } catch (error) {
    console.error("Error in get user data function", error);
    return res.status(500).json({
      message: "Something went wrong",
      error,
    });
  }
};

export const logoutUser = async (req, res) => {
  try {
    const token = req.cookies.token;

    res.clearCookie("token");

    //black listed token
    await redis.set(token, Date.now().toLocaleString());

    res.status(200).json({
      message: "User Logged Out successfully",
    });
  } catch (error) {
    console.error("Error in logout user function", error);
    return res.status(500).json({
      message: "Something went wrong",
      error,
    });
  }
};

export const deleteUser = async (req, res) => {
  try {
    const id = req.user.id;
    const email = req.user.email;
    // console.log("id", id);
    const deletedUser = await usersModel.findByIdAndDelete(id);

    if (!deleteUser) {
      return res.status(500).json({
        message: "Internal Server Error",
      });
    }
    await sendEmail(
      email,
      "Account Deleted",
      "",
      `<p>Hello,</p>\n<p>We are writing to confirm that your account has been successfully deleted, and your data has been removed from our systems in accordance with our privacy policy.</p>\n\n<p>We're sad to see you go, but we completely understand. Thank you for spending time with us! If you ever decide you want to come back, we'll be thrilled to have you join us again.</p>\n\n<p>Best Regards,</p>\n<p>Team Infinity Fashions</p>`,
    );
    res.status(200).json({
      message: "User Deleted Permanently",
      deleteUser,
    });
  } catch (error) {
    console.error("Error in logout user function", error);
    return res.status(500).json({
      message: "Something Went Wrong",
      error,
    });
  }
};
