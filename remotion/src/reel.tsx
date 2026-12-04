import React, { useMemo } from 'react';
import { AbsoluteFill, Audio, Sequence, spring, staticFile, useCurrentFrame, interpolate, Easing } from 'remotion';
import { BASE, Character, Look, Pose, mixPose } from './rig';
import { BackWall, Cam, Dust, Floor, Foreground, GROUND, MidLayer, layerTf } from './gym';
import { Captions, CapLine, HookTitle, InstaCard, Counter, Confetti, SpeedLines, DustPuff, Vignette, ThoughtBubble } from './ui';
import lipsData from '../public/lips.json';

export const FPS = 30;
const f = (s: number) => Math.round(s * FPS);
const lips = lipsData as Record<string, number[]>;

export const LOOK_L: Look = { name: 'L', skin: '#e3a772', skinDark: '#b5763f', shirt: '#ffd23f', shirtDark: '#d79a00', pants: '#3d5a80', shoe: '#f4f4f4', hair: 'curly', hairColor: '#2b1a10', glasses: true, shades: false, moustache: false, torsoW: 122, belly: 0, scale: 0.95 };
export const LOOK_T: Look = { name: 'T', skin: '#c98a55', skinDark: '#94592c', shirt: '#2a2a30', shirtDark: '#000000', pants: '#8d8f96', shoe: '#e53935', hair: 'spiky', hairColor: '#161616', glasses: false, shades: true, moustache: true, torsoW: 205, belly: 24, scale: 1.08 };
const LX = 830, TX = 1330;

type PP = Partial<Pose>;
type Key = { t: number; p: PP | ((lt: number) => PP); stiff?: number };

// ---- poses
export const P: Record<string, PP> = {
  idle: {},
  flex: { shL: 92, elL: 118, shR: 92, elR: 118, eye: 'happy', smile: 1, sparkle: 1, brow: 0.5 },
  crossed: { shL: -28, elL: -112, shR: -28, elR: -112, smile: 0.6, brow: -0.2 },
  pointL: { shL: 88, elL: 4, brow: -1, anger: 1, smile: -0.4, lean: -4 },
  dizzy: { eye: 'spiral', stars: 1, sweat: 1, smile: -0.2, shL: 30, elL: 20, shR: 30, elR: 20 },
  facepalm: { shR: -36, elR: -142, headTilt: 12, smile: -0.6, brow: -0.4 },
  offer: { shL: 70, elL: -30, prop: 'dumbbell', propHand: 'L', smile: 0.9, brow: -0.8, lean: -6 },
  lift: { shL: 168, elL: 8, shR: 168, elR: 8, prop: 'dumbbell', propHand: 'R', eye: 'tight', red: 1, sweat: 1, smile: -0.7, mouth: 0.35 },
  selfie: { shR: 128, elR: -40, prop: 'phone', propHand: 'R', smile: 1, eye: 'happy', blush: 0.4, headTilt: 9 },
  collar: { shL: -14, elL: -150, shR: -14, elR: -150, smile: 0.9, brow: 0.6, headTilt: -6 },
  whisper: { shL: -22, elL: -142, lean: -10, headTilt: -12, pupilX: -1, smile: 0.3, brow: 0.6, blush: 0.5 },
  highfiveL: { shR: 158, elR: 6, eye: 'happy', smile: 1 },
  highfiveT: { shL: 158, elL: 6, smile: 1, brow: 0.6 },
  shock: { brow: 1, mouth: 0.6, smile: -0.3, shL: 40, elL: 60, shR: 40, elR: 60, shadesUp: 1 },
  cry: { eye: 'tight', tears: 1, smile: -1, mouth: 0.4, brow: 0.8 },
  smug: { smile: 0.9, brow: -0.3 },
};

// lying on the floor, head to the left (after the pushup)
const LIE: PP = { rot: -90, y: 252, shL: 80, elL: 70, shR: 20, elR: 30, hipL: 2, hipR: 2, sx: 1.06, sy: 0.92 };
const SIT: PP = { y: 236, hipL: 82, knL: 150, hipR: 82, knR: 150 };

const jacks = (lt: number): PP => {
  const n = Math.min(lt / 0.5, 3.2);
  if (lt > 1.6) return { ...P.dizzy, rot: Math.sin(lt * 7) * 6, eye: 'spiral' };
  const ph = n % 1; const up = Math.sin(ph * Math.PI);
  return { shL: 12 + 152 * up, elL: 8, shR: 12 + 152 * up, elR: 8, hipL: 4 + 22 * up, hipR: 4 + 22 * up, y: -90 * up, sy: 1 + 0.08 * up - 0.12 * (up < 0.15 ? 1 - up / 0.15 : 0), sx: 1 - 0.04 * up, smile: 0.2, brow: 0.4, mouth: 0.25, sweat: lt / 1.6 };
};

const pushup = (lt: number): PP => {
  const dip = lt < 1.2 ? (Math.sin(lt * 9) * 0.5 + 0.5) : 1;
  const shake = Math.sin(lt * 60) * (lt > 0.4 ? 3 : 0);
  const rot = -76 - dip * 7;
  if (lt > 1.35) return { ...LIE, eye: 'cross', smile: -0.4 };
  return { rot, y: 230 + dip * 8, shL: 74 + shake, elL: 60 - dip * 30, shR: -60, elR: -40, eye: 'tight', red: dip, sweat: 1, smile: -0.6, mouth: 0.2 };
};

const liftAnim = (lt: number): PP => {
  const sh = Math.sin(lt * 50) * Math.min(1, lt / 1.2) * 4;
  if (lt > 1.7) return { ...LIE, rot: 90, y: 252, eye: 'cross', prop: 'none', smile: -0.5 };
  return { ...P.lift, x: sh, rot: sh * 0.6, sy: 1 - Math.min(lt, 1.6) * 0.06, sx: 1 + Math.min(lt, 1.6) * 0.04 };
};

const L_KEYS: Key[] = [
  { t: 0, p: { ...P.flex } },
  { t: 3.0, p: { ...P.smug, pupilX: 1 } },
  { t: 5.75, p: jacks, stiff: 300 },
  { t: 7.6, p: (lt) => ({ ...P.dizzy, rot: Math.sin(lt * 3) * 7, x: Math.sin(lt * 1.5) * 20 }) },
  { t: 12.95, p: pushup, stiff: 260 },
  { t: 15.0, p: { ...LIE, ...P.cry } },
  { t: 18.4, p: { ...P.idle, smile: -0.2, brow: 0.6, pupilX: 1 } },
  { t: 20.5, p: liftAnim, stiff: 260 },
  { t: 23.1, p: { ...SIT, ...P.selfie } },
  { t: 26.9, p: { ...SIT, ...P.smug, pupilX: 1 } },
  { t: 28.2, p: { ...P.collar, shadesOn: 1 } },
  { t: 31.3, p: { ...P.smug, pupilX: 1, shadesOn: 1 } },
  { t: 33.2, p: { ...P.highfiveL, shadesOn: 1, x: 40 } },
];

const T_KEYS: Key[] = [
  { t: 0, p: { ...P.crossed, pupilX: -1 } },
  { t: 3.0, p: { ...P.crossed } },
  { t: 5.75, p: { ...P.crossed, pupilX: -1 } },
  { t: 11.6, p: { ...P.pointL } },
  { t: 13.0, p: { ...P.crossed, pupilX: -1, brow: -0.6 } },
  { t: 17.45, p: { ...P.facepalm } },
  { t: 18.55, p: { ...P.offer } },
  { t: 20.5, p: { ...P.crossed, pupilX: -1, smile: 0.9 } },
  { t: 26.95, p: { ...P.shock } },
  { t: 28.2, p: { ...P.crossed, shadesUp: 0, brow: 0.3, pupilX: -1 } },
  { t: 31.3, p: { ...P.whisper, x: -170 } },
  { t: 33.2, p: { ...P.highfiveT, x: -150 } },
];

// ---- voice lines
type VL = { id: string; who: 'L' | 'T'; at: number; dur: number; text: string; hi: string[] };
export const LINES: VL[] = [
  { id: 'a74aa951d1d040ff', who: 'L', at: 0.35, dur: 2.61, text: 'Bhai, ek mahine me body chahiye. Cousin ki shaadi hai!', hi: ['body', 'shaadi'] },
  { id: '6633b594f2e7449c', who: 'T', at: 3.25, dur: 2.33, text: 'Ho jayegi. Pehle pachaas jumping jacks.', hi: ['pachaas'] },
  { id: 'dec0cf61c9e6795c', who: 'L', at: 7.9, dur: 3.59, text: 'Bhai... teen hue... aankhon ke aage shaadi ka khana dikh raha hai.', hi: ['teen', 'khana'] },
  { id: 'ec04358664afcd83', who: 'T', at: 11.75, dur: 1.11, text: 'Uth! Ab bees pushup!', hi: ['bees'] },
  { id: '1d6229c33498d72d', who: 'L', at: 15.2, dur: 2.26, text: 'Pushup nahi ho raha bhai, main floor ko gale laga raha hoon.', hi: ['floor'] },
  { id: '28a9ba52dd46d5ec', who: 'T', at: 18.7, dur: 1.74, text: 'Aakhri kaam. Bas ye paanch kilo utha.', hi: ['paanch'] },
  { id: '9c96f8ce63481b9d', who: 'L', at: 23.3, dur: 1.14, text: 'Ruko bhai, pehle ek photo.', hi: ['photo'] },
  { id: 'bc614433e19ca762', who: 'T', at: 27.1, dur: 0.8, text: 'Tune kiya kya hai?!', hi: ['kya'] },
  { id: '8d26714770fd3dc4', who: 'L', at: 28.45, dur: 2.93, text: 'Bhai, gym me body baad me banti hai. Pehle post banti hai.', hi: ['post'] },
  { id: 'f9cd5f3ef9301fd4', who: 'T', at: 31.6, dur: 1.68, text: 'Achha sun... mujhe bhi tag kar dena.', hi: ['tag'] },
];

const SFX: [number, string, number][] = [
  [0.0, 'whoosh.ogg', 0.6], [0.3, 'pop.ogg', 0.5], [3.05, 'whoosh.ogg', 0.6],
  [5.75, 'boing.ogg', 0.35], [6.25, 'boing.ogg', 0.35], [6.75, 'boing.ogg', 0.35], [7.55, 'slide_whistle.ogg', 0.5],
  [11.6, 'whoosh.ogg', 0.5], [11.7, 'air_horn.ogg', 0.28], [14.3, 'cartoon_fall.ogg', 0.6], [14.4, 'thud.ogg', 0.8],
  [17.45, 'sad_trombone.ogg', 0.45], [18.55, 'dun_dun.ogg', 0.5], [20.6, 'heartbeat.wav', 0.6], [21.5, 'heartbeat.wav', 0.6],
  [22.2, 'thud.ogg', 0.9], [22.25, 'cartoon_fall.ogg', 0.5], [24.5, 'pop.ogg', 0.8], [24.65, 'ding.wav', 0.6],
  [27.0, 'vine_boom.ogg', 0.7], [28.2, 'whoosh.ogg', 0.6], [28.5, 'pop.ogg', 0.6], [33.35, 'slap.ogg', 0.7], [33.4, 'ta_da.ogg', 0.6], [33.7, 'laugh_track.ogg', 0.35],
];

// ---- camera
type CK = { t: number; cx: number; cy: number; z: number; rot?: number; mode: 'cut' | 'spring' | 'whip'; drift?: number; dutch?: number };
const CAM_KEYS: CK[] = [
  { t: 0, cx: 1000, cy: 1180, z: 1.0, mode: 'cut' },
  { t: 0.15, cx: 860, cy: 1060, z: 1.5, mode: 'spring', drift: 0.03 },
  { t: 3.05, cx: 1320, cy: 1040, z: 1.5, mode: 'whip', drift: 0.03 },
  { t: 5.65, cx: 1080, cy: 1170, z: 1.02, mode: 'cut', drift: 0.04 },
  { t: 7.6, cx: 840, cy: 930, z: 2.05, mode: 'whip', dutch: 5 },
  { t: 11.6, cx: 1320, cy: 960, z: 2.0, mode: 'whip', rot: 3 },
  { t: 12.95, cx: 760, cy: 1330, z: 1.45, mode: 'cut', drift: 0.03 },
  { t: 15.0, cx: 520, cy: 1430, z: 2.15, mode: 'cut', drift: 0.04 },
  { t: 17.45, cx: 1330, cy: 1050, z: 1.55, mode: 'whip' },
  { t: 18.55, cx: 1080, cy: 1150, z: 1.22, mode: 'cut', drift: 0.03 },
  { t: 20.5, cx: 840, cy: 1020, z: 1.45, mode: 'cut', drift: 0.12 },
  { t: 23.1, cx: 840, cy: 1260, z: 1.6, mode: 'cut', drift: 0.03 },
  { t: 26.95, cx: 1330, cy: 900, z: 2.3, mode: 'whip' },
  { t: 28.2, cx: 840, cy: 960, z: 1.9, mode: 'whip', drift: 0.04 },
  { t: 31.3, cx: 1060, cy: 1120, z: 1.25, mode: 'cut', drift: 0.05 },
  { t: 33.2, cx: 1060, cy: 1150, z: 1.0, mode: 'spring' },
];
const SHAKES: [number, number, number][] = [[0, 10, 0.3], [11.7, 16, 0.5], [14.4, 28, 0.6], [22.2, 30, 0.6], [27.0, 22, 0.5], [33.35, 12, 0.4]];

export const DURATION = f(35.6);

const springT = (fr: number, stiffness: number, damping = 14) => spring({ frame: fr, fps: FPS, config: { stiffness, damping, mass: 0.7 } });

const buildCams = (): Cam[] => {
  const out: Cam[] = [];
  let ki = 0; let from: Cam = { cx: 1000, cy: 1180, z: 1, rot: 0 };
  for (let fr = 0; fr < DURATION; fr++) {
    while (ki + 1 < CAM_KEYS.length && f(CAM_KEYS[ki + 1].t) <= fr) { from = out[fr - 1] ?? from; ki++; }
    const k = CAM_KEYS[ki]; const lt = fr - f(k.t);
    const drift = (k.drift ?? 0.02) * (lt / FPS);
    const target: Cam = { cx: k.cx, cy: k.cy, z: k.z + drift, rot: (k.rot ?? 0) + (k.dutch ? Math.sin(lt / 14) * k.dutch : 0) };
    let c: Cam;
    if (k.mode === 'cut' || ki === 0) c = target;
    else {
      const s = k.mode === 'whip' ? springT(lt, 320, 26) : springT(lt, 90, 18);
      c = { cx: from.cx + (target.cx - from.cx) * s, cy: from.cy + (target.cy - from.cy) * s, z: from.z + (target.z - from.z) * s, rot: from.rot + (target.rot - from.rot) * s };
    }
    for (const [t, amp, dur] of SHAKES) {
      const d = (fr - f(t)) / FPS;
      if (d >= 0 && d < dur) { const a = amp * (1 - d / dur); c = { ...c, cx: c.cx + Math.sin(fr * 2.7) * a, cy: c.cy + Math.cos(fr * 3.3) * a, rot: c.rot + Math.sin(fr * 1.9) * a * 0.04 }; }
    }
    out.push(c);
  }
  return out;
};

const evalTrack = (keys: Key[], fr: number): Pose => {
  let i = 0; while (i + 1 < keys.length && f(keys[i + 1].t) <= fr) i++;
  const at = (k: Key, frame: number): Pose => ({ ...BASE, ...(typeof k.p === 'function' ? k.p(Math.max(0, frame - f(k.t)) / FPS) : k.p) });
  const cur = at(keys[i], fr);
  if (i === 0) return cur;
  const lt = fr - f(keys[i].t);
  const s = springT(lt, keys[i].stiff ?? 170, 13);
  if (s > 0.999 && lt > 20) return cur;
  return mixPose(at(keys[i - 1], fr), cur, s);
};

const talk = (p: Pose, who: 'L' | 'T', fr: number): Pose => {
  let env = 0;
  for (const l of LINES) if (l.who === who) { const i = fr - f(l.at); const e = lips[l.id]; if (e && i >= 0 && i < e.length) env = e[i]; }
  const blinkPh = (fr + (who === 'L' ? 0 : 47)) % 97;
  const blink = blinkPh < 4 ? Math.abs(blinkPh - 2) / 2 : 1;
  return { ...p, mouth: Math.max(p.mouth, env * 0.95), headTilt: p.headTilt + env * Math.sin(fr / 3) * 3, eyeOpen: p.eyeOpen * blink, y: p.y - env * 4 };
};

export const GymReel: React.FC = () => {
  const frame = useCurrentFrame();
  const cams = useMemo(buildCams, []);
  const cam = cams[Math.min(frame, cams.length - 1)];
  const prev = cams[Math.max(0, frame - 1)];
  const vx = Math.abs(cam.cx - prev.cx) * cam.z, vy = Math.abs(cam.cy - prev.cy) * cam.z, vz = Math.abs(cam.z - prev.z) * 900;
  const isShake = SHAKES.some(([t, , d]) => frame >= f(t) && frame < f(t + d));
  const bx = isShake ? 0 : Math.min(26, vx * 0.35 + vz * 0.2), by = isShake ? 0 : Math.min(26, vy * 0.35 + vz * 0.2);
  const pL = talk(evalTrack(L_KEYS, frame), 'L', frame);
  const pT = talk(evalTrack(T_KEYS, frame), 'T', frame);
  const runnerPh = frame / 5;
  const runner = (
    <g transform={`translate(1880 ${GROUND - 62}) scale(0.3) translate(-1080 ${-GROUND})`} opacity={0.9}>
      <Character look={{ ...LOOK_T, shirt: '#2f7de1', shirtDark: '#1a4f99', hair: 'curly', shades: false, moustache: false, torsoW: 130, belly: 0, scale: 1, shoe: '#fff' }} baseX={1080} groundY={GROUND} frame={frame}
        p={{ ...BASE, y: -Math.abs(Math.sin(runnerPh)) * 26, shL: 30 * Math.sin(runnerPh), elL: 70, shR: -30 * Math.sin(runnerPh), elR: 70, hipL: 16 * Math.sin(runnerPh), hipR: -16 * Math.sin(runnerPh), knL: 30, knR: 30, smile: 0.5 }} />
    </g>
  );
  const fallFrames = [f(14.4), f(22.2)];
  return (
    <AbsoluteFill style={{ backgroundColor: '#1b1b1f' }}>
      <style>{`@font-face { font-family: 'Reel'; src: url('${staticFile('fonts/Baloo2.ttf')}'); font-weight: 400 800; }`}</style>
      <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: 'absolute' }}>
        <defs><filter id="mb" x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation={`${bx} ${by}`} /></filter></defs>
        <g filter={bx + by > 0.6 ? 'url(#mb)' : undefined}>
          <g transform={layerTf(cam, 0.55)}><BackWall frame={frame} /></g>
          <g transform={layerTf(cam, 0.8)} style={{ filter: 'blur(1.6px)' }}><MidLayer frame={frame} runner={runner} /></g>
          <g transform={layerTf(cam, 1)}>
            <Floor />
            <ellipse cx={LX + pL.x} cy={GROUND + 6} rx={pL.rot !== 0 && Math.abs(pL.rot) > 45 ? 260 : 110} ry={22} fill="#000" opacity={0.28} />
            <ellipse cx={TX + pT.x} cy={GROUND + 6} rx={140} ry={24} fill="#000" opacity={0.28} />
            <Character look={LOOK_T} p={pT} frame={frame} baseX={TX} groundY={GROUND} />
            <Character look={LOOK_L} p={pL} frame={frame} baseX={LX} groundY={GROUND} />
            {fallFrames.map((ff, i) => <DustPuff key={i} x={i ? LX + 200 : LX - 140} y={GROUND} start={ff} frame={frame} />)}
            {frame >= f(7.9) && frame < f(11.5) && <ThoughtBubble x={LX + 180} y={620} frame={frame - f(7.9)} />}
          </g>
          <g transform={layerTf(cam, 1.35)}><Foreground frame={frame} /></g>
          <g transform={layerTf(cam, 0.9)}><Dust frame={frame} /></g>
        </g>
      </svg>
      <SpeedLines amount={Math.min(1, (vx + vz) / 40)} frame={frame} />
      <Vignette />
      <Counter frame={frame} marks={[[5.8, '1'], [6.3, '2'], [6.8, '3...']].map(([t, s]) => [f(t as number), s as string])} />
      <Sequence from={0} durationInFrames={f(2.9)}><HookTitle text="GYM KA PEHLA DIN" emoji="💪😭" /></Sequence>
      <Captions lines={LINES.map((l): CapLine => ({ start: f(l.at), end: f(l.at + l.dur) + 6, text: l.text, hi: l.hi }))} frame={frame} />
      <Sequence from={f(24.6)} durationInFrames={f(2.35)}><InstaCard user="lallan_fitness" likes={3} caption="Day 1 done 💪 No pain no gain 🔥" /></Sequence>
      {frame >= f(24.5) && frame < f(24.75) && <AbsoluteFill style={{ backgroundColor: '#fff', opacity: interpolate(frame, [f(24.5), f(24.75)], [1, 0]) }} />}
      {frame >= f(33.35) && <Confetti frame={frame - f(33.35)} />}
      <Audio src={staticFile('music.wav')} volume={(fr) => (LINES.some((l) => fr >= f(l.at) - 3 && fr < f(l.at + l.dur) + 3) ? 0.09 : 0.2)} />
      {LINES.map((l) => <Sequence key={l.id} from={f(l.at)}><Audio src={staticFile(`voice/${l.id}.wav`)} volume={1.0} /></Sequence>)}
      {SFX.map(([t, n, v], i) => <Sequence key={i} from={f(t)}><Audio src={staticFile(`sfx/${n}`)} volume={v} /></Sequence>)}
    </AbsoluteFill>
  );
};

// Pose sheet for tuning (still)
export const PoseSheet: React.FC = () => {
  const names: [string, PP, Look][] = [['flex', P.flex, LOOK_L], ['crossed', P.crossed, LOOK_T], ['pointL', P.pointL, LOOK_T], ['dizzy', P.dizzy, LOOK_L], ['facepalm', P.facepalm, LOOK_T], ['offer', P.offer, LOOK_T], ['lift', P.lift, LOOK_L], ['selfie+sit', { ...SIT, ...P.selfie }, LOOK_L], ['collar', { ...P.collar, shadesOn: 1 }, LOOK_L], ['whisper', P.whisper, LOOK_T], ['pushup', pushup(0.3), LOOK_L], ['lie cry', { ...LIE, ...P.cry }, LOOK_L], ['shock', P.shock, LOOK_T], ['jack up', jacks(0.25), LOOK_L], ['highfiveL', P.highfiveL, LOOK_L], ['lift fall', liftAnim(2), LOOK_L]];
  return (
    <AbsoluteFill style={{ backgroundColor: '#eee' }}>
      <svg width={1080} height={1920} viewBox="0 0 2160 3840">
        {names.map(([n, p, look], i) => {
          const cx = 270 + (i % 4) * 540, gy = 820 + Math.floor(i / 4) * 960;
          return <g key={n}><line x1={cx - 260} y1={gy} x2={cx + 260} y2={gy} stroke="#999" strokeWidth={4} /><Character look={look} p={{ ...BASE, ...p }} frame={10} baseX={cx} groundY={gy} /><text x={cx} y={gy + 70} fontSize={48} textAnchor="middle">{n}</text></g>;
        })}
      </svg>
    </AbsoluteFill>
  );
};
