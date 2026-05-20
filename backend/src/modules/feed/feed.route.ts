import express from 'express';
import { getFeeds, createFeed } from './feed.controller';
import { protect } from '../../middleware/auth.middleware';
import { restrictTo } from '../../middleware/role.middleware';

const router = express.Router();

router.get('/', protect, getFeeds);
router.post('/', protect, restrictTo('ADMIN'), createFeed);

export default router;
