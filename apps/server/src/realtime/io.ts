import type { ClientToServerEvents, Document, ServerToClientEvents } from '@repo/shared';
import { createAdapter } from '@socket.io/redis-adapter';
import { createClient } from 'redis';
import { Server } from 'socket.io';

import type { Server as HttpServer } from 'node:http';

import { logger } from '../logger.ts';

let io: null | Server<ClientToServerEvents, ServerToClientEvents> = null;

export const initRealtime = async (httpServer: HttpServer): Promise<void> => {
  io = new Server<ClientToServerEvents, ServerToClientEvents>(httpServer, {
    cors: {
      origin: process.env.CORS_ORIGIN ?? '*',
    },
  });

  const redisUrl = process.env.REDIS_URL;
  if (redisUrl != null && redisUrl !== '') {
    const pubClient = createClient({ url: redisUrl });
    const subClient = pubClient.duplicate();

    pubClient.on('error', error => {
      logger.withError(error).error('Redis pub client error');
    });
    subClient.on('error', error => {
      logger.withError(error).error('Redis sub client error');
    });

    await Promise.all([pubClient.connect(), subClient.connect()]);
    io.adapter(createAdapter(pubClient, subClient));
    logger.info('Socket.IO Redis adapter enabled');
  }

  logger.info('Socket.IO server initialized');

  io.on('connection', socket => {
    logger.withMetadata({ socketId: socket.id }).info('Socket connected');

    socket.on('disconnect', reason => {
      logger.withMetadata({ reason, socketId: socket.id }).debug('Socket disconnected');
    });

    socket.on('subscribe', documentId => {
      socket.join(documentId);
      logger.withMetadata({ documentId, socketId: socket.id }).debug('Subscribed to document');
    });

    socket.on('unsubscribe', documentId => {
      socket.leave(documentId);
      logger.withMetadata({ documentId, socketId: socket.id }).debug('Unsubscribed from document');
    });
  });
};

export const broadcastDocumentUpdate = (doc: Document, exceptSocketId?: string): void => {
  if (io == null) {
    throw new Error('Realtime server is not initialized');
  }

  const room = io.to(doc.id);
  const target = exceptSocketId != null && exceptSocketId !== '' ? room.except(exceptSocketId) : room;
  logger
    .withMetadata({
      documentId: doc.id,
      exceptSocketId: exceptSocketId ?? null,
      version: doc.version,
    })
    .debug('Broadcasting document update');
  target.emit('document:updated', doc);
};
