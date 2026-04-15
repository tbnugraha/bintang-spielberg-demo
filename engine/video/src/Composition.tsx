import React from 'react';
import {
  AbsoluteFill,
  Img,
  interpolate,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';

type ClickEntry = {
  step: number;
  type: 'click';
  caption: string;
  screenshotBefore: string;
  screenshotAfter: string;
  clickX: number;
  clickY: number;
};

type StaticEntry = {
  step: number;
  type: 'static';
  caption: string;
  screenshot: string;
};

type ManifestEntry = ClickEntry | StaticEntry;

export const FRAMES_CLICK = 150; // 5s at 30fps
export const FRAMES_STATIC = 90; // 3s at 30fps

const T = {
  FADE_END: 10,
  CURSOR_END: 25,
  ZOOM_IN_END: 40,
  RIPPLE_END: 55,
  HOLD_BEFORE_END: 80,
  CROSSFADE_END: 100,
  ZOOM_OUT_END: 130,
  TOTAL: 150,
};

const ZOOM_SCALE = 1.5;

function easeInOut(t: number): number {
  return t * t * (3 - 2 * t);
}

function easedInterpolate(
  frame: number,
  [from, to]: [number, number],
  [valFrom, valTo]: [number, number]
): number {
  const raw = Math.max(0, Math.min(1, (frame - from) / (to - from)));
  return valFrom + (valTo - valFrom) * easeInOut(raw);
}

const Cursor: React.FC<{ x: number; y: number; opacity: number }> = ({ x, y, opacity }) => (
  <svg
    style={{
      position: 'absolute',
      left: x - 4,
      top: y - 2,
      width: 32,
      height: 32,
      opacity,
      filter: 'drop-shadow(1px 2px 3px rgba(0,0,0,0.5))',
      pointerEvents: 'none',
    }}
    viewBox="0 0 24 24"
    fill="white"
    stroke="black"
    strokeWidth="1"
  >
    <path d="M4 2L4 18L8 14L11 20L13.5 19L10.5 13L16 13Z" />
  </svg>
);

const Ripple: React.FC<{ x: number; y: number; frame: number; startFrame: number }> = ({
  x, y, frame, startFrame,
}) => {
  const f = frame - startFrame;
  if (f < 0 || f > 20) return null;
  const size = interpolate(f, [0, 20], [0, 72], { extrapolateRight: 'clamp' });
  const opacity = interpolate(f, [0, 20], [0.9, 0], { extrapolateRight: 'clamp' });
  return (
    <div style={{
      position: 'absolute',
      left: x - size / 2,
      top: y - size / 2,
      width: size,
      height: size,
      borderRadius: '50%',
      border: '3px solid white',
      opacity,
      boxShadow: '0 0 8px rgba(255,255,255,0.6)',
    }} />
  );
};

const ClickSlide: React.FC<{ entry: ClickEntry; frame: number }> = ({ entry, frame }) => {
  const { width, height } = useVideoConfig();
  const { clickX, clickY, screenshotBefore, screenshotAfter } = entry;

  const fadeIn = easedInterpolate(frame, [0, T.FADE_END], [0, 1]);
  const cursorX = easedInterpolate(frame, [0, T.CURSOR_END], [width / 2, clickX]);
  const cursorY = easedInterpolate(frame, [0, T.CURSOR_END], [height / 2, clickY]);
  const cursorOpacity = frame < T.ZOOM_OUT_END
    ? 1
    : easedInterpolate(frame, [T.ZOOM_OUT_END, T.ZOOM_OUT_END + 15], [1, 0]);

  const scale = (() => {
    if (frame < T.CURSOR_END) return 1;
    if (frame <= T.ZOOM_IN_END) return easedInterpolate(frame, [T.CURSOR_END, T.ZOOM_IN_END], [1, ZOOM_SCALE]);
    if (frame <= T.CROSSFADE_END) return ZOOM_SCALE;
    if (frame <= T.ZOOM_OUT_END) return easedInterpolate(frame, [T.CROSSFADE_END, T.ZOOM_OUT_END], [ZOOM_SCALE, 1]);
    return 1;
  })();

  const originX = `${(clickX / width) * 100}%`;
  const originY = `${(clickY / height) * 100}%`;
  const imgStyle: React.CSSProperties = {
    width: '100%', height: '100%',
    objectFit: 'cover', objectPosition: 'top',
    transformOrigin: `${originX} ${originY}`,
    transform: `scale(${scale})`,
  };

  const crossfadeOpacity = easedInterpolate(frame, [T.HOLD_BEFORE_END, T.CROSSFADE_END], [0, 1]);
  const captionOpacity = easedInterpolate(frame, [T.ZOOM_OUT_END, T.TOTAL], [0, 1]);
  const captionY = easedInterpolate(frame, [T.ZOOM_OUT_END, T.TOTAL], [12, 0]);

  return (
    <AbsoluteFill style={{ backgroundColor: '#000' }}>
      <AbsoluteFill style={{ opacity: fadeIn }}>
        <Img src={staticFile(screenshotBefore)} style={imgStyle} />
      </AbsoluteFill>
      <AbsoluteFill style={{ opacity: frame >= T.HOLD_BEFORE_END ? crossfadeOpacity : 0 }}>
        <Img src={staticFile(screenshotAfter)} style={imgStyle} />
      </AbsoluteFill>
      <Ripple x={clickX} y={clickY} frame={frame} startFrame={T.ZOOM_IN_END} />
      <Cursor x={cursorX} y={cursorY} opacity={cursorOpacity} />
      <div style={{
        position: 'absolute', bottom: 0, left: 0, right: 0,
        background: 'linear-gradient(to top, rgba(0,0,0,0.85) 0%, rgba(0,0,0,0) 100%)',
        padding: '48px 40px 32px',
        opacity: captionOpacity,
        transform: `translateY(${captionY}px)`,
      }}>
        <p style={{ color: '#fff', fontFamily: 'sans-serif', fontSize: 28, fontWeight: 600, margin: 0 }}>
          {entry.caption}
        </p>
      </div>
    </AbsoluteFill>
  );
};

const StaticSlide: React.FC<{ entry: StaticEntry; frame: number; index: number; total: number }> = ({
  entry, frame, index, total,
}) => {
  const fadeIn = easedInterpolate(frame, [0, 10], [0, 1]);
  const captionY = interpolate(frame, [0, 10], [20, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });

  return (
    <AbsoluteFill style={{ backgroundColor: '#000' }}>
      <AbsoluteFill style={{ opacity: fadeIn }}>
        <Img src={staticFile(entry.screenshot)}
          style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'top' }} />
      </AbsoluteFill>
      <div style={{
        position: 'absolute', top: 24, left: 24,
        backgroundColor: '#1a1a2e', color: '#fff',
        fontFamily: 'sans-serif', fontWeight: 700, fontSize: 18,
        padding: '6px 16px', borderRadius: 999, opacity: fadeIn,
      }}>
        {index + 1} / {total}
      </div>
      <div style={{
        position: 'absolute', bottom: 0, left: 0, right: 0,
        background: 'linear-gradient(to top, rgba(0,0,0,0.85) 0%, rgba(0,0,0,0) 100%)',
        padding: '48px 40px 32px',
        opacity: fadeIn,
        transform: `translateY(${captionY}px)`,
      }}>
        <p style={{ color: '#fff', fontFamily: 'sans-serif', fontSize: 28, fontWeight: 600, margin: 0 }}>
          {entry.caption}
        </p>
      </div>
    </AbsoluteFill>
  );
};

export const DemoComposition: React.FC<{ manifest: ManifestEntry[] }> = ({ manifest }) => {
  const frame = useCurrentFrame();

  let slideIndex = 0;
  let frameOffset = 0;

  for (let i = 0; i < manifest.length; i++) {
    const dur = manifest[i].type === 'click' ? FRAMES_CLICK : FRAMES_STATIC;
    if (frame < frameOffset + dur) { slideIndex = i; break; }
    frameOffset += dur;
    slideIndex = i;
  }

  const entry = manifest[slideIndex];
  const localFrame = frame - frameOffset;

  if (entry.type === 'click') {
    return <ClickSlide entry={entry} frame={localFrame} />;
  }
  return <StaticSlide entry={entry} frame={localFrame} index={slideIndex} total={manifest.length} />;
};
