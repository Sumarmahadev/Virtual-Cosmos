import { useEffect, useRef, useState, useCallback } from 'react';
import * as PIXI from 'pixi.js';
import socket from '../socket';
import ChatPanel from './ChatPanel';
const PROXIMITY_RADIUS = 160;
const SPEED = 3;
const EMIT_INTERVAL_MS = 40;
const LERP_FACTOR = 0.15;

const getRoomId = (id1, id2) => [id1, id2].sort().join('::');
const distance = (x1, y1, x2, y2) => Math.hypot(x1 - x2, y1 - y2);


const AVATAR_PALETTES = [
  { skin: 0xFFCBA4, shirt: 0xFF6B6B, hair: 0x4A2C0A },
  { skin: 0xFFDBAC, shirt: 0x6BCB77, hair: 0x1A1A2E },
  { skin: 0xF1C27D, shirt: 0x4D96FF, hair: 0x2C1810 },
  { skin: 0xFFE0BD, shirt: 0xFF9F1C, hair: 0x8B4513 },
  { skin: 0xD4956A, shirt: 0xC77DFF, hair: 0x0D0D0D },
  { skin: 0xFDBCB4, shirt: 0xFF6392, hair: 0x2F2F2F },
];

function getPalette(colorNum) {
  return AVATAR_PALETTES[colorNum % AVATAR_PALETTES.length];
}


function drawCartoonAvatar(container, palette, isLocal) {
  const g = new PIXI.Graphics();

  
  g.beginFill(0x000000, 0.12);
  g.drawEllipse(0, 28, 16, 5);
  g.endFill();

  g.beginFill(palette.shirt);
  g.drawRoundedRect(-13, 18, 26, 20, 6);
  g.endFill();


  g.beginFill(palette.skin);
  g.drawRect(-5, 13, 10, 8);
  g.endFill();

  
  g.lineStyle(2, isLocal ? 0x6366f1 : 0x888888, isLocal ? 1 : 0.5);
  g.beginFill(0, 0);
  g.drawRoundedRect(-48, -56, 96, 120, 12);
  g.endFill();

 
  g.beginFill(palette.skin);
  g.lineStyle(0);
  g.drawCircle(0, 0, 16);
  g.endFill();


  g.lineStyle(0);
  g.beginFill(palette.hair);
  g.drawEllipse(0, -13, 16, 7);
  g.drawRect(-16, -13, 32, 6);
  g.endFill();


  g.beginFill(0xffffff);
  g.drawEllipse(-5.5, -2, 4, 4.5);
  g.drawEllipse(5.5, -2, 4, 4.5);
  g.endFill();
  g.beginFill(0x222222);
  g.drawCircle(-5.5, -1.5, 2);
  g.drawCircle(5.5, -1.5, 2);
  g.endFill();

  g.beginFill(0xffffff);
  g.drawCircle(-4.5, -2.5, 0.8);
  g.drawCircle(6.5, -2.5, 0.8);
  g.endFill();

  g.lineStyle(1.8, 0x8B4513, 1);
  g.beginFill(0, 0);
  g.arc(0, 5, 5, 0.2, Math.PI - 0.2);
  g.endFill();

  g.lineStyle(0);
  g.beginFill(0xFF9999, 0.35);
  g.drawEllipse(-9, 3, 4, 2.5);
  g.drawEllipse(9, 3, 4, 2.5);
  g.endFill();


  g.beginFill(palette.shirt);
  g.drawRoundedRect(-22, 18, 10, 14, 4);
  g.drawRoundedRect(12, 18, 10, 14, 4);
  g.endFill();

  g.beginFill(palette.skin);
  g.drawCircle(-17, 33, 5);
  g.drawCircle(17, 33, 5);
  g.endFill();

  container.addChild(g);
  return g;
}


export default function Game({ username }) {
  const containerRef = useRef(null);
  const appRef = useRef(null);
  const playersRef = useRef({});
  const localRef = useRef(null);
  const keysRef = useRef({});
  const connectedRef = useRef(new Set());
  const lastEmitRef = useRef(0);
  const walkFrameRef = useRef(0);

  const [chatRooms, setChatRooms] = useState({});
  const [activeChatId, setActiveChatId] = useState(null);

 

  const addPlayerSprite = useCallback((player, isLocal) => {
    const app = appRef.current;
    if (!app || playersRef.current[player.id]) return;

    const outer = new PIXI.Container();
    outer.x = player.x;
    outer.y = player.y;
    const ring = new PIXI.Graphics();
    if (isLocal) {
      ring.lineStyle(1.5, 0x818cf8, 0.25);
      ring.drawRoundedRect(-PROXIMITY_RADIUS, -PROXIMITY_RADIUS, PROXIMITY_RADIUS * 2, PROXIMITY_RADIUS * 2, 12);
    }
    outer.addChild(ring);

    const avatarContainer = new PIXI.Container();
    const palette = getPalette(player.color);
    drawCartoonAvatar(avatarContainer, palette, isLocal);
    outer.addChild(avatarContainer);

   
    const label = new PIXI.Text(player.username, {
      fontFamily: 'Space Grotesk, sans-serif',
      fontSize: 11,
      fill: isLocal ? 0xffffff : 0xccccee,
      fontWeight: isLocal ? '700' : '500',
      align: 'center',
      dropShadow: true,
      dropShadowBlur: 6,
      dropShadowDistance: 1,
      dropShadowAlpha: 0.9,
    });
    label.anchor.set(0.5, 1);
    label.y = -44;
    outer.addChild(label);
    if (isLocal) {
      const youTag = new PIXI.Text('YOU', {
        fontFamily: 'JetBrains Mono, monospace',
        fontSize: 8,
        fill: 0x818cf8,
        fontWeight: '600',
        letterSpacing: 2,
      });
      youTag.anchor.set(0.5, 1);
      youTag.y = -56;
      outer.addChild(youTag);
    }

    app.stage.addChild(outer);
    playersRef.current[player.id] = {
      data: { ...player },
      outer,
      avatarContainer,
      isMoving: false,
    };
  }, []);

  const removePlayerSprite = useCallback((id) => {
    const entry = playersRef.current[id];
    if (!entry) return;
    appRef.current?.stage.removeChild(entry.outer);
    entry.outer.destroy({ children: true });
    delete playersRef.current[id];
  }, []);


  const handleConnect = useCallback((otherPlayer) => {
    const local = localRef.current;
    if (!local) return;
    const roomId = getRoomId(local.id, otherPlayer.id);
    connectedRef.current.add(otherPlayer.id);
    socket.emit('join-room', { roomId });
    setChatRooms((prev) => ({
      ...prev,
      [otherPlayer.id]: { roomId, messages: [], username: otherPlayer.username, color: otherPlayer.color },
    }));
    setActiveChatId(otherPlayer.id);
  }, []);

  const handleDisconnect = useCallback((otherId) => {
    const local = localRef.current;
    if (!local) return;
    const roomId = getRoomId(local.id, otherId);
    connectedRef.current.delete(otherId);
    socket.emit('leave-room', { roomId });
    setChatRooms((prev) => { const next = { ...prev }; delete next[otherId]; return next; });
    setActiveChatId((prev) => (prev === otherId ? null : prev));
  }, []);

  const checkProximity = useCallback(() => {
    const local = localRef.current;
    if (!local) return;
    Object.values(playersRef.current).forEach(({ data }) => {
      if (data.id === local.id) return;
      const dist = distance(local.x, local.y, data.x, data.y);
      const isConnected = connectedRef.current.has(data.id);
      if (dist < PROXIMITY_RADIUS && !isConnected) handleConnect(data);
      else if (dist >= PROXIMITY_RADIUS && isConnected) handleDisconnect(data.id);
    });
  }, [handleConnect, handleDisconnect]);

  useEffect(() => {
    if (!containerRef.current) return;

    const app = new PIXI.Application({
      width: containerRef.current.offsetWidth,
      height: containerRef.current.offsetHeight,
      backgroundColor: 0xE8D5B0,
      antialias: true,
      resolution: window.devicePixelRatio || 1,
      autoDensity: true,
    });
    containerRef.current.appendChild(app.view);
    appRef.current = app;

    const W = app.screen.width;
    const H = app.screen.height;
    const floor = new PIXI.Graphics();
    const PLANK_H = 48;
    const PLANK_COLORS = [0xC8A96E, 0xBF9E62, 0xD4B47A, 0xC0A060];
    for (let y = 0; y < H; y += PLANK_H) {
      const col = PLANK_COLORS[Math.floor(y / PLANK_H) % PLANK_COLORS.length];
      floor.beginFill(col);
      floor.drawRect(0, y, W, PLANK_H);
      floor.endFill();
      floor.lineStyle(1, 0xA07840, 0.4);
      floor.moveTo(0, y); floor.lineTo(W, y);
      const offset = (Math.floor(y / PLANK_H) % 2 === 0) ? 0 : 120;
      for (let x = offset; x < W; x += 240) {
        floor.moveTo(x, y); floor.lineTo(x, y + PLANK_H);
      }
    }
    app.stage.addChildAt(floor, 0);

    // Wall top strip
    const walls = new PIXI.Graphics();
    const WALL_H = 80;
    walls.beginFill(0xD4B896);
    walls.drawRect(0, 0, W, WALL_H);
    walls.endFill();
    walls.lineStyle(3, 0x8B6914, 0.6);
    walls.moveTo(0, WALL_H); walls.lineTo(W, WALL_H);
    app.stage.addChild(walls);

   
    const decor = new PIXI.Graphics();


    [[W * 0.25, 55], [W * 0.5, 55], [W * 0.75, 55]].forEach(([x, y]) => {
      decor.beginFill(0x8B6914);
      decor.drawRoundedRect(x - 45, y - 15, 90, 35, 4);
      decor.endFill();
      decor.beginFill(0x333333);
      decor.drawRoundedRect(x - 18, y - 28, 36, 22, 3);
      decor.endFill();
      decor.beginFill(0x4FC3F7, 0.8);
      decor.drawRect(x - 14, y - 25, 28, 15);
      decor.endFill();
    });


    [[W * 0.12, H - 60], [W * 0.88, H - 60]].forEach(([x, y]) => {
      decor.beginFill(0x7B5EA7);
      decor.drawRoundedRect(x - 55, y - 20, 110, 45, 10);
      decor.endFill();
      decor.beginFill(0x9B7EC8);
      decor.drawRoundedRect(x - 55, y - 35, 110, 20, 8);
      decor.endFill();
      decor.beginFill(0x6A4E9A);
      decor.drawRoundedRect(x - 40, y - 18, 30, 25, 6);
      decor.drawRoundedRect(x + 10, y - 18, 30, 25, 6);
      decor.endFill();
    });

 
    decor.beginFill(0xA0784A);
    decor.drawCircle(W * 0.5, H * 0.55, 38);
    decor.endFill();
    decor.beginFill(0xC8A06A);
    decor.drawCircle(W * 0.5, H * 0.55, 30);
    decor.endFill();

    [[W * 0.05, H * 0.82], [W * 0.95, H * 0.82]].forEach(([x, y]) => {
      decor.beginFill(0x8B6914);
      decor.drawRoundedRect(x - 10, y, 20, 25, 3);
      decor.endFill();
      decor.beginFill(0x2D8A4E);
      decor.drawCircle(x, y - 5, 18);
      decor.endFill();
      decor.beginFill(0x3DAA5E);
      decor.drawCircle(x - 12, y + 2, 12);
      decor.drawCircle(x + 12, y + 2, 12);
      decor.endFill();
    });

    app.stage.addChild(decor);

  
    const onKeyDown = (e) => { keysRef.current[e.key] = true; };
    const onKeyUp = (e) => { keysRef.current[e.key] = false; };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);

    socket.emit('join', { username });

    socket.on('init', ({ player, players }) => {
      localRef.current = player;
      addPlayerSprite(player, true);
      Object.values(players).forEach((p) => { if (p.id !== player.id) addPlayerSprite(p, false); });
    });

    socket.on('player-joined', (player) => addPlayerSprite(player, false));

    socket.on('player-moved', ({ id, x, y }) => {
      if (playersRef.current[id]) {
        const prev = playersRef.current[id].data;
        playersRef.current[id].isMoving = Math.abs(prev.x - x) > 0.5 || Math.abs(prev.y - y) > 0.5;
        playersRef.current[id].data.x = x;
        playersRef.current[id].data.y = y;
      }
    });

    socket.on('player-left', ({ id }) => {
      removePlayerSprite(id);
      if (connectedRef.current.has(id)) handleDisconnect(id);
    });


    app.ticker.add(() => {
      const local = localRef.current;
      if (!local) return;

      const k = keysRef.current;
      let dx = 0, dy = 0;
      if (k['ArrowUp']    || k['w'] || k['W']) dy -= SPEED;
      if (k['ArrowDown']  || k['s'] || k['S']) dy += SPEED;
      if (k['ArrowLeft']  || k['a'] || k['A']) dx -= SPEED;
      if (k['ArrowRight'] || k['d'] || k['D']) dx += SPEED;
      if (dx !== 0 && dy !== 0) { dx *= 0.707; dy *= 0.707; }

      const isLocalMoving = dx !== 0 || dy !== 0;

      if (isLocalMoving) {
        local.x = Math.max(30, Math.min(W - 30, local.x + dx));
        local.y = Math.max(30, Math.min(H - 30, local.y + dy));
        const entry = playersRef.current[local.id];
        if (entry) { entry.outer.x = local.x; entry.outer.y = local.y; entry.isMoving = true; }

        const now = Date.now();
        if (now - lastEmitRef.current > EMIT_INTERVAL_MS) {
          socket.emit('move', { x: local.x, y: local.y });
          lastEmitRef.current = now;
        }
      } else {
        const entry = playersRef.current[local.id];
        if (entry) entry.isMoving = false;
      }

      walkFrameRef.current += 0.15;

      Object.values(playersRef.current).forEach(({ data, outer, avatarContainer, isMoving }) => {
       
        if (data.id !== local.id) {
          outer.x += (data.x - outer.x) * LERP_FACTOR;
          outer.y += (data.y - outer.y) * LERP_FACTOR;
        }
    
        if (isMoving) {
          avatarContainer.y = Math.sin(walkFrameRef.current * 2) * 2.5;
          outer.skew.x = Math.sin(walkFrameRef.current) * 0.03;
        } else {
          avatarContainer.y += (Math.sin(walkFrameRef.current * 0.5) * 1.5 - avatarContainer.y) * 0.05;
          outer.skew.x += (0 - outer.skew.x) * 0.1;
        }
      });

      checkProximity();
    });

    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      socket.off('init');
      socket.off('player-joined');
      socket.off('player-moved');
      socket.off('player-left');
      app.destroy(true, { children: true, texture: true });
      appRef.current = null;
      playersRef.current = {};
      localRef.current = null;
    };
  }, [username, addPlayerSprite, removePlayerSprite, handleDisconnect, checkProximity]);

  // Chat messages
  useEffect(() => {
    const handleMessage = ({ fromUsername, message, timestamp, roomId }) => {
      setChatRooms((prev) => {
        const next = { ...prev };
        for (const id of Object.keys(next)) {
          if (next[id].roomId === roomId) {
            next[id] = { ...next[id], messages: [...next[id].messages, { fromUsername, message, timestamp }] };
          }
        }
        return next;
      });
    };
    socket.on('chat-message', handleMessage);
    return () => socket.off('chat-message', handleMessage);
  }, []);

  const sendMessage = useCallback((text) => {
    if (!activeChatId) return;
    setChatRooms((prev) => {
      if (!prev[activeChatId]) return prev;
      socket.emit('chat-message', { roomId: prev[activeChatId].roomId, message: text, username });
      return prev;
    });
  }, [activeChatId, username]);

  const connectedIds = Object.keys(chatRooms);

  return (
    <div className="w-full h-full relative">
      <div ref={containerRef} className="w-full h-full" />

      {connectedIds.length > 0 && (
        <div className="absolute top-4 left-4 flex flex-col gap-2 animate-fade-in">
          <div className="text-white/30 text-xs font-mono uppercase tracking-widest mb-1 px-1">Connected</div>
          {connectedIds.map((id) => {
            const room = chatRooms[id];
            return (
              <button key={id} onClick={() => setActiveChatId(id)}
                className="flex items-center gap-2 px-3 py-1.5 rounded-full text-sm font-medium transition-all duration-200"
                style={{
                  background: activeChatId === id ? 'linear-gradient(135deg, rgba(99,102,241,0.6), rgba(124,58,237,0.6))' : 'rgba(255,255,255,0.07)',
                  border: '1px solid rgba(255,255,255,0.1)', color: 'white', backdropFilter: 'blur(8px)',
                }}>
                <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse-slow" />
                💬 {room.username}
              </button>
            );
          })}
        </div>
      )}

      <div className="absolute top-4 right-4 px-3 py-1.5 rounded-full text-xs font-mono text-gray-600"
        style={{ background: 'rgba(0,0,0,0.1)', border: '1px solid rgba(0,0,0,0.15)' }}>
        <span className="inline-block w-1.5 h-1.5 rounded-full bg-emerald-500 mr-1.5 align-middle animate-pulse" />
        Live
      </div>

      {activeChatId && chatRooms[activeChatId] && (
        <ChatPanel key={activeChatId} room={chatRooms[activeChatId]} username={username}
          onSend={sendMessage} onClose={() => setActiveChatId(null)} />
      )}

      <div className="absolute bottom-4 left-1/2 -translate-x-1/2 whitespace-nowrap">
        <span className="px-4 py-1.5 rounded-full text-xs font-mono text-gray-500"
          style={{ background: 'rgba(0,0,0,0.1)', border: '1px solid rgba(0,0,0,0.12)' }}>
          WASD · Arrow Keys to move &nbsp;·&nbsp; approach others to chat
        </span>
      </div>
    </div>
  );
}
