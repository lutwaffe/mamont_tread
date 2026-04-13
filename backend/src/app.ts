import express, { Express } from 'express';
import cors from 'cors';
import { createServer } from 'http';
import { Server as SocketIOServer } from 'socket.io';
import dotenv from 'dotenv';
import path from 'path';

import { initBidSocket } from './websocket/bidSocket';
import { errorHandler } from './middleware/errorHandler';
import { fileService } from './services/fileService';
import { auctionService } from './services/auctionService';
import { setIO } from './config/socket';

import authRoutes from './routes/auth';
import steamRoutes from './routes/steam';
import userRoutes from './routes/user';
import adminRoutes from './routes/admin';
import lotRoutes from './routes/lots';
import itemRoutes from './routes/items';
import gamesRoutes from './routes/games';

dotenv.config();

const app: Express = express();
const httpServer = createServer(app);
const io = new SocketIOServer(httpServer, {
  cors: { origin: process.env.FRONTEND_URL || 'http://localhost:3000' },
});

setIO(io);

initBidSocket(io);
fileService.ensureUploadDir();

// Проверка истёкших лотов каждую минуту
setInterval(() => {
  auctionService.checkExpiredLots().catch(console.error);
}, 60 * 1000);

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cors({ origin: process.env.FRONTEND_URL || 'http://localhost:3000', credentials: true }));
app.use('/uploads', express.static(path.join(__dirname, '../uploads')));

app.use('/api/auth', authRoutes);
app.use('/api/auth', steamRoutes);
app.use('/api/user', userRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/lots', lotRoutes);
app.use('/api/items', itemRoutes);
app.use('/api/games', gamesRoutes);

app.get('/api/health', (_req, res) => {
  res.json({ status: 'OK' });
});

app.use(errorHandler);

const PORT = process.env.PORT || 5000;

httpServer.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});

export default httpServer;
