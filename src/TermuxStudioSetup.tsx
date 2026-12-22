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
  '"JetBrains Mono", "Fira Code", "SF Mono", Menlo, Consolas, monospace';

const COLORS = {
  bg: '#040712',
  surface: 'rgba(11, 18, 34, 0.9)',
  terminal: '#070C18',
  terminalBar: '#0E1629',
  border: 'rgba(148, 163, 184, 0.22)',
  text: '#F8FAFC',
  muted: '#94A3B8',
  dim: '#64748B',
  cyan: '#22D3EE',
  emerald: '#34D399',
  indigo: '#818CF8',
  amber: '#FBBF24',
  pink: '#F472B6',
  sky: '#38BDF8',
  red: '#FB7185',
};

const SCENES = [
  {start: 0, dur: 135, accent: COLORS.cyan, label: 'INTRO'},
  {start: 135, dur: 195, accent: COLORS.indigo, label: 'FOLDERS'},
  {start: 330, dur: 210, accent: COLORS.emerald, label: 'FFMPEG'},
  {start: 540, dur: 210, accent: COLORS.amber, label: 'WHISPER'},
  {start: 750, dur: 165, accent: COLORS.pink, label: 'YT-DLP'},
  {start: 915, dur: 150, accent: COLORS.sky, label: 'CLOUD'},
  {start: 1065, dur: 135, accent: COLORS.emerald, label: 'PIPELINE'},
] as const;

const easeOut = Easing.bezier(0.22, 1, 0.36, 1);

const useSceneEnvelope = (dur: number, fadeIn = 9, fadeOut = 10) => {
  const frame = useCurrentFrame();
  const enter = interpolate(frame, [0, fadeIn], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: easeOut,
  });
  const exit = interpolate(frame, [dur - fadeOut, dur], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const scale = interpolate(frame, [0, 14], [0.975, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: easeOut,
  });
  return {opacity: enter * exit, transform: `scale(${scale})`};
};

const rise = (
  frame: number,
  fps: number,
  delay = 0,
  yOffset = 30,
): React.CSSProperties => {
  const local = Math.max(0, frame - delay);
  const p = spring({
    frame: local,
    fps,
    config: {damping: 16, stiffness: 135, mass: 0.85},
  });
  return {
    opacity: interpolate(local, [0, 9], [0, 1], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    }),
    transform: `translateY(${interpolate(p, [0, 1], [yOffset, 0])}px)`,
  };
};

const Background: React.FC<{accent: string}> = ({accent}) => {
  const frame = useCurrentFrame();
  const gridShift = (frame * 0.55) % 64;
  const x1 = Math.sin(frame * 0.017) * 55;
  const y1 = Math.cos(frame * 0.014) * 45;
  const x2 = Math.cos(frame * 0.015) * 60;
  const y2 = Math.sin(frame * 0.013) * 48;

  return (
    <AbsoluteFill style={{backgroundColor: COLORS.bg, overflow: 'hidden'}}>
      <div
        style={{
          position: 'absolute',
          width: 760,
          height: 760,
          borderRadius: 999,
          top: -220 + y1,
          right: -190 + x1,
          background: `radial-gradient(circle, ${accent}34 0%, ${accent}00 70%)`,
          filter: 'blur(26px)',
        }}
      />
      <div
        style={{
          position: 'absolute',
          width: 680,
          height: 680,
          borderRadius: 999,
          bottom: -180 + y2,
          left: -170 + x2,
          background: `radial-gradient(circle, ${COLORS.indigo}28 0%, ${COLORS.indigo}00 70%)`,
          filter: 'blur(28px)',
        }}
      />
      <div
        style={{
          position: 'absolute',
          inset: -64,
          backgroundImage:
            'linear-gradient(rgba(148,163,184,0.06) 1px, transparent 1px), linear-gradient(90deg, rgba(148,163,184,0.06) 1px, transparent 1px)',
          backgroundSize: '64px 64px',
          transform: `translate(${gridShift * 0.2}px, ${gridShift}px)`,
        }}
      />
    </AbsoluteFill>
  );
};

const ChromeHeader: React.FC<{activeIndex: number; totalFrames: number}> = ({
  activeIndex,
  totalFrames,
}) => {
  const frame = useCurrentFrame();
  const active = SCENES[activeIndex];
  const progress = interpolate(frame, [0, totalFrames], [0, 100], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <div
      style={{
        position: 'absolute',
        top: 52,
        left: 56,
        right: 56,
        display: 'flex',
        flexDirection: 'column',
        gap: 18,
      }}>
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 12,
            fontFamily: FONT_MONO,
            fontSize: 22,
            fontWeight: 700,
            color: COLORS.text,
            letterSpacing: 0.4,
          }}>
          <span
            style={{
              width: 14,
              height: 14,
              borderRadius: 999,
              backgroundColor: active.accent,
              boxShadow: `0 0 18px ${active.accent}`,
              display: 'inline-block',
            }}
          />
          <span>TERMUX // AI STUDIO</span>
        </div>
        <div
          style={{
            fontFamily: FONT_MONO,
            fontSize: 20,
            fontWeight: 700,
            color: active.accent,
            padding: '8px 18px',
            borderRadius: 999,
            border: `1.5px solid ${active.accent}66`,
            backgroundColor: `${active.accent}18`,
          }}>
          {`0${activeIndex + 1} · ${active.label}`}
        </div>
      </div>

      {/* Progress segments */}
      <div style={{display: 'flex', gap: 8}}>
        {SCENES.map((s, idx) => {
          const isPast = idx < activeIndex;
          const isCurrent = idx === activeIndex;
          const segPct = isCurrent
            ? interpolate(frame, [s.start, s.start + s.dur], [0, 100], {
                extrapolateLeft: 'clamp',
                extrapolateRight: 'clamp',
              })
            : isPast
              ? 100
              : 0;
          return (
            <div
              key={s.label}
              style={{
                flex: 1,
                height: 6,
                borderRadius: 999,
                backgroundColor: 'rgba(148,163,184,0.2)',
                overflow: 'hidden',
              }}>
              <div
                style={{
                  width: `${segPct}%`,
                  height: '100%',
                  backgroundColor: isCurrent ? active.accent : s.accent,
                }}
              />
            </div>
          );
        })}
      </div>

      {/* Thin live timer */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          fontFamily: FONT_MONO,
          fontSize: 18,
          color: COLORS.dim,
        }}>
        <span>{`~/AI video Editor`}</span>
        <span>{`${((frame / 30)).toFixed(1)}s / 40.0s · ${Math.round(progress)}%`}</span>
      </div>
    </div>
  );
};

type TermLine = {
  type: 'cmd' | 'out' | 'ok' | 'warn' | 'dim';
  text: string;
  startFrame: number;
  speed?: number; // chars per frame for cmd
};

const TerminalWindow: React.FC<{
  title: string;
  accent: string;
  lines: TermLine[];
  fontSize?: number;
}> = ({title, accent, lines, fontSize = 23}) => {
  const frame = useCurrentFrame();
  const blink = Math.floor(frame / 10) % 2 === 0;

  return (
    <div
      style={{
        width: '100%',
        borderRadius: 24,
        overflow: 'hidden',
        border: `1.5px solid ${COLORS.border}`,
        backgroundColor: COLORS.terminal,
        boxShadow: '0 28px 64px rgba(0,0,0,0.52)',
      }}>
      {/* Title bar */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '16px 24px',
          backgroundColor: COLORS.terminalBar,
          borderBottom: `1px solid ${COLORS.border}`,
        }}>
        <div style={{display: 'flex', alignItems: 'center', gap: 10}}>
          <span
            style={{
              width: 14,
              height: 14,
              borderRadius: 999,
              backgroundColor: '#FB7185',
            }}
          />
          <span
            style={{
              width: 14,
              height: 14,
              borderRadius: 999,
              backgroundColor: '#FBBF24',
            }}
          />
          <span
            style={{
              width: 14,
              height: 14,
              borderRadius: 999,
              backgroundColor: '#34D399',
            }}
          />
        </div>
        <span
          style={{
            fontFamily: FONT_MONO,
            fontSize: 19,
            color: COLORS.muted,
          }}>
          {title}
        </span>
        <span
          style={{
            fontFamily: FONT_MONO,
            fontSize: 17,
            color: accent,
            fontWeight: 700,
          }}>
          bash
        </span>
      </div>

      {/* Body */}
      <div
        style={{
          padding: '28px 26px',
          display: 'flex',
          flexDirection: 'column',
          gap: 14,
          fontFamily: FONT_MONO,
          fontSize,
          lineHeight: 1.45,
        }}>
        {lines.map((line, idx) => {
          if (frame < line.startFrame) {
            return null;
          }
          const local = frame - line.startFrame;
          if (line.type === 'cmd') {
            const cps = line.speed ?? 1.8;
            const visibleChars = Math.min(
              line.text.length,
              Math.floor(local * cps),
            );
            const shown = line.text.slice(0, visibleChars);
            const typing = visibleChars < line.text.length;
            const isLastCmd =
              idx === lines.length - 1 ||
              frame < lines[idx + 1].startFrame;

            return (
              <div
                key={`${idx}-${line.text}`}
                style={{
                  display: 'flex',
                  alignItems: 'flex-start',
                  gap: 10,
                  wordBreak: 'break-word',
                }}>
                <span style={{color: accent, fontWeight: 700, flexShrink: 0}}>
                  $
                </span>
                <span style={{color: COLORS.text}}>
                  {shown}
                  {(typing || (isLastCmd && blink)) && (
                    <span
                      style={{
                        display: 'inline-block',
                        width: 12,
                        height: fontSize * 1.05,
                        backgroundColor: accent,
                        marginLeft: 4,
                        verticalAlign: 'middle',
                      }}
                    />
                  )}
                </span>
              </div>
            );
          }

          const lineColor =
            line.type === 'ok'
              ? COLORS.emerald
              : line.type === 'warn'
                ? COLORS.amber
                : line.type === 'dim'
                  ? COLORS.dim
                  : '#CBD5E1';

          const op = interpolate(local, [0, 7], [0, 1], {
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
          });

          return (
            <div
              key={`${idx}-${line.text}`}
              style={{
                color: lineColor,
                opacity: op,
                paddingLeft: 18,
                borderLeft:
                  line.type === 'ok'
                    ? `3px solid ${COLORS.emerald}`
                    : line.type === 'warn'
                      ? `3px solid ${COLORS.amber}`
                      : '3px solid transparent',
                wordBreak: 'break-word',
              }}>
              {line.text}
            </div>
          );
        })}
      </div>
    </div>
  );
};

const Pill: React.FC<{label: string; value: string; color: string}> = ({
  label,
  value,
  color,
}) => (
  <div
    style={{
      flex: 1,
      minWidth: 210,
      padding: '18px 20px',
      borderRadius: 18,
      backgroundColor: COLORS.surface,
      border: `1.5px solid ${color}44`,
      display: 'flex',
      flexDirection: 'column',
      gap: 6,
    }}>
    <span
      style={{
        fontFamily: FONT_MONO,
        fontSize: 17,
        color: COLORS.dim,
        letterSpacing: 0.8,
        textTransform: 'uppercase',
      }}>
      {label}
    </span>
    <span
      style={{
        fontFamily: FONT_SANS,
        fontSize: 28,
        fontWeight: 800,
        color,
      }}>
      {value}
    </span>
  </div>
);

const SceneIntro: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const env = useSceneEnvelope(SCENES[0].dur, 10, 10);

  return (
    <AbsoluteFill
      style={{
        ...env,
        padding: '220px 56px 96px',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        gap: 36,
      }}>
      <div
        style={{
          ...rise(frame, fps, 0),
          alignSelf: 'flex-start',
          fontFamily: FONT_MONO,
          fontSize: 22,
          fontWeight: 700,
          color: COLORS.cyan,
          padding: '10px 22px',
          borderRadius: 999,
          backgroundColor: 'rgba(34,211,238,0.14)',
          border: '1.5px solid rgba(34,211,238,0.45)',
        }}>
        ANDROID · TERMUX CLI SETUP
      </div>

      <h1
        style={{
          ...rise(frame, fps, 8),
          margin: 0,
          fontFamily: FONT_SANS,
          fontSize: 70,
          lineHeight: 1.06,
          fontWeight: 900,
          letterSpacing: -1.5,
          color: COLORS.text,
        }}>
        How I Built an{' '}
        <span style={{color: COLORS.cyan}}>AI Video Studio</span> Right Inside
        Termux
      </h1>

      <p
        style={{
          ...rise(frame, fps, 16),
          margin: 0,
          fontFamily: FONT_SANS,
          fontSize: 31,
          lineHeight: 1.4,
          color: COLORS.muted,
        }}>
        Local CLI muscle on a tight phone budget — paired with cloud rendering
        for heavy motion graphics.
      </p>

      <div
        style={{
          ...rise(frame, fps, 24),
          display: 'flex',
          flexWrap: 'wrap',
          gap: 16,
          marginTop: 8,
        }}>
        <Pill label="CPU Arch" value="aarch64" color={COLORS.cyan} />
        <Pill label="RAM" value="3.5 GB total" color={COLORS.amber} />
        <Pill label="Free Disk" value="1.8 GB free" color={COLORS.emerald} />
        <Pill label="Runtimes" value="Node 24 · Py 3.14" color={COLORS.indigo} />
      </div>

      <div
        style={{
          ...rise(frame, fps, 36),
          fontFamily: FONT_MONO,
          fontSize: 22,
          color: COLORS.dim,
          marginTop: 12,
        }}>
        {'Tools: FFmpeg · whisper.cpp · yt-dlp · Remotion · HyperFrames'}
      </div>
    </AbsoluteFill>
  );
};

const SceneFolders: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const env = useSceneEnvelope(SCENES[1].dur);

  const folders = [
    {name: 'References/', desc: 'Style & pacing inspiration', color: COLORS.pink},
    {name: 'Approved Videos/', desc: 'Finished benchmarks', color: COLORS.emerald},
    {name: 'Editing Style/', desc: 'Rules, hooks & captions', color: COLORS.amber},
    {name: 'Brand Kit/', desc: 'Logos, colors & fonts', color: COLORS.cyan},
    {name: 'Raw/', desc: 'One folder per video project', color: COLORS.indigo},
    {name: 'Exports/', desc: 'Drafts & rendered MP4s', color: COLORS.sky},
    {name: 'news-explainers/', desc: 'Remotion Git repo + Actions', color: COLORS.emerald},
  ];

  return (
    <AbsoluteFill
      style={{
        ...env,
        padding: '210px 56px 90px',
        display: 'flex',
        flexDirection: 'column',
        gap: 28,
      }}>
      <div style={rise(frame, fps, 0)}>
        <div
          style={{
            fontFamily: FONT_MONO,
            fontSize: 20,
            color: COLORS.indigo,
            marginBottom: 10,
            fontWeight: 700,
          }}>
          STEP 1 · STUDIO ARCHITECTURE
        </div>
        <h2
          style={{
            margin: 0,
            fontFamily: FONT_SANS,
            fontSize: 54,
            fontWeight: 900,
            color: COLORS.text,
            letterSpacing: -1,
          }}>
          One clean home for every asset
        </h2>
      </div>

      <div style={rise(frame, fps, 8)}>
        <TerminalWindow
          title="termux • ~"
          accent={COLORS.indigo}
          fontSize={21}
          lines={[
            {
              type: 'cmd',
              text: 'mkdir -p "AI video Editor" && mv news-explainers "AI video Editor/"',
              startFrame: 6,
              speed: 2.3,
            },
            {
              type: 'cmd',
              text: 'cd ~/"AI video Editor" && mkdir -p References "Approved Videos" "Editing Style" "Brand Kit" Raw Exports',
              startFrame: 38,
              speed: 3.1,
            },
            {
              type: 'ok',
              text: '✓ Created 6 folders + short README.md in each',
              startFrame: 78,
            },
          ]}
        />
      </div>

      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          gap: 13,
          marginTop: 6,
        }}>
        {folders.map((f, i) => (
          <div
            key={f.name}
            style={{
              ...rise(frame, fps, 70 + i * 8, 22),
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: '17px 24px',
              borderRadius: 16,
              backgroundColor: COLORS.surface,
              border: `1.5px solid ${f.color}38`,
            }}>
            <span
              style={{
                fontFamily: FONT_MONO,
                fontSize: 24,
                fontWeight: 700,
                color: f.color,
              }}>
              {f.name}
            </span>
            <span
              style={{
                fontFamily: FONT_SANS,
                fontSize: 24,
                color: COLORS.muted,
              }}>
              {f.desc}
            </span>
          </div>
        ))}
      </div>
    </AbsoluteFill>
  );
};

const SceneFFmpeg: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const env = useSceneEnvelope(SCENES[2].dur);

  return (
    <AbsoluteFill
      style={{
        ...env,
        padding: '215px 56px 96px',
        display: 'flex',
        flexDirection: 'column',
        gap: 30,
      }}>
      <div style={rise(frame, fps, 0)}>
        <div
          style={{
            fontFamily: FONT_MONO,
            fontSize: 20,
            color: COLORS.emerald,
            marginBottom: 10,
            fontWeight: 700,
          }}>
          STEP 2 · LOCAL VIDEO ENGINE
        </div>
        <h2
          style={{
            margin: 0,
            fontFamily: FONT_SANS,
            fontSize: 56,
            fontWeight: 900,
            color: COLORS.text,
            letterSpacing: -1,
          }}>
          FFmpeg 9.1 + ffprobe
        </h2>
        <p
          style={{
            margin: '12px 0 0',
            fontFamily: FONT_SANS,
            fontSize: 27,
            color: COLORS.muted,
          }}>
          Trim, probe, resample audio, synthesize SFX, and mux final MP4s right
          on the phone.
        </p>
      </div>

      <div style={rise(frame, fps, 10)}>
        <TerminalWindow
          title="termux • apt + ffmpeg"
          accent={COLORS.emerald}
          fontSize={21}
          lines={[
            {
              type: 'cmd',
              text: 'apt-get install -y ffmpeg cmake && apt-get clean',
              startFrame: 6,
              speed: 2.0,
            },
            {
              type: 'ok',
              text: 'ffmpeg version 9.1 · ffprobe 9.1 (216 MB total)',
              startFrame: 36,
            },
            {
              type: 'cmd',
              text: 'ffprobe -v error -show_entries stream=codec_name,width,height -of compact sample-reel.mp4',
              startFrame: 52,
              speed: 2.8,
            },
            {
              type: 'out',
              text: 'stream|codec_name=h264|width=1080|height=1920',
              startFrame: 92,
            },
            {
              type: 'out',
              text: 'format|duration=18.000000|size=1243900',
              startFrame: 102,
            },
            {
              type: 'cmd',
              text: 'ffmpeg -i sample-reel.mp4 -t 3 -c:v libx264 -preset ultrafast sample-3s.mp4',
              startFrame: 118,
              speed: 2.7,
            },
            {
              type: 'ok',
              text: '✓ Trimmed 3s H.264 clip (264K) + 16kHz WAV (157K)',
              startFrame: 155,
            },
          ]}
        />
      </div>

      <div style={{...rise(frame, fps, 130), display: 'flex', gap: 16}}>
        <Pill label="Install" value="apt (native)" color={COLORS.emerald} />
        <Pill label="Cleanup" value="apt-get clean" color={COLORS.cyan} />
      </div>
    </AbsoluteFill>
  );
};

const SceneWhisper: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const env = useSceneEnvelope(SCENES[3].dur);

  return (
    <AbsoluteFill
      style={{
        ...env,
        padding: '215px 56px 96px',
        display: 'flex',
        flexDirection: 'column',
        gap: 28,
      }}>
      <div style={rise(frame, fps, 0)}>
        <div
          style={{
            fontFamily: FONT_MONO,
            fontSize: 20,
            color: COLORS.amber,
            marginBottom: 10,
            fontWeight: 700,
          }}>
          STEP 3 · OFFLINE TRANSCRIPTION
        </div>
        <h2
          style={{
            margin: 0,
            fontFamily: FONT_SANS,
            fontSize: 56,
            fontWeight: 900,
            color: COLORS.text,
            letterSpacing: -1,
          }}>
          whisper.cpp built for low RAM
        </h2>
      </div>

      <div style={rise(frame, fps, 8)}>
        <TerminalWindow
          title="termux • cmake static build"
          accent={COLORS.amber}
          fontSize={20}
          lines={[
            {
              type: 'cmd',
              text: 'git clone --depth 1 https://github.com/ggml-org/whisper.cpp.git',
              startFrame: 4,
              speed: 2.5,
            },
            {
              type: 'cmd',
              text: 'cmake -DBUILD_SHARED_LIBS=OFF -DGGML_OPENMP=OFF -DGGML_NATIVE=ON && cmake --build -j2',
              startFrame: 32,
              speed: 3.1,
            },
            {
              type: 'ok',
              text: '✓ Built whisper-cli (2.7 MB) + ggml-tiny.bin (75 MB)',
              startFrame: 66,
            },
            {
              type: 'cmd',
              text: 'whisper-cli -m ggml-tiny.bin -f jfk.wav -osrt -of jfk',
              startFrame: 84,
              speed: 2.3,
            },
            {
              type: 'out',
              text: '1  00:00:00,000 --> 00:00:10,560',
              startFrame: 118,
            },
          ]}
        />
      </div>

      {/* Real SRT preview card */}
      <div
        style={{
          ...rise(frame, fps, 122),
          padding: '26px 28px',
          borderRadius: 22,
          backgroundColor: 'rgba(251,191,36,0.1)',
          border: '1.5px solid rgba(251,191,36,0.45)',
          display: 'flex',
          flexDirection: 'column',
          gap: 12,
        }}>
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            fontFamily: FONT_MONO,
            fontSize: 19,
            color: COLORS.amber,
            fontWeight: 700,
          }}>
          <span>REAL SRT OUTPUT · Raw/termux-studio-setup/jfk.srt</span>
          <span>00:00 → 00:10.56</span>
        </div>
        <div
          style={{
            fontFamily: FONT_SANS,
            fontSize: 29,
            lineHeight: 1.38,
            fontWeight: 700,
            color: COLORS.text,
          }}>
          “And so, my fellow Americans, ask not what your country can do for
          you, ask what you can do for your country.”
        </div>
      </div>
    </AbsoluteFill>
  );
};

const SceneYtDlp: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const env = useSceneEnvelope(SCENES[4].dur);

  return (
    <AbsoluteFill
      style={{
        ...env,
        padding: '220px 56px 96px',
        display: 'flex',
        flexDirection: 'column',
        gap: 30,
      }}>
      <div style={rise(frame, fps, 0)}>
        <div
          style={{
            fontFamily: FONT_MONO,
            fontSize: 20,
            color: COLORS.pink,
            marginBottom: 10,
            fontWeight: 700,
          }}>
          STEP 4 · REFERENCE FETCHER
        </div>
        <h2
          style={{
            margin: 0,
            fontFamily: FONT_SANS,
            fontSize: 56,
            fontWeight: 900,
            color: COLORS.text,
            letterSpacing: -1,
          }}>
          yt-dlp + Node JS runtime
        </h2>
      </div>

      <div style={rise(frame, fps, 10)}>
        <TerminalWindow
          title="termux • pip + config"
          accent={COLORS.pink}
          fontSize={21}
          lines={[
            {
              type: 'cmd',
              text: 'pip install --no-cache-dir yt-dlp',
              startFrame: 6,
              speed: 1.8,
            },
            {
              type: 'ok',
              text: 'Successfully installed yt-dlp-2026.12.12',
              startFrame: 28,
            },
            {
              type: 'cmd',
              text: 'echo "--js-runtimes node" > ~/.config/yt-dlp/config',
              startFrame: 42,
              speed: 2.3,
            },
            {
              type: 'cmd',
              text: 'yt-dlp --skip-download --print "%(id)s | %(title)s | %(uploader)s | %(duration)ss" <url>',
              startFrame: 70,
              speed: 2.8,
            },
            {
              type: 'ok',
              text: 'jNQXAC9IVRw | Me at the zoo | jawed | 19s',
              startFrame: 108,
            },
            {
              type: 'dim',
              text: '395 - 320x240 (240p) + 251 - audio only (medium)',
              startFrame: 118,
            },
          ]}
        />
      </div>

      <div
        style={{
          ...rise(frame, fps, 108),
          padding: '22px 26px',
          borderRadius: 18,
          backgroundColor: COLORS.surface,
          border: '1.5px solid rgba(244,114,182,0.35)',
          fontFamily: FONT_SANS,
          fontSize: 25,
          lineHeight: 1.4,
          color: COLORS.muted,
        }}>
        Tip: reusing installed <strong style={{color: COLORS.text}}>Node v24</strong> avoids installing Deno, keeping storage super lean.
      </div>
    </AbsoluteFill>
  );
};

const SceneCloud: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const env = useSceneEnvelope(SCENES[5].dur);

  return (
    <AbsoluteFill
      style={{
        ...env,
        padding: '215px 56px 96px',
        display: 'flex',
        flexDirection: 'column',
        gap: 28,
      }}>
      <div style={rise(frame, fps, 0)}>
        <div
          style={{
            fontFamily: FONT_MONO,
            fontSize: 20,
            color: COLORS.sky,
            marginBottom: 10,
            fontWeight: 700,
          }}>
          STEP 5 · SMART LOCAL vs. CLOUD SPLIT
        </div>
        <h2
          style={{
            margin: 0,
            fontFamily: FONT_SANS,
            fontSize: 52,
            fontWeight: 900,
            color: COLORS.text,
            letterSpacing: -1,
          }}>
          Skip Chromium on Termux.
          <br />
          <span style={{color: COLORS.sky}}>Render in GitHub Actions.</span>
        </h2>
      </div>

      {/* Why box */}
      <div
        style={{
          ...rise(frame, fps, 12),
          padding: '22px 26px',
          borderRadius: 20,
          backgroundColor: 'rgba(251,113,133,0.12)',
          border: '1.5px solid rgba(251,113,133,0.45)',
          fontFamily: FONT_SANS,
          fontSize: 25,
          color: COLORS.text,
          lineHeight: 1.4,
        }}>
        <strong style={{color: COLORS.red}}>Why?</strong> Android/Termux uses{' '}
        <strong>Bionic libc</strong> — glibc Linux headless Chromium won’t run
        natively and wastes ~500 MB+ RAM/disk.
      </div>

      {/* Two cloud cards */}
      <div style={{display: 'flex', flexDirection: 'column', gap: 18}}>
        <div
          style={{
            ...rise(frame, fps, 24),
            padding: '28px',
            borderRadius: 22,
            backgroundColor: COLORS.surface,
            border: `1.5px solid ${COLORS.cyan}55`,
            display: 'flex',
            flexDirection: 'column',
            gap: 10,
          }}>
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
            }}>
            <span
              style={{
                fontFamily: FONT_SANS,
                fontSize: 34,
                fontWeight: 900,
                color: COLORS.cyan,
              }}>
              Remotion (Active)
            </span>
            <span
              style={{
                fontFamily: FONT_MONO,
                fontSize: 18,
                color: COLORS.emerald,
                padding: '6px 14px',
                borderRadius: 999,
                backgroundColor: 'rgba(52,211,153,0.14)',
              }}>
              RENDERING THIS VIDEO
            </span>
          </div>
          <span
            style={{
              fontFamily: FONT_MONO,
              fontSize: 21,
              color: COLORS.muted,
            }}>
            gh workflow run render-reel.yml → out/*.mp4
          </span>
        </div>

        <div
          style={{
            ...rise(frame, fps, 38),
            padding: '28px',
            borderRadius: 22,
            backgroundColor: COLORS.surface,
            border: `1.5px solid ${COLORS.indigo}55`,
            display: 'flex',
            flexDirection: 'column',
            gap: 10,
          }}>
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
            }}>
            <span
              style={{
                fontFamily: FONT_SANS,
                fontSize: 34,
                fontWeight: 900,
                color: COLORS.indigo,
              }}>
              HyperFrames 0.10.63
            </span>
            <span
              style={{
                fontFamily: FONT_MONO,
                fontSize: 18,
                color: COLORS.amber,
                padding: '6px 14px',
                borderRadius: 999,
                backgroundColor: 'rgba(251,191,36,0.14)',
              }}>
              CLOUD-READY
            </span>
          </div>
          <span
            style={{
              fontFamily: FONT_MONO,
              fontSize: 21,
              color: COLORS.muted,
            }}>
            Node ≥22.19 ✓ (v24.24) · Puppeteer → GitHub Actions
          </span>
        </div>
      </div>

      <div
        style={{
          ...rise(frame, fps, 56),
          fontFamily: FONT_MONO,
          fontSize: 21,
          color: COLORS.dim,
        }}>
        ✓ gh 2.108.0 authenticated · zero local Chrome bloat
      </div>
    </AbsoluteFill>
  );
};

const ScenePipeline: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const env = useSceneEnvelope(SCENES[6].dur, 10, 14);

  const steps = [
    {num: '1', tool: 'yt-dlp', role: 'Pull reference metadata/media', color: COLORS.pink},
    {num: '2', tool: 'whisper-cli', role: 'Generate real SRT captions', color: COLORS.amber},
    {num: '3', tool: 'Remotion / HyperFrames', role: 'Cloud-render 9:16 video', color: COLORS.sky},
    {num: '4', tool: 'FFmpeg + ffprobe', role: 'Mux audio, faststart & verify', color: COLORS.emerald},
  ];

  return (
    <AbsoluteFill
      style={{
        ...env,
        padding: '215px 56px 96px',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        gap: 30,
      }}>
      <div style={rise(frame, fps, 0)}>
        <div
          style={{
            fontFamily: FONT_MONO,
            fontSize: 20,
            color: COLORS.emerald,
            marginBottom: 10,
            fontWeight: 700,
          }}>
          EFFICIENT HYBRID WORKFLOW
        </div>
        <h2
          style={{
            margin: 0,
            fontFamily: FONT_SANS,
            fontSize: 58,
            fontWeight: 900,
            color: COLORS.text,
            letterSpacing: -1.2,
          }}>
          Built this video with every tool working together
        </h2>
      </div>

      <div style={{display: 'flex', flexDirection: 'column', gap: 16}}>
        {steps.map((s, idx) => (
          <div
            key={s.tool}
            style={{
              ...rise(frame, fps, 14 + idx * 10, 26),
              display: 'flex',
              alignItems: 'center',
              gap: 22,
              padding: '22px 26px',
              borderRadius: 20,
              backgroundColor: COLORS.surface,
              border: `1.5px solid ${s.color}48`,
            }}>
            <div
              style={{
                width: 48,
                height: 48,
                borderRadius: 14,
                backgroundColor: `${s.color}22`,
                border: `1.5px solid ${s.color}`,
                color: s.color,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontFamily: FONT_MONO,
                fontSize: 24,
                fontWeight: 800,
                flexShrink: 0,
              }}>
              {s.num}
            </div>
            <div style={{display: 'flex', flexDirection: 'column', gap: 4}}>
              <span
                style={{
                  fontFamily: FONT_SANS,
                  fontSize: 30,
                  fontWeight: 800,
                  color: s.color,
                }}>
                {s.tool}
              </span>
              <span
                style={{
                  fontFamily: FONT_SANS,
                  fontSize: 24,
                  color: COLORS.muted,
                }}>
                {s.role}
              </span>
            </div>
          </div>
        ))}
      </div>

      <div
        style={{
          ...rise(frame, fps, 60),
          marginTop: 8,
          padding: '22px 26px',
          borderRadius: 20,
          backgroundColor: 'rgba(52,211,153,0.12)',
          border: '1.5px solid rgba(52,211,153,0.5)',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          fontFamily: FONT_MONO,
          fontSize: 22,
        }}>
        <span style={{color: COLORS.text, fontWeight: 700}}>
          Exports/termux-studio-setup.mp4
        </span>
        <span style={{color: COLORS.emerald, fontWeight: 700}}>
          1.8 GB FREE
        </span>
      </div>
    </AbsoluteFill>
  );
};

export const TermuxStudioSetup: React.FC = () => {
  const frame = useCurrentFrame();
  const {durationInFrames} = useVideoConfig();

  let activeIndex = 0;
  for (let i = 0; i < SCENES.length; i++) {
    if (frame >= SCENES[i].start) {
      activeIndex = i;
    }
  }

  return (
    <AbsoluteFill style={{backgroundColor: COLORS.bg}}>
      <Background accent={SCENES[activeIndex].accent} />

      <Sequence from={SCENES[0].start} durationInFrames={SCENES[0].dur}>
        <SceneIntro />
      </Sequence>
      <Sequence from={SCENES[1].start} durationInFrames={SCENES[1].dur}>
        <SceneFolders />
      </Sequence>
      <Sequence from={SCENES[2].start} durationInFrames={SCENES[2].dur}>
        <SceneFFmpeg />
      </Sequence>
      <Sequence from={SCENES[3].start} durationInFrames={SCENES[3].dur}>
        <SceneWhisper />
      </Sequence>
      <Sequence from={SCENES[4].start} durationInFrames={SCENES[4].dur}>
        <SceneYtDlp />
      </Sequence>
      <Sequence from={SCENES[5].start} durationInFrames={SCENES[5].dur}>
        <SceneCloud />
      </Sequence>
      <Sequence from={SCENES[6].start} durationInFrames={SCENES[6].dur}>
        <ScenePipeline />
      </Sequence>

      <ChromeHeader activeIndex={activeIndex} totalFrames={durationInFrames} />
    </AbsoluteFill>
  );
};
