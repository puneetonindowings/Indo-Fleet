import type { IncomingMessage } from 'http';
import type { Server } from 'http';
import jwt from 'jsonwebtoken';
import { WebSocketServer, WebSocket } from 'ws';
import { JWT_SECRET } from '../middleware/auth.js';

interface TrackingClient {
  ws: WebSocket;
  isOperator: boolean;
  userId?: string;
  orderId?: string;
}

const clients = new Set<TrackingClient>();

/**
 * Attaches a /ws/tracking WebSocket upgrade handler onto the HTTP server.
 * Operators authenticate via ?token=<jwt>; customers may subscribe to a single ?orderId=<id>.
 */
export function attachTrackingWebSocket(server: Server): void {
  const wss = new WebSocketServer({ noServer: true });

  server.on('upgrade', (req: IncomingMessage, socket, head) => {
    try {
      const host = req.headers.host || 'localhost';
      const url = new URL(req.url || '/', `http://${host}`);
      if (url.pathname !== '/ws/tracking') {
        return;
      }

      const token = (url.searchParams.get('token') || '').trim();
      const orderId = (url.searchParams.get('orderId') || '').trim() || undefined;

      let user: any = null;
      if (token) {
        try {
          user = jwt.verify(token, JWT_SECRET);
        } catch {
          socket.write('HTTP/1.1 401 Unauthorized\r\n\r\n');
          socket.destroy();
          return;
        }
      }

      const isOperator = Boolean(user && ['admin', 'dispatcher', 'fleet_manager', 'support'].includes(String(user.role || '').toLowerCase()));
      if (!isOperator && !orderId) {
        socket.write('HTTP/1.1 401 Unauthorized\r\n\r\n');
        socket.destroy();
        return;
      }

      wss.handleUpgrade(req, socket, head, (ws) => {
        const client: TrackingClient = {
          ws,
          isOperator,
          userId: user?.id,
          orderId,
        };
        clients.add(client);

        ws.send(JSON.stringify({ type: 'connected', ts: new Date().toISOString() }));

        ws.on('close', () => {
          clients.delete(client);
        });
        ws.on('error', () => {
          clients.delete(client);
        });
      });
    } catch {
      socket.destroy();
    }
  });
}

/**
 * Broadcasts a live GPS, trip, or SOS event to authorized WebSocket subscribers.
 */
export function broadcastTrackingEvent(event: {
  type: 'gps_update' | 'trip_update' | 'sos_alert';
  orderId?: string;
  tripId?: string;
  payload?: Record<string, unknown>;
}): void {
  if (clients.size === 0) return;
  const serialized = JSON.stringify({
    ...event,
    ts: new Date().toISOString(),
  });

  for (const client of clients) {
    if (client.ws.readyState !== WebSocket.OPEN) {
      clients.delete(client);
      continue;
    }
    if (client.isOperator) {
      if (client.orderId && event.orderId && client.orderId !== event.orderId) continue;
      client.ws.send(serialized);
    } else if (client.orderId && event.orderId && client.orderId === event.orderId && event.type !== 'sos_alert') {
      client.ws.send(serialized);
    }
  }
}
