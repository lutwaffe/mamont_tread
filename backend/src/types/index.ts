export interface JwtPayload {
  id: string;
  email: string;
  role: 'USER' | 'ADMIN';
}

export interface UploadedFile {
  filename: string;
  path: string;
  size: number;
}

export interface BidData {
  lotId: string;
  userId: string;
  amount: number;
  timestamp: Date;
}

export interface LotFilters {
  gameId?: string;
  status?: 'ACTIVE' | 'ENDED' | 'CANCELLED';
  minPrice?: number;
  maxPrice?: number;
  search?: string;
  page?: number;
  limit?: number;
}

export interface ItemFilters {
  gameId?: string;
  minPrice?: number;
  maxPrice?: number;
  search?: string;
  page?: number;
  limit?: number;
}

export enum UserRole {
  USER = 'USER',
  ADMIN = 'ADMIN'
}

export enum LotStatus {
  ACTIVE = 'ACTIVE',
  ENDED = 'ENDED',
  CANCELLED = 'CANCELLED'
}