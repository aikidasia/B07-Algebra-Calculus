import { mulMat2Vec2 } from './math';
import type { Mat2, RigType, Vec2 } from './types';

export interface RigColors {
  primary: string;
  secondary: string;
  accent: string;
  fill: string;
}

const RIG_PALETTES: Record<RigType, RigColors> = {
  cyberbot: {
    primary: '#00f2ff',
    secondary: '#ff2bd6',
    accent: '#b6ff2e',
    fill: 'rgba(0, 242, 255, 0.14)',
  },
  prismfox: {
    primary: '#ff52e5',
    secondary: '#00f2ff',
    accent: '#ffbe2e',
    fill: 'rgba(255, 82, 229, 0.14)',
  },
  hexdrone: {
    primary: '#b6ff2e',
    secondary: '#00f2ff',
    accent: '#ffbe2e',
    fill: 'rgba(182, 255, 46, 0.13)',
  },
  starwalker: {
    primary: '#ffbe2e',
    secondary: '#ff2bd6',
    accent: '#00f2ff',
    fill: 'rgba(255, 190, 46, 0.14)',
  },
};

export interface RigPath {
  points: Vec2[];
  closed?: boolean;
  stroke: string;
  fill?: string;
  lineWidth?: number;
}

export interface RigDot {
  pos: Vec2;
  radius: number;
  color: string;
}

export interface RigGeometry {
  paths: RigPath[];
  dots: RigDot[];
}

/**
 * Generates animated local-space geometry (roughly fitting in [-0.9, 1.1] x [-0.9, 1.1])
 * with clear directional asymmetry so reflections, rotations, and shears are immediately obvious.
 */
export function buildRigGeometry(rig: RigType, time: number, ghost = false): RigGeometry {
  const pal = RIG_PALETTES[rig];
  const primary = ghost ? 'rgba(182, 255, 46, 0.78)' : pal.primary;
  const secondary = ghost ? 'rgba(182, 255, 46, 0.45)' : pal.secondary;
  const accent = ghost ? 'rgba(182, 255, 46, 0.85)' : pal.accent;
  const fill = ghost ? 'rgba(182, 255, 46, 0.06)' : pal.fill;

  const bob = ghost ? 0 : Math.sin(time * 3.0) * 0.045;
  const wave = ghost ? 0 : Math.sin(time * 4.5) * 0.11;
  const pulse = ghost ? 0 : Math.cos(time * 5.0) * 0.03;

  if (rig === 'cyberbot') {
    const paths: RigPath[] = [
      // Torso hexagon
      {
        points: [
          { x: -0.34, y: -0.25 + bob },
          { x: 0.34, y: -0.25 + bob },
          { x: 0.44, y: 0.1 + bob },
          { x: 0.3, y: 0.38 + bob },
          { x: -0.3, y: 0.38 + bob },
          { x: -0.44, y: 0.1 + bob },
        ],
        closed: true,
        stroke: primary,
        fill,
        lineWidth: 2.5,
      },
      // Head
      {
        points: [
          { x: -0.28, y: 0.44 + bob },
          { x: 0.32, y: 0.44 + bob },
          { x: 0.36, y: 0.82 + bob },
          { x: -0.24, y: 0.82 + bob },
        ],
        closed: true,
        stroke: primary,
        fill,
        lineWidth: 2.3,
      },
      // Asymmetric visor facing right
      {
        points: [
          { x: -0.04, y: 0.57 + bob },
          { x: 0.31, y: 0.57 + bob },
          { x: 0.33, y: 0.72 + bob },
          { x: -0.02, y: 0.72 + bob },
        ],
        closed: true,
        stroke: accent,
        fill: ghost ? 'rgba(182,255,46,0.1)' : 'rgba(182,255,46,0.28)',
        lineWidth: 1.8,
      },
      // Antenna on left-top of head
      {
        points: [
          { x: -0.14, y: 0.82 + bob },
          { x: -0.22, y: 1.05 + bob + pulse },
        ],
        stroke: secondary,
        lineWidth: 2.2,
      },
      // Right waving arm (asymmetric raised)
      {
        points: [
          { x: 0.44, y: 0.16 + bob },
          { x: 0.72, y: 0.34 + bob + wave * 0.5 },
          { x: 0.88, y: 0.62 + bob + wave },
        ],
        stroke: secondary,
        lineWidth: 2.6,
      },
      // Left stabilizer arm (angled down)
      {
        points: [
          { x: -0.44, y: 0.12 + bob },
          { x: -0.68, y: -0.06 + bob - wave * 0.3 },
          { x: -0.6, y: -0.34 + bob },
        ],
        stroke: primary,
        lineWidth: 2.4,
      },
      // Legs
      {
        points: [
          { x: -0.2, y: -0.25 + bob },
          { x: -0.26, y: -0.68 },
          { x: -0.08, y: -0.68 },
        ],
        stroke: primary,
        lineWidth: 2.5,
      },
      {
        points: [
          { x: 0.2, y: -0.25 + bob },
          { x: 0.28, y: -0.68 },
          { x: 0.48, y: -0.68 },
        ],
        stroke: primary,
        lineWidth: 2.5,
      },
      // Chest core diamond
      {
        points: [
          { x: 0, y: 0.22 + bob + pulse },
          { x: 0.15, y: 0.06 + bob },
          { x: 0, y: -0.1 + bob - pulse },
          { x: -0.15, y: 0.06 + bob },
        ],
        closed: true,
        stroke: secondary,
        lineWidth: 1.8,
      },
    ];
    const dots: RigDot[] = [
      { pos: { x: -0.22, y: 1.05 + bob + pulse }, radius: 4.5, color: accent },
      { pos: { x: 0.88, y: 0.62 + bob + wave }, radius: 4, color: secondary },
      { pos: { x: 0.16, y: 0.64 + bob }, radius: 3, color: accent },
    ];
    return { paths, dots };
  }

  if (rig === 'prismfox') {
    const tailWag = ghost ? 0 : Math.sin(time * 5.2) * 0.12;
    const earTwitch = ghost ? 0 : Math.sin(time * 6.5) * 0.04;
    const paths: RigPath[] = [
      // Sleek body
      {
        points: [
          { x: -0.48, y: -0.22 + bob },
          { x: 0.32, y: -0.22 + bob },
          { x: 0.45, y: 0.22 + bob },
          { x: -0.32, y: 0.28 + bob },
        ],
        closed: true,
        stroke: primary,
        fill,
        lineWidth: 2.5,
      },
      // Angular fox head pointing right
      {
        points: [
          { x: 0.18, y: 0.25 + bob },
          { x: 0.56, y: 0.25 + bob },
          { x: 0.92, y: 0.42 + bob }, // snout tip
          { x: 0.52, y: 0.66 + bob },
          { x: 0.16, y: 0.56 + bob },
        ],
        closed: true,
        stroke: primary,
        fill,
        lineWidth: 2.5,
      },
      // Left ear
      {
        points: [
          { x: 0.2, y: 0.57 + bob },
          { x: 0.14, y: 0.96 + bob + earTwitch },
          { x: 0.36, y: 0.64 + bob },
        ],
        closed: true,
        stroke: secondary,
        fill,
        lineWidth: 2.2,
      },
      // Right ear
      {
        points: [
          { x: 0.38, y: 0.63 + bob },
          { x: 0.54, y: 0.94 + bob - earTwitch },
          { x: 0.56, y: 0.62 + bob },
        ],
        closed: true,
        stroke: secondary,
        fill,
        lineWidth: 2.2,
      },
      // Big origami tail swept up-left
      {
        points: [
          { x: -0.44, y: 0.05 + bob },
          { x: -0.86, y: 0.36 + bob + tailWag },
          { x: -0.92, y: 0.76 + bob + tailWag * 1.4 },
          { x: -0.58, y: 0.54 + bob + tailWag * 0.7 },
          { x: -0.34, y: 0.24 + bob },
        ],
        closed: true,
        stroke: accent,
        fill: ghost ? 'rgba(182,255,46,0.06)' : 'rgba(255,190,46,0.16)',
        lineWidth: 2.3,
      },
      // Front & back legs
      {
        points: [
          { x: 0.22, y: -0.22 + bob },
          { x: 0.34, y: -0.66 },
          { x: 0.48, y: -0.66 },
        ],
        stroke: primary,
        lineWidth: 2.4,
      },
      {
        points: [
          { x: -0.34, y: -0.22 + bob },
          { x: -0.42, y: -0.66 },
          { x: -0.24, y: -0.66 },
        ],
        stroke: primary,
        lineWidth: 2.4,
      },
    ];
    const dots: RigDot[] = [
      { pos: { x: 0.58, y: 0.48 + bob }, radius: 3.8, color: accent },
      { pos: { x: 0.92, y: 0.42 + bob }, radius: 3.5, color: secondary },
    ];
    return { paths, dots };
  }

  if (rig === 'hexdrone') {
    const hover = ghost ? 0 : Math.sin(time * 4.0) * 0.06;
    const fin = ghost ? 0 : Math.sin(time * 7.0) * 0.05;
    const paths: RigPath[] = [
      // Outer hexagonal chassis
      {
        points: [
          { x: 0.56, y: 0 + hover },
          { x: 0.28, y: 0.48 + hover },
          { x: -0.28, y: 0.48 + hover },
          { x: -0.56, y: 0 + hover },
          { x: -0.28, y: -0.48 + hover },
          { x: 0.28, y: -0.48 + hover },
        ],
        closed: true,
        stroke: primary,
        fill,
        lineWidth: 2.6,
      },
      // Asymmetric forward scanner beak pointing right
      {
        points: [
          { x: 0.42, y: 0.24 + hover },
          { x: 0.92, y: 0.08 + hover },
          { x: 0.42, y: -0.24 + hover },
        ],
        closed: true,
        stroke: secondary,
        fill: ghost ? 'rgba(182,255,46,0.08)' : 'rgba(0,242,255,0.16)',
        lineWidth: 2.2,
      },
      // Top dorsal fin
      {
        points: [
          { x: -0.18, y: 0.48 + hover },
          { x: 0.08, y: 0.9 + hover + fin },
          { x: 0.24, y: 0.48 + hover },
        ],
        closed: true,
        stroke: accent,
        fill,
        lineWidth: 2.2,
      },
      // Rear thruster trails
      {
        points: [
          { x: -0.56, y: 0.16 + hover },
          { x: -0.92 - pulse * 2, y: 0.08 + hover },
          { x: -0.56, y: -0.16 + hover },
        ],
        stroke: accent,
        lineWidth: 2.2,
      },
      // Inner optical diamond
      {
        points: [
          { x: 0.18, y: 0 + hover },
          { x: 0, y: 0.18 + hover },
          { x: -0.18, y: 0 + hover },
          { x: 0, y: -0.18 + hover },
        ],
        closed: true,
        stroke: secondary,
        lineWidth: 2.0,
      },
    ];
    const dots: RigDot[] = [
      { pos: { x: 0, y: 0 + hover }, radius: 4.5, color: accent },
      { pos: { x: 0.92, y: 0.08 + hover }, radius: 3.5, color: secondary },
    ];
    return { paths, dots };
  }

  // starwalker
  const capeSway = ghost ? 0 : Math.sin(time * 3.8) * 0.1;
  const paths: RigPath[] = [
    // Flowing geometric cape to the left
    {
      points: [
        { x: -0.12, y: 0.42 + bob },
        { x: -0.84, y: 0.18 + bob + capeSway },
        { x: -0.72, y: -0.52 + bob + capeSway * 0.6 },
        { x: -0.16, y: -0.22 + bob },
      ],
      closed: true,
      stroke: secondary,
      fill: ghost ? 'rgba(182,255,46,0.06)' : 'rgba(255,43,214,0.16)',
      lineWidth: 2.2,
    },
    // Star-shaped torso
    {
      points: [
        { x: 0.04, y: 0.48 + bob },
        { x: 0.38, y: 0.18 + bob },
        { x: 0.24, y: -0.28 + bob },
        { x: -0.18, y: -0.28 + bob },
        { x: -0.32, y: 0.18 + bob },
      ],
      closed: true,
      stroke: primary,
      fill,
      lineWidth: 2.5,
    },
    // Crowned head
    {
      points: [
        { x: -0.16, y: 0.56 + bob },
        { x: 0.24, y: 0.56 + bob },
        { x: 0.34, y: 0.84 + bob },
        { x: 0.06, y: 0.98 + bob + pulse },
        { x: -0.2, y: 0.8 + bob },
      ],
      closed: true,
      stroke: primary,
      fill,
      lineWidth: 2.3,
    },
    // Forward energy spear/arm pointing upper-right
    {
      points: [
        { x: 0.36, y: 0.18 + bob },
        { x: 0.78, y: 0.54 + bob + wave * 0.5 },
        { x: 0.96, y: 0.86 + bob + wave },
      ],
      stroke: accent,
      lineWidth: 2.6,
    },
    // Striding legs
    {
      points: [
        { x: -0.12, y: -0.28 + bob },
        { x: -0.34, y: -0.74 },
      ],
      stroke: primary,
      lineWidth: 2.5,
    },
    {
      points: [
        { x: 0.18, y: -0.28 + bob },
        { x: 0.46, y: -0.74 },
      ],
      stroke: primary,
      lineWidth: 2.5,
    },
  ];
  const dots: RigDot[] = [
    { pos: { x: 0.06, y: 0.14 + bob }, radius: 4.5, color: accent },
    { pos: { x: 0.96, y: 0.86 + bob + wave }, radius: 4.2, color: accent },
  ];
  return { paths, dots };
}

export function drawTransformedRig(
  ctx: CanvasRenderingContext2D,
  rig: RigType,
  mat: Mat2,
  worldToScreen: (v: Vec2) => Vec2,
  time: number,
  ghost = false,
): void {
  const geom = buildRigGeometry(rig, time, ghost);

  ctx.save();
  if (ghost) {
    ctx.setLineDash([7, 5]);
    ctx.lineDashOffset = -time * 18;
  }

  for (const path of geom.paths) {
    if (path.points.length < 2) continue;
    ctx.beginPath();
    for (let i = 0; i < path.points.length; i++) {
      const tp = mulMat2Vec2(mat, path.points[i]);
      const sp = worldToScreen(tp);
      if (i === 0) ctx.moveTo(sp.x, sp.y);
      else ctx.lineTo(sp.x, sp.y);
    }
    if (path.closed) ctx.closePath();

    if (path.fill) {
      ctx.fillStyle = path.fill;
      ctx.fill();
    }

    ctx.strokeStyle = path.stroke;
    ctx.lineWidth = path.lineWidth ?? 2.2;
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    ctx.shadowColor = path.stroke;
    ctx.shadowBlur = ghost ? 6 : 12;
    ctx.stroke();
  }

  ctx.setLineDash([]);
  for (const dot of geom.dots) {
    const tp = mulMat2Vec2(mat, dot.pos);
    const sp = worldToScreen(tp);
    ctx.beginPath();
    ctx.arc(sp.x, sp.y, dot.radius, 0, Math.PI * 2);
    ctx.fillStyle = dot.color;
    ctx.shadowColor = dot.color;
    ctx.shadowBlur = ghost ? 4 : 12;
    ctx.fill();
  }

  ctx.restore();
}
