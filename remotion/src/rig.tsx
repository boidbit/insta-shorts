// 2D cartoon character rig (SVG). Origin = hip centre; y grows down. All pose numbers blend smoothly.
import React from 'react';

export type EyeMode = 'normal' | 'happy' | 'spiral' | 'cross' | 'tight';
export type Prop = 'none' | 'phone' | 'dumbbell';

export type Pose = {
  x: number; y: number; rot: number; sx: number; sy: number; lean: number; headTilt: number;
  shL: number; elL: number; shR: number; elR: number;
  hipL: number; knL: number; hipR: number; knR: number;
  eyeOpen: number; pupilX: number; pupilY: number; brow: number; smile: number; mouth: number;
  blush: number; red: number; shadesUp: number; shadesOn: number;
  eye: EyeMode; prop: Prop; propHand: 'L' | 'R';
  stars: number; sweat: number; tears: number; anger: number; sparkle: number;
};

export const BASE: Pose = {
  x: 0, y: 0, rot: 0, sx: 1, sy: 1, lean: 0, headTilt: 0,
  shL: 8, elL: 6, shR: 8, elR: 6,
  hipL: 4, knL: 0, hipR: 4, knR: 0,
  eyeOpen: 1, pupilX: 0, pupilY: 0, brow: 0, smile: 0.4, mouth: 0,
  blush: 0, red: 0, shadesUp: 0, shadesOn: 0,
  eye: 'normal', prop: 'none', propHand: 'R',
  stars: 0, sweat: 0, tears: 0, anger: 0, sparkle: 0,
};

const NUM_KEYS = Object.keys(BASE).filter((k) => typeof (BASE as any)[k] === 'number') as (keyof Pose)[];

export const mixPose = (a: Pose, b: Pose, t: number): Pose => {
  const o: any = { ...(t < 0.5 ? a : b) };
  for (const k of NUM_KEYS) o[k] = (a[k] as number) + ((b[k] as number) - (a[k] as number)) * t;
  return o as Pose;
};

export type Look = {
  name: string; skin: string; skinDark: string; shirt: string; shirtDark: string; pants: string; shoe: string;
  hair: 'curly' | 'spiky'; hairColor: string; glasses: boolean; shades: boolean; moustache: boolean;
  torsoW: number; belly: number; scale: number;
};

const INK = '#2a1a12';
const SW = 7;

const Limb: React.FC<{ len1: number; len2: number; a1: number; a2: number; w: number; c1: string; c2: string; c1Len?: number; end: React.ReactNode; }> = ({ len1, len2, a1, a2, w, c1, c2, c1Len, end }) => {
  const sleeve = c1Len ?? len1;
  return (
    <g transform={`rotate(${a1})`}>
      <rect x={-w / 2} y={-w / 2} width={w} height={len1 + w} rx={w / 2} fill={c2} stroke={INK} strokeWidth={SW} />
      <g transform={`translate(0 ${len1}) rotate(${a2})`}>
        <rect x={-w / 2 + 2} y={-w / 2} width={w - 4} height={len2 + w / 2} rx={w / 2} fill={c2} stroke={INK} strokeWidth={SW} />
        <g transform={`translate(0 ${len2})`}>{end}</g>
      </g>
      {sleeve > 0 && <rect x={-w / 2 - 5} y={-w / 2 - 6} width={w + 10} height={sleeve + 8} rx={(w + 10) / 2.2} fill={c1} stroke={INK} strokeWidth={SW} />}
    </g>
  );
};

const Dumbbell = () => (
  <g transform="rotate(90)">
    <rect x={-70} y={-9} width={140} height={18} rx={6} fill="#9aa3ad" stroke={INK} strokeWidth={6} />
    {[-70, 70].map((x) => <rect key={x} x={x - 20} y={-42} width={40} height={84} rx={10} fill="#d23b3b" stroke={INK} strokeWidth={6} />)}
  </g>
);

const Phone = () => (
  <g transform="rotate(180) translate(-26 -6)">
    <rect x={0} y={0} width={52} height={92} rx={10} fill="#1f2a44" stroke={INK} strokeWidth={6} />
    <rect x={6} y={8} width={40} height={72} rx={5} fill="#7fd3ff" />
  </g>
);

const Eye: React.FC<{ p: Pose; side: number; frame: number }> = ({ p, side, frame }) => {
  const cx = side * 40;
  if (p.eye === 'happy') return <path d={`M ${cx - 20} 6 Q ${cx} -18 ${cx + 20} 6`} fill="none" stroke={INK} strokeWidth={8} strokeLinecap="round" />;
  if (p.eye === 'tight') return <path d={`M ${cx - 18 * side} -12 L ${cx + 14 * side} 0 L ${cx - 18 * side} 12`} fill="none" stroke={INK} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" />;
  if (p.eye === 'cross') return <g stroke={INK} strokeWidth={8} strokeLinecap="round"><line x1={cx - 15} y1={-15} x2={cx + 15} y2={15} /><line x1={cx + 15} y1={-15} x2={cx - 15} y2={15} /></g>;
  if (p.eye === 'spiral') {
    let d = '';
    for (let i = 0; i < 40; i++) {
      const a = i * 0.45 + frame * 0.35 * side; const r = 2 + i * 0.55;
      d += `${i ? 'L' : 'M'} ${cx + Math.cos(a) * r} ${Math.sin(a) * r} `;
    }
    return <g><ellipse cx={cx} cy={0} rx={25} ry={27} fill="#fff" stroke={INK} strokeWidth={6} /><path d={d} fill="none" stroke={INK} strokeWidth={4} /></g>;
  }
  const ry = Math.max(2, 27 * p.eyeOpen);
  return (
    <g>
      <ellipse cx={cx} cy={0} rx={24} ry={ry} fill="#fff" stroke={INK} strokeWidth={6} />
      {p.eyeOpen > 0.25 && <circle cx={cx + p.pupilX * 9} cy={p.pupilY * 9 + 2} r={Math.min(12, ry - 3)} fill={INK} />}
      {p.eyeOpen > 0.25 && <circle cx={cx + p.pupilX * 9 + 4} cy={p.pupilY * 9 - 3} r={3.5} fill="#fff" />}
    </g>
  );
};

const Mouth: React.FC<{ p: Pose }> = ({ p }) => {
  const w = 30 + p.mouth * 6;
  const corner = -p.smile * 14;
  const open = Math.max(0, p.mouth) * 46 + (p.smile > 0.6 ? 6 : 0);
  if (open < 4) return <path d={`M ${-w} ${corner} Q 0 ${p.smile * 16} ${w} ${corner}`} fill="none" stroke={INK} strokeWidth={7} strokeLinecap="round" />;
  const d = `M ${-w} ${corner} Q 0 ${p.smile * 6 - 4} ${w} ${corner} Q ${w * 0.6} ${open + p.smile * 8} 0 ${open + p.smile * 10} Q ${-w * 0.6} ${open + p.smile * 8} ${-w} ${corner} Z`;
  return (
    <g>
      <clipPath id="mclip"><path d={d} /></clipPath>
      <path d={d} fill="#6b1717" />
      <g clipPath="url(#mclip)"><ellipse cx={0} cy={open + 8} rx={w * 0.6} ry={open * 0.45} fill="#e8686b" /><rect x={-w} y={corner - 10} width={w * 2} height={11} fill="#fff" /></g>
      <path d={d} fill="none" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
    </g>
  );
};

const Hair: React.FC<{ look: Look }> = ({ look }) => {
  if (look.hair === 'curly') {
    const pts: [number, number, number][] = [];
    for (let i = 0; i < 11; i++) { const a = Math.PI * (1.05 + i * 0.09); pts.push([Math.cos(a) * 92, -10 + Math.sin(a) * 100, 30]); }
    for (let i = 0; i < 5; i++) pts.push([-60 + i * 30, -95 - (i % 2) * 12, 32]);
    return <g>{pts.map(([x, y, r], i) => <circle key={i} cx={x} cy={y} r={r} fill={look.hairColor} stroke={INK} strokeWidth={6} />)}{pts.map(([x, y, r], i) => <circle key={'f' + i} cx={x} cy={y} r={r - 6} fill={look.hairColor} />)}</g>;
  }
  let d = 'M -96 -10 ';
  const n = 7;
  for (let i = 0; i <= n; i++) { const x = -90 + (180 * i) / n; d += `L ${x - 12} ${-80 - (i % 2 ? 10 : 0)} L ${x} ${-138 - (i % 2 ? 0 : 18)} `; }
  d += 'L 96 -10 Q 0 -70 -96 -10 Z';
  return <path d={d} fill={look.hairColor} stroke={INK} strokeWidth={6} strokeLinejoin="round" />;
};

const Star: React.FC<{ x: number; y: number; s: number }> = ({ x, y, s }) => {
  let d = '';
  for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + (i * Math.PI) / 5; const r = i % 2 ? 9 : 22; d += `${i ? 'L' : 'M'} ${Math.cos(a) * r} ${Math.sin(a) * r} `; }
  return <path transform={`translate(${x} ${y}) scale(${s})`} d={d + 'Z'} fill="#ffd93b" stroke={INK} strokeWidth={4} />;
};

export const Character: React.FC<{ look: Look; p: Pose; frame: number; groundY: number; baseX: number }> = ({ look, p, frame, groundY, baseX }) => {
  const legLen = 300, torsoH = 280, headY = -torsoH - 118;
  const tw = look.torsoW;
  const breath = Math.sin(frame / 14 + baseX) * 0.012;
  const hand = (side: 'L' | 'R') => (
    <g>
      {p.prop !== 'none' && p.propHand === side && (p.prop === 'dumbbell' ? <Dumbbell /> : <Phone />)}
      <circle r={23} fill={look.skin} stroke={INK} strokeWidth={SW} />
    </g>
  );
  const shoe = <path d="M -28 -6 L 26 -6 Q 52 -4 52 14 L -28 14 Z" fill={look.shoe} stroke={INK} strokeWidth={SW} strokeLinejoin="round" />;
  const shoeL = <g transform="scale(-1 1)">{shoe}</g>;
  const torsoPath = `M ${-tw / 2} ${-torsoH} Q ${-tw / 2 - 18} ${-torsoH + 10} ${-tw / 2 - 6 - look.belly} ${-torsoH * 0.45} Q ${-tw / 2 - look.belly * 1.4} ${-30} ${-tw / 2 + 4} 12 L ${tw / 2 - 4} 12 Q ${tw / 2 + look.belly * 1.4} ${-30} ${tw / 2 + 6 + look.belly} ${-torsoH * 0.45} Q ${tw / 2 + 18} ${-torsoH + 10} ${tw / 2} ${-torsoH} Q 0 ${-torsoH - 26} ${-tw / 2} ${-torsoH} Z`;
  const shadeP = `M ${tw * 0.12} ${-torsoH + 4} Q ${tw / 2 + 14} ${-torsoH + 10} ${tw / 2 + 4 + look.belly} ${-torsoH * 0.45} Q ${tw / 2 + look.belly * 1.3} ${-30} ${tw / 2 - 6} 10 L ${tw * 0.22} 10 Q ${tw * 0.38} ${-torsoH * 0.5} ${tw * 0.12} ${-torsoH + 4} Z`;
  const sx = p.sx * (1 - breath * 0.5), sy = p.sy * (1 + breath);
  return (
    <g transform={`translate(${baseX + p.x} ${groundY - legLen * look.scale + p.y}) scale(${look.scale}) rotate(${p.rot}) translate(0 ${legLen}) scale(${sx} ${sy}) translate(0 ${-legLen})`}>
      {/* legs */}
      <g transform={`translate(${-tw * 0.22} 0) scale(-1 1)`}><Limb len1={150} len2={146} a1={-p.hipL} a2={p.knL} w={46} c1={look.pants} c2={look.pants} c1Len={0} end={shoeL} /></g>
      <g transform={`translate(${tw * 0.22} 0)`}><Limb len1={150} len2={146} a1={-p.hipR} a2={p.knR} w={46} c1={look.pants} c2={look.pants} c1Len={0} end={shoe} /></g>
      <g transform={`rotate(${p.lean})`}>
        <path d={torsoPath} fill={look.shirt} stroke={INK} strokeWidth={SW} strokeLinejoin="round" />
        <path d={shadeP} fill={look.shirtDark} opacity={0.55} />
        <path d={`M -26 ${-torsoH - 6} Q 0 ${-torsoH + 22} 26 ${-torsoH - 6}`} fill={look.skin} stroke={INK} strokeWidth={6} />
        {/* head */}
        <g transform={`translate(0 ${headY}) rotate(${p.headTilt})`}>
          <circle cx={-96} cy={8} r={20} fill={look.skin} stroke={INK} strokeWidth={SW} />
          <circle cx={96} cy={8} r={20} fill={look.skin} stroke={INK} strokeWidth={SW} />
          <ellipse cx={0} cy={0} rx={96} ry={104} fill={look.skin} stroke={INK} strokeWidth={SW} />
          <path d="M 40 -90 Q 100 -40 80 50 Q 60 95 0 104 Q 70 70 70 0 Q 66 -60 40 -90 Z" fill={look.skinDark} opacity={0.35} />
          {p.red > 0 && <ellipse cx={0} cy={6} rx={92} ry={100} fill="#ff3b3b" opacity={p.red * 0.45} />}
          <Hair look={look} />
          <g transform="translate(0 -12)">
            <Eye p={p} side={-1} frame={frame} /><Eye p={p} side={1} frame={frame} />
          </g>
          {[-1, 1].map((s) => <path key={s} d={`M ${s * 18} ${-50 + p.brow * -10 + (p.brow < 0 ? 0 : 0)} L ${s * 62} ${-56 - p.brow * 14 + (p.brow < 0 ? p.brow * -16 : 0)}`} stroke={INK} strokeWidth={11} strokeLinecap="round" transform={`translate(0 ${p.brow < 0 ? -p.brow * 6 : -p.brow * 6})`} />)}
          {look.glasses && p.shadesOn < 0.5 && <g fill="none" stroke={INK} strokeWidth={6}><circle cx={-40} cy={-12} r={36} /><circle cx={40} cy={-12} r={36} /><line x1={-4} y1={-14} x2={4} y2={-14} /></g>}
          {(look.shades || p.shadesOn > 0.5) && (
            <g transform={`translate(0 ${-12 - p.shadesUp * 70 - (look.shades ? 0 : (1 - p.shadesOn) * 300)}) rotate(${p.shadesUp * -8})`}>
              <path d="M -78 -18 L -6 -18 Q -4 26 -40 26 Q -76 26 -78 -18 Z M 78 -18 L 6 -18 Q 4 26 40 26 Q 76 26 78 -18 Z" fill="#141414" stroke={INK} strokeWidth={6} />
              <line x1={-8} y1={-14} x2={8} y2={-14} stroke={INK} strokeWidth={8} />
              <path d="M -62 -10 L -40 -10" stroke="#fff" strokeWidth={6} opacity={0.6} strokeLinecap="round" />
              <path d="M 22 -10 L 44 -10" stroke="#fff" strokeWidth={6} opacity={0.6} strokeLinecap="round" />
            </g>
          )}
          <path d="M -6 18 Q 4 36 -8 42" fill="none" stroke={INK} strokeWidth={6} strokeLinecap="round" />
          {p.blush > 0 && [-1, 1].map((s) => <ellipse key={s} cx={s * 58} cy={34} rx={20} ry={11} fill="#ff7a8a" opacity={p.blush * 0.7} />)}
          {look.moustache && <path d="M -46 62 Q -24 44 0 54 Q 24 44 46 62 Q 24 60 0 64 Q -24 60 -46 62 Z" fill={look.hairColor} stroke={INK} strokeWidth={5} />}
          <g transform="translate(0 66)"><Mouth p={p} /></g>
          {p.tears > 0 && [-1, 1].map((s) => {
            const ph = (frame % 12) / 12;
            return <g key={s} opacity={p.tears}><path d={`M ${s * 40} 10 Q ${s * 70} 60 ${s * (90 + ph * 30)} ${120 + ph * 60}`} fill="none" stroke="#5ec8ff" strokeWidth={14} strokeLinecap="round" opacity={0.85} /><circle cx={s * (100 + ph * 50)} cy={140 + ph * 80} r={9} fill="#5ec8ff" /></g>;
          })}
          {p.sweat > 0 && [0, 1].map((i) => { const ph = ((frame + i * 9) % 18) / 18; return <path key={i} opacity={p.sweat * (1 - ph)} transform={`translate(${i ? 100 : -105} ${-40 + ph * 70})`} d="M 0 -18 Q 12 0 0 10 Q -12 0 0 -18 Z" fill="#9be3ff" stroke={INK} strokeWidth={4} />; })}
          {p.anger > 0 && <g transform={`translate(66 -78) scale(${p.anger * (1 + Math.sin(frame * 0.8) * 0.12)})`} stroke="#e02424" strokeWidth={9} strokeLinecap="round" fill="none"><path d="M -18 -6 Q -6 -6 -6 -18" /><path d="M 18 -6 Q 6 -6 6 -18" /><path d="M -18 6 Q -6 6 -6 18" /><path d="M 18 6 Q 6 6 6 18" /></g>}
          {p.stars > 0 && [0, 1, 2].map((i) => { const a = frame * 0.18 + (i * Math.PI * 2) / 3; return <Star key={i} x={Math.cos(a) * 120} y={-120 + Math.sin(a) * 30} s={p.stars} />; })}
          {p.sparkle > 0 && [[-140, -60], [130, -110], [150, 40]].map(([x, y], i) => <Star key={i} x={x} y={y} s={p.sparkle * (0.6 + 0.4 * Math.abs(Math.sin(frame / 5 + i)))} />)}
        </g>
        {/* arms (in front) */}
        <g transform={`translate(${-tw / 2 + 4} ${-torsoH + 22}) scale(-1 1)`}><Limb len1={124} len2={118} a1={-p.shL} a2={-p.elL} w={36} c1={look.shirt} c2={look.skin} c1Len={64} end={<g transform="scale(-1 1)">{hand('L')}</g>} /></g>
        <g transform={`translate(${tw / 2 - 4} ${-torsoH + 22})`}><Limb len1={124} len2={118} a1={-p.shR} a2={-p.elR} w={36} c1={look.shirt} c2={look.skin} c1Len={64} end={hand('R')} /></g>
      </g>
    </g>
  );
};
