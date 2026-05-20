"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.getUserById = exports.logout = exports.refreshTokens = exports.login = exports.register = void 0;
const prisma_1 = __importDefault(require("../../database/prisma"));
const bcrypt_1 = __importDefault(require("bcrypt"));
const AppError_1 = require("../../utils/AppError");
const jwt_1 = require("../../utils/jwt");
const register = async (data) => {
    const existingUser = await prisma_1.default.user.findUnique({ where: { email: data.email } });
    if (existingUser)
        throw new AppError_1.AppError('Email already in use', 400);
    const hashedPassword = await bcrypt_1.default.hash(data.password, 10);
    const user = await prisma_1.default.user.create({
        data: {
            name: data.name,
            email: data.email,
            password: hashedPassword,
            role: data.role || 'USER'
        },
        select: { id: true, name: true, email: true, role: true }
    });
    const accessToken = (0, jwt_1.generateAccessToken)(user.id, user.role);
    const refreshToken = (0, jwt_1.generateRefreshToken)(user.id);
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 7);
    await prisma_1.default.refreshToken.create({
        data: {
            token: refreshToken,
            userId: user.id,
            expiresAt
        }
    });
    return { user, accessToken, refreshToken };
};
exports.register = register;
const login = async (email, password, isAdminLogin = false) => {
    const user = await prisma_1.default.user.findUnique({ where: { email } });
    if (!user)
        throw new AppError_1.AppError('Invalid email or password', 401);
    const isPasswordValid = await bcrypt_1.default.compare(password, user.password);
    if (!isPasswordValid)
        throw new AppError_1.AppError('Invalid email or password', 401);
    if (isAdminLogin && user.role !== 'ADMIN') {
        throw new AppError_1.AppError('Unauthorized: Admin access required', 403);
    }
    const accessToken = (0, jwt_1.generateAccessToken)(user.id, user.role);
    const refreshToken = (0, jwt_1.generateRefreshToken)(user.id);
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 7);
    await prisma_1.default.refreshToken.create({
        data: {
            token: refreshToken,
            userId: user.id,
            expiresAt
        }
    });
    return {
        user: { id: user.id, name: user.name, email: user.email, role: user.role },
        accessToken,
        refreshToken
    };
};
exports.login = login;
const refreshTokens = async (token) => {
    try {
        const decoded = (0, jwt_1.verifyRefreshToken)(token);
        const tokenDoc = await prisma_1.default.refreshToken.findUnique({
            where: { token }
        });
        if (!tokenDoc || tokenDoc.expiresAt < new Date()) {
            if (tokenDoc)
                await prisma_1.default.refreshToken.delete({ where: { id: tokenDoc.id } });
            throw new AppError_1.AppError('Refresh token expired or invalid', 401);
        }
        const user = await prisma_1.default.user.findUnique({ where: { id: decoded.userId } });
        if (!user)
            throw new AppError_1.AppError('User not found', 404);
        const accessToken = (0, jwt_1.generateAccessToken)(user.id, user.role);
        const newRefreshToken = (0, jwt_1.generateRefreshToken)(user.id);
        const expiresAt = new Date();
        expiresAt.setDate(expiresAt.getDate() + 7);
        await prisma_1.default.$transaction([
            prisma_1.default.refreshToken.delete({ where: { id: tokenDoc.id } }),
            prisma_1.default.refreshToken.create({
                data: { token: newRefreshToken, userId: user.id, expiresAt }
            })
        ]);
        return { accessToken, refreshToken: newRefreshToken };
    }
    catch (error) {
        throw new AppError_1.AppError('Invalid refresh token', 401);
    }
};
exports.refreshTokens = refreshTokens;
const logout = async (token) => {
    await prisma_1.default.refreshToken.deleteMany({ where: { token } });
};
exports.logout = logout;
const getUserById = async (id) => {
    const user = await prisma_1.default.user.findUnique({
        where: { id },
        select: { id: true, name: true, email: true, role: true }
    });
    if (!user)
        throw new AppError_1.AppError('User not found', 404);
    return user;
};
exports.getUserById = getUserById;
