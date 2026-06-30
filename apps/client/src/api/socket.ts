import type { ClientToServerEvents, ServerToClientEvents } from '@repo/shared';
import type { Socket } from 'socket.io-client';
import { io } from 'socket.io-client';

export const socket: Socket<ServerToClientEvents, ClientToServerEvents> = io(import.meta.env.PUBLIC_SERVER_URL);
