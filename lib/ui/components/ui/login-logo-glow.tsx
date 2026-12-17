"use client";

import { useEffect, useId, useState } from "react";

import {
  arcLeftPath,
  arcRightPath,
  armLeftPath,
  armRightPath,
  logoSilhouettePaths,
  spiralPath,
} from "@/components/ui/login-logo-glow-paths";
import styles from "@/components/ui/login-logo-glow.module.css";

/** Same plate on both breakpoints, in the desktop artwork's pixel space. */
const plateFrame = { width: 3072, height: 4608, x: 1242.62, y: 1110.89, scale: 2.01 } as const;
const frames = {
  desktop: plateFrame,
  mobile: plateFrame,
} as const;

const strokes = [
  { d: spiralPath, motion: styles.spiral, width: 54 },
  { d: armLeftPath, motion: styles.arms, width: 70 },
  { d: armRightPath, motion: styles.arms, width: 70 },
  { d: arcLeftPath, motion: styles.arc, width: 42 },
  { d: arcRightPath, motion: styles.arc, width: 42 },
] as const;

type LoginLogoGlowProps = {
  variant: keyof typeof frames;
  enabled: boolean;
};

export function LoginLogoGlow({ variant, enabled }: LoginLogoGlowProps) {
  const reactId = useId().replace(/:/g, "");
  const clipId = `login-logo-clip-${reactId}`;
  const torsoClipId = `login-logo-torso-${reactId}`;
  const frame = frames[variant];
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    if (!enabled) return;
    setPlaying(true);
  }, [enabled]);

  return (
    <svg
      className={playing ? `${styles.svg} ${styles.playing}` : styles.svg}
      viewBox={`0 0 ${frame.width} ${frame.height}`}
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      <g transform={`translate(${frame.x} ${frame.y}) scale(${frame.scale})`}>
        <defs>
          <clipPath id={clipId} clipPathUnits="userSpaceOnUse">
            {logoSilhouettePaths.map((d) => (
              <path key={d.slice(0, 24)} d={d} />
            ))}
          </clipPath>
          <clipPath id={torsoClipId} clipPathUnits="userSpaceOnUse">
            <rect className={styles.torsoGate} x="70" y="386" width="140" height="236" />
          </clipPath>
        </defs>
        <g clipPath={`url(#${clipId})`}>
          <g clipPath={`url(#${torsoClipId})`}>
            <path d={logoSilhouettePaths[2]} fill="#f99b00" />
          </g>
          {strokes.map((stroke) => (
            <path
              key={stroke.d.slice(0, 28)}
              className={`${styles.stroke} ${stroke.motion ?? ""}`}
              d={stroke.d}
              strokeWidth={stroke.width}
              pathLength={1}
            />
          ))}
          <g className={styles.finish}>
            {logoSilhouettePaths.map((d) => (
              <path key={`done-${d.slice(0, 24)}`} d={d} fill="#f99b00" />
            ))}
          </g>
        </g>
      </g>
    </svg>
  );
}
