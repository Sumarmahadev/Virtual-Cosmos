const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const mongoose = require('mongoose');
const cors = require('cors');

// ─── App Setup ───────────────────────────────────────────────────────────────

const app = express();
app.use(cors());
app.use(express.json());

const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: ['http://localhost:5173', 'http://localhost:4173'],
    methods: ['GET', 'POST'],
  },
});

// ─── MongoDB ──────────────────────────────────────────────────────────────────

const MONGO_URI =
  process.env.MONGO_URI || 'mongodb://localhost:27017/virtual-cosmos';

mongoose
  .connect(MONGO_URI)
  .then(() => console.log('✅ MongoDB connected'))
  .catch(() => console.log('⚠️  MongoDB not connected — running without persistence'));

// Session schema: track who joined and when
const SessionSchema = new mongoose.Schema({
  socketId: { type: String, required: true },
  username: { type: String, required: true },
  joinedAt: { type: Date, default: Date.now },
});
const Session = mongoose.model('Session', SessionSchema);

// ─── In-Memory Player Store ───────────────────────────────────────────────────

/**
 * players: { [socketId]: { id, username, x, y, color } }
 * Holds the current live state of all connected users.
 */
const players = {};

// Canvas dimensions — should match the frontend constants
const CANVAS_WIDTH = 1400;
const CANVAS_HEIGHT = 800;

const randomColor = () => Math.floor(Math.random() * 0xc0c0c0) + 0x404040; // avoid too-dark colors

// ─── Socket.IO Logic ─────────────────────────────────────────────────────────

io.on('connection', (socket) => {
  console.log(`🔌 Connected: ${socket.id}`);

  // ── Join ──────────────────────────────────────────────────────────────────
  socket.on('join', async ({ username }) => {
    // Handle React StrictMode double-mount: if already joined, just re-init
    if (players[socket.id]) {
      socket.emit('init', { player: players[socket.id], players });
      return;
    }

    const player = {
      id: socket.id,
      username: username.trim().slice(0, 20),
      x: Math.random() * (CANVAS_WIDTH - 200) + 100,
      y: Math.random() * (CANVAS_HEIGHT - 200) + 100,
      color: randomColor(),
    };

    players[socket.id] = player;

    // Persist to MongoDB (non-blocking)
    Session.create({ socketId: socket.id, username: player.username }).catch(() => {});

    // Send this player their own data + snapshot of all current players
    socket.emit('init', { player, players });

    // Announce new player to everyone else
    socket.broadcast.emit('player-joined', player);

    console.log(`👤 ${player.username} entered the Cosmos (${socket.id})`);
  });

  // ── Move ──────────────────────────────────────────────────────────────────
  socket.on('move', ({ x, y }) => {
    if (!players[socket.id]) return;
    players[socket.id].x = x;
    players[socket.id].y = y;
    // Broadcast to everyone except the sender
    socket.broadcast.emit('player-moved', { id: socket.id, x, y });
  });

  // ── Chat Rooms ────────────────────────────────────────────────────────────
  socket.on('join-room', ({ roomId }) => {
    socket.join(roomId);
    console.log(`💬 ${socket.id} joined room ${roomId}`);
  });

  socket.on('leave-room', ({ roomId }) => {
    socket.leave(roomId);
    console.log(`🚪 ${socket.id} left room ${roomId}`);
  });

  // ── Chat Message ──────────────────────────────────────────────────────────
  socket.on('chat-message', ({ roomId, message, username }) => {
    if (!roomId || !message || !username) return;
    // Emit to everyone in the room (including sender) so both sides see it
    io.to(roomId).emit('chat-message', {
      fromUsername: username,
      message: message.slice(0, 500), // sanitize length
      timestamp: Date.now(),
      roomId,
    });
  });

  // ── Disconnect ────────────────────────────────────────────────────────────
  socket.on('disconnect', () => {
    const player = players[socket.id];
    if (player) {
      console.log(`👋 ${player.username} left the Cosmos`);
      delete players[socket.id];
      io.emit('player-left', { id: socket.id });
    }
    Session.deleteOne({ socketId: socket.id }).catch(() => {});
  });
});

// ─── REST API ─────────────────────────────────────────────────────────────────

// Health check
app.get('/health', (_, res) => res.json({ status: 'ok', players: Object.keys(players).length }));

// Current players snapshot (for debugging)
app.get('/players', (_, res) => res.json(Object.values(players)));

// ─── Start ────────────────────────────────────────────────────────────────────

const PORT = process.env.PORT || 4000;
server.listen(PORT, () => {
  console.log(`🚀 Virtual Cosmos server running on http://localhost:${PORT}`);
});
