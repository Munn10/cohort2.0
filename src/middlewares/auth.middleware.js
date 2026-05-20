import jwt from "jsonwebtoken";
import redis from "../config/cache/redis.cache.js";

export const authenticateUser = async (req, res, next) => {
  try {
    const token = req.cookies.token;
    console.log("token", token);

    if (!token) {
      return res.status(401).json({
        message: "UnAuthorized: Invalid Token",
      });
    }

    const isBlackListed = await redis.get(token);

    if (isBlackListed) {
      return res.status(409).json({
        message: "UnAuthorized: Invalid Token",
      });
    }

    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET);

      req.user = decoded;

      next();
    } catch (error) {
      return res.status(409).json({
        message: "UnAuthorized: Invalid Token",
      });
    }
  } catch (error) {
    console.error("Error in authenticate user function", error);
    return res.status(500).json({
      message: "Something Went Wrong In Authenticate User Function",
    });
  }
};

export const validateToken = async (req, res, next) => {
  try {
    const token = req.cookies.token;

    if (!token) {
      return res.status(401).json({
        message: "UnAuthorized: Invalid Token",
      });
    }

    const isBlackListed = await redis.get(token);

    if (isBlackListed) {
      return res.status(401).json({
        message: "UnAuthorized: Invalid Token",
      });
    }

    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      req.user = decoded;
      next();
    } catch (error) {
      return res.status(401).json({
        message: "UnAuthorized: Invalid Token",
      });
    }
  } catch (error) {
    console.error("Error in validate token function", error);
    return res.status(500).json({
      message: "Something Went Wrong",
      error,
    });
  }
};
