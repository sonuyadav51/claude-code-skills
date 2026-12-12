import React from 'react';
import { AbsoluteFill, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig, Easing } from 'remotion';
import { C, F } from './ui';

// Extra building blocks for different looks (see references/styles.md).
// Every animation is driven by the frame number, so renders are the same every time.

const clamp = { extrapolateLeft: 'clamp' as const, extrapolateRight: 'clamp' as const };
const useP = (from: number, len: number, ease = Easing.bezier(0.33, 1, 0.68, 1)) => {
  const f = useCurrentFrame();
  return interpolate(f, [from, from + len], [0, 1], { ...clamp, easing: ease });
};

/* ---------- Diagram look: lines that draw themselves ---------- */

/** An SVG path that draws itself from `at` over `len` frames. */
export const DrawPath: React.FC<{ d: string; at?: number; len?: number; stroke?: string; width?: number; dashed?: boolean; arrow?: boolean }> = ({ d, at = 0, len = 25, stroke = C.ink, width = 6, dashed, arrow }) => {
  const p = useP(at, len);
  const id = React.useId().replace(/:/g, '');
  return (
    <>
      {arrow && (
        <defs>
          <marker id={`a${id}`} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse">
            <path d="M0 0L10 5L0 10z" fill={stroke} opacity={p > 0.95 ? 1 : 0} />
          </marker>
        </defs>
      )}
      <path d={d} fill="none" stroke={stroke} strokeWidth={width} strokeLinecap="round" strokeLinejoin="round" pathLength={1}
        strokeDasharray={dashed ? '0.02 0.02' : 1} strokeDashoffset={dashed ? 0 : 1 - p} opacity={dashed ? p : 1}
        markerEnd={arrow ? `url(#a${id})` : undefined} />
    </>
  );
};

/** A box in a diagram that pops in, with an optional icon dot. */
export const Node: React.FC<{ x: number; y: number; w?: number; h?: number; label: string; sub?: string; at?: number; bg?: string; color?: string; dot?: string }> = ({ x, y, w = 360, h = 150, label, sub, at = 0, bg = C.white, color = C.ink, dot }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = spring({ frame: f - at, fps, config: { damping: 14, mass: 0.6 } });
  return (
    <div style={{ position: 'absolute', left: x - w / 2, top: y - h / 2, width: w, height: h, transform: `scale(${s})`, opacity: s, background: bg, color, border: `5px solid ${C.ink}`, borderRadius: 22, boxShadow: `8px 8px 0 ${C.ink}`, display: 'flex', flexDirection: 'column', justifyContent: 'center', padding: '0 28px', fontFamily: F.sans }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 14, fontSize: 40, fontWeight: 800 }}>
        {dot && <span style={{ width: 26, height: 26, borderRadius: 13, background: dot, border: `3px solid ${C.ink}`, flexShrink: 0 }} />}
        {label}
      </div>
      {sub && <div style={{ fontSize: 26, opacity: 0.75, marginTop: 6 }}>{sub}</div>}
    </div>
  );
};

/** A dot that travels along a straight line, to show data or a request moving. */
export const Pulse: React.FC<{ from: [number, number]; to: [number, number]; at: number; len?: number; color?: string; size?: number }> = ({ from, to, at, len = 30, color = C.marigold, size = 30 }) => {
  const p = useP(at, len, Easing.inOut(Easing.cubic));
  const f = useCurrentFrame();
  if (f < at || f > at + len + 4) return null;
  return <div style={{ position: 'absolute', left: from[0] + (to[0] - from[0]) * p - size / 2, top: from[1] + (to[1] - from[1]) * p - size / 2, width: size, height: size, borderRadius: size, background: color, border: `4px solid ${C.ink}` }} />;
};

/* ---------- Chat look: a phone with messages ---------- */

export type ChatMsg = { from: 'user' | 'agent'; text: string; at: number; card?: { title: string; price?: string; color?: string } };

export const Phone: React.FC<{ children: React.ReactNode; width?: number; title?: string; style?: React.CSSProperties }> = ({ children, width = 520, title = 'Chat', style }) => (
  <div style={{ width, height: width * 2.05, background: C.white, border: `8px solid ${C.ink}`, borderRadius: 64, boxShadow: `14px 14px 0 ${C.ink}`, overflow: 'hidden', display: 'flex', flexDirection: 'column', fontFamily: F.sans, ...style }}>
    <div style={{ height: 40, display: 'flex', justifyContent: 'center', alignItems: 'flex-end' }}><div style={{ width: 130, height: 26, borderRadius: 13, background: C.ink }} /></div>
    <div style={{ padding: '18px 26px', borderBottom: `3px solid ${C.paperDeep}`, fontWeight: 800, fontSize: 30 }}>{title}</div>
    <div style={{ flex: 1, padding: 22, display: 'flex', flexDirection: 'column', justifyContent: 'flex-end', gap: 14, overflow: 'hidden' }}>{children}</div>
  </div>
);

/** Messages appear at their frames; the agent shows "typing" dots for 20 frames first. */
export const Chat: React.FC<{ messages: ChatMsg[]; fontSize?: number }> = ({ messages, fontSize = 27 }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  return (
    <>
      {messages.map((m, i) => {
        const typingFrom = m.from === 'agent' ? m.at - 20 : m.at;
        if (f < typingFrom) return null;
        const mine = m.from === 'user';
        const typing = m.from === 'agent' && f < m.at;
        const s = spring({ frame: f - typingFrom, fps, config: { damping: 15, mass: 0.5 } });
        return (
          <div key={i} style={{ alignSelf: mine ? 'flex-end' : 'flex-start', maxWidth: '82%', transform: `translateY(${(1 - s) * 30}px) scale(${0.9 + s * 0.1})`, opacity: s, transformOrigin: mine ? 'right bottom' : 'left bottom' }}>
            <div style={{ background: mine ? C.cobalt : C.paper, color: mine ? C.white : C.ink, borderRadius: 26, borderBottomRightRadius: mine ? 6 : 26, borderBottomLeftRadius: mine ? 26 : 6, padding: '14px 20px', fontSize, lineHeight: 1.3 }}>
              {typing ? <Dots /> : m.text}
            </div>
            {!typing && m.card && (
              <div style={{ marginTop: 10, border: `4px solid ${C.ink}`, borderRadius: 18, overflow: 'hidden', background: C.white, width: 300 }}>
                <div style={{ height: 150, background: m.card.color ?? '#C9D6E8' }} />
                <div style={{ padding: '12px 16px', display: 'flex', justifyContent: 'space-between', fontSize: 24, fontWeight: 700 }}><span>{m.card.title}</span><span>{m.card.price}</span></div>
              </div>
            )}
          </div>
        );
      })}
    </>
  );
};

const Dots: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <span style={{ display: 'inline-flex', gap: 8, padding: '6px 2px' }}>
      {[0, 1, 2].map((i) => <span key={i} style={{ width: 12, height: 12, borderRadius: 6, background: C.inkSoft, opacity: 0.35 + 0.65 * Math.max(0, Math.sin((f - i * 5) / 4)) }} />)}
    </span>
  );
};

/* ---------- Data look: charts ---------- */

/** Vertical bars that grow in a stagger. Values are drawn relative to the largest. */
export const BarChart: React.FC<{ data: { label: string; value: number; color?: string; note?: string }[]; at?: number; height?: number; width?: number }> = ({ data, at = 0, height = 520, width = 1200 }) => {
  const max = Math.max(...data.map((d) => d.value));
  return (
    <div style={{ width, height: height + 90, display: 'flex', alignItems: 'flex-end', gap: 40, fontFamily: F.sans }}>
      {data.map((d, i) => {
        const p = useP(at + i * 8, 30, Easing.out(Easing.back(1.2)));
        return (
          <div key={d.label} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'flex-end', height: '100%' }}>
            <div style={{ fontSize: 40, fontWeight: 800, opacity: p }}>{d.note ?? d.value.toLocaleString('en-US')}</div>
            <div style={{ width: '100%', height: (d.value / max) * height * p, background: d.color ?? C.cobalt, border: `5px solid ${C.ink}`, borderRadius: '16px 16px 0 0', marginTop: 10 }} />
            <div style={{ fontSize: 30, fontWeight: 600, marginTop: 14, textAlign: 'center' }}>{d.label}</div>
          </div>
        );
      })}
    </div>
  );
};

/** A line chart that draws left to right. Points are 0 to 1 values. */
export const LineChart: React.FC<{ points: number[]; at?: number; len?: number; width?: number; height?: number; color?: string }> = ({ points, at = 0, len = 45, width = 1200, height = 500, color = C.green }) => {
  const step = width / (points.length - 1);
  const d = points.map((v, i) => `${i ? 'L' : 'M'}${i * step} ${height - v * height}`).join(' ');
  return (
    <svg width={width} height={height} style={{ overflow: 'visible' }}>
      {[0.25, 0.5, 0.75, 1].map((g) => <line key={g} x1={0} x2={width} y1={height - g * height} y2={height - g * height} stroke={C.paperDeep} strokeWidth={3} />)}
      <DrawPath d={d} at={at} len={len} stroke={color} width={10} />
    </svg>
  );
};

/* ---------- Code look: code with highlights and diffs ---------- */

export const CodeBlock: React.FC<{ lines: { t: string; kind?: 'add' | 'del' | 'hl' | 'dim' }[]; at?: number; gap?: number; title?: string; fontSize?: number; width?: number }> = ({ lines, at = 0, gap = 5, title, fontSize = 32, width = 1300 }) => {
  const f = useCurrentFrame();
  const bg = { add: 'rgba(110,231,183,0.16)', del: 'rgba(248,113,113,0.16)', hl: 'rgba(252,208,122,0.18)', dim: 'transparent' };
  const fg = { add: '#6EE7B7', del: '#F87171', hl: '#FCD07A', dim: '#6B7489' };
  return (
    <div style={{ width, background: '#121826', border: `5px solid ${C.ink}`, borderRadius: 22, boxShadow: `12px 12px 0 ${C.ink}`, overflow: 'hidden', fontFamily: F.mono }}>
      {title && <div style={{ background: C.ink, color: '#8D97AB', padding: '14px 26px', fontSize: 22 }}>{title}</div>}
      <div style={{ padding: '22px 0' }}>
        {lines.map((l, i) => {
          const show = interpolate(f, [at + i * gap, at + i * gap + 6], [0, 1], clamp);
          const k = l.kind;
          return (
            <div key={i} style={{ display: 'flex', gap: 22, padding: '2px 30px', fontSize, lineHeight: 1.55, opacity: show, background: k ? bg[k] : 'transparent', color: k ? fg[k] : C.paper, whiteSpace: 'pre' }}>
              <span style={{ color: '#4B5568', width: 36, textAlign: 'right' }}>{k === 'add' ? '+' : k === 'del' ? '-' : i + 1}</span>
              <span style={{ textDecoration: k === 'del' ? 'line-through' : 'none' }}>{l.t}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
};

/* ---------- Walkthrough look: cursor, highlight ring, photo pan ---------- */

/** A cursor that glides between points [frame, x, y] and shows a click ripple at points marked click. */
export const Cursor: React.FC<{ path: [number, number, number, boolean?][] }> = ({ path }) => {
  const f = useCurrentFrame();
  const fr = path.map((p) => p[0]);
  const opt = { ...clamp, easing: Easing.inOut(Easing.cubic) };
  const x = interpolate(f, fr, path.map((p) => p[1]), opt);
  const y = interpolate(f, fr, path.map((p) => p[2]), opt);
  const click = path.find((p) => p[3] && f >= p[0] && f < p[0] + 14);
  const r = click ? interpolate(f - click[0], [0, 14], [0, 1]) : 0;
  return (
    <>
      {click && <div style={{ position: 'absolute', left: x - 40 * r, top: y - 40 * r, width: 80 * r, height: 80 * r, borderRadius: '50%', border: `5px solid ${C.marigold}`, opacity: 1 - r }} />}
      <svg width={44} height={56} viewBox="0 0 22 28" style={{ position: 'absolute', left: x, top: y, transform: `scale(${click ? 0.9 : 1})`, filter: 'drop-shadow(3px 3px 0 rgba(26,34,51,0.35))' }}>
        <path d="M1 1l0 22 6-6 4 9 4-2-4-9 8 0z" fill={C.white} stroke={C.ink} strokeWidth={2} strokeLinejoin="round" />
      </svg>
    </>
  );
};

/** A rounded rectangle that draws around something on screen. */
export const Ring: React.FC<{ x: number; y: number; w: number; h: number; at: number; color?: string }> = ({ x, y, w, h, at, color = C.marigold }) => (
  <svg style={{ position: 'absolute', left: x - 12, top: y - 12, overflow: 'visible' }} width={w + 24} height={h + 24}>
    <DrawPath d={`M${18} 6 H${w + 6} a12 12 0 0 1 12 12 V${h + 6} a12 12 0 0 1 -12 12 H18 a12 12 0 0 1 -12 -12 V18 a12 12 0 0 1 12 -12`} at={at} len={18} stroke={color} width={8} />
  </svg>
);

/** A slow push-in and drift on a photo or screenshot (the documentary "Ken Burns" move). */
export const KenBurns: React.FC<{ src: string; from?: [number, number, number]; to?: [number, number, number]; dur: number; style?: React.CSSProperties }> = ({ src, from = [1, 50, 50], to = [1.15, 50, 40], dur, style }) => {
  const f = useCurrentFrame();
  const t = interpolate(f, [0, dur], [0, 1], clamp);
  const s = from[0] + (to[0] - from[0]) * t;
  const x = from[1] + (to[1] - from[1]) * t;
  const y = from[2] + (to[2] - from[2]) * t;
  return <AbsoluteFill style={{ overflow: 'hidden', ...style }}><Img src={src.startsWith('http') ? src : staticFile(src)} style={{ width: '100%', height: '100%', objectFit: 'cover', transform: `scale(${s})`, transformOrigin: `${x}% ${y}%` }} /></AbsoluteFill>;
};

/** A name or topic label that slides in at the bottom left, documentary style. */
export const LowerThird: React.FC<{ title: string; sub?: string; at?: number; out?: number }> = ({ title, sub, at = 0, out = 9999 }) => {
  const a = useP(at, 14);
  const b = useP(out, 12);
  const v = a * (1 - b);
  return (
    <div style={{ position: 'absolute', left: 90, bottom: 110, fontFamily: F.sans, transform: `translateX(${(1 - v) * -80}px)`, opacity: v }}>
      <div style={{ background: C.marigold, color: C.ink, fontSize: 46, fontWeight: 800, padding: '12px 26px', display: 'inline-block' }}>{title}</div>
      {sub && <div style={{ background: C.ink, color: C.paper, fontSize: 30, padding: '10px 26px', marginTop: 6, display: 'table' }}>{sub}</div>}
    </div>
  );
};

/* ---------- Kinetic look: big words that hit ---------- */

/** One huge word or short phrase that slams in with overshoot. Use one per beat. */
export const Slam: React.FC<{ text: string; at?: number; size?: number; color?: string; bg?: string; rotate?: number }> = ({ text, at = 0, size = 220, color = C.ink, bg, rotate = -3 }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (f < at) return null;
  const s = spring({ frame: f - at, fps, config: { damping: 9, mass: 0.5, stiffness: 180 } });
  return (
    <div style={{ fontFamily: F.sans, fontSize: size, fontWeight: 800, letterSpacing: -size * 0.03, lineHeight: 0.95, color, background: bg, padding: bg ? '0.05em 0.25em' : 0, transform: `scale(${1.6 - s * 0.6}) rotate(${rotate * s}deg)`, opacity: Math.min(1, s * 2), textAlign: 'center' }}>{text}</div>
  );
};

/** Words that change colour one after another, like karaoke, to stress the key phrase of a voice line. */
export const Karaoke: React.FC<{ text: string; at: number; perWord?: number; size?: number; on?: string; off?: string }> = ({ text, at, perWord = 6, size = 90, on = C.ink, off = '#B5BCC8' }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ fontFamily: F.sans, fontSize: size, fontWeight: 800, letterSpacing: -2, lineHeight: 1.1, display: 'flex', flexWrap: 'wrap', columnGap: '0.25em' }}>
      {text.split(' ').map((w, i) => <span key={i} style={{ color: f >= at + i * perWord ? on : off, transition: 'none' }}>{w}</span>)}
    </div>
  );
};

/* ---------- Launch look: light sweep over a dark scene ---------- */

export const LightSweep: React.FC<{ at: number; len?: number; color?: string }> = ({ at, len = 30, color = 'rgba(240,180,60,0.35)' }) => {
  const p = useP(at, len, Easing.inOut(Easing.quad));
  if (p <= 0 || p >= 1) return null;
  return <AbsoluteFill style={{ background: `linear-gradient(105deg, transparent ${p * 140 - 40}%, ${color} ${p * 140 - 20}%, transparent ${p * 140}%)`, mixBlendMode: 'screen' }} />;
};
