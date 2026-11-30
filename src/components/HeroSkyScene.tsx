import React from 'react'
import type { BirdAtmosphere, SkyThemeSpec } from '../utils/skyTheme'

interface BirdSpec {
  id: string
  topPct: number
  size: number
  opacity: number
  durationSec: number
  delaySec: number
  flapSec: number
  bobSec: number
  direction: 'ltr' | 'rtl'
}

const BIRD_FLOCKS: Record<Exclude<BirdAtmosphere, 'none'>, BirdSpec[]> = {
  dawn: [
    { id: 'd1', topPct: 67, size: 18, opacity: 0.44, durationSec: 21, delaySec: -4, flapSec: 1.55, bobSec: 4.8, direction: 'ltr' },
    { id: 'd2', topPct: 72, size: 14, opacity: 0.34, durationSec: 24, delaySec: -13, flapSec: 1.75, bobSec: 5.4, direction: 'ltr' },
    { id: 'd3', topPct: 64, size: 12, opacity: 0.28, durationSec: 27, delaySec: -20, flapSec: 1.45, bobSec: 4.4, direction: 'ltr' },
  ],
  morning: [
    { id: 'm1', topPct: 66, size: 19, opacity: 0.48, durationSec: 18, delaySec: -3, flapSec: 1.35, bobSec: 4.2, direction: 'ltr' },
    { id: 'm2', topPct: 72, size: 15, opacity: 0.38, durationSec: 21, delaySec: -9, flapSec: 1.5, bobSec: 4.9, direction: 'ltr' },
    { id: 'm3', topPct: 64, size: 13, opacity: 0.32, durationSec: 24, delaySec: -15, flapSec: 1.3, bobSec: 4.5, direction: 'ltr' },
    { id: 'm4', topPct: 75, size: 12, opacity: 0.30, durationSec: 20, delaySec: -6, flapSec: 1.6, bobSec: 5.1, direction: 'ltr' },
    { id: 'm5', topPct: 69, size: 16, opacity: 0.36, durationSec: 23, delaySec: -19, flapSec: 1.45, bobSec: 4.6, direction: 'ltr' },
  ],
  afternoon: [
    { id: 'a1', topPct: 67, size: 18, opacity: 0.50, durationSec: 19, delaySec: -3, flapSec: 1.45, bobSec: 4.6, direction: 'rtl' },
    { id: 'a2', topPct: 72, size: 15, opacity: 0.40, durationSec: 22, delaySec: -10, flapSec: 1.6, bobSec: 5.2, direction: 'rtl' },
    { id: 'a3', topPct: 64, size: 13, opacity: 0.32, durationSec: 25, delaySec: -16, flapSec: 1.4, bobSec: 4.3, direction: 'rtl' },
    { id: 'a4', topPct: 75, size: 12, opacity: 0.30, durationSec: 21, delaySec: -7, flapSec: 1.7, bobSec: 5.0, direction: 'rtl' },
  ],
  dusk: [
    { id: 'u1', topPct: 68, size: 17, opacity: 0.42, durationSec: 24, delaySec: -6, flapSec: 1.7, bobSec: 5.4, direction: 'rtl' },
    { id: 'u2', topPct: 73, size: 13, opacity: 0.30, durationSec: 28, delaySec: -18, flapSec: 1.85, bobSec: 5.8, direction: 'rtl' },
  ],
}

interface StarSpec {
  id: string
  leftPct: number
  topPct: number
  size: number
  durationSec: number
  delaySec: number
  maxOpacity: number
}

const NIGHT_STARS: StarSpec[] = [
  { id: 's1', leftPct: 8, topPct: 24, size: 2.4, durationSec: 4.2, delaySec: -1.1, maxOpacity: 0.85 },
  { id: 's2', leftPct: 16, topPct: 37, size: 1.8, durationSec: 5.4, delaySec: -2.8, maxOpacity: 0.65 },
  { id: 's3', leftPct: 23, topPct: 20, size: 1.6, durationSec: 3.8, delaySec: -0.6, maxOpacity: 0.55 },
  { id: 's4', leftPct: 86, topPct: 24, size: 2.2, durationSec: 4.8, delaySec: -3.2, maxOpacity: 0.80 },
  { id: 's5', leftPct: 92, topPct: 36, size: 1.8, durationSec: 5.8, delaySec: -1.7, maxOpacity: 0.70 },
  { id: 's6', leftPct: 79, topPct: 19, size: 1.6, durationSec: 4.1, delaySec: -2.2, maxOpacity: 0.55 },
  { id: 's7', leftPct: 11, topPct: 49, size: 1.6, durationSec: 5.1, delaySec: -4.0, maxOpacity: 0.50 },
  { id: 's8', leftPct: 88, topPct: 48, size: 2.0, durationSec: 4.5, delaySec: -0.9, maxOpacity: 0.65 },
  { id: 's9', leftPct: 32, topPct: 15, size: 1.5, durationSec: 6.0, delaySec: -3.6, maxOpacity: 0.45 },
  { id: 's10', leftPct: 68, topPct: 16, size: 1.7, durationSec: 4.9, delaySec: -2.1, maxOpacity: 0.50 },
]

interface HeroSkySceneProps {
  theme: SkyThemeSpec
  paused?: boolean
  compact?: boolean
}

export const HeroSkyScene: React.FC<HeroSkySceneProps> = ({
  theme,
  paused = false,
  compact = false,
}) => {
  const flock = !compact && theme.birds !== 'none' ? BIRD_FLOCKS[theme.birds] : []
  const visibleStars =
    theme.stars === 'night'
      ? compact
        ? NIGHT_STARS.slice(0, 6)
        : NIGHT_STARS
      : theme.stars === 'fading'
        ? NIGHT_STARS.slice(0, compact ? 4 : 6)
        : []

  return (
    <div
      aria-hidden="true"
      className={`absolute inset-0 pointer-events-none overflow-hidden z-[2] ${
        paused ? 'sky-scene-paused' : ''
      }`}
    >
      {/* Horizon Atmospheric Glow behind Mosque Skyline */}
      {theme.horizonGlow !== 'none' && (
        <div className="absolute inset-0" style={{ background: theme.horizonGlow }} />
      )}

      {/* Subtle Drifting High Clouds (Pagi / Siang / Sore) */}
      {!compact && theme.clouds && (
        <>
          <div
            className="sky-cloud-drift absolute top-[20%] left-0 w-36 h-6 rounded-full bg-white/[0.07] blur-[10px]"
            style={{ animationDuration: '44s', animationDelay: '-12s' }}
          />
          <div
            className="sky-cloud-drift absolute top-[38%] left-0 w-28 h-5 rounded-full bg-white/[0.06] blur-[9px]"
            style={{ animationDuration: '52s', animationDelay: '-34s' }}
          />
        </>
      )}

      {/* Gentle Twinkling Stars (Subuh / Maghrib / Malam) */}
      {visibleStars.map((st) => (
        <span
          key={st.id}
          className="sky-star-twinkle absolute rounded-full bg-white"
          style={
            {
              left: `${st.leftPct}%`,
              top: `${st.topPct}%`,
              width: `${st.size}px`,
              height: `${st.size}px`,
              '--star-max-opacity': theme.stars === 'fading' ? st.maxOpacity * 0.65 : st.maxOpacity,
              animationDuration: `${st.durationSec}s`,
              animationDelay: `${st.delaySec}s`,
            } as React.CSSProperties
          }
        />
      ))}

      {/* Delicate Crescent Moon (Maghrib / Malam) */}
      {!compact && theme.crescent && (
        <svg
          viewBox="0 0 28 28"
          className="absolute top-[25%] left-[7%] w-6 h-6 text-[#FEF3C7] opacity-40 drop-shadow-[0_0_8px_rgba(254,243,199,0.45)]"
          fill="currentColor"
        >
          <path d="M18.6 18.8A8.6 8.6 0 0 1 9.4 6.2a.4.4 0 0 0-.52-.48A9.8 9.8 0 1 0 22.28 19.12a.4.4 0 0 0-.48-.52 8.5 8.5 0 0 1-3.2.2Z" />
        </svg>
      )}

      {/* Graceful Silhouette Birds Gliding Above the Mosque */}
      {flock.map((bird) => (
        <div
          key={bird.id}
          className={`absolute left-0 ${
            bird.direction === 'ltr' ? 'sky-bird-ltr' : 'sky-bird-rtl'
          }`}
          style={
            {
              top: `${bird.topPct}%`,
              width: `${bird.size}px`,
              height: `${Math.round(bird.size * 0.62)}px`,
              '--bird-opacity': bird.opacity,
              animationDuration: `${bird.durationSec}s`,
              animationDelay: `${bird.delaySec}s`,
            } as React.CSSProperties
          }
        >
          <div
            className="sky-bird-bob w-full h-full"
            style={{
              animationDuration: `${bird.bobSec}s`,
              animationDelay: `${bird.delaySec * 0.6}s`,
            }}
          >
            <svg
              viewBox="0 0 24 15"
              className={`w-full h-full overflow-visible ${
                bird.direction === 'rtl' ? '-scale-x-100' : ''
              }`}
              fill="#FFFFFF"
            >
              {/* Left tapered wing */}
              <g
                className="sky-bird-wing-l"
                style={{
                  transformOrigin: '12px 9.6px',
                  animationDuration: `${bird.flapSec}s`,
                  animationDelay: `${bird.delaySec * 0.35}s`,
                }}
              >
                <path d="M12.2 9.4 C9.4 4.8, 4.6 4.4, 0.8 7.5 C4.5 6.8, 8.5 7.5, 12 10.6 Z" />
              </g>
              {/* Right tapered wing */}
              <g
                className="sky-bird-wing-r"
                style={{
                  transformOrigin: '12px 9.6px',
                  animationDuration: `${bird.flapSec}s`,
                  animationDelay: `${bird.delaySec * 0.35}s`,
                }}
              >
                <path d="M11.8 9.4 C14.6 4.8, 19.4 4.4, 23.2 7.5 C19.5 6.8, 15.5 7.5, 12 10.6 Z" />
              </g>
            </svg>
          </div>
        </div>
      ))}
    </div>
  )
}
