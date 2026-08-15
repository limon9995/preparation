// Sets up the Socket.IO connection used for live/real-time features (e.g. live exam
// sessions), separate from the REST client in api/client.ts.
import { io, Socket } from 'socket.io-client';

const API_BASE_URL = process.env.EXPO_PUBLIC_API_BASE_URL ?? 'http://localhost:3000/api';
// Socket.IO connects to the server root (namespace path), not the REST /api prefix.
const SOCKET_URL = API_BASE_URL.replace(/\/api\/?$/, '');

// Opens a socket to the `/live` namespace, authenticating via the same access token
// used for REST calls (sent in the `auth` handshake payload rather than a header,
// since that's how socket.io-client passes credentials).
export function connectLiveSocket(accessToken: string): Socket {
  return io(`${SOCKET_URL}/live`, {
    transports: ['websocket'],
    auth: { token: accessToken },
  });
}
