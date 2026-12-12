import React from "react";
import {
  AbsoluteFill,
  Audio,
  Img,
  OffthreadVideo,
  Sequence,
  interpolate,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
  Easing,
} from "remotion";
import { loadFont as loadOswald } from "@remotion/google-fonts/Oswald";
import { loadFont as loadInter } from "@remotion/google-fonts/Inter";

const { fontFamily: OSWALD } = loadOswald("normal", { weights: ["700"] });
const { fontFamily: INTER } = loadInter("normal", { weights: ["800"] });

// History Workshop house style
const BRASS = "#E0B654";
const BRASS_DARK = "#C8962E";
const RED = "#D2452B";
const SLATE = "#14181F";
const PARCHMENT = "#EFE6D2";

export const FPS = 30;
const TEMPO = 1.07;
// voiced segments of the tightened narration (seconds, before tempo)
const RAW: [number, number][] = [
  [0, 1.964], [2.414, 4.003], [4.223, 6.313], [6.533, 7.447], [7.667, 8.957],
  [9.177, 9.784], [10.004, 10.715], [10.935, 11.533], [11.753, 12.4], [12.62, 13.583],
  [13.803, 14.394], [14.614, 15.109], [15.329, 16.692], [16.912, 17.385], [17.605, 18.176],
  [18.396, 18.889], [19.109, 22.699], [22.919, 24.399], [24.619, 28.27], [28.67, 31.651],
];
const SEG = RAW.map(([a, b]) => [a / TEMPO, b / TEMPO] as [number, number]);
const PHRASES: string[] = [
  "How did one *mosquito* destroy an *empire*?",
  "*323 BC.*",
  "Alexander the Great returns to *Babylon,*",
  "*32* years old,",
  "master of the known world.",
  "Then a *fever.*",
  "He recovers.",
  "*Fever* again.",
  "Recovers.",
  "Then it never leaves.",
  "Days later,",
  "he's dead,",
  "and his *empire* splits apart.",
  "Poison?",
  "Typhoid?",
  "Wine?",
  "In The Mosquito, historian Timothy Winegard points to *malaria,*",
  "whose fevers come in *waves.*",
  "Weeks earlier, Alexander had sailed through the *swamps* outside Babylon.",
  "So maybe one *mosquito* really did bring down an *empire.*",
];
export const TOTAL_SECONDS = 29.9;
const f = (s: number) => Math.round(s * FPS);

// ---------- background layers ----------
const Still: React.FC<{ src: string; from?: number; to?: number; dur: number; originY?: string; dim?: number }> = ({
  src, from = 1.0, to = 1.12, dur, originY = "50%", dim = 0,
}) => {
  const frame = useCurrentFrame();
  const s = interpolate(frame, [0, dur], [from, to], { extrapolateRight: "clamp", easing: Easing.inOut(Easing.quad) });
  return (
    <AbsoluteFill>
      <Img src={staticFile(src)} style={{ width: "100%", height: "100%", objectFit: "cover", transform: `scale(${s})`, transformOrigin: `50% ${originY}` }} />
      {dim > 0 && <AbsoluteFill style={{ backgroundColor: `rgba(10,12,16,${dim})` }} />}
    </AbsoluteFill>
  );
};

const Clip: React.FC<{ src: string; startFrom?: number; dim?: number; blur?: number }> = ({ src, startFrom = 0, dim = 0, blur = 0 }) => (
  <AbsoluteFill>
    <OffthreadVideo src={staticFile(src)} startFrom={startFrom} muted style={{ width: "100%", height: "100%", objectFit: "cover", filter: blur ? `blur(${blur}px)` : undefined }} />
    {dim > 0 && <AbsoluteFill style={{ backgroundColor: `rgba(10,12,16,${dim})` }} />}
  </AbsoluteFill>
);

// ---------- overlays ----------
const HookText: React.FC<{ text: string }> = ({ text }) => {
  const frame = useCurrentFrame();
  const o = interpolate(frame, [0, 6], [0, 1], { extrapolateRight: "clamp" });
  const y = interpolate(frame, [0, 8], [20, 0], { extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) });
  return (
    <AbsoluteFill style={{ alignItems: "center", top: 210 }}>
      <div style={{ opacity: o, transform: `translateY(${y}px)`, fontFamily: OSWALD, fontWeight: 700, fontSize: 104, color: "#fff", letterSpacing: "0.01em", textShadow: "0 4px 18px rgba(0,0,0,0.7)", WebkitTextStroke: "3px rgba(0,0,0,0.85)", paintOrder: "stroke fill" as any }}>
        {text}
      </div>
    </AbsoluteFill>
  );
};

// brass dimension-line label (channel signature)
const BrassLabel: React.FC<{ text: string; top: number; width?: number }> = ({ text, top, width = 520 }) => {
  const frame = useCurrentFrame();
  const draw = interpolate(frame, [0, 9], [0, 1], { extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) });
  const o = interpolate(frame, [5, 12], [0, 1], { extrapolateRight: "clamp" });
  const left = (1080 - width) / 2;
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", top: top - 14, left: left - 30, width: width + 60, height: 130, background: "radial-gradient(ellipse at center, rgba(20,24,31,0.62) 0%, rgba(20,24,31,0.35) 60%, rgba(20,24,31,0) 100%)", opacity: o }} />
      <svg width={1080} height={1920} style={{ position: "absolute" }}>
        <line x1={left} y1={top + 80} x2={left + width * draw} y2={top + 80} stroke={BRASS} strokeWidth={5} />
        <line x1={left} y1={top + 60} x2={left} y2={top + 100} stroke={BRASS} strokeWidth={5} />
        <line x1={left + width} y1={top + 60} x2={left + width} y2={top + 100} stroke={BRASS} strokeWidth={5} opacity={draw >= 1 ? 1 : 0} />
      </svg>
      <div style={{ position: "absolute", top, width: 1080, textAlign: "center", fontFamily: OSWALD, fontWeight: 700, fontSize: 70, color: BRASS, opacity: o, textShadow: "0 3px 12px rgba(0,0,0,0.85)", WebkitTextStroke: "2px rgba(0,0,0,0.6)", paintOrder: "stroke fill" as any }}>
        {text}
      </div>
    </AbsoluteFill>
  );
};

// fever chart: waves, then flat high
const FeverLine: React.FC<{ durFrames: number; top?: number }> = ({ durFrames, top = 300 }) => {
  const frame = useCurrentFrame();
  const W = 900, H = 300, x0 = 90;
  const pts: string[] = [];
  const N = 180;
  for (let i = 0; i <= N; i++) {
    const t = i / N;
    let y: number;
    if (t < 0.62) {
      const wave = (1 - Math.cos(t / 0.62 * Math.PI * 4)) / 2; // two waves
      y = 0.15 + 0.7 * wave;
    } else {
      const k = Math.min(1, (t - 0.62) / 0.08);
      y = 0.85 * k + 0.15 * (1 - k) * 0 + (1 - k) * 0.15;
      y = Math.max(y, 0.85 * k);
    }
    pts.push(`${x0 + t * W},${top + H - y * H}`);
  }
  const progress = interpolate(frame, [0, durFrames * 0.95], [0, 1], { extrapolateRight: "clamp" });
  const total = 2600;
  const o = interpolate(frame, [0, 6], [0, 1], { extrapolateRight: "clamp" });
  return (
    <AbsoluteFill style={{ opacity: o }}>
      <svg width={1080} height={1920} style={{ position: "absolute" }}>
        <rect x={60} y={top - 70} width={960} height={H + 130} rx={6} fill="rgba(20,24,31,0.78)" stroke={BRASS_DARK} strokeWidth={3} />
        <text x={90} y={top - 22} fill={PARCHMENT} fontFamily={OSWALD} fontSize={40} fontWeight={700}>ROYAL DIARY · FEVER</text>
        <line x1={x0} y1={top + H * 0.15} x2={x0 + W} y2={top + H * 0.15} stroke={RED} strokeWidth={2} strokeDasharray="10 10" opacity={0.6} />
        <polyline points={pts.join(" ")} fill="none" stroke={BRASS} strokeWidth={8} strokeLinejoin="round" strokeLinecap="round"
          strokeDasharray={total} strokeDashoffset={total * (1 - progress)} />
      </svg>
    </AbsoluteFill>
  );
};

const Suspects: React.FC<{ times: number[] }> = ({ times }) => {
  const frame = useCurrentFrame();
  const items = ["POISON?", "TYPHOID?", "WINE?"];
  return (
    <AbsoluteFill style={{ alignItems: "center", top: 330 }}>
      {items.map((t, i) => {
        const start = f(times[i]);
        const o = interpolate(frame, [start, start + 4], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
        const strike = interpolate(frame, [start + 8, start + 14], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
        return (
          <div key={t} style={{ position: "relative", opacity: o, margin: "18px 0", padding: "14px 46px", background: PARCHMENT, color: SLATE, fontFamily: OSWALD, fontWeight: 700, fontSize: 88, borderRadius: 4, boxShadow: "0 6px 20px rgba(0,0,0,0.5)", transform: `rotate(${[-2, 1.5, -1][i]}deg)` }}>
            {t}
            <div style={{ position: "absolute", left: 20, right: 20, top: "52%", height: 9, background: RED, transformOrigin: "left", transform: `scaleX(${strike})` }} />
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

const BookCard: React.FC = () => {
  const frame = useCurrentFrame();
  const o = interpolate(frame, [0, 8], [0, 1], { extrapolateRight: "clamp" });
  const m = interpolate(frame, [30, 40], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <AbsoluteFill style={{ alignItems: "center", top: 300, opacity: o }}>
      <div style={{ width: 860, padding: "40px 50px", background: PARCHMENT, color: SLATE, borderRadius: 4, boxShadow: "0 10px 30px rgba(0,0,0,0.55)", textAlign: "center" }}>
        <div style={{ fontFamily: OSWALD, fontWeight: 700, fontSize: 64, letterSpacing: "0.02em" }}>THE MOSQUITO</div>
        <div style={{ fontFamily: INTER, fontWeight: 800, fontSize: 36, marginTop: 6, opacity: 0.75 }}>Timothy C. Winegard · 2019</div>
        <div style={{ height: 4, background: BRASS_DARK, margin: "26px 40px" }} />
        <div style={{ fontFamily: OSWALD, fontWeight: 700, fontSize: 96, color: RED, opacity: m, transform: `scale(${0.9 + 0.1 * m})` }}>MALARIA?</div>
      </div>
    </AbsoluteFill>
  );
};

// phrase captions; *word* = brass
const Caption: React.FC<{ text: string }> = ({ text }) => {
  const frame = useCurrentFrame();
  const o = interpolate(frame, [0, 3], [0, 1], { extrapolateRight: "clamp" });
  const parts = text.split(/(\*[^*]+\*)/g).filter(Boolean);
  return (
    <AbsoluteFill style={{ alignItems: "center", top: 1150 }}>
      <div style={{ width: 900, textAlign: "center", opacity: o, fontFamily: INTER, fontWeight: 800, fontSize: 66, lineHeight: 1.18, color: "#fff", WebkitTextStroke: "12px #000", paintOrder: "stroke fill" as any }}>
        {parts.map((p, i) =>
          p.startsWith("*") ? <span key={i} style={{ color: BRASS }}>{p.slice(1, -1)}</span> : <span key={i}>{p}</span>
        )}
      </div>
    </AbsoluteFill>
  );
};

export const AlexanderShort: React.FC = () => {
  const { durationInFrames } = useVideoConfig();
  const S = (i: number) => SEG[i][0];
  const E = (i: number) => SEG[i][1];
  // scene boundaries (seconds)
  const b = [0, S(1) - 0.1, S(5) - 0.1, S(10) - 0.1, S(13) - 0.08, S(16) - 0.1, S(18) - 0.1, S(19) - 0.1, TOTAL_SECONDS];
  const len = (i: number) => f(b[i + 1]) - f(b[i]);
  return (
    <AbsoluteFill style={{ backgroundColor: SLATE }}>
      {/* 1 hook: bronze mosquito */}
      <Sequence from={f(b[0])} durationInFrames={len(0)}><Clip src="alex/v_c6.mp4" /></Sequence>
      {/* 2 Babylon at the peak */}
      <Sequence from={f(b[1])} durationInFrames={len(1)}><Still src="alex/D1.png" dur={len(1)} from={1.0} to={1.14} originY="58%" /></Sequence>
      {/* 3 fever */}
      <Sequence from={f(b[2])} durationInFrames={len(2)}><Still src="alex/C4.png" dur={len(2)} from={1.06} to={1.16} originY="55%" dim={0.25} /></Sequence>
      {/* 4 death */}
      <Sequence from={f(b[3])} durationInFrames={len(3)}><Still src="alex/C5.png" dur={len(3)} from={1.0} to={1.12} originY="48%" /></Sequence>
      {/* 5 suspects */}
      <Sequence from={f(b[4])} durationInFrames={len(4)}><Still src="alex/C5.png" dur={len(4)} from={1.12} to={1.15} originY="48%" dim={0.55} /></Sequence>
      {/* 6 the book: malaria */}
      <Sequence from={f(b[5])} durationInFrames={len(5)}><Clip src="alex/v_c7.mp4" dim={0.35} /></Sequence>
      {/* 7 the swamps */}
      <Sequence from={f(b[6])} durationInFrames={len(6)}><Clip src="alex/v_c3.mp4" /></Sequence>
      {/* 8 loop back to the mosquito */}
      <Sequence from={f(b[7])} durationInFrames={durationInFrames - f(b[7])}><Clip src="alex/v_c6.mp4" startFrom={f(1.2)} /></Sequence>

      {/* overlays */}
      <Sequence from={0} durationInFrames={f(S(1))}><HookText text="ONE MOSQUITO?" /></Sequence>
      <Sequence from={f(S(1))} durationInFrames={f(E(2) - S(1))}><BrassLabel text="BABYLON · 323 BC" top={250} width={620} /></Sequence>
      <Sequence from={f(S(3))} durationInFrames={f(b[2] - S(3))}><BrassLabel text="AGE 32" top={250} width={360} /></Sequence>
      <Sequence from={f(S(5))} durationInFrames={len(2)}><FeverLine durFrames={f(E(9) - S(5))} /></Sequence>
      <Sequence from={f(S(12))} durationInFrames={f(b[4] - S(12))}><BrassLabel text="EMPIRE SPLITS" top={250} width={620} /></Sequence>
      <Sequence from={f(b[4])} durationInFrames={len(4)}><Suspects times={[S(13) - b[4], S(14) - b[4], S(15) - b[4]]} /></Sequence>
      <Sequence from={f(b[5])} durationInFrames={len(5)}><BookCard /></Sequence>
      <Sequence from={f(b[7])} durationInFrames={durationInFrames - f(b[7])}><HookText text="ONE MOSQUITO." /></Sequence>

      {PHRASES.map((p, i) => {
        const start = f(SEG[i][0]);
        const end = i + 1 < SEG.length ? f(SEG[i + 1][0]) : durationInFrames;
        return (
          <Sequence key={i} from={start} durationInFrames={Math.max(1, end - start)}>
            <Caption text={p} />
          </Sequence>
        );
      })}

      <Audio src={staticFile("alex/narr_fast.wav")} />
      <Audio src={staticFile("alex/music.mp3")} volume={(fr) => interpolate(fr, [0, 10, durationInFrames - 20, durationInFrames], [0, 0.16, 0.16, 0], { extrapolateRight: "clamp" })} />
    </AbsoluteFill>
  );
};
