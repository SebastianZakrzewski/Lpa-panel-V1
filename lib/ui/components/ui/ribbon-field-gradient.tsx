"use client";

import { useEffect, useRef } from "react";

import { cx } from "@/utils/cx";

/** Ribbon Field parameters from the 21st.dev recipe (static: animated false). */
const ANGLE_DEG = 150;
const SOFTNESS = 29;
const WAVE = 17;
const VIGNETTE = 11;
const CLOCK = 20.75;
/** Wordmark + mark: LifePlan #54C0DA, Academy #FFD803, ikona #F8B322. Jasny start to rozjaśniony błękit. */
const COLORS = ["#E8F7FB", "#FFD803", "#F8B322", "#54C0DA"] as const;
const POSITIONS = [0, 29, 72, 100] as const;

type Lab = [number, number, number];

function smoothstep(edge0: number, edge1: number, x: number): number {
  const span = edge1 - edge0;
  const t = span === 0 ? 0 : Math.min(1, Math.max(0, (x - edge0) / span));
  return t * t * (3 - 2 * t);
}

function linearize(channel: number): number {
  return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
}

function encode(channel: number): number {
  const c = Math.min(1, Math.max(0, channel));
  const srgb = c <= 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055;
  return Math.round(Math.min(1, Math.max(0, srgb)) * 255);
}

function hexToOklab(hex: string): Lab {
  const n = Number.parseInt(hex.slice(1), 16);
  const r = linearize(((n >> 16) & 255) / 255);
  const g = linearize(((n >> 8) & 255) / 255);
  const b = linearize((n & 255) / 255);
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  return [
    0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
    0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s,
  ];
}

function oklabToRgb(L: number, A: number, B: number): [number, number, number] {
  const l = L + 0.3963377774 * A + 0.2158037573 * B;
  const m = L - 0.1055613458 * A - 0.0638541728 * B;
  const s = L - 0.0894841775 * A - 1.291485548 * B;
  const l3 = l * l * l;
  const m3 = m * m * m;
  const s3 = s * s * s;
  return [
    encode(4.0767416621 * l3 - 3.3077115913 * m3 + 0.2309699292 * s3),
    encode(-1.2684380046 * l3 + 2.6097574011 * m3 - 0.3413193965 * s3),
    encode(-0.0041960863 * l3 - 0.7034186147 * m3 + 1.707614701 * s3),
  ];
}

/** Blend centres are midpoints between palette positions (21st `divs`). */
function blendCentres(): number[] {
  const sorted = [...POSITIONS].sort((a, b) => a - b);
  const centres = [0];
  for (let i = 0; i < sorted.length - 1; i += 1) {
    centres.push(((sorted[i]! + sorted[i + 1]!) / 2) / 100);
  }
  return centres;
}

function buildLut(): Uint8ClampedArray {
  const labs = COLORS.map(hexToOklab);
  const centres = blendCentres();
  const feather = (SOFTNESS / 100) * 0.5;
  const lut = new Uint8ClampedArray(8192 * 3);
  for (let i = 0; i < 8192; i += 1) {
    const u = -0.5 + (i / 8191) * 2;
    let L = labs[0]![0];
    let A = labs[0]![1];
    let B = labs[0]![2];
    for (let stop = 1; stop < labs.length; stop += 1) {
      const t = smoothstep(centres[stop]! - feather, centres[stop]! + feather, u);
      const lab = labs[stop]!;
      L += (lab[0] - L) * t;
      A += (lab[1] - A) * t;
      B += (lab[2] - B) * t;
    }
    const [r, g, b] = oklabToRgb(L, A, B);
    const o = i * 3;
    lut[o] = r;
    lut[o + 1] = g;
    lut[o + 2] = b;
  }
  return lut;
}

const LUT = buildLut();

function sampleLut(u: number): [number, number, number] {
  const clamped = Math.min(1.5, Math.max(-0.5, u));
  const x = ((clamped + 0.5) / 2) * 8191;
  const i0 = Math.floor(x);
  const i1 = Math.min(8191, i0 + 1);
  const t = x - i0;
  const o0 = i0 * 3;
  const o1 = i1 * 3;
  return [
    LUT[o0]! + (LUT[o1]! - LUT[o0]!) * t,
    LUT[o0 + 1]! + (LUT[o1 + 1]! - LUT[o0 + 1]!) * t,
    LUT[o0 + 2]! + (LUT[o1 + 2]! - LUT[o0 + 2]!) * t,
  ];
}

function paintRibbon(ctx: CanvasRenderingContext2D, width: number, height: number) {
  const rad = (ANGLE_DEG * Math.PI) / 180;
  const sin = Math.sin(rad);
  const cos = Math.cos(rad);
  const norm = Math.abs(sin) + Math.abs(cos) || 1;
  const waveAmp = (WAVE / 100) * 0.35;
  const image = ctx.createImageData(width, height);
  const { data } = image;

  for (let y = 0; y < height; y += 1) {
    const ny = (y + 0.5) / height - 0.5;
    for (let x = 0; x < width; x += 1) {
      const nx = (x + 0.5) / width - 0.5;
      const cross = -nx * cos + ny * sin;
      const along =
        0.5 + (nx * sin + ny * cos) / norm + waveAmp * Math.sin(cross * 2.4 * Math.PI * 2 + CLOCK);
      const [r, g, b] = sampleLut(along);
      const i = (y * width + x) * 4;
      data[i] = r;
      data[i + 1] = g;
      data[i + 2] = b;
      data[i + 3] = 255;
    }
  }

  ctx.putImageData(image, 0, 0);

  const radius = Math.hypot(width, height) / 2;
  const vignette = ctx.createRadialGradient(
    width / 2,
    height / 2,
    0.52 * radius,
    width / 2,
    height / 2,
    radius,
  );
  const alpha = (VIGNETTE / 100) * 0.8;
  vignette.addColorStop(0, "rgba(0,0,0,0)");
  vignette.addColorStop(1, `rgba(0,0,0,${alpha})`);
  ctx.fillStyle = vignette;
  ctx.fillRect(0, 0, width, height);
}

type RibbonFieldGradientProps = {
  className?: string;
};

export function RibbonFieldGradient({ className }: RibbonFieldGradientProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const parent = canvas?.parentElement;
    if (!canvas || !parent) {
      return;
    }

    const paint = () => {
      const rect = parent.getBoundingClientRect();
      if (rect.width < 2 || rect.height < 2) {
        return;
      }
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const maxEdge = 960;
      let w = Math.max(2, Math.round(rect.width * dpr));
      let h = Math.max(2, Math.round(rect.height * dpr));
      const longest = Math.max(w, h);
      if (longest > maxEdge) {
        const scale = maxEdge / longest;
        w = Math.max(2, Math.round(w * scale));
        h = Math.max(2, Math.round(h * scale));
      }
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }
      const ctx = canvas.getContext("2d", { alpha: false });
      if (!ctx) {
        return;
      }
      paintRibbon(ctx, w, h);
    };

    paint();
    const ro = new ResizeObserver(paint);
    ro.observe(parent);
    return () => ro.disconnect();
  }, []);

  return (
    <div className={cx("absolute inset-0 bg-[#E8F7FB]", className)} aria-hidden>
      <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />
    </div>
  );
}
