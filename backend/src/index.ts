import http from 'http';
import app from './app';
import { initSocket } from './socket';
import { connectRedis } from './config/redis';
import prisma from './database/prisma';

const PORT = process.env.PORT || 4000;
const server = http.createServer(app);

// Initialize Socket.io
initSocket(server);

const startServer = async () => {
  try {
    // Connect to database
    await prisma.$connect();
    console.log('✅ Connected to Database');

    // Connect to Redis
    await connectRedis();

    server.listen(PORT, () => {
      console.log(`✅ Server running on port ${PORT}`);
    });
  } catch (error) {
    console.error('❌ Failed to start server:', error);
    process.exit(1);
  }
};

startServer();
