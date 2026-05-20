"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const feed_controller_1 = require("./feed.controller");
const auth_middleware_1 = require("../../middleware/auth.middleware");
const role_middleware_1 = require("../../middleware/role.middleware");
const router = express_1.default.Router();
router.get('/', auth_middleware_1.protect, feed_controller_1.getFeeds);
router.post('/', auth_middleware_1.protect, (0, role_middleware_1.restrictTo)('ADMIN'), feed_controller_1.createFeed);
exports.default = router;
