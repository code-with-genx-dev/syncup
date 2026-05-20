# SyncUp Coaching Feed App

A production-grade realtime coaching feed application.

## Deliverables Completed

1. **Full Backend Code**: Node.js + Express + TypeScript with Enterprise Architecture
2. **Full Frontend Code**: Next.js App Router + Tailwind + Zustand
3. **Prisma Schema**: Completed in `backend/prisma/schema.prisma`
4. **Redis Setup**: Implemented TTL caching and fallback in `backend/src/config/redis.ts`
5. **Socket Setup**: JWT authenticated, singletons, broadcast implemented in `backend/src/socket/index.ts`
6. **Environment Files**: Included (`backend/.env`, `frontend/.env.local`)
7. **Production Improvements & Scalability**: Documented below.

## Setup Instructions

### Prerequisites
- Node.js v18+
- PostgreSQL
- Redis

### 1. Backend Setup

```bash
cd backend
npm install
npx prisma generate
npx prisma db push
npm run dev
```

*Note: Ensure PostgreSQL and Redis are running locally before starting the backend.*

### 2. Frontend Setup

```bash
cd frontend
npm install
npm run dev
```

*The frontend runs on http://localhost:3000.*

## Architecture Overview

- **Backend**: Employs thin controllers, separate service layers, DTO validation with Zod, and centralized error handling.
- **Frontend**: Utilizes Next.js App Router, global state via Zustand with persistence for auth, Axios interceptors for automatic token refresh (silent refresh mechanism), and Socket.IO for realtime UI updates.

## Production Improvements & Scalability Notes

1. **Database Connection Pooling**: In production, consider using PgBouncer to manage Prisma connection limits as traffic scales.
2. **Redis Cluster**: For high availability, configure Redis Sentinel or a Redis Cluster. Cache invalidation strategies are implemented, but event-driven caching (e.g. Debezium) can be considered for heavy write loads.
3. **Socket Scalability**: Use `socket.io-redis` adapter when horizontally scaling the Node.js backend across multiple instances to ensure events broadcasted from one instance reach clients connected to another.
4. **Rate Limiting & DDoS Protection**: Add `express-rate-limit` to the backend for specific routes (especially auth). Set up Cloudflare or AWS WAF at the edge.
5. **CI/CD Pipeline**: Implement automated linting, unit tests (Jest), and build validation via GitHub Actions.
6. **Dockerization**: Create Dockerfiles for both backend and frontend, and a `docker-compose.yml` to orchestrate Postgres, Redis, and the Node services.

## QA Checklist
- [x] Backend JWT Authentication & Role-based Access Control
- [x] Backend Token Refresh mechanism (silent refresh)
- [x] Redis caching with fallback handlers
- [x] Secure HTTP-only cookies
- [x] Prisma Object Relational Mapping setup
- [x] Socket.io authenticated connections & cleanup
- [x] Frontend Next.js setup with App Router
- [x] Zustand state management (auth and feed stores)
- [x] Axios interceptors for 401 handling
- [x] Role-based routing on frontend (Admin vs User)
