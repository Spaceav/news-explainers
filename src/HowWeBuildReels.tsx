import React from 'react';
import {
  AbsoluteFill,
  Easing,
  Sequence,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';

const FONT_SANS =
  'system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
const FONT_MONO =
  '"SF Mono", "JetBrains Mono", "Fira Code", Menlo, Consolas, monospace';

const COLORS = {
  bg: '#050816',
  card: 'rgba(15, 23, 42, 0.82)',
  cardSolid: '#0B1120',
  border: 'rgba(148, 163, 184, 0.22)',
  text: '#F8FAFC',
  muted: '#94A3B8',
  dim: '#64748B',
  cyan: '#38BDF8',
  indigo: '#818CF8',
  emerald: '#34D399',
  amber: '#FBBF24',
  pink: '#F472B6',
};

const SCENE_RANGES = [
  {start: 0, dur: 150, accent: COLORS.cyan, label: 'INTRO'},
  {start: 150, dur: 210, accent: COLORS.indigo, label: 'TOOLS'},
  {start: 360, dur: 210, accent: COLORS.cyan, label: 'ENGINE'},
  {start: 570, dur: 195, accent: COLORS.pink, label: 'TIMELINE'},
  {start: 765, dur: 210, accent: COLORS.emerald, label: 'CLOUD'},
  {start: 975, dur: 165, accent: COLORS.amber, label: 'RECAP'},
];

const easeOut = Easing.bezier(0.22, 1, 0.36, 1);

const useSceneFade = (durationInFrames: number, fadeIn = 10, fadeOut = 12) => {
  const frame = useCurrentFrame();
  const enter = interpolate(frame, [0, fadeIn], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: easeOut,
  });
  const exit = interpolate(
    frame,
    [durationInFrames - fadeOut, durationInFrames],
    [1, 0],
    {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    },
  );
  const scaleIn = interpolate(frame, [0, 14], [0.97, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: easeOut,
  });
  return {
    opacity: enter * exit,
    transform: `scale(${scaleIn})`,
  };
};

const enterStyle = (
  frame: number,
  fps: number,
  delay = 0,
  yOffset = 38,
): React.CSSProperties => {
  const local = Math.max(0, frame - delay);
  const p = spring({
    frame: local,
    fps,
    config: {damping: 16, stiffness: 130, mass: 0.9},
  });
  return {
    opacity: interpolate(local, [0, 10], [0, 1], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    }),
    transform: `translateY(${interpolate(p, [0, 1], [yOffset, 0])}px)`,
  };
};

const Background: React.FC<{accent: string}> = ({accent}) => {
  const frame = useCurrentFrame();
  const driftX1 = Math.sin(frame * 0.018) * 60;
  const driftY1 = Math.cos(frame * 0.014) * 50;
  const driftX2 = Math.cos(frame * 0.015) * 70;
  const driftY2 = Math.sin(frame * 0.012) * 55;
  const gridOffset = (frame * 0.6) % 72;

  return (
    <AbsoluteFill style={{backgroundColor: COLORS.bg, overflow: 'hidden'}}>
      {/* Ambient radial glows */}
      <div
        style={{
          position: 'absolute',
          width: 780,
          height: 780,
          borderRadius: 999,
          top: -180 + driftY1,
          right: -180 + driftX1,
          background: `radial-gradient(circle, ${accent}38 0%, ${accent}00 70%)`,
          filter: 'blur(24px)',
        }}
      />
      <div
        style={{
          position: 'absolute',
          width: 720,
          height: 720,
          borderRadius: 999,
          bottom: -140 + driftY2,
          left: -200 + driftX2,
          background: `radial-gradient(circle, ${COLORS.indigo}30 0%, ${COLORS.indigo}00 70%)`,
          filter: 'blur(30px)',
        }}
      />

      {/* Animated engineering grid */}
      <div
        style={{
          position: 'absolute',
          inset: -72,
          backgroundImage:
            'linear-gradient(to right, rgba(148,163,184,0.065) 1px, transparent 1px), linear-gradient(to bottom, rgba(148,163,184,0.065) 1px, transparent 1px)',
          backgroundSize: '72px 72px',
          transform: `translateY(${gridOffset}px)`,
        }}
      />

      {/* Subtle top-to-bottom vignette */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background:
            'radial-gradient(ellipse at 50% 45%, transparent 38%, rgba(2,6,23,0.82) 100%)',
        }}
      />
    </AbsoluteFill>
  );
};

const ChromeHUD: React.FC = () => {
  const frame = useCurrentFrame();
  const {durationInFrames} = useVideoConfig();

  let sceneIdx = 0;
  for (let i = 0; i < SCENE_RANGES.length; i++) {
    if (frame >= SCENE_RANGES[i].start) sceneIdx = i;
  }
  const active = SCENE_RANGES[sceneIdx];
  const pulse = 0.55 + 0.45 * Math.sin(frame * 0.18);

  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      {/* Segmented progress bar */}
      <div
        style={{
          position: 'absolute',
          top: 34,
          left: 56,
          right: 56,
          display: 'flex',
          gap: 10,
        }}
      >
        {SCENE_RANGES.map((s, idx) => {
          const pct = interpolate(frame, [s.start, s.start + s.dur], [0, 100], {
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
          });
          return (
            <div
              key={idx}
              style={{
                flex: s.dur,
                height: 7,
                borderRadius: 999,
                backgroundColor: 'rgba(255,255,255,0.14)',
                overflow: 'hidden',
              }}
            >
              <div
                style={{
                  height: '100%',
                  width: `${pct}%`,
                  borderRadius: 999,
                  backgroundColor: s.accent,
                }}
              />
            </div>
          );
        })}
      </div>

      {/* Header bar */}
      <div
        style={{
          position: 'absolute',
          top: 66,
          left: 56,
          right: 56,
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 14,
            padding: '10px 22px',
            borderRadius: 999,
            backgroundColor: 'rgba(15,23,42,0.75)',
            border: `1.5px solid ${COLORS.border}`,
          }}
        >
          <div
            style={{
              width: 12,
              height: 12,
              borderRadius: 999,
              backgroundColor: active.accent,
              opacity: pulse,
              boxShadow: `0 0 12px ${active.accent}`,
            }}
          />
          <span
            style={{
              color: COLORS.text,
              fontSize: 22,
              fontWeight: 800,
              letterSpacing: 2.5,
            }}
          >
            REMOTION × AI
          </span>
        </div>

        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 12,
            padding: '10px 22px',
            borderRadius: 999,
            backgroundColor: 'rgba(15,23,42,0.75)',
            border: `1.5px solid ${active.accent}66`,
            fontFamily: FONT_MONO,
            fontSize: 21,
            fontWeight: 700,
            color: active.accent,
          }}
        >
          <span>{`0${sceneIdx + 1}/0${SCENE_RANGES.length}`}</span>
          <span style={{color: COLORS.dim}}>•</span>
          <span style={{color: COLORS.text}}>{active.label}</span>
        </div>
      </div>

      {/* Bottom mini HUD */}
      <div
        style={{
          position: 'absolute',
          bottom: 46,
          left: 56,
          right: 56,
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          paddingTop: 18,
          borderTop: '1.5px solid rgba(148,163,184,0.16)',
        }}
      >
        <div
          style={{
            fontFamily: FONT_MONO,
            fontSize: 20,
            color: COLORS.dim,
            letterSpacing: 1,
          }}
        >
          1080×1920 • 30 FPS • H.264
        </div>

        {/* Animated subtle bars */}
        <div style={{display: 'flex', alignItems: 'center', gap: 5, height: 22}}>
          {[0, 1, 2, 3, 4, 5, 6].map((i) => {
            const h = 6 + 15 * Math.abs(Math.sin(frame * 0.14 + i * 0.7));
            return (
              <div
                key={i}
                style={{
                  width: 5,
                  height: h,
                  borderRadius: 999,
                  backgroundColor: active.accent,
                  opacity: 0.72,
                }}
              />
            );
          })}
        </div>

        <div
          style={{
            fontFamily: FONT_MONO,
            fontSize: 20,
            color: COLORS.muted,
          }}
        >
          {`F ${String(frame).padStart(4, '0')}/${durationInFrames}`}
        </div>
      </div>
    </AbsoluteFill>
  );
};

/* ---------------- SCENE 1: HOOK ---------------- */
const SceneIntro: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps, durationInFrames} = useVideoConfig();
  const fade = useSceneFade(durationInFrames, 8, 12);
  const pulseDot = (frame * 3) % 100;

  const layers = [
    {label: 'TOOL CALLS', sub: 'read • edit • git • gh', color: COLORS.indigo, icon: '⚡'},
    {label: 'REACT + REMOTION', sub: 'frames • springs • SVG', color: COLORS.cyan, icon: '⚛'},
    {label: 'CLOUD RENDER MP4', sub: 'GitHub Actions → Phone', color: COLORS.emerald, icon: '▶'},
  ];

  return (
    <AbsoluteFill
      style={{
        ...fade,
        padding: '150px 64px 120px',
        justifyContent: 'space-between',
      }}
    >
      <div>
        <div
          style={{
            ...enterStyle(frame, fps, 0, 24),
            display: 'inline-flex',
            alignItems: 'center',
            gap: 12,
            padding: '12px 24px',
            borderRadius: 999,
            backgroundColor: `${COLORS.cyan}1A`,
            border: `2px solid ${COLORS.cyan}88`,
            color: COLORS.cyan,
            fontSize: 24,
            fontWeight: 800,
            letterSpacing: 3,
            marginBottom: 34,
          }}
        >
          BEHIND THE SCENES
        </div>

        <h1
          style={{
            ...enterStyle(frame, fps, 6, 40),
            margin: 0,
            fontSize: 94,
            fontWeight: 900,
            lineHeight: 1.03,
            letterSpacing: -2.5,
            color: COLORS.text,
          }}
        >
          How This Reel
          <br />
          Was Built{' '}
          <span
            style={{
              backgroundImage: `linear-gradient(90deg, ${COLORS.cyan}, ${COLORS.indigo}, ${COLORS.pink})`,
              WebkitBackgroundClip: 'text',
              color: 'transparent',
            }}
          >
            With Code
          </span>
        </h1>

        <p
          style={{
            ...enterStyle(frame, fps, 14, 24),
            margin: '28px 0 0',
            fontSize: 34,
            lineHeight: 1.35,
            color: COLORS.muted,
            fontWeight: 500,
          }}
        >
          No video editor. No laptop.
          <br />
          Just AI tool calls, React, and cloud rendering.
        </p>
      </div>

      {/* Stacked animated architecture cards */}
      <div
        style={{
          position: 'relative',
          display: 'flex',
          flexDirection: 'column',
          gap: 32,
          marginTop: 20,
        }}
      >
        {/* Glowing vertical rail */}
        <div
          style={{
            position: 'absolute',
            left: 58,
            top: 48,
            bottom: 48,
            width: 4,
            backgroundColor: 'rgba(148,163,184,0.2)',
            borderRadius: 999,
            overflow: 'hidden',
          }}
        >
          <div
            style={{
              width: '100%',
              height: 90,
              borderRadius: 999,
              background: `linear-gradient(180deg, transparent, ${COLORS.cyan}, transparent)`,
              transform: `translateY(${(pulseDot / 100) * 340 - 40}px)`,
            }}
          />
        </div>

        {layers.map((layer, idx) => (
          <div
            key={idx}
            style={{
              ...enterStyle(frame, fps, 24 + idx * 16, 44),
              position: 'relative',
              display: 'flex',
              alignItems: 'center',
              gap: 28,
              padding: '32px 34px',
              borderRadius: 30,
              backgroundColor: COLORS.card,
              border: `2px solid ${layer.color}66`,
              boxShadow: `0 18px 50px rgba(0,0,0,0.42), inset 0 1px 0 rgba(255,255,255,0.08)`,
            }}
          >
            <div
              style={{
                width: 72,
                height: 72,
                borderRadius: 22,
                backgroundColor: `${layer.color}24`,
                border: `2px solid ${layer.color}`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: 36,
                flexShrink: 0,
              }}
            >
              {layer.icon}
            </div>
            <div style={{flex: 1}}>
              <div
                style={{
                  color: COLORS.text,
                  fontSize: 33,
                  fontWeight: 900,
                  letterSpacing: 1,
                }}
              >
                {layer.label}
              </div>
              <div
                style={{
                  color: COLORS.muted,
                  fontFamily: FONT_MONO,
                  fontSize: 25,
                  marginTop: 6,
                }}
              >
                {layer.sub}
              </div>
            </div>
            <div
              style={{
                fontFamily: FONT_MONO,
                fontSize: 24,
                fontWeight: 800,
                color: layer.color,
              }}
            >
              {`0${idx + 1}`}
            </div>
          </div>
        ))}
      </div>

      {/* Bottom tagline chips */}
      <div
        style={{
          ...enterStyle(frame, fps, 80, 20),
          display: 'flex',
          gap: 16,
          flexWrap: 'wrap',
        }}
      >
        {['Zero Premiere', '100% Scripted', 'Phone-Friendly'].map((chip, i) => (
          <div
            key={i}
            style={{
              padding: '14px 26px',
              borderRadius: 999,
              backgroundColor: 'rgba(255,255,255,0.06)',
              border: `1.5px solid ${COLORS.border}`,
              color: COLORS.text,
              fontSize: 25,
              fontWeight: 700,
            }}
          >
            {chip}
          </div>
        ))}
      </div>
    </AbsoluteFill>
  );
};

/* ---------------- SCENE 2: TOOL CALLS ---------------- */
const SceneTools: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps, durationInFrames} = useVideoConfig();
  const fade = useSceneFade(durationInFrames, 10, 12);

  const tools = [
    {
      cmd: 'read_file()',
      desc: 'Inspect project config, Root.tsx & template',
      tag: 'READ',
      color: COLORS.cyan,
    },
    {
      cmd: 'write_file()',
      desc: 'Build animated React scenes & SVG visuals',
      tag: 'CODE',
      color: COLORS.indigo,
    },
    {
      cmd: 'git push',
      desc: 'Send updated source to GitHub main branch',
      tag: 'SYNC',
      color: COLORS.pink,
    },
    {
      cmd: 'gh workflow run',
      desc: 'Trigger headless Chrome render in the cloud',
      tag: 'RENDER',
      color: COLORS.amber,
    },
    {
      cmd: 'gh run download',
      desc: 'Save final MP4 straight to phone Downloads',
      tag: 'SHIP',
      color: COLORS.emerald,
    },
  ];

  const beamProgress = interpolate(frame, [16, 165], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: easeOut,
  });

  return (
    <AbsoluteFill
      style={{
        ...fade,
        padding: '150px 60px 120px',
        justifyContent: 'flex-start',
      }}
    >
      <div
        style={{
          ...enterStyle(frame, fps, 0, 20),
          color: COLORS.indigo,
          fontSize: 25,
          fontWeight: 800,
          letterSpacing: 3.5,
          marginBottom: 16,
        }}
      >
        STEP 01 • THE TOOL CALLS
      </div>
      <h2
        style={{
          ...enterStyle(frame, fps, 5, 32),
          margin: '0 0 46px',
          fontSize: 70,
          lineHeight: 1.06,
          fontWeight: 900,
          letterSpacing: -1.8,
          color: COLORS.text,
        }}
      >
        5 Commands Run
        <br />
        Everything
      </h2>

      <div style={{position: 'relative', display: 'flex', flexDirection: 'column', gap: 24}}>
        {/* Vertical connector line */}
        <div
          style={{
            position: 'absolute',
            left: 36,
            top: 40,
            bottom: 40,
            width: 5,
            backgroundColor: 'rgba(148,163,184,0.18)',
            borderRadius: 999,
          }}
        >
          <div
            style={{
              width: '100%',
              height: `${beamProgress * 100}%`,
              borderRadius: 999,
              background: `linear-gradient(180deg, ${COLORS.cyan}, ${COLORS.indigo}, ${COLORS.pink}, ${COLORS.amber}, ${COLORS.emerald})`,
            }}
          />
        </div>

        {tools.map((tool, i) => {
          const delay = 14 + i * 28;
          const doneAt = delay + 18;
          const isDone = frame >= doneAt;
          const checkScale = spring({
            frame: Math.max(0, frame - doneAt),
            fps,
            config: {damping: 12, stiffness: 180},
          });

          return (
            <div
              key={i}
              style={{
                ...enterStyle(frame, fps, delay, 32),
                position: 'relative',
                display: 'flex',
                alignItems: 'center',
                gap: 24,
              }}
            >
              {/* Node dot */}
              <div
                style={{
                  width: 76,
                  height: 76,
                  borderRadius: 999,
                  backgroundColor: isDone ? tool.color : COLORS.cardSolid,
                  border: `3px solid ${tool.color}`,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: 32,
                  fontWeight: 900,
                  color: isDone ? '#020617' : tool.color,
                  flexShrink: 0,
                  boxShadow: isDone ? `0 0 26px ${tool.color}88` : 'none',
                  transform: `scale(${isDone ? interpolate(checkScale, [0, 1], [0.85, 1]) : 1})`,
                }}
              >
                {isDone ? '✓' : i + 1}
              </div>

              {/* Card */}
              <div
                style={{
                  flex: 1,
                  padding: '26px 28px',
                  borderRadius: 24,
                  backgroundColor: COLORS.card,
                  border: `2px solid ${isDone ? `${tool.color}70` : COLORS.border}`,
                  boxShadow: '0 14px 34px rgba(0,0,0,0.34)',
                }}
              >
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    marginBottom: 8,
                  }}
                >
                  <span
                    style={{
                      fontFamily: FONT_MONO,
                      fontSize: 30,
                      fontWeight: 800,
                      color: tool.color,
                    }}
                  >
                    {tool.cmd}
                  </span>
                  <span
                    style={{
                      fontSize: 18,
                      fontWeight: 800,
                      letterSpacing: 2,
                      color: tool.color,
                      padding: '5px 14px',
                      borderRadius: 999,
                      backgroundColor: `${tool.color}20`,
                    }}
                  >
                    {tool.tag}
                  </span>
                </div>
                <div
                  style={{
                    color: '#E2E8F0',
                    fontSize: 27,
                    lineHeight: 1.3,
                    fontWeight: 500,
                  }}
                >
                  {tool.desc}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

/* ---------------- SCENE 3: CODE -> MOTION ---------------- */
const SceneCodeEngine: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps, durationInFrames} = useVideoConfig();
  const fade = useSceneFade(durationInFrames, 10, 12);

  // Repeating demo loop inside the preview widget (every 65 frames)
  const loopFrame = frame % 65;
  const demoSpring = spring({
    frame: loopFrame,
    fps,
    config: {damping: 12, stiffness: 130},
  });
  const demoY = interpolate(demoSpring, [0, 1], [86, 0]);
  const demoOpacity = interpolate(loopFrame, [0, 10], [0.15, 1], {
    extrapolateRight: 'clamp',
  });

  // Build SVG curve points showing the actual Remotion spring function
  const svgWidth = 820;
  const svgHeight = 200;
  const pts: string[] = [];
  for (let i = 0; i <= 60; i++) {
    const val = spring({
      frame: i,
      fps,
      config: {damping: 12, stiffness: 130},
    });
    const x = (i / 60) * svgWidth;
    const y = svgHeight - 24 - val * (svgHeight - 62);
    pts.push(`${x.toFixed(1)},${y.toFixed(1)}`);
  }
  const activeX = (Math.min(60, loopFrame) / 60) * svgWidth;
  const activeY = svgHeight - 24 - demoSpring * (svgHeight - 62);

  const codeLines: Array<{tokens: Array<{t: string; c: string}>}> = [
    {
      tokens: [
        {t: 'const ', c: COLORS.pink},
        {t: 'frame', c: COLORS.text},
        {t: ' = ', c: COLORS.dim},
        {t: 'useCurrentFrame', c: COLORS.cyan},
        {t: '();', c: COLORS.dim},
      ],
    },
    {
      tokens: [
        {t: 'const ', c: COLORS.pink},
        {t: 'pop', c: COLORS.text},
        {t: ' = ', c: COLORS.dim},
        {t: 'spring', c: COLORS.amber},
        {t: '({ ', c: COLORS.dim},
        {t: 'frame, fps', c: COLORS.emerald},
        {t: ' });', c: COLORS.dim},
      ],
    },
    {
      tokens: [
        {t: 'const ', c: COLORS.pink},
        {t: 'y', c: COLORS.text},
        {t: ' = ', c: COLORS.dim},
        {t: 'interpolate', c: COLORS.indigo},
        {t: '(pop, [0,1], [86,0]);', c: COLORS.muted},
      ],
    },
    {
      tokens: [
        {t: 'return ', c: COLORS.pink},
        {t: '<Card ', c: COLORS.cyan},
        {t: 'style', c: COLORS.amber},
        {t: '={{ transform: ', c: COLORS.dim},
        {t: 'y', c: COLORS.emerald},
        {t: ' }} />', c: COLORS.cyan},
      ],
    },
  ];

  return (
    <AbsoluteFill
      style={{
        ...fade,
        padding: '150px 60px 120px',
        justifyContent: 'space-between',
      }}
    >
      <div>
        <div
          style={{
            ...enterStyle(frame, fps, 0, 20),
            color: COLORS.cyan,
            fontSize: 25,
            fontWeight: 800,
            letterSpacing: 3.5,
            marginBottom: 16,
          }}
        >
          STEP 02 • REMOTION ENGINE
        </div>
        <h2
          style={{
            ...enterStyle(frame, fps, 5, 32),
            margin: 0,
            fontSize: 68,
            lineHeight: 1.07,
            fontWeight: 900,
            letterSpacing: -1.8,
            color: COLORS.text,
          }}
        >
          React Code Turns
          <br />
          Math Into Motion
        </h2>
      </div>

      {/* Code editor window */}
      <div
        style={{
          ...enterStyle(frame, fps, 14, 34),
          borderRadius: 28,
          backgroundColor: '#0A0F1E',
          border: `2px solid ${COLORS.cyan}55`,
          overflow: 'hidden',
          boxShadow: '0 24px 60px rgba(0,0,0,0.55)',
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '18px 26px',
            backgroundColor: 'rgba(255,255,255,0.04)',
            borderBottom: `1.5px solid ${COLORS.border}`,
          }}
        >
          <div style={{display: 'flex', gap: 10}}>
            <div style={{width: 16, height: 16, borderRadius: 99, backgroundColor: '#F43F5E'}} />
            <div style={{width: 16, height: 16, borderRadius: 99, backgroundColor: '#FBBF24'}} />
            <div style={{width: 16, height: 16, borderRadius: 99, backgroundColor: '#34D399'}} />
          </div>
          <span style={{fontFamily: FONT_MONO, fontSize: 22, color: COLORS.muted}}>
            SceneCard.tsx
          </span>
          <span
            style={{
              fontFamily: FONT_MONO,
              fontSize: 19,
              color: COLORS.cyan,
              backgroundColor: `${COLORS.cyan}1A`,
              padding: '4px 12px',
              borderRadius: 999,
            }}
          >
            TSX
          </span>
        </div>

        <div style={{padding: '32px 30px', display: 'flex', flexDirection: 'column', gap: 22}}>
          {codeLines.map((line, idx) => {
            const lineOpacity = interpolate(frame, [20 + idx * 14, 34 + idx * 14], [0, 1], {
              extrapolateLeft: 'clamp',
              extrapolateRight: 'clamp',
            });
            return (
              <div
                key={idx}
                style={{
                  opacity: lineOpacity,
                  display: 'flex',
                  gap: 20,
                  fontFamily: FONT_MONO,
                  fontSize: 27,
                  lineHeight: 1.35,
                }}
              >
                <span style={{color: COLORS.dim, width: 26, userSelect: 'none'}}>
                  {idx + 1}
                </span>
                <div>
                  {line.tokens.map((tok, j) => (
                    <span key={j} style={{color: tok.c, fontWeight: 600}}>
                      {tok.t}
                    </span>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Live Spring Curve + Bouncing Card Output */}
      <div
        style={{
          ...enterStyle(frame, fps, 36, 36),
          borderRadius: 28,
          backgroundColor: COLORS.card,
          border: `2px solid ${COLORS.border}`,
          padding: '28px 32px',
          display: 'flex',
          flexDirection: 'column',
          gap: 22,
        }}
      >
        <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center'}}>
          <span
            style={{
              fontSize: 22,
              fontWeight: 800,
              letterSpacing: 2.5,
              color: COLORS.amber,
            }}
          >
            LIVE SPRING() OUTPUT
          </span>
          <span style={{fontFamily: FONT_MONO, fontSize: 22, color: COLORS.emerald}}>
            {`y = ${demoY.toFixed(0)}px`}
          </span>
        </div>

        {/* SVG curve */}
        <svg width="100%" viewBox={`0 0 ${svgWidth} ${svgHeight}`} style={{overflow: 'visible'}}>
          <line x1={0} y1={svgHeight - 24} x2={svgWidth} y2={svgHeight - 24} stroke="rgba(148,163,184,0.22)" strokeWidth={2} />
          <line x1={0} y1={38} x2={svgWidth} y2={38} stroke={`${COLORS.emerald}44`} strokeDasharray="8 8" strokeWidth={2} />
          <polyline
            fill="none"
            stroke={COLORS.cyan}
            strokeWidth={6}
            strokeLinecap="round"
            strokeLinejoin="round"
            points={pts.join(' ')}
          />
          <circle cx={activeX} cy={activeY} r={14} fill={COLORS.amber} stroke="#050816" strokeWidth={4} />
          <line x1={activeX} y1={activeY} x2={activeX} y2={svgHeight - 24} stroke={`${COLORS.amber}66`} strokeDasharray="6 6" strokeWidth={2.5} />
        </svg>

        {/* Live animated card preview */}
        <div
          style={{
            height: 150,
            borderRadius: 22,
            backgroundColor: 'rgba(2,6,23,0.75)',
            border: `1.5px dashed rgba(148,163,184,0.28)`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            overflow: 'hidden',
          }}
        >
          <div
            style={{
              opacity: demoOpacity,
              transform: `translateY(${demoY * 0.5}px) scale(${0.92 + 0.08 * demoSpring})`,
              padding: '22px 46px',
              borderRadius: 20,
              background: `linear-gradient(135deg, ${COLORS.cyan}, ${COLORS.indigo})`,
              color: '#020617',
              fontSize: 34,
              fontWeight: 900,
              boxShadow: `0 12px 30px ${COLORS.cyan}44`,
            }}
          >
            Hello, Frame #{String(loopFrame).padStart(2, '0')} ✨
          </div>
        </div>
      </div>

      {/* Live readout pills */}
      <div
        style={{
          ...enterStyle(frame, fps, 48, 20),
          display: 'grid',
          gridTemplateColumns: '1fr 1fr 1fr',
          gap: 18,
        }}
      >
        {[
          {k: 'FRAME', v: `${loopFrame}/65`, c: COLORS.cyan},
          {k: 'SPRING', v: demoSpring.toFixed(2), c: COLORS.amber},
          {k: 'OPACITY', v: `${Math.round(demoOpacity * 100)}%`, c: COLORS.emerald},
        ].map((stat, i) => (
          <div
            key={i}
            style={{
              padding: '22px 18px',
              borderRadius: 22,
              backgroundColor: 'rgba(15,23,42,0.85)',
              border: `1.5px solid ${stat.c}55`,
              textAlign: 'center',
            }}
          >
            <div style={{fontSize: 19, fontWeight: 800, color: COLORS.dim, letterSpacing: 2}}>
              {stat.k}
            </div>
            <div
              style={{
                fontFamily: FONT_MONO,
                fontSize: 36,
                fontWeight: 900,
                color: stat.c,
                marginTop: 6,
              }}
            >
              {stat.v}
            </div>
          </div>
        ))}
      </div>
    </AbsoluteFill>
  );
};

/* ---------------- SCENE 4: TIMELINE ---------------- */
const SceneTimeline: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps, durationInFrames} = useVideoConfig();
  const fade = useSceneFade(durationInFrames, 10, 12);

  const playheadPct = interpolate(frame, [16, durationInFrames - 22], [2, 98], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const tracks = [
    {
      name: 'V4  BG + Grid',
      blocks: [{left: 0, width: 100, label: '<Background />', color: COLORS.indigo}],
    },
    {
      name: 'V3  Scenes',
      blocks: [
        {left: 0, width: 15, label: 'Hook', color: COLORS.cyan},
        {left: 15.5, width: 19, label: 'Tools', color: COLORS.indigo},
        {left: 35, width: 18, label: 'Code', color: COLORS.cyan},
        {left: 53.5, width: 17, label: 'Time', color: COLORS.pink},
        {left: 71, width: 17, label: 'Cloud', color: COLORS.emerald},
        {left: 88.5, width: 11.5, label: 'End', color: COLORS.amber},
      ],
    },
    {
      name: 'V2  Motion SVG',
      blocks: [
        {left: 15.5, width: 19, label: 'Flow Rail', color: COLORS.amber},
        {left: 35, width: 18, label: 'Spring()', color: COLORS.emerald},
        {left: 71, width: 17, label: 'Packets', color: COLORS.pink},
      ],
    },
    {
      name: 'V1  HUD Chrome',
      blocks: [{left: 0, width: 100, label: '<ChromeHUD />  progress + frame #', color: COLORS.pink}],
    },
  ];

  const currentSec = ((playheadPct / 100) * 38).toFixed(1);

  return (
    <AbsoluteFill
      style={{
        ...fade,
        padding: '150px 58px 120px',
        justifyContent: 'space-between',
      }}
    >
      <div>
        <div
          style={{
            ...enterStyle(frame, fps, 0, 20),
            color: COLORS.pink,
            fontSize: 25,
            fontWeight: 800,
            letterSpacing: 3.5,
            marginBottom: 16,
          }}
        >
          STEP 03 • COMPOSITION
        </div>
        <h2
          style={{
            ...enterStyle(frame, fps, 5, 32),
            margin: 0,
            fontSize: 68,
            lineHeight: 1.07,
            fontWeight: 900,
            letterSpacing: -1.8,
            color: COLORS.text,
          }}
        >
          &lt;Sequence&gt; Stacks
          <br />
          Every Layer Cleanly
        </h2>
        <p
          style={{
            ...enterStyle(frame, fps, 12, 20),
            margin: '22px 0 0',
            fontSize: 31,
            color: COLORS.muted,
            lineHeight: 1.35,
          }}
        >
          Like Premiere Pro — except every clip is a typed React component.
        </p>
      </div>

      {/* Multi-track NLE Timeline card */}
      <div
        style={{
          ...enterStyle(frame, fps, 16, 36),
          borderRadius: 30,
          backgroundColor: '#0A0F1E',
          border: `2px solid ${COLORS.pink}55`,
          padding: '30px 28px',
          boxShadow: '0 24px 60px rgba(0,0,0,0.55)',
          position: 'relative',
        }}
      >
        {/* Timecode header */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: 24,
          }}
        >
          <span
            style={{
              fontFamily: FONT_MONO,
              fontSize: 24,
              fontWeight: 800,
              color: COLORS.text,
            }}
          >
            HowWeBuildReels
          </span>
          <span
            style={{
              fontFamily: FONT_MONO,
              fontSize: 24,
              fontWeight: 800,
              color: COLORS.pink,
              padding: '6px 16px',
              borderRadius: 999,
              backgroundColor: `${COLORS.pink}1E`,
            }}
          >
            {`${currentSec}s / 38.0s`}
          </span>
        </div>

        {/* Ruler */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            fontFamily: FONT_MONO,
            fontSize: 19,
            color: COLORS.dim,
            paddingBottom: 14,
            borderBottom: `1.5px solid ${COLORS.border}`,
            marginBottom: 22,
          }}
        >
          <span>0s</span>
          <span>10s</span>
          <span>20s</span>
          <span>30s</span>
          <span>38s</span>
        </div>

        {/* Tracks + playhead container */}
        <div style={{position: 'relative', display: 'flex', flexDirection: 'column', gap: 22}}>
          {tracks.map((track, idx) => (
            <div key={idx}>
              <div
                style={{
                  fontFamily: FONT_MONO,
                  fontSize: 19,
                  color: COLORS.muted,
                  marginBottom: 8,
                  fontWeight: 700,
                }}
              >
                {track.name}
              </div>
              <div
                style={{
                  position: 'relative',
                  height: 68,
                  borderRadius: 14,
                  backgroundColor: 'rgba(255,255,255,0.04)',
                  border: '1px solid rgba(148,163,184,0.12)',
                }}
              >
                {track.blocks.map((b, j) => {
                  const isActive =
                    playheadPct >= b.left && playheadPct <= b.left + b.width;
                  return (
                    <div
                      key={j}
                      style={{
                        position: 'absolute',
                        left: `${b.left}%`,
                        width: `${b.width}%`,
                        top: 6,
                        bottom: 6,
                        borderRadius: 10,
                        backgroundColor: isActive ? `${b.color}E6` : `${b.color}38`,
                        border: `2px solid ${b.color}`,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        color: isActive ? '#020617' : COLORS.text,
                        fontSize: 20,
                        fontWeight: 800,
                        overflow: 'hidden',
                        whiteSpace: 'nowrap',
                        boxShadow: isActive ? `0 0 22px ${b.color}80` : 'none',
                      }}
                    >
                      {b.label}
                    </div>
                  );
                })}
              </div>
            </div>
          ))}

          {/* Sweeping Playhead */}
          <div
            style={{
              position: 'absolute',
              top: -18,
              bottom: -10,
              left: `${playheadPct}%`,
              width: 4,
              backgroundColor: COLORS.text,
              boxShadow: `0 0 18px ${COLORS.cyan}, 0 0 6px #fff`,
              borderRadius: 999,
            }}
          >
            <div
              style={{
                position: 'absolute',
                top: -10,
                left: -9,
                width: 22,
                height: 22,
                borderRadius: 6,
                backgroundColor: COLORS.cyan,
                transform: 'rotate(45deg)',
              }}
            />
          </div>
        </div>
      </div>

      {/* Spec badges */}
      <div
        style={{
          ...enterStyle(frame, fps, 40, 24),
          display: 'grid',
          gridTemplateColumns: '1fr 1fr 1fr',
          gap: 18,
        }}
      >
        {[
          {big: '9:16', label: '1080 × 1920', color: COLORS.cyan},
          {big: '30', label: 'Frames / sec', color: COLORS.pink},
          {big: '1,140', label: 'Total frames', color: COLORS.amber},
        ].map((item, i) => (
          <div
            key={i}
            style={{
              padding: '28px 18px',
              borderRadius: 24,
              backgroundColor: COLORS.card,
              border: `2px solid ${item.color}55`,
              textAlign: 'center',
            }}
          >
            <div
              style={{
                fontSize: 48,
                fontWeight: 900,
                color: item.color,
                lineHeight: 1.05,
              }}
            >
              {item.big}
            </div>
            <div
              style={{
                fontSize: 22,
                fontWeight: 600,
                color: COLORS.muted,
                marginTop: 8,
              }}
            >
              {item.label}
            </div>
          </div>
        ))}
      </div>
    </AbsoluteFill>
  );
};

/* ---------------- SCENE 5: CLOUD RENDER ---------------- */
const SceneCloud: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps, durationInFrames} = useVideoConfig();
  const fade = useSceneFade(durationInFrames, 10, 12);

  const renderPct = Math.round(
    interpolate(frame, [45, 165], [0, 100], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
      easing: Easing.bezier(0.35, 0, 0.25, 1),
    }),
  );
  const renderedFrames = Math.round((renderPct / 100) * 1140);
  const packet = (frame * 1.8) % 100;

  const nodes = [
    {icon: '📱', title: 'Termux', sub: 'git push', color: COLORS.cyan},
    {icon: '☁️', title: 'GitHub', sub: 'ubuntu-latest', color: COLORS.indigo},
    {icon: '🎬', title: 'Remotion', sub: 'Headless Chrome', color: COLORS.emerald},
  ];

  return (
    <AbsoluteFill
      style={{
        ...fade,
        padding: '150px 60px 120px',
        justifyContent: 'space-between',
      }}
    >
      <div>
        <div
          style={{
            ...enterStyle(frame, fps, 0, 20),
            color: COLORS.emerald,
            fontSize: 25,
            fontWeight: 800,
            letterSpacing: 3.5,
            marginBottom: 16,
          }}
        >
          STEP 04 • ZERO PHONE LOAD
        </div>
        <h2
          style={{
            ...enterStyle(frame, fps, 5, 32),
            margin: 0,
            fontSize: 68,
            lineHeight: 1.07,
            fontWeight: 900,
            letterSpacing: -1.8,
            color: COLORS.text,
          }}
        >
          GitHub Actions
          <br />
          Renders the MP4
        </h2>
      </div>

      {/* 3-node pipeline diagram */}
      <div
        style={{
          ...enterStyle(frame, fps, 14, 30),
          position: 'relative',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 18,
          padding: '38px 26px',
          borderRadius: 30,
          backgroundColor: COLORS.card,
          border: `2px solid ${COLORS.emerald}44`,
        }}
      >
        {/* Connecting glowing line behind nodes */}
        <div
          style={{
            position: 'absolute',
            left: 130,
            right: 130,
            top: '44%',
            height: 6,
            borderRadius: 999,
            backgroundColor: 'rgba(148,163,184,0.22)',
            overflow: 'hidden',
          }}
        >
          <div
            style={{
              height: '100%',
              width: 110,
              borderRadius: 999,
              background: `linear-gradient(90deg, transparent, ${COLORS.emerald}, ${COLORS.cyan}, transparent)`,
              transform: `translateX(${(packet / 100) * 660 - 60}px)`,
            }}
          />
        </div>

        {nodes.map((node, i) => (
          <div
            key={i}
            style={{
              position: 'relative',
              zIndex: 2,
              flex: 1,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              textAlign: 'center',
              gap: 12,
            }}
          >
            <div
              style={{
                width: 118,
                height: 118,
                borderRadius: 30,
                backgroundColor: COLORS.cardSolid,
                border: `3px solid ${node.color}`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: 54,
                boxShadow: `0 0 32px ${node.color}44`,
              }}
            >
              {node.icon}
            </div>
            <div style={{fontSize: 28, fontWeight: 900, color: COLORS.text}}>
              {node.title}
            </div>
            <div style={{fontFamily: FONT_MONO, fontSize: 20, color: node.color}}>
              {node.sub}
            </div>
          </div>
        ))}
      </div>

      {/* Live Terminal render progress */}
      <div
        style={{
          ...enterStyle(frame, fps, 28, 34),
          borderRadius: 28,
          backgroundColor: '#070C18',
          border: `2px solid ${COLORS.border}`,
          overflow: 'hidden',
          boxShadow: '0 24px 60px rgba(0,0,0,0.55)',
        }}
      >
        <div
          style={{
            padding: '16px 26px',
            backgroundColor: 'rgba(255,255,255,0.04)',
            borderBottom: `1.5px solid ${COLORS.border}`,
            display: 'flex',
            justifyContent: 'space-between',
            fontFamily: FONT_MONO,
            fontSize: 21,
            color: COLORS.muted,
          }}
        >
          <span>actions / render-reel.yml</span>
          <span style={{color: renderPct >= 100 ? COLORS.emerald : COLORS.amber}}>
            {renderPct >= 100 ? '● SUCCESS' : '● RUNNING'}
          </span>
        </div>

        <div
          style={{
            padding: '30px 28px',
            fontFamily: FONT_MONO,
            fontSize: 24,
            lineHeight: 1.55,
            display: 'flex',
            flexDirection: 'column',
            gap: 18,
          }}
        >
          <div style={{color: COLORS.muted}}>
            <span style={{color: COLORS.emerald}}>$</span> npm install{' '}
            <span style={{color: COLORS.emerald}}>✓ done</span>
          </div>

          <div>
            <div style={{color: COLORS.text}}>
              <span style={{color: COLORS.emerald}}>$</span> npx remotion render
              HowWeBuildReels
            </div>
            <div
              style={{
                marginTop: 18,
                height: 22,
                borderRadius: 999,
                backgroundColor: 'rgba(255,255,255,0.1)',
                overflow: 'hidden',
              }}
            >
              <div
                style={{
                  height: '100%',
                  width: `${renderPct}%`,
                  borderRadius: 999,
                  background: `linear-gradient(90deg, ${COLORS.cyan}, ${COLORS.emerald})`,
                }}
              />
            </div>
            <div
              style={{
                marginTop: 12,
                display: 'flex',
                justifyContent: 'space-between',
                fontSize: 22,
                color: COLORS.cyan,
              }}
            >
              <span>{`Encoding frame ${renderedFrames}/1140`}</span>
              <span style={{color: COLORS.emerald, fontWeight: 800}}>{`${renderPct}%`}</span>
            </div>
          </div>

          {renderPct >= 95 && (
            <div
              style={{
                padding: '16px 20px',
                borderRadius: 16,
                backgroundColor: `${COLORS.emerald}1A`,
                border: `1.5px solid ${COLORS.emerald}88`,
                color: COLORS.emerald,
                fontWeight: 700,
              }}
            >
              ✓ Saved to ~/storage/downloads/how-we-build-reels.mp4
            </div>
          )}
        </div>
      </div>

      {/* Why cloud chip */}
      <div
        style={{
          ...enterStyle(frame, fps, 42, 20),
          padding: '24px 30px',
          borderRadius: 22,
          backgroundColor: `${COLORS.cyan}14`,
          borderLeft: `6px solid ${COLORS.cyan}`,
          color: '#E2E8F0',
          fontSize: 28,
          fontWeight: 600,
          lineHeight: 1.35,
        }}
      >
        <strong style={{color: COLORS.cyan}}>Why cloud?</strong> Zero heavy
        Chromium install or battery drain on your phone.
      </div>
    </AbsoluteFill>
  );
};

/* ---------------- SCENE 6: RECAP & CTA ---------------- */
const SceneRecap: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps, durationInFrames} = useVideoConfig();
  const fade = useSceneFade(durationInFrames, 10, 1);

  const ringProgress = interpolate(frame, [6, 36], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: easeOut,
  });
  const checkProgress = interpolate(frame, [26, 46], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: easeOut,
  });

  const ringLen = 2 * Math.PI * 76;

  return (
    <AbsoluteFill
      style={{
        ...fade,
        padding: '170px 64px 130px',
        alignItems: 'center',
        justifyContent: 'center',
        textAlign: 'center',
        gap: 42,
      }}
    >
      {/* Animated SVG Check Ring */}
      <div style={{position: 'relative', width: 184, height: 184}}>
        <svg width={184} height={184} viewBox="0 0 184 184">
          <circle
            cx={92}
            cy={92}
            r={76}
            fill="rgba(52,211,153,0.12)"
            stroke="rgba(52,211,153,0.2)"
            strokeWidth={10}
          />
          <circle
            cx={92}
            cy={92}
            r={76}
            fill="none"
            stroke={COLORS.emerald}
            strokeWidth={10}
            strokeLinecap="round"
            strokeDasharray={ringLen}
            strokeDashoffset={ringLen * (1 - ringProgress)}
            transform="rotate(-90 92 92)"
          />
          <path
            d="M58 94 L82 118 L128 68"
            fill="none"
            stroke={COLORS.text}
            strokeWidth={12}
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeDasharray={120}
            strokeDashoffset={120 * (1 - checkProgress)}
          />
        </svg>
      </div>

      <h2
        style={{
          ...enterStyle(frame, fps, 14, 34),
          margin: 0,
          fontSize: 90,
          lineHeight: 1.05,
          fontWeight: 900,
          letterSpacing: -2.2,
          color: COLORS.text,
        }}
      >
        Edit Once.
        <br />
        Push to GitHub.
        <br />
        <span style={{color: COLORS.amber}}>Get a Reel.</span>
      </h2>

      {/* 4-step pill chain */}
      <div
        style={{
          ...enterStyle(frame, fps, 30, 26),
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 14,
          flexWrap: 'wrap',
        }}
      >
        {[
          {t: 'JSON', c: COLORS.cyan},
          {t: 'Remotion', c: COLORS.indigo},
          {t: 'Actions', c: COLORS.emerald},
          {t: 'MP4', c: COLORS.amber},
        ].map((step, i) => (
          <React.Fragment key={i}>
            <div
              style={{
                padding: '16px 26px',
                borderRadius: 18,
                backgroundColor: `${step.c}1F`,
                border: `2px solid ${step.c}`,
                color: step.c,
                fontSize: 28,
                fontWeight: 900,
              }}
            >
              {step.t}
            </div>
            {i < 3 && (
              <span style={{color: COLORS.dim, fontSize: 30, fontWeight: 900}}>
                →
              </span>
            )}
          </React.Fragment>
        ))}
      </div>

      {/* CTA footer card */}
      <div
        style={{
          ...enterStyle(frame, fps, 46, 26),
          width: '100%',
          padding: '34px 36px',
          borderRadius: 28,
          backgroundColor: COLORS.card,
          border: `2px solid ${COLORS.amber}66`,
          display: 'flex',
          flexDirection: 'column',
          gap: 12,
        }}
      >
        <div
          style={{
            color: COLORS.text,
            fontSize: 34,
            fontWeight: 800,
          }}
        >
          Built automatically with Remotion
        </div>
        <div
          style={{
            fontFamily: FONT_MONO,
            color: COLORS.cyan,
            fontSize: 24,
            fontWeight: 600,
          }}
        >
          github.com/Spaceav/news-explainers
        </div>
      </div>
    </AbsoluteFill>
  );
};

export const HowWeBuildReels: React.FC = () => {
  const frame = useCurrentFrame();
  let accent = COLORS.cyan;
  for (const s of SCENE_RANGES) {
    if (frame >= s.start) accent = s.accent;
  }

  return (
    <AbsoluteFill style={{fontFamily: FONT_SANS}}>
      <Background accent={accent} />

      <Sequence from={SCENE_RANGES[0].start} durationInFrames={SCENE_RANGES[0].dur}>
        <SceneIntro />
      </Sequence>

      <Sequence from={SCENE_RANGES[1].start} durationInFrames={SCENE_RANGES[1].dur}>
        <SceneTools />
      </Sequence>

      <Sequence from={SCENE_RANGES[2].start} durationInFrames={SCENE_RANGES[2].dur}>
        <SceneCodeEngine />
      </Sequence>

      <Sequence from={SCENE_RANGES[3].start} durationInFrames={SCENE_RANGES[3].dur}>
        <SceneTimeline />
      </Sequence>

      <Sequence from={SCENE_RANGES[4].start} durationInFrames={SCENE_RANGES[4].dur}>
        <SceneCloud />
      </Sequence>

      <Sequence from={SCENE_RANGES[5].start} durationInFrames={SCENE_RANGES[5].dur}>
        <SceneRecap />
      </Sequence>

      <ChromeHUD />
    </AbsoluteFill>
  );
};
