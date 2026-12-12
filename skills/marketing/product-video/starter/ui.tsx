import React from 'react';
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig, Easing } from 'remotion';

// Building blocks for product videos. See references/remotion-patterns.md.
import { loadFont as loadSans } from '@remotion/google-fonts/BricolageGrotesque';
import { loadFont as loadSerif } from '@remotion/google-fonts/Newsreader';
import { loadFont as loadMono } from '@remotion/google-fonts/JetBrainsMono';

const sans = loadSans('normal', { weights: ['400', '500', '600', '700', '800'], subsets: ['latin'] });
const serif = loadSerif('italic', { weights: ['400', '500'], subsets: ['latin'] });
const mono = loadMono('normal', { weights: ['400', '600'], subsets: ['latin'] });

// Theme: change these to the brand's colours first. Names describe the role, not the hue.
export const C = {
  paper: '#E9ECF0', // light background
  paperDeep: '#DCE0E6', // grid lines, quiet fills
  ink: '#1A2233', // text, outlines, dark background
  inkSoft: '#4A5468', // secondary text
  cobalt: '#2F45C8', // main colour
  marigold: '#F0B43C', // accent
  green: '#0E6B53', // success
  red: '#B42318', // danger
  white: '#FFFFFF',
};
export const F = { sans: sans.fontFamily, serif: serif.fontFamily, mono: mono.fontFamily };

/** 0 to 1 spring that starts at `at` frames. */
export const useIn = (at = 0, damping = 16, mass = 0.7) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  return spring({ frame: f - at, fps, config: { damping, mass } });
};

/** Linear 0 to 1 between two frames, eased. */
export const useRamp = (from: number, to: number) => {
  const f = useCurrentFrame();
  return interpolate(f, [from, to], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.bezier(0.33, 1, 0.68, 1) });
};

/** Fades a whole scene out over its last `len` frames. */
export const useOut = (end: number, len = 10) => {
  const f = useCurrentFrame();
  return interpolate(f, [end - len, end], [1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
};

export const Bg: React.FC<{ dark?: boolean; children?: React.ReactNode; grid?: boolean }> = ({ dark, children, grid = true }) => {
  const f = useCurrentFrame();
  const shift = (f * 0.25) % 48;
  return (
    <AbsoluteFill style={{ background: dark ? C.ink : C.paper, fontFamily: F.sans, color: dark ? C.paper : C.ink }}>
      {grid && (
        <AbsoluteFill
          style={{
            backgroundImage: `linear-gradient(${dark ? '#26304A' : C.paperDeep} 2px, transparent 2px), linear-gradient(90deg, ${dark ? '#26304A' : C.paperDeep} 2px, transparent 2px)`,
            backgroundSize: '48px 48px',
            backgroundPosition: `${shift}px ${shift}px`,
            opacity: 0.8,
          }}
        />
      )}
      {children}
    </AbsoluteFill>
  );
};

/** The site's card: ink outline and a hard shadow. */
export const Card: React.FC<{ style?: React.CSSProperties; children?: React.ReactNode; shadow?: number; bg?: string }> = ({ style, children, shadow = 10, bg = C.white }) => (
  <div style={{ background: bg, border: `5px solid ${C.ink}`, borderRadius: 22, boxShadow: `${shadow}px ${shadow}px 0 ${C.ink}`, ...style }}>{children}</div>
);

/** Words rise in one after another. */
export const Words: React.FC<{ text: string; at?: number; gap?: number; style?: React.CSSProperties; wordStyle?: (i: number, w: string) => React.CSSProperties | undefined }> = ({ text, at = 0, gap = 3, style, wordStyle }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', columnGap: '0.26em', ...style }}>
      {text.split(' ').map((w, i) => {
        const s = spring({ frame: f - at - i * gap, fps, config: { damping: 18, mass: 0.6 } });
        return (
          <span key={i} style={{ display: 'inline-block', overflow: 'hidden', paddingBottom: '0.08em' }}>
            <span style={{ display: 'inline-block', transform: `translateY(${(1 - s) * 110}%)`, opacity: s, ...(wordStyle?.(i, w) ?? {}) }}>{w}</span>
          </span>
        );
      })}
    </div>
  );
};

/** Counts up to a number, keeping the prefix and suffix. */
export const Counter: React.FC<{ to: number; at?: number; dur?: number; prefix?: string; suffix?: string; style?: React.CSSProperties }> = ({ to, at = 0, dur = 40, prefix = '', suffix = '', style }) => {
  const f = useCurrentFrame();
  const v = interpolate(f, [at, at + dur], [0, to], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic) });
  return <span style={{ fontVariantNumeric: 'tabular-nums', ...style }}>{prefix}{Math.round(v).toLocaleString('en-US')}{suffix}</span>;
};

/** A pill label (flat, no shadow: labels are not clickable). */
export const Tag: React.FC<{ children: React.ReactNode; bg?: string; color?: string; style?: React.CSSProperties }> = ({ children, bg = C.marigold, color = C.ink, style }) => (
  <span style={{ display: 'inline-block', background: bg, color, border: `4px solid ${C.ink}`, borderRadius: 999, padding: '8px 26px', fontWeight: 700, ...style }}>{children}</span>
);

/** A simple initials mark. Replace with <Img src={staticFile('logo.svg')} /> to use a real logo. */
export const Mark: React.FC<{ size?: number; initials?: string }> = ({ size = 120, initials = 'AB' }) => (
  <div style={{ width: size, height: size, borderRadius: size * 0.19, background: C.ink, position: 'relative', overflow: 'hidden', border: `${Math.max(3, size * 0.03)}px solid ${C.ink}` }}>
    <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: size * 0.17, background: C.marigold }} />
    <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', paddingBottom: size * 0.12, color: C.paper, fontWeight: 800, fontSize: size * 0.46, letterSpacing: -size * 0.01 }}>{initials}</div>
  </div>
);

/** A terminal window whose lines type themselves. Each line: text, start frame, optional kind. */
export type TermLine = { t: string; at: number; kind?: 'cmd' | 'out' | 'ok' | 'dim' | 'ask'; speed?: number };
export const Terminal: React.FC<{ lines: TermLine[]; title?: string; style?: React.CSSProperties; fontSize?: number }> = ({ lines, title = 'Terminal', style, fontSize = 34 }) => {
  const f = useCurrentFrame();
  const colors = { cmd: C.paper, out: '#AEB7C7', ok: '#6EE7B7', dim: '#6B7489', ask: '#FCD07A' };
  return (
    <div style={{ background: '#121826', border: `5px solid ${C.ink}`, borderRadius: 22, boxShadow: `12px 12px 0 ${C.ink}`, overflow: 'hidden', ...style }}>
      <div style={{ background: C.ink, padding: '16px 22px', display: 'flex', alignItems: 'center', gap: 12 }}>
        {[C.red, C.marigold, C.green].map((c) => <span key={c} style={{ width: 18, height: 18, borderRadius: 9, background: c }} />)}
        <span style={{ marginLeft: 16, color: '#8D97AB', fontFamily: F.mono, fontSize: 22 }}>{title}</span>
      </div>
      <div style={{ padding: '26px 34px', fontFamily: F.mono, fontSize, lineHeight: 1.5 }}>
        {lines.map((l, i) => {
          if (f < l.at) return null;
          const kind = l.kind ?? 'out';
          const typed = kind === 'cmd' || kind === 'ask';
          const n = typed ? Math.min(l.t.length, Math.floor((f - l.at) * (l.speed ?? 1.4))) : l.t.length;
          const op = typed ? 1 : interpolate(f - l.at, [0, 6], [0, 1], { extrapolateRight: 'clamp' });
          const next = lines[i + 1];
          const caret = typed && (!next || f < next.at) && Math.floor(f / 15) % 2 === 0;
          return (
            <div key={i} style={{ color: colors[kind], opacity: op, whiteSpace: 'pre-wrap' }}>
              {kind === 'cmd' && <span style={{ color: C.marigold }}>{'> '}</span>}
              {l.t.slice(0, n)}
              {caret && <span style={{ background: C.paper, color: C.paper }}>_</span>}
            </div>
          );
        })}
      </div>
    </div>
  );
};

/** Caption bar for voiced videos: shows the current line. */
export const Caption: React.FC<{ cues: { from: number; to: number; text: string }[]; bottom?: number; fontSize?: number }> = ({ cues, bottom = 60, fontSize = 40 }) => {
  const f = useCurrentFrame();
  const cue = cues.find((c) => f >= c.from && f < c.to);
  if (!cue) return null;
  const op = interpolate(f, [cue.from, cue.from + 5, cue.to - 5, cue.to], [0, 1, 1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  return (
    <div style={{ position: 'absolute', left: 0, right: 0, bottom, display: 'flex', justifyContent: 'center', opacity: op }}>
      <div style={{ fontFamily: F.sans, background: C.ink, color: C.paper, fontSize, fontWeight: 600, border: `3px solid ${C.paper}`, padding: '14px 30px', borderRadius: 16, maxWidth: '84%', textAlign: 'center', lineHeight: 1.25 }}>{cue.text}</div>
    </div>
  );
};

/** Camera: scales its children towards a point. keys: [frame, scale, x %, y %], in order. */
export const Zoom: React.FC<{ keys: [number, number, number, number][]; children: React.ReactNode }> = ({ keys, children }) => {
  const f = useCurrentFrame();
  const fr = keys.map((k) => k[0]);
  const opt = { extrapolateLeft: 'clamp' as const, extrapolateRight: 'clamp' as const, easing: Easing.inOut(Easing.cubic) };
  const s = interpolate(f, fr, keys.map((k) => k[1]), opt);
  const x = interpolate(f, fr, keys.map((k) => k[2]), opt);
  const y = interpolate(f, fr, keys.map((k) => k[3]), opt);
  return <AbsoluteFill style={{ transform: `scale(${s})`, transformOrigin: `${x}% ${y}%` }}>{children}</AbsoluteFill>;
};
