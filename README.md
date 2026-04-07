# 🌌 Virtual Cosmos

A real-time 2D virtual office where users can walk around as cartoon avatars and automatically connect with nearby users to chat — inspired by Cosmos.video and Gather.town.

---

## ✨ Features

- 🎭 **Cartoon avatars** — each user gets a unique character with skin tone, hair, and colored shirt
- 🚶 **Real-time movement** — move with WASD or Arrow Keys, synced across all browsers instantly
- 💬 **Proximity-based chat** — walk close to someone → chat opens. Walk away → chat closes automatically
- 🏢 **Office environment** — warm wooden floor, desks with monitors, sofas, plants, coffee table
- 🟦 **Square avatar borders** — each player has a visible square frame; your border is highlighted in indigo
- 🔄 **Smooth interpolation** — other players move smoothly using lerp animation
- 🏃 **Walk animation** — avatars bob and sway while moving, float gently when idle
- 🔌 **Auto reconnect** — socket reconnects automatically if connection drops
- 🗄️ **MongoDB session tracking** — optional persistence, app runs fine without it

---

## 🧱 Tech Stack

| Layer      | Technology                        | Why                                      |
|------------|-----------------------------------|------------------------------------------|
| Frontend   | React 18 + Vite                   | Fast dev server, modern component model  |
| Rendering  | PixiJS v7 (WebGL)                 | Hardware-accelerated 2D canvas           |
| Styling    | Tailwind CSS                      | Utility-first, fast UI composition       |
| Real-time  | Socket.IO client                  | Reliable WebSocket with fallback         |
| Backend    | Node.js + Express                 | Lightweight, non-blocking I/O            |
| Sockets    | Socket.IO server                  | Room support, broadcast, namespaces      |
| Database   | MongoDB + Mongoose                | Flexible schema for session storage      |

---

## 📁 Project Structure

```
virtual-cosmos/
├── README.md
│
├── server/
│   ├── index.js          # Express + Socket.IO server + MongoDB
│   └── package.json
│
└── client/
    ├── index.html
    ├── package.json
    ├── vite.config.js
    ├── tailwind.config.js
    ├── postcss.config.js
    └── src/
        ├── App.jsx               # Root: switches between NameScreen and Game
        ├── main.jsx              # React entry point
        ├── socket.js             # Socket.IO singleton
        ├── index.css             # Tailwind + global styles
        └── components/
            ├── NameScreen.jsx    # Username entry with starfield background
            ├── Game.jsx          # PixiJS canvas, game loop, proximity logic
            └── ChatPanel.jsx     # Floating chat UI overlay
```

## Installation and Setup

1. Clone the repository

```
git clone https://github.com/Sumarmahadev/Virtual-Cosmos
```

2. Navigate to project folder

```
cd Task2/clients 
```

3. Install dependencies

```
npm install
```

4. Start the development server

```
npm run dev
```

---
git clone https://github.com/Sumarmahadev/Virtual-Cosmos
```

2. Navigate to project folder

```
cd Task2/server 
```

3. Install dependencies

```
npm install
```

4. Start the development server

```
npm run dev
```


---

## 🚀 Getting Started

### Prerequisites

- **Node.js v18+** — download from [nodejs.org](https://nodejs.org) (LTS version)
- **MongoDB** (optional) — download from [mongodb.com](https://mongodb.com) or use MongoDB Atlas

Verify installation:
```bash
node -v
npm -v
```

---

### 1. Clone or Download the Project

```bash
git clone 
cd Task2
```

---

### 2. Start the Backend

```bash
cd server
npm install
node index.js
```

You should see:
```
🚀 Virtual Cosmos server running on http://localhost:4000
✅ MongoDB connected
```

> If MongoDB is not running, you will see a warning but the app still works fully.

---

### 3. Start the Frontend

Open a **second terminal**:

```bash
cd clients
npm install
npm run dev
```

You should see:
```
VITE v4.x.x  ready in 300ms
➜  Local:   http://localhost:5173/
```

---

### 4. Open in Browser

Go to **http://localhost:5173**

---

## 🎮 How to Play

1. Enter your name on the entry screen → click **Enter Cosmos**
2. You appear as a cartoon avatar in the virtual office
3. Use **WASD** or **Arrow Keys** to move around
4. Walk close to another player → chat panel appears automatically
5. Send messages back and forth
6. Walk away → chat disconnects automatically

---

## ⚙️ Environment Variables

### Server — create `server/.env`

```env
PORT=4000
MONGO_URI=mongodb://localhost:27017/virtual-cosmos
```

### Client — create `clients/.env`

```env
VITE_SERVER_URL=http://localhost:4000
```

---

## 🔧 Key Implementation Details

### Proximity Detection

Runs every frame inside the PixiJS ticker loop (client-side):

```js
const dist = Math.hypot(local.x - other.x, local.y - other.y);
if (dist < PROXIMITY_RADIUS && !isConnected) connectChat(other);
if (dist >= PROXIMITY_RADIUS && isConnected)  disconnectChat(other.id);
```

### Chat Room IDs

Deterministically generated from both socket IDs — same result regardless of who triggers it:

```js
const roomId = [id1, id2].sort().join('::');
```

### Position Sync

- Local player emits position at ~25fps (throttled every 40ms)
- Other players' sprites lerp toward their server position each frame for smooth movement:

```js
sprite.x += (targetX - sprite.x) * 0.15;
sprite.y += (targetY - sprite.y) * 0.15;
```

### Avatar System

Each player gets a unique palette based on their assigned color number:

```js
const AVATAR_PALETTES = [
  { skin: 0xFFCBA4, shirt: 0xFF6B6B, hair: 0x4A2C0A },
  { skin: 0xFFDBAC, shirt: 0x6BCB77, hair: 0x1A1A2E },
  // ... 6 total palettes
];
```

---

## 🌐 Socket Events Reference

| Event           | Direction        | Payload                          | Description                   |
|-----------------|------------------|----------------------------------|-------------------------------|
| `join`          | Client → Server  | `{ username }`                   | Player enters the cosmos      |
| `init`          | Server → Client  | `{ player, players }`            | Initial state snapshot        |
| `player-joined` | Server → Others  | `{ id, username, x, y, color }`  | New player announced          |
| `move`          | Client → Server  | `{ x, y }`                       | Position update               |
| `player-moved`  | Server → Others  | `{ id, x, y }`                   | Broadcast position            |
| `player-left`   | Server → All     | `{ id }`                         | Player disconnected           |
| `join-room`     | Client → Server  | `{ roomId }`                     | Join proximity chat room      |
| `leave-room`    | Client → Server  | `{ roomId }`                     | Leave proximity chat room     |
| `chat-message`  | Client ↔ Server  | `{ roomId, message, username }`  | Send / receive chat message   |

---

## 🏆 Bonus Ideas to Extend

- [ ] Voice chat with WebRTC (volume fades with distance)
- [ ] Named zones / rooms on the map
- [ ] Custom avatar skins or emoji faces
- [ ] Mobile D-pad touch controls
- [ ] Obstacles and walls on the map
- [ ] Persistent chat history in MongoDB
- [ ] Online player count display
- [ ] Emote reactions (wave, thumbs up)

-----
