import { Request, Response } from 'express';
import { asyncHandler } from '../../utils/asyncHandler';
import * as feedService from './feed.service';
import { sendResponse } from '../../utils/response';
import { z } from 'zod';
import { getSocketIO } from '../../socket';

const createFeedSchema = z.object({
  title: z.string().min(1, 'Title is required'),
  content: z.string().min(1, 'Content is required')
});

export const getFeeds = asyncHandler(async (req: Request, res: Response) => {
  const page = parseInt(req.query.page as string) || 1;
  const limit = parseInt(req.query.limit as string) || 10;
  
  const result = await feedService.getFeeds(page, limit);
  sendResponse(res, 200, 'Feeds fetched successfully', result);
});

export const createFeed = asyncHandler(async (req: Request, res: Response) => {
  if (!req.user) throw new Error('Not authenticated');
  
  const data = createFeedSchema.parse(req.body);
  const feed = await feedService.createFeed(data, req.user.id);
  
  // Broadcast to all connected clients
  const io = getSocketIO();
  io.emit('new_feed', feed);

  sendResponse(res, 201, 'Feed created successfully', { feed });
});
