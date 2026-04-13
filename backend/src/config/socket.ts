import { Server as SocketIOServer } from 'socket.io';

let _io: SocketIOServer;

export function setIO(ioInstance: SocketIOServer): void {
  _io = ioInstance;
}

export function getIO(): SocketIOServer {
  if (!_io) throw new Error('Socket.IO не инициализирован');
  return _io;
}
