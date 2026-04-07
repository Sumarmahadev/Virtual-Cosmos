import { useState } from 'react';

export default function NameScreen({ onJoin }) {
  const [name, setName] = useState('');

  const handleJoin = () => {
    const trimmed = name.trim();
    if (!trimmed) return;
    onJoin(trimmed);
  };

  return (
    <div className="w-full h-full flex items-center justify-center relative overflow-hidden">
      
      <div className="absolute inset-0 bg-[#0a0a14]">
        {Array.from({ length: 60 }).map((_, i) => (
          <div
            key={i}
            className="absolute rounded-full bg-white"
            style={{
              width: Math.random() * 2 + 1 + 'px',
              height: Math.random() * 2 + 1 + 'px',
              top: Math.random() * 100 + '%',
              left: Math.random() * 100 + '%',
              opacity: Math.random() * 0.6 + 0.1,
              animation: `pulse ${2 + Math.random() * 3}s ease-in-out infinite`,
              animationDelay: Math.random() * 3 + 's',
            }}
          />
        ))}
      </div>

      {/* Subtle glow orbs */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 rounded-full bg-indigo-600/10 blur-3xl" />
      <div className="absolute bottom-1/4 right-1/4 w-80 h-80 rounded-full bg-violet-600/10 blur-3xl" />

      {/* Card */}
      <div className="relative z-10 w-full max-w-sm mx-4 animate-fade-in">
        <div
          className="rounded-3xl p-8 border border-white/10"
          style={{ background: 'rgba(15, 15, 30, 0.85)', backdropFilter: 'blur(20px)' }}
        >
        
          <div className="text-center mb-6">
            <div className="text-6xl mb-4 select-none">🌌</div>
            <h1 className="text-3xl font-bold text-white tracking-tight mb-1">
              Virtual Cosmos
            </h1>
            <p className="text-white/40 text-sm font-medium">
              Move close to others to start chatting
            </p>
          </div>

    
          <div className="mb-4">
            <input
              type="text"
              placeholder="Your name..."
              value={name}
              onChange={(e) => setName(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleJoin()}
              maxLength={20}
              autoFocus
              className="w-full rounded-xl px-4 py-3 text-center text-white text-base font-medium outline-none transition-all duration-200"
              style={{
                background: 'rgba(255,255,255,0.07)',
                border: '1.5px solid rgba(255,255,255,0.12)',
                caretColor: '#818cf8',
              }}
              onFocus={(e) => (e.target.style.borderColor = 'rgba(129,140,248,0.6)')}
              onBlur={(e) => (e.target.style.borderColor = 'rgba(255,255,255,0.12)')}
            />
          </div>

          <button
            onClick={handleJoin}
            disabled={!name.trim()}
            className="w-full py-3 rounded-xl font-semibold text-base transition-all duration-200 disabled:opacity-30 disabled:cursor-not-allowed"
            style={{
              background: name.trim()
                ? 'linear-gradient(135deg, #6366f1, #8b5cf6)'
                : 'rgba(255,255,255,0.1)',
              color: 'white',
              boxShadow: name.trim() ? '0 4px 24px rgba(99,102,241,0.4)' : 'none',
            }}
          >
            Enter Cosmos →
          </button>

          {/* Hint */}
          <p className="text-center text-white/20 text-xs mt-4 font-mono">
            WASD · Arrow Keys to move
          </p>
        </div>
      </div>
    </div>
  );
}
