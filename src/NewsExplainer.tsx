import React from 'react';
import {
  AbsoluteFill,
  Sequence,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';

export type EpisodeProps = {
  brandName: string;
  category: string;
  date: string;
  headline: string;
  points: string[];
  statValue: string;
  statLabel: string;
  takeaway: string;
  source: string;
  accentColor: string;
};

const FONT_STACK =
  'system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';

const fadeSlide = (frame: number, fps: number, delay = 0) => {
  const local = Math.max(0, frame - delay);
  const progress = spring({
    frame: local,
    fps,
    config: {damping: 18, stiffness: 120},
  });
  return {
    opacity: interpolate(local, [0, 12], [0, 1], {extrapolateRight: 'clamp'}),
    transform: `translateY(${interpolate(progress, [0, 1], [48, 0])}px)`,
  };
};

const IntroSlide: React.FC<{
  category: string;
  date: string;
  headline: string;
  accentColor: string;
}> = ({category, date, headline, accentColor}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const lineScale = spring({
    frame: Math.max(0, frame - 8),
    fps,
    config: {damping: 20},
  });

  return (
    <AbsoluteFill
      style={{
        justifyContent: 'center',
        padding: '0 84px',
      }}
    >
      <div
        style={{
          ...fadeSlide(frame, fps, 0),
          display: 'inline-flex',
          alignItems: 'center',
          alignSelf: 'flex-start',
          gap: 16,
          padding: '14px 28px',
          borderRadius: 999,
          backgroundColor: 'rgba(255,255,255,0.08)',
          border: `2px solid ${accentColor}`,
          color: accentColor,
          fontSize: 30,
          fontWeight: 800,
          letterSpacing: 3,
          marginBottom: 42,
        }}
      >
        <span>{category}</span>
        <span style={{opacity: 0.45}}>•</span>
        <span style={{color: '#E2E8F0', fontWeight: 600}}>{date}</span>
      </div>

      <h1
        style={{
          ...fadeSlide(frame, fps, 6),
          color: '#F8FAFC',
          fontSize: 92,
          lineHeight: 1.08,
          fontWeight: 900,
          letterSpacing: -2,
          margin: 0,
        }}
      >
        {headline}
      </h1>

      <div
        style={{
          marginTop: 56,
          height: 10,
          width: 240,
          borderRadius: 999,
          backgroundColor: accentColor,
          transformOrigin: 'left center',
          transform: `scaleX(${lineScale})`,
        }}
      />

      <p
        style={{
          ...fadeSlide(frame, fps, 18),
          color: '#94A3B8',
          fontSize: 38,
          fontWeight: 500,
          marginTop: 36,
        }}
      >
        Here is what you need to know →
      </p>
    </AbsoluteFill>
  );
};

const PointsSlide: React.FC<{
  points: string[];
  accentColor: string;
}> = ({points, accentColor}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();

  return (
    <AbsoluteFill
      style={{
        justifyContent: 'center',
        padding: '0 76px',
      }}
    >
      <div
        style={{
          ...fadeSlide(frame, fps, 0),
          color: accentColor,
          fontSize: 34,
          fontWeight: 800,
          letterSpacing: 4,
          marginBottom: 48,
        }}
      >
        3 KEY TAKEAWAYS
      </div>

      <div style={{display: 'flex', flexDirection: 'column', gap: 38}}>
        {points.slice(0, 3).map((point, i) => {
          const delay = 10 + i * 38;
          return (
            <div
              key={i}
              style={{
                ...fadeSlide(frame, fps, delay),
                display: 'flex',
                alignItems: 'flex-start',
                gap: 28,
                padding: '38px 36px',
                borderRadius: 28,
                backgroundColor: 'rgba(15, 23, 42, 0.92)',
                border: '2px solid rgba(148, 163, 184, 0.22)',
              }}
            >
              <div
                style={{
                  minWidth: 68,
                  height: 68,
                  borderRadius: 20,
                  backgroundColor: accentColor,
                  color: '#020617',
                  fontSize: 36,
                  fontWeight: 900,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                {i + 1}
              </div>
              <p
                style={{
                  margin: 0,
                  color: '#F1F5F9',
                  fontSize: 40,
                  lineHeight: 1.32,
                  fontWeight: 600,
                }}
              >
                {point}
              </p>
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

const StatSlide: React.FC<{
  statValue: string;
  statLabel: string;
  takeaway: string;
  accentColor: string;
}> = ({statValue, statLabel, takeaway, accentColor}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const pop = spring({
    frame,
    fps,
    config: {damping: 12, stiffness: 140},
  });

  return (
    <AbsoluteFill
      style={{
        justifyContent: 'center',
        alignItems: 'center',
        padding: '0 84px',
        textAlign: 'center',
      }}
    >
      <div
        style={{
          color: '#94A3B8',
          fontSize: 32,
          fontWeight: 800,
          letterSpacing: 4,
          marginBottom: 24,
        }}
      >
        BY THE NUMBERS
      </div>

      <div
        style={{
          fontSize: 196,
          lineHeight: 1,
          fontWeight: 900,
          color: accentColor,
          transform: `scale(${interpolate(pop, [0, 1], [0.7, 1])})`,
          marginBottom: 24,
        }}
      >
        {statValue}
      </div>

      <div
        style={{
          ...fadeSlide(frame, fps, 10),
          fontSize: 44,
          fontWeight: 700,
          color: '#E2E8F0',
          marginBottom: 72,
        }}
      >
        {statLabel}
      </div>

      <div
        style={{
          ...fadeSlide(frame, fps, 24),
          padding: '40px 44px',
          borderRadius: 28,
          backgroundColor: 'rgba(255,255,255,0.06)',
          borderLeft: `8px solid ${accentColor}`,
          textAlign: 'left',
          width: '100%',
        }}
      >
        <div
          style={{
            color: accentColor,
            fontSize: 28,
            fontWeight: 800,
            letterSpacing: 3,
            marginBottom: 14,
          }}
        >
          BOTTOM LINE
        </div>
        <p
          style={{
            margin: 0,
            color: '#F8FAFC',
            fontSize: 42,
            lineHeight: 1.32,
            fontWeight: 700,
          }}
        >
          {takeaway}
        </p>
      </div>
    </AbsoluteFill>
  );
};

export const NewsExplainer: React.FC<EpisodeProps> = ({
  brandName,
  category,
  date,
  headline,
  points,
  statValue,
  statLabel,
  takeaway,
  source,
  accentColor,
}) => {
  const frame = useCurrentFrame();
  const {durationInFrames} = useVideoConfig();
  const progress = Math.min(1, frame / Math.max(1, durationInFrames - 1));

  return (
    <AbsoluteFill
      style={{
        fontFamily: FONT_STACK,
        background:
          'radial-gradient(circle at 80% 12%, rgba(56,189,248,0.18), transparent 45%), linear-gradient(180deg, #0F172A 0%, #020617 100%)',
      }}
    >
      {/* Top progress bar & brand header */}
      <div
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          height: 10,
          backgroundColor: 'rgba(255,255,255,0.12)',
        }}
      >
        <div
          style={{
            height: '100%',
            width: `${progress * 100}%`,
            backgroundColor: accentColor,
          }}
        />
      </div>

      <div
        style={{
          position: 'absolute',
          top: 64,
          left: 76,
          right: 76,
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
        }}
      >
        <div
          style={{
            color: '#F8FAFC',
            fontSize: 32,
            fontWeight: 900,
            letterSpacing: 3,
          }}
        >
          {brandName}
        </div>
        <div
          style={{
            width: 18,
            height: 18,
            borderRadius: 999,
            backgroundColor: accentColor,
          }}
        />
      </div>

      {/* 0s - 4s (frames 0..120): Headline Hook */}
      <Sequence from={0} durationInFrames={120}>
        <IntroSlide
          category={category}
          date={date}
          headline={headline}
          accentColor={accentColor}
        />
      </Sequence>

      {/* 4s - 12s (frames 120..360): 3 Key Takeaways */}
      <Sequence from={120} durationInFrames={240}>
        <PointsSlide points={points} accentColor={accentColor} />
      </Sequence>

      {/* 12s - 18s (frames 360..540): Stat & Bottom Line */}
      <Sequence from={360} durationInFrames={180}>
        <StatSlide
          statValue={statValue}
          statLabel={statLabel}
          takeaway={takeaway}
          accentColor={accentColor}
        />
      </Sequence>

      {/* Footer source line */}
      <div
        style={{
          position: 'absolute',
          bottom: 72,
          left: 76,
          right: 76,
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          color: '#64748B',
          fontSize: 26,
          fontWeight: 600,
          borderTop: '2px solid rgba(148,163,184,0.18)',
          paddingTop: 22,
        }}
      >
        <span>Source: {source}</span>
        <span>Follow for daily explainers</span>
      </div>
    </AbsoluteFill>
  );
};
