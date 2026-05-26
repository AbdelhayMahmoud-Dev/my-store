import { redisClient } from "../config/redis.js";

// ─── Get Cache ────────────────────────────────
export const getCache = async (key) => {
  try {
    if (!redisClient.isReady) return null;

    const data = await redisClient.get(key);
    return data ? JSON.parse(data) : null;
  } catch {
    return null;
  }
};

// ─── Set Cache ────────────────────────────────
export const setCache = async (key, data, ttl = 3600) => {
  try {
    if (!redisClient.isReady) return false;

    await redisClient.setEx(key, ttl, JSON.stringify(data));
    return true;
  } catch {
    return false;
  }
};

// ─── Delete Key ───────────────────────────────
export const deleteCache = async (key) => {
  try {
    if (!redisClient.isReady) return false;
    await redisClient.del(key);
    return true;
  } catch {
    return false;
  }
};

// ─── Delete Pattern (FIXED) ───────────────────
export const deleteCacheByPattern = async (pattern) => {
  try {
    if (!redisClient.isReady) return false;

    for await (const key of redisClient.scanIterator({ MATCH: pattern })) {
      await redisClient.del(key);
    }

    return true;
  } catch {
    return false;
  }
};