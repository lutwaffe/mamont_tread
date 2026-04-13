import fs from 'fs';
import path from 'path';
import { UploadedFile } from '../types';

const UPLOAD_DIR = process.env.UPLOAD_DIR || './uploads';

export const fileService = {
  ensureUploadDir(): void {
    if (!fs.existsSync(UPLOAD_DIR)) {
      fs.mkdirSync(UPLOAD_DIR, { recursive: true });
    }
  },

  deleteFile(filename: string): void {
    const filepath = path.join(UPLOAD_DIR, filename);
    if (fs.existsSync(filepath)) {
      fs.unlinkSync(filepath);
    }
  },

  getFileUrl(filename: string): string {
    return `/uploads/${filename}`;
  },
};