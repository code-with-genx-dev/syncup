"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.connectRedis = void 0;
const ioredis_1 = __importDefault(require("ioredis"));
const redisUrl = process.env.REDIS_URL || 'redis://localhost:6379';
const redis = new ioredis_1.default(redisUrl, {
    lazyConnect: true,
    retryStrategy: (times) => {
        const delay = Math.min(times * 50, 2000);
        return delay;
    }
});
redis.on('error', (err) => {
    console.error('❌ Redis Error:', err);
});
redis.on('connect', () => {
    console.log('✅ Connected to Redis');
});
const connectRedis = async () => {
    try {
        await redis.connect();
    }
    catch (err) {
        console.error('Failed to connect to Redis initially. Falling back to DB if needed.', err);
    }
};
exports.connectRedis = connectRedis;
exports.default = redis;
