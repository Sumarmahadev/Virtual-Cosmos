import { io } from 'socket.io-client';

const SERVER_URL = import.meta.env.VITE_SERVER_URL || 'http://localhost:4000';

// Single socket instance shared across the app
const socket = io(SERVER_URL, {
  autoConnect: true,
  reconnectionDelay: 1000,
  reconnectionAttempts: 5,
});

export default socket;
