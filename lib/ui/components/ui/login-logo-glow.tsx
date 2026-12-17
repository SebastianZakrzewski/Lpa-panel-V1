"use client";

import { useEffect, useId, useState } from "react";

import {
  arcLeftPath,
  arcRightPath,
  armLeftPath,
  armRightPath,
  legLeftPath,
  legRightPath,
  logoSilhouettePaths,
  spiralPath,
  torsoPath,
} from "@/components/ui/login-logo-glow-paths";
import styles from "@/components/ui/login-logo-glow.module.css";

/** One play after the hero loads. Set true to repeat after a quiet pause. */
const LOGIN_LOGO_GLOW_LOOP = false;
const GLOW_CYCLE_MS = 7200;
const GLOW_PAUSE_MS = 4800;

const frames = {
  desktop: { width: 3072, height: 4608, x: 1242.62, y: 1110.89, scale: 2.01 },
  mobile: { width: 1659, height: 948, x: 686.39, y: 195.31, scale: 0.999 },
} as const;

const strokes = [
  { d: spiralPath, motion: styles.spiral, width: 46 },
  { d: torsoPath, motion: styles.torso, width: 76 },
  { d: armLeftPath, motion: styles.arms, width: 42 },
  { d: armRightPath, motion: styles.arms, width: 42 },
  { d: legLeftPath, motion: styles.legs, width: 38 },
  { d: legRightPath, motion: styles.legs, width: 38 },
  { d: arcLeftPath, motion: styles.arc, width: 38 },
  { d: arcRightPath, motion: styles.arc, width: 38 },
] as const;

type LoginLogoGlowProps = {
  variant: keyof typeof frames;
  enabled: boolean;
};

export function LoginLogoGlow({ variant, enabled }: LoginLogoGlowProps) {
  const reactId = useId().replace(/:/g, "");
  const clipId = `login-logo-clip-${reactId}`;
  const haloId = `login-logo-halo-${reactId}`;
  const softId = `login-logo-soft-${reactId}`;
  const frame = frames[variant];
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    if (!enabled) return;
    setPlaying(true);
  }, [enabled]);

  useEffect(() => {
    if (!LOGIN_LOGO_GLOW_LOOP || !playing) return;
    const timer = window.setTimeout(() => setPlaying(false), GLOW_CYCLE_MS + GLOW_PAUSE_MS);
    return () => window.clearTimeout(timer);
  }, [playing]);

  useEffect(() => {
    if (!LOGIN_LOGO_GLOW_LOOP || !enabled || playing) return;
    const timer = window.setTimeout(() => setPlaying(true), 48);
    return () => window.clearTimeout(timer);
  }, [enabled, playing]);

  return (
    <svg
      className={playing ? `${styles.svg} ${styles.playing}` : styles.svg}
      viewBox={`0 0 ${frame.width} ${frame.height}`}
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      <g transform={`translate(${frame.x} ${frame.y}) scale(${frame.scale})`}>
        <defs>
          <clipPath id={clipId}>
            {logoSilhouettePaths.map((d) => (
              <path key={d.slice(0, 24)} d={d} />
            ))}
          </clipPath>
          <filter id={haloId} x="-60%" y="-30%" width="220%" height="160%" colorInterpolationFilters="sRGB">
            <feGaussianBlur stdDeviation="16" />
          </filter>
          <filter id={softId} x="-30%" y="-30%" width="160%" height="160%" colorInterpolationFilters="sRGB">
            <feGaussianBlur stdDeviation="1.6" />
          </filter>
        </defs>
        <g className={styles.veil}>
          <g className={styles.halo} filter={`url(#${haloId})`}>
            {logoSilhouettePaths.map((d) => (
              <path key={`halo-${d.slice(0, 24)}`} d={d} fill="#ffc14d" />
            ))}
          </g>
          <g clipPath={`url(#${clipId})`} filter={`url(#${softId})`}>
            <g className={styles.wash}>
              {logoSilhouettePaths.map((d) => (
                <path key={`wash-${d.slice(0, 24)}`} d={d} fill="#ffd78a" />
              ))}
            </g>
            {strokes.map((stroke) => (
              <GlowStroke key={stroke.d.slice(0, 28)} d={stroke.d} motion={stroke.motion} width={stroke.width} />
            ))}
            <circle className={styles.dot} cx="136" cy="221.5" r="8" fill="#fff6de" />
          </g>
        </g>
      </g>
    </svg>
  );
}

function GlowStroke({ d, motion, width }: { d: string; motion: string | undefined; width: number }) {
  const shared = {
    d,
    pathLength: 1,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
  };
  return (
    <>
      <path className={`${styles.stroke} ${motion ?? ""}`} strokeWidth={width} {...shared} />
      <path
        className={`${styles.stroke} ${styles.core} ${motion ?? ""}`}
        strokeWidth={Math.max(4, width * 0.22)}
        {...shared}
      />
    </>
  );
}
