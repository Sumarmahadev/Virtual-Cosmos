# 🌌 Virtual Cosmos

A real-time 2D virtual environment where users can walk around and chat based on proximity — inspired by Cosmos.video / Gather.town.

## ✨ Features

- **2D Canvas** rendered with PixiJS
- **Real-time multiplayer** via Socket.IO
- **Proximity-based chat** — chat opens when you get close, closes when you walk away
- **Smooth movement interpolation** (lerp) for other players
- **Multiple simultaneous chats** with different users
- **MongoDB session tracking** (optional, app works without it)
- Diagonal movement normalization (no speed boost on diagonals)
- Throttled position emissions for performance

## 🧱 Tech Stack

| Layer     | Technology |
|-----------|-----------|
| Frontend  | React 18 + Vite |
| Rendering | PixiJS v7 (WebGL canvas) |
| Styling   | Tailwind CSS |
| Real-time | Socket.IO client |
| Backend   | Node.js + Express |
| Sockets   | Socket.IO server |
| Database  | MongoDB + Mongoose |

## 🚀 Getting Started

### Prerequisites

- Node.js v18+
- MongoDB running locally (optional)

---

### 1. Start the Backend

```bash
cd server
npm install
npm run dev
```

Server runs on **http://localhost:4000**

You should see:
```
🚀 Virtual Cosmos server running on http://localhost:4000
✅ MongoDB connected    (or ⚠️  MongoDB not connected — running without persistence)
```

---

### 2. Start the Frontend

```bash
cd client
npm install
npm run dev
```

Client runs on **http://localhost:5173**

---

### 3. Test Multiplayer

Open two browser tabs (or two different browsers) at `http://localhost:5173`.
Enter different names, then move your avatar close to the other — a chat panel will appear automatically.

---

## ⚙️ Environment Variables

### Server (`server/.env`)

```env
PORT=4000
MONGO_URI=mongodb://localhost:27017/virtual-cosmos
```

### Client (`client/.env`)

```env
VITE_SERVER_URL=http://localhost:4000
```

---

## 📁 Project Structure

```
virtual-cosmos/
├── server/
│   ├── index.js          # Express + Socket.IO + MongoDB
│   └── package.json
│
├── client/
│   ├── index.html
│   ├── vite.config.js
│   ├── tailwind.config.js
│   └── src/
│       ├── App.jsx           # Root: NameScreen → Game
│       ├── socket.js         # Socket.IO singleton
│       └── components/
│           ├── NameScreen.jsx  # Username entry
│           ├── Game.jsx        # PixiJS canvas + game loop + proximity
│           └── ChatPanel.jsx   # Chat UI overlay
│
└── README.md
```

---

## 🎮 How to Play

1. Open the app → enter your name → click **Enter Cosmos**
2. Use **WASD** or **Arrow Keys** to move your avatar
3. Walk close to another player → chat panel opens automatically
4. Walk away → chat disconnects

---

## 🔧 Key Implementation Details

### Proximity Detection

Run every frame in the PixiJS ticker:

```js
const dist = Math.hypot(local.x - other.x, local.y - other.y);
if (dist < PROXIMITY_RADIUS && !isConnected) connectChat(other);
if (dist >= PROXIMITY_RADIUS && isConnected) disconnectChat(other.id);
```

### Chat Room IDs

Derived deterministically from both players' socket IDs:

```js
const roomId = [id1, id2].sort().join('::');
```

This ensures both players always compute the same room ID regardless of who triggered the proximity.

### Position Sync

- Local player emits position at ~25fps (throttled to every 40ms)
- Other players' sprites lerp toward their last known position each frame for smooth movement

---

## 🏆 Bonus Ideas

- [ ] Voice proximity (WebRTC volume based on distance)
- [ ] Named rooms / zones on the map
- [ ] Custom avatars or emoji faces
- [ ] Mobile D-pad controls
- [ ] Map with obstacles / walls
- [ ] Persistent chat history (MongoDB)
