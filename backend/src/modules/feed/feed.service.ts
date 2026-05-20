import prisma from '../../database/prisma';
import redis from '../../config/redis';

const CACHE_TTL = 300; // 5 minutes

export const getFeeds = async (page: number = 1, limit: number = 10) => {
  const cacheKey = `feeds:page:${page}:limit:${limit}`;

  try {
    const cachedData = await redis.get(cacheKey);
    if (cachedData) {
      return JSON.parse(cachedData);
    }
  } catch (error) {
    console.error('Redis GET error:', error);
  }

  const skip = (page - 1) * limit;
  const [feeds, total] = await Promise.all([
    prisma.feed.findMany({
      skip,
      take: limit,
      orderBy: { createdAt: 'desc' },
      include: {
        author: {
          select: { name: true }
        }
      }
    }),
    prisma.feed.count()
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
    await redis.set(cacheKey, JSON.stringify(result), 'EX', CACHE_TTL);
  } catch (error) {
    console.error('Redis SET error:', error);
  }

  return result;
};

export const createFeed = async (data: { title: string, content: string }, userId: string) => {
  const feed = await prisma.feed.create({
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
    const keys = await redis.keys('feeds:*');
    if (keys.length > 0) {
      await redis.del(keys);
    }
  } catch (error) {
    console.error('Redis invalidate error:', error);
  }

  return feed;
};
