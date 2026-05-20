"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.protect = void 0;
const jwt_1 = require("../utils/jwt");
const AppError_1 = require("../utils/AppError");
const prisma_1 = __importDefault(require("../database/prisma"));
const protect = async (req, res, next) => {
    try {
        let token;
        if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
            token = req.headers.authorization.split(' ')[1];
        }
        if (!token) {
            return next(new AppError_1.AppError('You are not logged in! Please log in to get access.', 401));
        }
        const decoded = (0, jwt_1.verifyAccessToken)(token);
        const currentUser = await prisma_1.default.user.findUnique({
            where: { id: decoded.userId }
        });
        if (!currentUser) {
            return next(new AppError_1.AppError('The user belonging to this token does no longer exist.', 401));
        }
        req.user = { id: currentUser.id, role: currentUser.role };
        next();
    }
    catch (err) {
        next(err);
    }
};
exports.protect = protect;
