import jwt from 'jsonwebtoken';
import { JwtPayload } from '../types';

const JWT_SECRET = process.env.JWT_SECRET || 'your-super-secret-key-change-in-production';
const JWT_ACCESS_EXPIRES = process.env.JWT_ACCESS_EXPIRES || '15m';
const JWT_REFRESH_EXPIRES = process.env.JWT_REFRESH_EXPIRES || '7d';

export const tokenService = {
  generateAccessToken(payload: JwtPayload): string {
    return jwt.sign(
      payload,
      JWT_SECRET as jwt.Secret,
      { expiresIn: JWT_ACCESS_EXPIRES } as jwt.SignOptions
    );
  },
  generateRefreshToken(payload: JwtPayload): string {
    return jwt.sign(
      payload,
      JWT_SECRET as jwt.Secret,
      { expiresIn: JWT_REFRESH_EXPIRES } as jwt.SignOptions
    );
  },
  verifyToken(token: string): JwtPayload {
    try {
      return jwt.verify(token, JWT_SECRET as jwt.Secret) as JwtPayload;
    } catch (error) {
      throw new Error('Invalid or expired token');
    }
  },
  generateEmailCode(): string {
    return Math.floor(100000 + Math.random() * 900000).toString();
  },

  getEmailCodeExpiry(): Date {
    return new Date(Date.now() + 10 * 60 * 1000); // +10 минут
  },
};