import { createClient } from "redis";

const redisClient = createClient({
  url: process.env.REDIS_URL,
  socket: {
    connectTimeout: 10000,
    reconnectStrategy: (retries) => {
      if (retries > 5) {
        console.error("❌ Redis: Max retries reached");
        return false;
      }
      return Math.min(retries * 1000, 5000);
    },
  },
});

redisClient.on("error", (err) => {
  console.error("❌ Redis Error:", err.message);
});

const connectRedis = async () => {
  try {
    if (!process.env.REDIS_URL) {
      console.warn("⚠️ Redis URL missing");
      return;
    }

    await redisClient.connect();
    console.log("✅ Redis connected");
  } catch (error) {
    console.warn("⚠️ Redis failed — continuing without cache");
  }
};

export { redisClient, connectRedis };