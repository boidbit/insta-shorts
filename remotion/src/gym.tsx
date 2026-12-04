// Layered gym set. World: 2160 x 1920, floor line GROUND. Layers get a parallax factor from the camera.
import React from 'react';

export const W = 2160, H = 1920, GROUND = 1560;
const INK = '#2a1a12';

export type Cam = { cx: number; cy: number; z: number; rot: number };

// Transform for a layer with parallax factor p (1 = moves with the characters).
export const layerTf = (c: Cam, p: number) => {
  const z = 1 + (c.z - 1) * p;
  const cx = W / 2 + (c.cx - W / 2) * p;
  const cy = H / 2 + (c.cy - H / 2) * p;
  return `translate(540 960) rotate(${c.rot}) scale(${z}) translate(${-cx} ${-cy})`;
};

const rnd = (i: number) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

export const BackWall: React.FC<{ frame: number }> = ({ frame }) => (
  <g>
    <defs>
      <linearGradient id="wall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#f3dfc1" /><stop offset="1" stopColor="#d9b98f" /></linearGradient>
      <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#8fd3ff" /><stop offset="1" stopColor="#ffe3a8" /></linearGradient>
      <linearGradient id="beam" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#fff6d6" stopOpacity="0.55" /><stop offset="1" stopColor="#fff6d6" stopOpacity="0" /></linearGradient>
    </defs>
    <rect x={-800} y={-400} width={W + 1600} height={GROUND + 500} fill="url(#wall)" />
    <rect x={-800} y={GROUND - 260} width={W + 1600} height={60} fill="#c0392b" />
    <text x={W / 2} y={GROUND - 216} textAnchor="middle" fontFamily="Arial Black, Arial" fontWeight={900} fontSize={42} fill="#fff" letterSpacing={18}>IRON DESI GYM · NO PAIN NO GAIN</text>
    {[-420, 260, 940, 1620, 2300].map((x, i) => (
      <g key={i}>
        <rect x={x} y={300} width={420} height={560} rx={14} fill="url(#sky)" stroke="#8a6a48" strokeWidth={22} />
        <circle cx={x + 300 + Math.sin(frame / 90 + i) * 6} cy={420} r={40} fill="#fff" opacity={0.7} />
        <line x1={x + 210} y1={300} x2={x + 210} y2={860} stroke="#8a6a48" strokeWidth={14} />
        <line x1={x} y1={580} x2={x + 420} y2={580} stroke="#8a6a48" strokeWidth={14} />
      </g>
    ))}
    {[-420, 260, 940, 1620].map((x, i) => (
      <polygon key={'b' + i} points={`${x + 40},300 ${x + 420},300 ${x + 900},${GROUND} ${x + 260},${GROUND}`} fill="url(#beam)" opacity={0.5 + 0.15 * Math.sin(frame / 40 + i)} />
    ))}
    {/* posters */}
    <g transform="translate(560 960) rotate(-3)"><rect width={220} height={300} fill="#1e2b3a" stroke={INK} strokeWidth={8} /><text x={110} y={120} textAnchor="middle" fontSize={64} fill="#ffd93b" fontFamily="Arial Black">💪</text><text x={110} y={210} textAnchor="middle" fontSize={34} fill="#fff" fontFamily="Arial Black">BEAST</text><text x={110} y={250} textAnchor="middle" fontSize={34} fill="#fff" fontFamily="Arial Black">MODE</text></g>
    <g transform="translate(1440 980) rotate(2)"><rect width={200} height={260} fill="#ffd93b" stroke={INK} strokeWidth={8} /><text x={100} y={110} textAnchor="middle" fontSize={40} fill={INK} fontFamily="Arial Black">LEG</text><text x={100} y={160} textAnchor="middle" fontSize={40} fill={INK} fontFamily="Arial Black">DAY</text><text x={100} y={215} textAnchor="middle" fontSize={44}>🦵</text></g>
    {/* clock */}
    <g transform="translate(1080 180)"><circle r={70} fill="#fff" stroke={INK} strokeWidth={10} /><line x1={0} y1={0} x2={0} y2={-44} stroke={INK} strokeWidth={8} strokeLinecap="round" transform={`rotate(${frame * 0.5})`} /><line x1={0} y1={0} x2={30} y2={0} stroke={INK} strokeWidth={8} strokeLinecap="round" /></g>
  </g>
);

const Rack: React.FC<{ x: number }> = ({ x }) => (
  <g transform={`translate(${x} ${GROUND - 330})`}>
    <rect x={0} y={0} width={560} height={26} rx={8} fill="#3b3f46" stroke={INK} strokeWidth={6} />
    <rect x={0} y={150} width={560} height={26} rx={8} fill="#3b3f46" stroke={INK} strokeWidth={6} />
    <rect x={20} y={0} width={24} height={330} fill="#2e3238" stroke={INK} strokeWidth={6} />
    <rect x={516} y={0} width={24} height={330} fill="#2e3238" stroke={INK} strokeWidth={6} />
    {[0, 1, 2, 3, 4].map((i) => (
      <g key={i}>
        {[ -26, 124 ].map((yy, r) => (
          <g key={r} transform={`translate(${80 + i * 100} ${yy})`}>
            <rect x={-30} y={-6} width={60} height={12} fill="#9aa3ad" stroke={INK} strokeWidth={4} />
            <rect x={-36} y={-24} width={18} height={48} rx={5} fill={['#d23b3b', '#2f7de1', '#f0a020', '#3aa655', '#8e44ad'][(i + r) % 5]} stroke={INK} strokeWidth={4} />
            <rect x={18} y={-24} width={18} height={48} rx={5} fill={['#d23b3b', '#2f7de1', '#f0a020', '#3aa655', '#8e44ad'][(i + r) % 5]} stroke={INK} strokeWidth={4} />
          </g>
        ))}
      </g>
    ))}
  </g>
);

const PunchBag: React.FC<{ x: number; frame: number }> = ({ x, frame }) => (
  <g transform={`translate(${x} 120) rotate(${Math.sin(frame / 22) * 5})`}>
    <line x1={0} y1={0} x2={0} y2={420} stroke="#555" strokeWidth={8} />
    <rect x={-80} y={420} width={160} height={420} rx={70} fill="#b23a2e" stroke={INK} strokeWidth={8} />
    <rect x={-80} y={520} width={160} height={30} fill="#7a241c" />
    <rect x={-80} y={700} width={160} height={30} fill="#7a241c" />
    <path d="M 40 450 Q 70 600 40 800" stroke="#fff" strokeWidth={10} opacity={0.25} fill="none" />
  </g>
);

export const MidLayer: React.FC<{ frame: number; runner: React.ReactNode }> = ({ frame, runner }) => (
  <g>
    <Rack x={-120} />
    <Rack x={1720} />
    <PunchBag x={2050} frame={frame} />
    <PunchBag x={110} frame={frame + 40} />
    {/* treadmill + runner in the back */}
    <g transform={`translate(1880 ${GROUND - 34}) scale(0.72)`}>
      <rect x={-170} y={-30} width={340} height={44} rx={16} fill="#2e3238" stroke={INK} strokeWidth={6} />
      <rect x={-150} y={-38} width={300} height={12} fill="#555" />
      {[...Array(8)].map((_, i) => <rect key={i} x={-150 + ((i * 40 + frame * 9) % 300)} y={-37} width={10} height={10} fill="#777" />)}
      <rect x={110} y={-260} width={18} height={240} fill="#2e3238" stroke={INK} strokeWidth={6} />
      <rect x={70} y={-300} width={110} height={60} rx={10} fill="#3b3f46" stroke={INK} strokeWidth={6} />
      <rect x={84} y={-290} width={82} height={36} rx={4} fill={frame % 30 < 15 ? '#4cff7a' : '#2bd45a'} />
    </g>
    {runner}
  </g>
);

export const Floor: React.FC = () => (
  <g>
    <defs><linearGradient id="floor" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#4a4f57" /><stop offset="1" stopColor="#25282d" /></linearGradient></defs>
    <rect x={-800} y={GROUND - 20} width={W + 1600} height={H - GROUND + 600} fill="url(#floor)" />
    <rect x={-800} y={GROUND - 26} width={W + 1600} height={14} fill="#6b5a45" />
    {[...Array(15)].map((_, i) => <line key={i} x1={-600 + i * 240} y1={GROUND - 12} x2={-1400 + i * 400} y2={H + 600} stroke="#1c1e22" strokeWidth={5} opacity={0.6} />)}
    {[0, 1, 2].map((i) => <line key={'h' + i} x1={-800} y1={GROUND + 60 + i * i * 70 + i * 40} x2={W + 800} y2={GROUND + 60 + i * i * 70 + i * 40} stroke="#1c1e22" strokeWidth={4} opacity={0.5} />)}
    <ellipse cx={W / 2} cy={GROUND + 120} rx={900} ry={60} fill="#fff" opacity={0.05} />
  </g>
);

export const Foreground: React.FC<{ frame: number }> = ({ frame }) => (
  <g style={{ filter: 'blur(7px)' }}>
    <g transform={`translate(-120 ${GROUND + 260})`}>
      <rect x={-60} y={0} width={180} height={200} rx={20} fill="#c0602a" stroke={INK} strokeWidth={8} />
      {[...Array(7)].map((_, i) => <ellipse key={i} cx={30 + Math.cos(i) * 60} cy={-120 + Math.sin(i * 2) * 60} rx={50} ry={120} fill={i % 2 ? '#2f8f4e' : '#3aa655'} transform={`rotate(${-40 + i * 13 + Math.sin(frame / 30 + i) * 2} 30 0)`} />)}
    </g>
    <g transform={`translate(2280 ${GROUND + 330})`}>
      <circle r={110} fill="#2e3238" stroke={INK} strokeWidth={8} />
      <path d="M -60 -100 Q 0 -200 60 -100" fill="none" stroke="#2e3238" strokeWidth={40} />
    </g>
  </g>
);

export const Dust: React.FC<{ frame: number }> = ({ frame }) => (
  <g>
    {[...Array(40)].map((_, i) => {
      const x = rnd(i) * W * 1.4 - W * 0.2 + Math.sin(frame / 50 + i) * 30;
      const y = ((rnd(i + 99) * H + frame * (0.4 + rnd(i + 7) * 0.6)) % (GROUND - 200)) + 200;
      return <circle key={i} cx={x} cy={y} r={2 + rnd(i + 3) * 4} fill="#fff6d6" opacity={0.25 + 0.35 * Math.abs(Math.sin(frame / 20 + i))} />;
    })}
  </g>
);
