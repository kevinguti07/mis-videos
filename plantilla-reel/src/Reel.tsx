import React from "react";
import { loadFont } from "@remotion/fonts";
import { Video } from "@remotion/media";
import { AbsoluteFill, Easing, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";

const SANS = "Poppins", SERIF = "Playfair Display", TEAL = "#1FF2D3";
loadFont({ family: SANS, url: staticFile("fonts/poppins-latin-800-normal.woff2"), weight: "800" });
loadFont({ family: SERIF, url: staticFile("fonts/playfair-display-latin-800-italic.woff2"), weight: "800", style: "italic" });
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const SHADOW = "0 0 3px rgba(0,0,0,.8), 0 2px 4px rgba(0,0,0,.6), 0 4px 10px rgba(0,0,0,.75), 0 0 34px rgba(0,0,0,.6)";
const FLASH: Record<string, string> = {
  calido: "linear-gradient(120deg,#fff3c9,#ffb45e 60%,#ff7a4a)",
  turquesa: "linear-gradient(120deg,#e8fffb,#5ff0dc 60%,#1fb9ad)",
  blanco: "#fff",
};
export type Edl = {
  total: number;
  shots: { from_: number; dur: number; src: number; z0: number; z1: number; ox: number; oy: number; flash: string | null; speed: number; hook: boolean }[];
  caps: { from_: number; to: number; words: { at: number; text: string; size: number; accent: boolean }[] }[];
  lists: { items: string[]; at: number[]; end: number }[];
  gancho: { linea1: string; linea2: string; hasta: number };
  cierre: { linea1: string; linea2: string; contacto: string; desde: number };
};
type Shot = Edl["shots"][number];

const Plano: React.FC<{ s: Shot }> = ({ s }) => {
  const f = useCurrentFrame();
  const drift = interpolate(f, [0, s.dur], [s.z0, s.z1], { ...clamp, easing: Easing.out(Easing.quad) });
  const punch = s.from_ === 0 ? 1 : interpolate(f, [0, 7], [1.05, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  const blur = s.from_ === 0 ? 0 : interpolate(f, [0, 4], [s.hook ? 10 : 5, 0], clamp);
  return (
    <AbsoluteFill style={{ overflow: "hidden", backgroundColor: "black" }}>
      <Video muted src={staticFile("base.mp4")} trimBefore={s.src} playbackRate={s.speed}
        style={{ width: "100%", height: "100%", objectFit: "cover", scale: String(drift * punch), transformOrigin: `${s.ox}% ${s.oy}%`, filter: blur > 0.1 ? `blur(${blur}px)` : undefined }} />
      {s.flash ? <AbsoluteFill style={{ background: FLASH[s.flash], mixBlendMode: "screen", opacity: interpolate(f, [0, 9], [0.95, 0], clamp) }} /> : null}
    </AbsoluteFill>
  );
};

const Palabra: React.FC<{ text: string; size: number; accent: boolean; at: number; first: boolean }> = ({ text, size, accent, at, first }) => {
  const f = useCurrentFrame() - at;
  const { fps } = useVideoConfig();
  const p = spring({ frame: f, fps, config: { damping: 15, stiffness: 210, mass: 0.6 } });
  const fit = Math.min(size, 890 / (text.length * (accent ? 0.5 : 0.63)));
  const caps = text === text.toUpperCase();
  const line = interpolate(f, [5, 14], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  return (
    <div style={{ position: "relative", opacity: f < 0 ? 0 : interpolate(f, [0, 4], [0, 1], clamp), filter: f < 6 ? `blur(${interpolate(f, [0, 6], [14, 0], clamp)}px)` : undefined, translate: `0 ${(1 - p) * 34}px`, scale: String(0.86 + 0.14 * p), marginTop: first ? 0 : accent ? -fit * 0.2 : -fit * 0.08, zIndex: accent ? 2 : 1,
      fontFamily: accent ? SERIF : SANS, fontStyle: accent ? "italic" : "normal", fontWeight: 800, fontSize: fit, lineHeight: 1.12, letterSpacing: accent ? 0 : "-0.025em", color: accent ? TEAL : "#fff", textShadow: SHADOW, whiteSpace: "nowrap" }}>
      {text}
      {caps ? <svg viewBox="0 0 400 16" preserveAspectRatio="none" style={{ position: "absolute", left: "4%", bottom: -fit * 0.06, width: "92%", height: 18, overflow: "visible", clipPath: `inset(-10px ${(1 - line) * 100}% -10px -10px)` }}>
        <path d="M2 11 C 110 1, 260 5, 398 8 C 270 9, 120 8, 2 15 Z" fill={TEAL} stroke={TEAL} strokeWidth={3} strokeLinejoin="round" />
      </svg> : null}
    </div>
  );
};

const Subtitulo: React.FC<{ c: Edl["caps"][number] }> = ({ c }) => (
  <AbsoluteFill style={{ top: 1130, height: 300, justifyContent: "center", alignItems: "center" }}>
    {c.words.map((w, i) => <Palabra key={i} text={w.text} size={w.size} accent={w.accent} at={w.at - c.from_} first={i === 0} />)}
  </AbsoluteFill>
);

const Lista: React.FC<{ l: Edl["lists"][number] }> = ({ l }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const [a] = l.at;
  return (
    <div style={{ position: "absolute", left: 70, top: 250, display: "flex", flexDirection: "column", gap: 18, opacity: interpolate(f, [l.end - a - 5, l.end - a], [1, 0], clamp) }}>
      {l.items.map((t, i) => {
        const p = spring({ frame: f - (l.at[i] - a), fps, config: { damping: 14, stiffness: 190, mass: 0.6 } });
        return (
          <div key={t} style={{ display: "flex", alignItems: "center", gap: 20, opacity: Math.min(1, p), translate: `${(1 - p) * -70}px 0`, background: "rgba(12,16,18,.78)", borderRadius: 24, padding: "14px 32px 14px 18px", alignSelf: "flex-start" }}>
            <svg width={56} height={56} viewBox="0 0 56 56"><circle cx={28} cy={28} r={28} fill={TEAL} /><path d="M15 29 L25 39 L42 19" fill="none" stroke="#0c1012" strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - Math.min(1, p)} /></svg>
            <span style={{ fontFamily: SANS, fontWeight: 800, fontSize: 50, color: "#fff" }}>{t}</span>
          </div>
        );
      })}
    </div>
  );
};

const Gancho: React.FC<{ g: Edl["gancho"] }> = ({ g }) => {
  const f = useCurrentFrame();
  const s = interpolate(f, [0, 78], [1, 1.07], clamp);
  return (
    <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", scale: String(s) }}>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at center, rgba(0,0,0,.5), rgba(0,0,0,.12) 65%)" }} />
      <div style={{ position: "relative", fontFamily: SANS, fontWeight: 800, fontSize: Math.min(84, 900 / (g.linea1.length * 0.58)), color: "#fff", textShadow: SHADOW, letterSpacing: "-0.025em" }}>{g.linea1}</div>
      <div style={{ position: "relative", fontFamily: SANS, fontWeight: 800, fontSize: Math.min(150, 960 / (g.linea2.length * 0.62)), lineHeight: 1, color: "#fff", textShadow: SHADOW, letterSpacing: "-0.04em" }}>{g.linea2}</div>
    </AbsoluteFill>
  );
};

const Cierre: React.FC<{ c: Edl["cierre"] }> = ({ c }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = (d: number) => spring({ frame: f - d, fps, config: { damping: 14, stiffness: 160, mass: 0.7 } });
  const pulse = f > 40 ? 1 + 0.025 * Math.sin((f - 40) / 5) : 1;
  return (
    <AbsoluteFill style={{ justifyContent: "center", alignItems: "center" }}>
      <AbsoluteFill style={{ background: "rgba(6,12,14,.5)", opacity: interpolate(f, [4, 16], [0, 1], clamp) }} />
      <div style={{ position: "relative", scale: String((0.7 + 0.3 * p(8)) * pulse), opacity: Math.min(1, p(8)), textAlign: "center" }}>
        <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 178, lineHeight: 1, color: "#fff", textShadow: SHADOW, letterSpacing: "-0.04em" }}>{c.linea1}</div>
        <div style={{ fontFamily: SERIF, fontStyle: "italic", fontWeight: 800, fontSize: 158, lineHeight: 1.1, marginTop: -14, color: TEAL, textShadow: SHADOW, opacity: Math.min(1, p(16)) }}>{c.linea2}</div>
        <svg width={620} height={30} viewBox="0 0 620 30" style={{ overflow: "visible" }}><path d="M8 18 C 180 2, 420 4, 612 14" fill="none" stroke="#fff" strokeWidth={9} strokeLinecap="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={interpolate(f, [22, 38], [1, 0], clamp)} opacity={f > 22 ? 1 : 0} /></svg>
        {c.contacto ? <div style={{ display: "inline-flex", alignItems: "center", gap: 26, marginTop: 52, padding: "24px 46px 24px 30px", borderRadius: 80, background: TEAL, boxShadow: "0 14px 44px rgba(0,0,0,.5)", scale: String(0.6 + 0.4 * p(28)), opacity: Math.max(0, Math.min(1, p(28))) }}>
          <svg width={76} height={76} viewBox="0 0 24 24" style={{ rotate: `${f > 40 && f < 70 ? 14 * Math.sin(f * 1.3) : 0}deg` }}><path fill="#0c1012" d="M6.6 10.8c1.4 2.8 3.8 5.1 6.6 6.6l2.2-2.2c.3-.3.7-.4 1-.2 1.1.4 2.3.6 3.6.6.6 0 1 .4 1 1V20c0 .6-.4 1-1 1C10.6 21 3 13.4 3 4c0-.6.4-1 1-1h3.500c.6 0 1 .4 1 1 0 1.300.2 2.500.6 3.600.1.300 0 .7-.2 1z" /></svg>
          <span style={{ fontFamily: SANS, fontWeight: 800, fontSize: 92, lineHeight: 1, color: "#0c1012", letterSpacing: "-0.01em", whiteSpace: "nowrap" }}>{c.contacto}</span>
        </div> : null}
      </div>
    </AbsoluteFill>
  );
};

export const Reel: React.FC<{ edl: Edl }> = ({ edl }) => (
  <AbsoluteFill style={{ backgroundColor: "black" }}>
    {edl.shots.map((s, i) => <Sequence key={i} from={s.from_} durationInFrames={s.dur} name={`Plano ${i + 1}`}><Plano s={s} /></Sequence>)}
    <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 45%, transparent 55%, rgba(0,0,0,.36))" }} />
    <Sequence durationInFrames={edl.gancho.hasta} name="Gancho"><Gancho g={edl.gancho} /></Sequence>
    {edl.caps.map((c, i) => <Sequence key={i} from={c.from_} durationInFrames={c.to - c.from_} name={`Subtítulo ${i + 1}`}><Subtitulo c={c} /></Sequence>)}
    {edl.lists.map((l, i) => <Sequence key={i} from={l.at[0]} durationInFrames={l.end - l.at[0]} name={`Lista ${i + 1}`}><Lista l={l} /></Sequence>)}
    <Sequence from={edl.cierre.desde} name="Cierre"><Cierre c={edl.cierre} /></Sequence>
  </AbsoluteFill>
);
