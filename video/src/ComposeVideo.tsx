import React from "react";
import { Audio } from "@remotion/media";
import { loadFont } from "@remotion/google-fonts/Archivo";
import { loadFont as loadMono } from "@remotion/google-fonts/JetBrainsMono";
import { AbsoluteFill, Easing, Img, interpolate, Sequence, Series, staticFile, useCurrentFrame } from "remotion";
import timelines from "./data/timeline.json";

type Lang = "fr" | "en";
type SceneProps = { readonly lang: Lang; readonly at: readonly number[] };

const { fontFamily } = loadFont("normal", { weights: ["500", "700", "800"], subsets: ["latin"] });
const mono = loadMono("normal", { weights: ["400", "700"], subsets: ["latin"] }).fontFamily;

const C = { bg: "#0D1117", panel: "#161B22", line: "#30363D", dim: "#9AA4B0", text: "#E6EDF3", blue: "#58A6FF", green: "#3FB950", warn: "#E3B341" };
const EASE = Easing.bezier(0.16, 1, 0.3, 1);

const T = {
  fr: {
    can: "Linux sans Docker Desktop",
    missing: "Compose manque à wslc",
    excerpt: "compose.yaml (extrait)",
    fills: "Votre compose.yaml, sur wslc",
    issue: "Demande microsoft/WSL#40948, ouverte le 29 juin 2026",
    secs: "2,6 s",
    secsNote: "3 conteneurs, images déjà téléchargées",
    served: "Page servie par le conteneur web",
    names: "Journal du conteneur app",
    kept: "conservé",
    redo: "recréé",
    copies: "3 copies",
    yours: "Votre fichier",
    becomes: "Des commandes wslc",
    ok: ["build", "secrets, configs", "profiles", "healthcheck, depends_on", "include, extends", "scale"],
    supported: "Pris en charge",
    warned: "Signalé, pas ignoré en silence",
    needs: ["Windows 11", "Préversion des conteneurs WSL", "Python 3.9 ou plus"],
    asks: ["Un like", "Un commentaire", "Abonnez-vous"],
    next: "Code, documentation et exemples",
    thumb: ["Compose", "sans Docker", "Desktop"],
  },
  en: {
    can: "Linux, no Docker Desktop",
    missing: "wslc has no Compose",
    excerpt: "compose.yaml (excerpt)",
    fills: "Your compose.yaml, on wslc",
    issue: "In English: unrecognised command 'compose'. Request microsoft/WSL#40948, opened June 29, 2026",
    secs: "2.6 s",
    secsNote: "3 containers, images already downloaded",
    served: "Page served by the web container",
    names: "Log of the app container",
    kept: "kept",
    redo: "recreated",
    copies: "3 copies",
    yours: "Your file",
    becomes: "Plain wslc commands",
    ok: ["build", "secrets, configs", "profiles", "healthcheck, depends_on", "include, extends", "scale"],
    supported: "Supported",
    warned: "Reported, never silently dropped",
    needs: ["Windows 11", "WSL container preview", "Python 3.9 or newer"],
    asks: ["Leave a like", "Leave a comment", "Subscribe"],
    next: "Code, documentation and examples",
    thumb: ["Compose", "without Docker", "Desktop"],
  },
};

/** Progress 0..1 from a frame. */
const useRise = () => {
  const frame = useCurrentFrame();
  return (from: number, length = 20) =>
    interpolate(frame, [from, from + length], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: EASE });
};

const In: React.FC<{ at: number; style?: React.CSSProperties; children: React.ReactNode }> = ({ at, style, children }) => {
  const p = useRise()(at);
  return <div style={{ ...style, opacity: p, translate: `0px ${(1 - p) * 18}px` }}>{children}</div>;
};

const box = (left: number, top: number, width?: number): React.CSSProperties => ({ position: "absolute", left, top, width });
const label: React.CSSProperties = { fontSize: 34, fontWeight: 500, color: C.dim, lineHeight: 1.25 };
const figure = (size: number, color = C.text): React.CSSProperties => ({ fontSize: size, fontWeight: 800, letterSpacing: "-0.03em", lineHeight: 1.05, color });

/** `$ ` starts a typed command; the other lines are its output. */
type Line = { readonly at: number; readonly text: string; readonly color?: string };

const Term: React.FC<{ lines: readonly Line[]; style: React.CSSProperties; size?: number }> = ({ lines, style, size = 30 }) => {
  const frame = useCurrentFrame();
  const shownFrom = useRise()(lines[0].at - 10);
  return (
    <div style={{ ...style, opacity: shownFrom, backgroundColor: C.panel, borderRadius: 12, padding: "34px 40px", boxSizing: "border-box", fontFamily: mono, fontSize: size, lineHeight: 1.6, whiteSpace: "pre-wrap" }}>
      {lines.map((l, i) => {
        const cmd = l.text.startsWith("$ ");
        const shown = cmd ? l.text.slice(2, 2 + Math.max(0, Math.floor((frame - l.at) * 1.6))) : l.text;
        return (
          <div key={i} style={{ opacity: frame >= l.at ? 1 : 0, color: l.color ?? (cmd ? C.text : C.dim), fontWeight: cmd ? 700 : 400 }}>
            {cmd ? <span style={{ color: C.green }}>$ </span> : null}
            {shown || " "}
          </div>
        );
      })}
    </div>
  );
};

const Gap: React.FC<SceneProps> = ({ lang, at }) => {
  const t = T[lang];
  const rise = useRise();
  const solved = rise(at[2]);
  return (
    <>
      <div style={{ ...box(100, 90, 1720), height: 130 }}>
        <div style={{ ...figure(120), position: "absolute", opacity: 1 - rise(at[1]) }}>{t.can}</div>
        <div style={{ ...figure(120), position: "absolute", opacity: rise(at[1]) * (1 - solved) }}>{t.missing}</div>
        <div style={{ ...figure(120, C.blue), position: "absolute", opacity: solved }}>{t.fills}</div>
      </div>
      {/* The recording PC runs Windows in French, hence the French error in both videos. */}
      <Term
        style={{ ...box(100, 290, 1720), height: 540 }}
        size={38}
        lines={[
          { at: 10, text: "$ wslc run -d -p 8080:80 nginx:alpine" },
          { at: at[1], text: "$ wslc compose up -d" },
          { at: at[1] + 24, text: "Commande non reconnue : 'compose'", color: C.warn },
          { at: at[2], text: "$ wslc-compose up -d" },
          { at: at[2] + 30, text: "Network wslc-demo_front created", color: C.green },
          { at: at[2] + 38, text: "Creating wslc-demo-web-1 ...", color: C.green },
        ]}
      />
      <In at={at[1] + 40} style={{ ...box(100, 862, 1720), ...label, fontSize: 28 }}>{t.issue}</In>
    </>
  );
};

const YAML = `services:
  web:
    image: nginx:alpine
    ports: ["8088:80"]
    depends_on: [app]
  app:
    image: alpine:latest
    volumes: [data:/data]
    depends_on: [redis]
  redis:
    image: redis:alpine
networks: {front: }
volumes: {data: }`;

// Seconds at which each line came out of the real `up -d`.
const UP: readonly (readonly [number, string])[] = [
  [0.4, "Network wslc-demo_front created"],
  [0.68, "Volume wslc-demo_data created"],
  [0.79, "Creating wslc-demo-redis-1 ..."],
  [1.44, "a8bbdb0948c3…"],
  [1.44, "Creating wslc-demo-app-1 ..."],
  [1.94, "57b8083ec544…"],
  [1.95, "Creating wslc-demo-web-1 ..."],
  [2.57, "6b27d19a7c3b…"],
];

const Up: React.FC<SceneProps> = ({ lang, at }) => (
  <>
    <div style={{ ...box(100, 90, 780) }}>
      <div style={{ fontFamily: mono, fontSize: 28, color: C.blue, marginBottom: 20 }}>{T[lang].excerpt}</div>
      <div style={{ fontFamily: mono, fontSize: 31, lineHeight: 1.62, whiteSpace: "pre", color: C.text }}>{YAML}</div>
    </div>
    <Term
      style={{ ...box(940, 90, 880), height: 560 }}
      lines={[
        { at: at[1], text: "$ wslc-compose up -d" },
        ...UP.map(([s, text]) => ({ at: Math.round(at[1] + 16 + s * 30), text, color: text.endsWith("…") ? C.dim : C.text })),
      ]}
    />
    <In at={at[2]} style={{ ...box(940, 700, 880), display: "flex", alignItems: "center", gap: 40 }}>
      <span style={{ ...figure(170, C.green), whiteSpace: "nowrap" }}>{T[lang].secs}</span>
      <span style={label}>{T[lang].secsNote}</span>
    </In>
  </>
);

const Page: React.FC<SceneProps> = ({ lang, at }) => {
  const t = T[lang];
  return (
    <>
      <In at={0} style={box(100, 90, 1720)}>
        <div style={{ borderRadius: 12, overflow: "hidden", backgroundColor: "#fff" }}>
          <div style={{ backgroundColor: C.line, padding: "18px 30px", fontFamily: mono, fontSize: 30, color: C.text }}>http://localhost:8088</div>
          {/* Same markup as examples/demo/html/index.html, in the browser's default font. */}
          <div style={{ padding: "26px 34px 34px", color: "#000", fontFamily: "Tinos, 'Times New Roman', serif", height: 250, boxSizing: "border-box" }}>
            <div style={{ fontSize: 66, fontWeight: 700, marginBottom: 20 }}>It works!</div>
            <div style={{ fontSize: 33, lineHeight: 1.25 }}>
              This page is served by nginx running in a WSL container (wslc), bind-mounted from your project directory and orchestrated by <b>wslc-compose</b>.
            </div>
          </div>
        </div>
        <div style={{ ...label, fontSize: 28, marginTop: 16 }}>{t.served}</div>
      </In>
      <Term
        style={{ ...box(100, 530, 1720), height: 290 }}
        size={34}
        lines={[
          { at: at[1] - 6, text: "$ wslc-compose exec app cat /data/log.txt" },
          { at: at[1] + 24, text: "Tue Dec 22 11:43:50 UTC 2026 bonjour depuis wslc-compose (redis: up)", color: C.green },
          { at: at[1] + 28, text: "Tue Dec 22 11:43:55 UTC 2026 bonjour depuis wslc-compose (redis: up)", color: C.green },
        ]}
      />
      <In at={at[1]} style={{ ...box(100, 840, 1720), ...label, fontSize: 28 }}>{t.names}</In>
    </>
  );
};

const Change: React.FC<SceneProps> = ({ lang, at }) => {
  const t = T[lang];
  const rise = useRise();
  const hit = rise(at[1]);
  const scaled = rise(at[2], 26);
  const card = (name: string, top: number, state: string, color: string, copies = 0) => (
    <div style={{ ...box(100, top, 640), height: 200 }}>
      {[2, 1, 0].slice(2 - copies).map((n) => (
        <div
          key={n}
          style={{
            ...box(n * 34 * scaled, n * -20 * scaled, 560),
            height: 160,
            boxSizing: "border-box",
            padding: "26px 34px",
            borderRadius: 12,
            backgroundColor: C.panel,
            border: `3px solid ${color}`,
          }}
        >
          <div style={{ ...figure(52), fontFamily: mono }}>{name}</div>
          <div style={{ ...label, color, marginTop: 10, opacity: hit }}>{copies && scaled > 0.5 ? t.copies : state}</div>
        </div>
      ))}
    </div>
  );
  return (
    <>
      {card("redis", 110, t.kept, C.dim)}
      {card("app", 370, t.redo, C.blue, 2)}
      {card("web", 630, t.kept, C.dim)}
      <Term
        style={{ ...box(840, 110, 980), height: 680 }}
        lines={[
          { at: at[0], text: "$ APP_MESSAGE=changed wslc-compose up -d" },
          { at: at[1], text: "Container wslc-demo-redis-1 is up-to-date" },
          { at: at[1] + 6, text: "Recreating wslc-demo-app-1 ...", color: C.blue },
          { at: at[1] + 18, text: "Container wslc-demo-web-1 is up-to-date" },
          { at: at[2] - 6, text: " " },
          { at: at[2] - 6, text: "$ wslc-compose up -d --scale app=3" },
          { at: at[2] + 26, text: "Container wslc-demo-redis-1 is up-to-date" },
          { at: at[2] + 30, text: "Recreating wslc-demo-app-1 ...", color: C.blue },
          { at: at[2] + 38, text: "Creating wslc-demo-app-2 ...", color: C.blue },
          { at: at[2] + 44, text: "Creating wslc-demo-app-3 ...", color: C.blue },
          { at: at[2] + 50, text: "Container wslc-demo-web-1 is up-to-date" },
        ]}
      />
    </>
  );
};

const MAP = [
  ["networks: front", "wslc network create wslc-demo_front"],
  ["volumes: data", "wslc volume create wslc-demo_data"],
  ["image: nginx:alpine", "wslc run -d --name wslc-demo-web-1 … nginx:alpine"],
  ['ports: "8088:80"', "  -p 8088:80"],
  ["volumes: ./html:…:ro", "  -v …\\html:/usr/share/nginx/html:ro"],
  ["networks: [front]", "  --network wslc-demo_front --network-alias web"],
];

const How: React.FC<SceneProps> = ({ lang, at }) => {
  const rise = useRise();
  return (
    <>
      <div style={{ ...box(100, 90, 560), ...figure(54) }}>{T[lang].yours}</div>
      <div style={{ ...box(720, 90, 1100), ...figure(54, C.blue) }}>{T[lang].becomes}</div>
      {MAP.map(([from, to], i) => {
        const p = rise(at[0] + 50 + i * 16);
        return (
          <div key={from} style={{ ...box(100, 200 + i * 78, 1720), height: 78, borderTop: `2px solid ${C.line}`, fontFamily: mono, fontSize: 32, lineHeight: "76px", whiteSpace: "pre" }}>
            <span style={{ position: "absolute", left: 0, color: C.dim }}>{from}</span>
            <span style={{ position: "absolute", left: 620, color: C.text, opacity: p }}>{to}</span>
          </div>
        );
      })}
      <Term style={{ ...box(100, 740, 1720), height: 130 }} size={38} lines={[{ at: at[1], text: "$ wslc-compose --dry-run up -d" }]} />
    </>
  );
};

const Limits: React.FC<SceneProps> = ({ lang, at }) => {
  const t = T[lang];
  return (
    <>
      <div style={{ ...box(100, 90, 1720), ...figure(54) }}>{t.supported}</div>
      {t.ok.map((k, i) => (
        <In key={k} at={at[0] + i * 12} style={{ ...box(100 + (i % 2) * 880, 190 + Math.floor(i / 2) * 104, 820), display: "flex", alignItems: "center", gap: 26 }}>
          <svg width={48} height={48} viewBox="0 0 48 48">
            <path d="M8 25l11 11L40 13" fill="none" stroke={C.green} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          <span style={{ fontFamily: mono, fontSize: 44, color: C.text }}>{k}</span>
        </In>
      ))}
      <In at={at[1]} style={box(100, 560, 1720)}>
        <div style={{ ...figure(54, C.warn), marginBottom: 30 }}>{t.warned}</div>
      </In>
      <Term
        style={{ ...box(100, 656, 1720), height: 214 }}
        size={27}
        lines={[
          { at: at[1], text: "$ wslc-compose up -d" },
          { at: at[1] + 24, text: "warning: web: privileged mode is not supported by wslc (ignoring 'privileged')", color: C.warn },
          { at: at[1] + 28, text: "warning: web: not supported by wslc-compose (ignoring 'platform')", color: C.warn },
        ]}
      />
    </>
  );
};

const Install: React.FC<SceneProps> = ({ lang, at }) => (
  <>
    {T[lang].needs.map((n, i) => (
      <In key={n} at={at[0] + i * 34} style={{ ...box(100, 100 + i * 120, 1720), ...figure(84) }}>{n}</In>
    ))}
    <Term style={{ ...box(100, 530, 1720), height: 150 }} size={50} lines={[{ at: at[1], text: "$ pipx install wslc-compose", color: C.green }]} />
    <In at={at[1] + 40} style={{ ...box(100, 750, 1720), fontFamily: mono, fontSize: 50, color: C.blue }}>github.com/bacarndiaye/wslc-compose</In>
  </>
);

// 48 x 48 outlines: thumb up, speech bubble, bell.
const ICONS = [
  "M8 21h8v20H8z M16 21l9-15c4 0 6 3 5 7l-2 6h11c3 0 4 2 4 5l-3 13c-1 3-2 4-5 4H16",
  "M6 8h36v26H22l-10 8v-8H6z",
  "M24 6c-8 0-12 6-12 13v9l-5 7h34l-5-7v-9c0-7-4-13-12-13z M19 39a5 5 0 0 0 10 0",
];

/** The right column is where the clickable video and subscribe elements of YouTube's end screen go. */
const End: React.FC<SceneProps> = ({ lang, at }) => (
  <>
    {T[lang].asks.map((ask, i) => (
      <In key={ask} at={at[i]} style={{ ...box(100, 150 + i * 220, 860), display: "flex", alignItems: "center", gap: 44 }}>
        <svg width={120} height={120} viewBox="0 0 48 48" style={{ flexShrink: 0 }}>
          <path d={ICONS[i]} fill="none" stroke={C.blue} strokeWidth={3.4} strokeLinejoin="round" strokeLinecap="round" />
        </svg>
        <span style={figure(66)}>{ask}</span>
      </In>
    ))}
    <In at={at[0] + 20} style={box(1080, 120, 740)}>
      <div style={{ height: 416, borderRadius: 12, backgroundColor: C.panel, padding: 50, boxSizing: "border-box", display: "flex", flexDirection: "column", justifyContent: "center", gap: 26 }}>
        <div style={{ ...figure(88), whiteSpace: "nowrap" }}>wslc-compose</div>
        <div style={{ fontFamily: mono, fontSize: 29, color: C.blue }}>github.com/bacarndiaye/wslc-compose</div>
      </div>
      <div style={{ ...label, fontSize: 32, marginTop: 18 }}>{T[lang].next}</div>
    </In>
    <In at={at[2]} style={{ ...box(1080, 660, 740), display: "flex", alignItems: "center", gap: 36 }}>
      <Img src={staticFile("gaindetech.png")} style={{ width: 220, height: 220, borderRadius: "50%" }} />
      <span style={figure(66)}>Gaindetech</span>
    </In>
  </>
);

const SCENES: Record<string, React.FC<SceneProps>> = { gap: Gap, up: Up, page: Page, change: Change, how: How, limits: Limits, install: Install, end: End };

/** Splits a line in captions of similar length, each shown for its share of the characters. */
const chunks = (text: string) => {
  const target = text.length / Math.ceil(text.length / 88);
  const parts = [""];
  let seen = 0;
  for (const word of text.split(" ")) {
    // French puts a space before ":" and "%", which must not start a caption.
    if (seen + word.length / 2 > target * parts.length && !/^[:%?!]/.test(word)) parts.push("");
    parts[parts.length - 1] = `${parts[parts.length - 1]} ${word}`.trim();
    seen += word.length + 1;
  }
  return parts;
};

const Caption: React.FC<{ text: string; frames: number }> = ({ text, frames }) => {
  const frame = useCurrentFrame();
  const parts = chunks(text);
  let end = 0;
  const current = parts.find((p) => frame < (end += (p.length / parts.join("").length) * frames)) ?? parts[parts.length - 1];
  return <div style={{ ...box(100, 962, 1720), textAlign: "center", fontSize: 38, fontWeight: 500, color: C.text }}>{current}</div>;
};

const page: React.CSSProperties = { backgroundColor: C.bg, color: C.text, fontFamily };

export const frames = (lang: Lang) => timelines[lang].frames;

export const ComposeVideo: React.FC<{ readonly lang: Lang }> = ({ lang }) => (
  <AbsoluteFill style={page}>
    <Series>
      {timelines[lang].scenes.map((scene) => {
        const Scene = SCENES[scene.id];
        return (
          <Series.Sequence key={scene.id} name={scene.id} durationInFrames={scene.frames}>
            <Scene lang={lang} at={scene.lines.map((l) => l.from)} />
            {scene.lines.map((l) => (
              <Sequence key={l.audio} from={l.from} durationInFrames={l.frames} name={l.text.slice(0, 30)}>
                <Audio src={staticFile(l.audio)} />
                <Caption text={l.text} frames={l.frames} />
              </Sequence>
            ))}
          </Series.Sequence>
        );
      })}
    </Series>
  </AbsoluteFill>
);

export const Thumbnail: React.FC<{ readonly lang: Lang }> = ({ lang }) => (
  <AbsoluteFill style={page}>
    <div style={box(64, 60, 1160)}>
      {T[lang].thumb.map((l, i) => (
        <div key={l} style={figure(150, i ? C.text : C.blue)}>{l}</div>
      ))}
    </div>
    <div style={{ ...box(64, 570, 1152), backgroundColor: C.panel, borderRadius: 12, padding: "20px 34px", boxSizing: "border-box", fontFamily: mono, fontWeight: 700, fontSize: 56 }}>
      <span style={{ color: C.green }}>$ </span>wslc-compose up
    </div>
  </AbsoluteFill>
);
