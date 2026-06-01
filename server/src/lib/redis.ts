import Redis from "ioredis";

const REDIS_URL = process.env.REDIS_URL;

if (!REDIS_URL) {
  console.warn("[Redis] REDIS_URL is not set — caching will be disabled.");
}

let redisClient: Redis | null = null;

if (REDIS_URL) {
  redisClient = new Redis(REDIS_URL, {
    maxRetriesPerRequest: 2,
    connectTimeout: 5000,
    lazyConnect: true,
  });

  redisClient.on("connect", () => console.log("[Redis] Connected"));
  redisClient.on("error", (err) =>
    console.error("[Redis] Connection error:", err.message),
  );
}

export const redis = redisClient;
