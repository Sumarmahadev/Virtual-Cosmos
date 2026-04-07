import { useState, useEffect, useRef } from 'react';

export default function ChatPanel({ room, username, onSend, onClose }) {
  const [input, setInput] = useState('');
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);

  // Auto-scroll to latest message
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [room.messages]);

  // Focus input when panel opens
  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  const handleSend = () => {
    const trimmed = input.trim();
    if (!trimmed) return;
    onSend(trimmed);
    setInput('');
  };

  const formatTime = (ts) => {
    return new Date(ts).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  return (
    <div
      className="absolute bottom-6 right-6 w-80 flex flex-col rounded-2xl overflow-hidden animate-slide-up"
      style={{
        background: 'rgba(10, 10, 22, 0.92)',
        backdropFilter: 'blur(24px)',
        border: '1px solid rgba(255,255,255,0.1)',
        boxShadow: '0 24px 64px rgba(0,0,0,0.6), 0 0 0 1px rgba(99,102,241,0.2)',
        maxHeight: '420px',
      }}
    >
      {/* Header */}
      <div
        className="flex items-center justify-between px-4 py-3"
        style={{ borderBottom: '1px solid rgba(255,255,255,0.07)' }}
      >
        <div className="flex items-center gap-2.5">
          {/* Avatar circle */}
          <div
            className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold text-white"
            style={{
              background: `hsl(${room.username.charCodeAt(0) * 7 % 360}, 60%, 50%)`,
            }}
          >
            {room.username[0].toUpperCase()}
          </div>
          <div>
            <div className="text-white text-sm font-semibold leading-tight">{room.username}</div>
            <div className="flex items-center gap-1">
              <div className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse-slow" />
              <span className="text-emerald-400 text-xs font-mono">in range</span>
            </div>
          </div>
        </div>

        <button
          onClick={onClose}
          className="text-white/30 hover:text-white/70 transition-colors text-xl leading-none w-6 h-6 flex items-center justify-center rounded-lg hover:bg-white/5"
        >
          ×
        </button>
      </div>

      {/* Messages */}
      <div className="chat-messages flex-1 overflow-y-auto p-4 space-y-3" style={{ minHeight: '160px', maxHeight: '260px' }}>
        {room.messages.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center gap-2 text-white/20">
            <span className="text-2xl">👋</span>
            <span className="text-xs font-mono">Say hello!</span>
          </div>
        ) : (
          room.messages.map((msg, i) => {
            const isMine = msg.fromUsername === username;
            return (
              <div key={i} className={`flex flex-col gap-0.5 ${isMine ? 'items-end' : 'items-start'}`}>
                {/* Show name only if not mine */}
                {!isMine && (
                  <span className="text-white/30 text-xs px-1">{msg.fromUsername}</span>
                )}
                <div className="flex items-end gap-1.5">
                  <div
                    className="px-3 py-2 rounded-2xl text-sm max-w-[220px] break-words leading-snug"
                    style={{
                      background: isMine
                        ? 'linear-gradient(135deg, #6366f1, #7c3aed)'
                        : 'rgba(255,255,255,0.08)',
                      color: 'white',
                      borderRadius: isMine
                        ? '18px 18px 4px 18px'
                        : '18px 18px 18px 4px',
                    }}
                  >
                    {msg.message}
                  </div>
                </div>
                <span className="text-white/20 text-xs px-1 font-mono">
                  {formatTime(msg.timestamp)}
                </span>
              </div>
            );
          })
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <div
        className="px-3 py-3 flex gap-2"
        style={{ borderTop: '1px solid rgba(255,255,255,0.07)' }}
      >
        <input
          ref={inputRef}
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') handleSend();
            // Prevent WASD from moving player while typing
            e.stopPropagation();
          }}
          placeholder="Message..."
          maxLength={500}
          className="flex-1 rounded-xl px-3 py-2 text-sm text-white outline-none"
          style={{
            background: 'rgba(255,255,255,0.06)',
            border: '1px solid rgba(255,255,255,0.08)',
            caretColor: '#818cf8',
          }}
        />
        <button
          onClick={handleSend}
          disabled={!input.trim()}
          className="px-3 py-2 rounded-xl text-sm font-semibold transition-all duration-150 disabled:opacity-30"
          style={{
            background: 'linear-gradient(135deg, #6366f1, #7c3aed)',
            color: 'white',
          }}
        >
          ↑
        </button>
      </div>
    </div>
  );
}
