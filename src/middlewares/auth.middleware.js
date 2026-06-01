import jwt from "jsonwebtoken";
import redis from "../config/cache/redis.cache.js";
export const authenticateUser = async (req, res, next) => {
  try {
    const token = req.cookies.token;
    // console.log("token in middleware", token);

    if (!token) {
      return res.status(409).json({
        message: "UnAuthorized: Invalid Token",
      });
    }

    // Check is the token is black listed?
    const isBlackListed = await redis.get(token);
    if (isBlackListed) {
      return res.status(401).json({
        message: "UnAuthorized: Invalid Token",
      });
    }

    try {
      const decoded = await jwt.verify(token, process.env.JWT_SECRET);
      //   console.log("decoded", decoded);
      req.user = decoded;
      next();
    } catch (error) {
      console.log("Invalid Token");
    }
  } catch (error) {
    console.error("Error in authenticate user function", error);
    throw error;
  }
};
