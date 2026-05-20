"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const http_1 = __importDefault(require("http"));
const app_1 = __importDefault(require("./app"));
const socket_1 = require("./socket");
const redis_1 = require("./config/redis");
const prisma_1 = __importDefault(require("./database/prisma"));
const PORT = process.env.PORT || 4000;
const server = http_1.default.createServer(app_1.default);
// Initialize Socket.io
(0, socket_1.initSocket)(server);
const startServer = async () => {
    try {
        // Connect to database
        await prisma_1.default.$connect();
        console.log('✅ Connected to Database');
        // Connect to Redis
        await (0, redis_1.connectRedis)();
        server.listen(PORT, () => {
            console.log(`✅ Server running on port ${PORT}`);
        });
    }
    catch (error) {
        console.error('❌ Failed to start server:', error);
        process.exit(1);
    }
};
startServer();
