import { Server as SocketIOServer, Socket } from 'socket.io';

export function initBidSocket(io: SocketIOServer) {
  io.on('connection', (socket: Socket) => {
    console.log('User connected:', socket.id);
    socket.on('subscribe-lot', (lotId: string) => {
      socket.join(`lot-${lotId}`);
      console.log(`User ${socket.id} subscribed to lot ${lotId}`);
    });

    socket.on('unsubscribe-lot', (lotId: string) => {
      socket.leave(`lot-${lotId}`);
    });

    socket.on('disconnect', () => {
      console.log('User disconnected:', socket.id);
    });
  });
}
export function broadcastBid(
  io: SocketIOServer,
  lotId: string,
  amount: number,
  username: string
) {
  io.to(`lot-${lotId}`).emit('bid-update', {
    lotId,
    amount,
    username,
    timestamp: new Date(),
  });
}