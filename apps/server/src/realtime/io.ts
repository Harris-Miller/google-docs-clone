import type { ClientToServerEvents, Document, ServerToClientEvents } from '@repo/shared';
import { Server } from 'socket.io';

import type { Server as HttpServer } from 'node:http';

let io: null | Server<ClientToServerEvents, ServerToClientEvents> = null;

export const initRealtime = (httpServer: HttpServer): void => {
  io = new Server<ClientToServerEvents, ServerToClientEvents>(httpServer, {
    cors: {
      origin: process.env.CORS_ORIGIN ?? '*',
    },
  });

  io.on('connection', socket => {
    socket.on('subscribe', documentId => {
      socket.join(documentId);
    });

    socket.on('unsubscribe', documentId => {
      socket.leave(documentId);
    });
  });
};

export const broadcastDocumentUpdate = (doc: Document, exceptSocketId?: string): void => {
  if (io == null) {
    throw new Error('Realtime server is not initialized');
  }

  const room = io.to(doc.id);
  const target = exceptSocketId != null && exceptSocketId !== '' ? room.except(exceptSocketId) : room;
  target.emit('document:updated', doc);
};
