import React from 'react';
import { AbsoluteFill, spring, useCurrentFrame, interpolate } from 'remotion';

const FPS = 30;
const FONT = "'Reel', 'Noto Color Emoji', sans-serif";
const sp = (fr: number, stiffness = 200, damping = 12) => spring({ frame: fr, fps: FPS, config: { stiffness, damping, mass: 0.6 } });
const rnd = (i: number) => { const x = Math.sin(i * 91.7 + 13.1) * 43758.5453; return x - Math.floor(x); };

export type CapLine = { start: number; end: number; text: string; hi: string[] };

// Word-by-word captions, 3 words a chunk, the spoken word pops and turns yellow.
export const Captions: React.FC<{ lines: CapLine[]; frame: number }> = ({ lines, frame }) => {
  const line = lines.find((l) => frame >= l.start && frame < l.end);
  if (!line) return null;
  const words = line.text.split(' ');
  const weight = words.map((w) => w.length + (/[.,!?]$/.test(w) ? 4 : 1) + (w.includes('...') ? 6 : 0));
  const total = weight.reduce((a, b) => a + b, 0);
  const span = line.end - 6 - line.start;
  const starts: number[] = []; let acc = 0;
  for (const w of weight) { starts.push(line.start + (acc / total) * span); acc += w; }
  let cur = 0; for (let i = 0; i < words.length; i++) if (frame >= starts[i]) cur = i;
  const chunk = Math.floor(cur / 3);
  const shown = words.map((w, i) => ({ w, i })).filter(({ i }) => Math.floor(i / 3) === chunk);
  return (
    <AbsoluteFill style={{ justifyContent: 'flex-end', alignItems: 'center', paddingBottom: 330 }}>
      <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', columnGap: 40, rowGap: 6, maxWidth: 980 }}>
        {shown.map(({ w, i }) => {
          const k = sp(frame - starts[i], 260, 11);
          const active = i === cur;
          const isHi = line.hi.some((h) => w.toLowerCase().replace(/[^a-z]/g, '') === h);
          return (
            <span key={i} style={{
              fontFamily: FONT, fontWeight: 800, fontSize: 98, lineHeight: 1.05, textTransform: 'uppercase',
              color: isHi ? '#ffd93b' : active ? '#ffffff' : '#f2f2f2', opacity: frame >= starts[i] ? 1 : 0,
              transform: `scale(${(frame >= starts[i] ? 0.6 + 0.4 * k : 0.6) * (active ? 1.1 : 1)}) rotate(${active ? -2 : 0}deg)`,
              WebkitTextStroke: '14px #1a0f08', paintOrder: 'stroke fill',
              textShadow: '0 10px 0 rgba(0,0,0,0.35)', display: 'inline-block',
            }}>{w}</span>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

export const HookTitle: React.FC<{ text: string; emoji: string }> = ({ text, emoji }) => {
  const frame = useCurrentFrame();
  const out = interpolate(frame, [70, 86], [1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  return (
    <AbsoluteFill style={{ alignItems: 'center', paddingTop: 210 }}>
      <div style={{ transform: `rotate(-4deg) scale(${out})`, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
        <div style={{ display: 'flex', background: '#ff3b30', padding: '6px 34px 0', borderRadius: 26, border: '9px solid #1a0f08', boxShadow: '0 16px 0 #1a0f08' }}>
          {text.split('').map((ch, i) => {
            const k = sp(frame - i * 1.2, 300, 9);
            return <span key={i} style={{ fontFamily: FONT, fontWeight: 800, fontSize: 112, color: '#fff', display: 'inline-block', whiteSpace: 'pre', transform: `translateY(${(1 - k) * -160}px) scale(${k})`, WebkitTextStroke: '6px #1a0f08', paintOrder: 'stroke fill' }}>{ch}</span>;
          })}
        </div>
        <div style={{ fontSize: 130, marginTop: 10, transform: `scale(${sp(frame - 14, 220, 8)}) rotate(${Math.sin(frame / 4) * 8}deg)`, fontFamily: FONT }}>{emoji}</div>
      </div>
    </AbsoluteFill>
  );
};

export const Counter: React.FC<{ frame: number; marks: [number, string][] }> = ({ frame, marks }) => {
  let m: [number, string] | null = null;
  for (const mk of marks) if (frame >= mk[0] && frame < mk[0] + 16) m = mk;
  if (!m) return null;
  const k = sp(frame - m[0], 320, 8);
  return (
    <AbsoluteFill style={{ alignItems: 'center', paddingTop: 300 }}>
      <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 300, color: '#ffd93b', transform: `scale(${k}) rotate(${(m[0] % 2 ? -1 : 1) * 8}deg)`, WebkitTextStroke: '16px #1a0f08', paintOrder: 'stroke fill', opacity: interpolate(frame - m[0], [10, 16], [1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }) }}>{m[1]}</div>
    </AbsoluteFill>
  );
};

export const InstaCard: React.FC<{ user: string; likes: number; caption: string }> = ({ user, likes, caption }) => {
  const frame = useCurrentFrame();
  const k = sp(frame, 180, 13);
  const heart = sp(frame - 22, 300, 7);
  return (
    <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'center', backgroundColor: `rgba(0,0,0,${0.45 * k})` }}>
      <div style={{ width: 760, background: '#fff', borderRadius: 34, border: '8px solid #1a0f08', overflow: 'hidden', transform: `translateY(${(1 - k) * 900}px) rotate(${(1 - k) * 12 - 2}deg)`, boxShadow: '0 30px 0 rgba(0,0,0,0.35)', fontFamily: FONT }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 18, padding: '22px 28px' }}>
          <div style={{ width: 70, height: 70, borderRadius: 35, background: 'linear-gradient(45deg,#feda75,#d62976,#4f5bd5)', padding: 5 }}><div style={{ width: '100%', height: '100%', borderRadius: 30, background: '#ffd23f', fontSize: 38, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>🤓</div></div>
          <div style={{ fontWeight: 800, fontSize: 40 }}>{user}</div>
        </div>
        <div style={{ height: 600, background: 'linear-gradient(135deg,#ff9a3c,#ff3c8e 50%,#7b5cff)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 260, position: 'relative' }}>
          <span style={{ transform: `rotate(${Math.sin(frame / 6) * 6}deg)` }}>🤳</span>
          <div style={{ position: 'absolute', fontSize: 240, transform: `scale(${heart * (frame > 22 ? interpolate(frame, [22, 40], [1.2, 0], { extrapolateRight: 'clamp' }) : 0)})` }}>❤️</div>
        </div>
        <div style={{ padding: '18px 28px 28px', fontSize: 40 }}>
          <div style={{ fontWeight: 800 }}>❤️ {likes} likes</div>
          <div style={{ fontWeight: 600 }}><b>{user}</b> {caption}</div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

export const Confetti: React.FC<{ frame: number }> = ({ frame }) => (
  <AbsoluteFill style={{ pointerEvents: 'none' }}>
    <svg width={1080} height={1920}>
      {[...Array(90)].map((_, i) => {
        const t = frame / FPS;
        const x = 540 + (rnd(i) - 0.5) * 300 + (rnd(i + 5) - 0.5) * 1500 * Math.min(1, t * 1.6);
        const y = 1100 - 1300 * rnd(i + 9) * Math.min(1, t * 2.2) + 900 * t * t;
        return <rect key={i} x={x} y={y} width={18} height={30} fill={['#ffd93b', '#ff3b30', '#2f7de1', '#3aa655', '#ff7ae0'][i % 5]} transform={`rotate(${frame * (8 + rnd(i) * 10) + i * 40} ${x + 9} ${y + 15})`} />;
      })}
    </svg>
  </AbsoluteFill>
);

export const SpeedLines: React.FC<{ amount: number; frame: number }> = ({ amount, frame }) => {
  if (amount < 0.15) return null;
  return (
    <AbsoluteFill>
      <svg width={1080} height={1920}>
        {[...Array(28)].map((_, i) => {
          const a = rnd(i + frame) * Math.PI * 2;
          const r1 = 520 + rnd(i * 3 + frame) * 200;
          return <line key={i} x1={540 + Math.cos(a) * r1} y1={960 + Math.sin(a) * r1 * 1.6} x2={540 + Math.cos(a) * 1400} y2={960 + Math.sin(a) * 2200} stroke="#fff" strokeWidth={4 + rnd(i) * 8} opacity={amount * 0.55} />;
        })}
      </svg>
    </AbsoluteFill>
  );
};

export const Vignette: React.FC = () => (
  <AbsoluteFill style={{ background: 'radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 55%, rgba(20,10,0,0.42) 100%)' }} />
);

export const DustPuff: React.FC<{ x: number; y: number; start: number; frame: number }> = ({ x, y, start, frame }) => {
  const t = (frame - start) / FPS;
  if (t < 0 || t > 0.9) return null;
  return (
    <g>
      {[...Array(9)].map((_, i) => {
        const dir = i % 2 ? 1 : -1;
        const dx = dir * (60 + i * 30) * Math.sqrt(t * 2), dy = -60 * Math.sqrt(t) - i * 6;
        return <circle key={i} cx={x + dx} cy={y + dy} r={40 + i * 6 + t * 80} fill="#e8dcc8" stroke="#2a1a12" strokeWidth={5} opacity={1 - t / 0.9} />;
      })}
    </g>
  );
};

export const ThoughtBubble: React.FC<{ x: number; y: number; frame: number }> = ({ x, y, frame }) => {
  const k = sp(frame, 200, 10);
  const items = ['🍛', '🍗', '🍰'];
  return (
    <g transform={`translate(${x} ${y}) scale(${k})`}>
      <circle cx={-110} cy={190} r={16} fill="#fff" stroke="#2a1a12" strokeWidth={6} />
      <circle cx={-70} cy={140} r={26} fill="#fff" stroke="#2a1a12" strokeWidth={6} />
      <ellipse cx={60} cy={0} rx={200} ry={130} fill="#fff" stroke="#2a1a12" strokeWidth={8} />
      {items.map((e, i) => <text key={i} x={-60 + i * 120} y={40 + Math.sin(frame / 5 + i) * 10} fontSize={100} textAnchor="middle" style={{ fontFamily: FONT }}>{e}</text>)}
    </g>
  );
};
