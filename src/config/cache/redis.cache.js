import { Redis } from "ioredis";

const redis = new Redis({
  host: process.env.REDIS_HOST,
  port: process.env.REDIS_PORT,
  password: process.env.REDIS_PASSWORD,
});

redis.on("connect", () => console.log(`Server connected to Redis`));

redis.on("error", (err) => console.error("Error Connecting Redis Server", err));

export default redis;
