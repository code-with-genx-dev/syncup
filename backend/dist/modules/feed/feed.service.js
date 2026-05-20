"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.createFeed = exports.getFeeds = void 0;
const prisma_1 = __importDefault(require("../../database/prisma"));
const redis_1 = __importDefault(require("../../config/redis"));
const CACHE_TTL = 300; // 5 minutes
const getFeeds = async (page = 1, limit = 10) => {
    const cacheKey = `feeds:page:${page}:limit:${limit}`;
    try {
        const cachedData = await redis_1.default.get(cacheKey);
        if (cachedData) {
            return JSON.parse(cachedData);
        }
    }
    catch (error) {
        console.error('Redis GET error:', error);
    }
    const skip = (page - 1) * limit;
    const [feeds, total] = await Promise.all([
        prisma_1.default.feed.findMany({
            skip,
            take: limit,
            orderBy: { createdAt: 'desc' },
            include: {
                author: {
                    select: { name: true }
                }
            }
        }),
        prisma_1.default.feed.count()
    ]);
    const result = {
        feeds,
        pagination: {
            total,
            page,
            limit,
            totalPages: Math.ceil(total / limit)
        }
    };
    try {
        await redis_1.default.set(cacheKey, JSON.stringify(result), 'EX', CACHE_TTL);
    }
    catch (error) {
        console.error('Redis SET error:', error);
    }
    return result;
};
exports.getFeeds = getFeeds;
const createFeed = async (data, userId) => {
    const feed = await prisma_1.default.feed.create({
        data: {
            title: data.title,
            content: data.content,
            createdBy: userId
        },
        include: {
            author: {
                select: { name: true }
            }
        }
    });
    // Invalidate cache
    try {
        const keys = await redis_1.default.keys('feeds:*');
        if (keys.length > 0) {
            await redis_1.default.del(keys);
        }
    }
    catch (error) {
        console.error('Redis invalidate error:', error);
    }
    return feed;
};
exports.createFeed = createFeed;
