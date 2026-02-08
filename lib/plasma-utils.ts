/**
 * Plasma Effects Utility Functions
 * Core calculations for generating animated plasma patterns
 */

export interface PlasmaPalette {
  name: string;
  colors: string[];
  speedRange: [number, number];
  complexityRange: [number, number];
  scaleRange: [number, number];
}

export interface PlasmaParams {
  type: PlasmaType;
  palette: string[];
  speed: number;
  complexity: number;
  scale: number;
  time: number;
}

export type PlasmaType = 'classic' | 'warping' | 'electric' | 'ripple' | 'nebula';

// Predefined color palettes
export const plasmaPalettes: PlasmaPalette[] = [
  {
    name: 'Neon Nights',
    colors: ['#FF00FF', '#00FFFF', '#FF0080', '#8000FF', '#FFFF00'],
    speedRange: [0.5, 3],
    complexityRange: [0.003, 0.015],
    scaleRange: [50, 200],
  },
  {
    name: 'Ocean Depths',
    colors: ['#000080', '#006994', '#40E0D0', '#00CED1', '#191970'],
    speedRange: [0.3, 1.5],
    complexityRange: [0.002, 0.01],
    scaleRange: [80, 300],
  },
  {
    name: 'Sunset Glow',
    colors: ['#FF4500', '#FF6B6B', '#FFE66D', '#9B59B6', '#FF1493'],
    speedRange: [0.4, 2],
    complexityRange: [0.004, 0.012],
    scaleRange: [60, 180],
  },
  {
    name: 'Forest Fantasy',
    colors: ['#228B22', '#32CD32', '#90EE90', '#006400', '#FFD700'],
    speedRange: [0.3, 1.8],
    complexityRange: [0.003, 0.012],
    scaleRange: [70, 250],
  },
  {
    name: 'Electric Dreams',
    colors: ['#FF00FF', '#00FF00', '#FF0080', '#00FFFF', '#FFFF00'],
    speedRange: [1, 5],
    complexityRange: [0.005, 0.02],
    scaleRange: [40, 150],
  },
  {
    name: 'Cosmic Void',
    colors: ['#0D0015', '#1A0033', '#330066', '#6600CC', '#00FFCC'],
    speedRange: [0.2, 1],
    complexityRange: [0.002, 0.008],
    scaleRange: [100, 400],
  },
  {
    name: 'Fire Dance',
    colors: ['#FF0000', '#FF4500', '#FF8C00', '#FFD700', '#FFA500'],
    speedRange: [0.5, 2.5],
    complexityRange: [0.004, 0.015],
    scaleRange: [50, 200],
  },
  {
    name: 'Aurora Borealis',
    colors: ['#00FF00', '#00FFFF', '#008080', '#4B0082', '#9400D3'],
    speedRange: [0.4, 2],
    complexityRange: [0.003, 0.012],
    scaleRange: [60, 220],
  },
];

/**
 * Convert hex color to RGB
 */
export function hexToRgb(hex: string): { r: number; g: number; b: number } {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  return result
    ? {
        r: parseInt(result[1], 16),
        g: parseInt(result[2], 16),
        b: parseInt(result[3], 16),
      }
    : { r: 0, g: 0, b: 0 };
}

/**
 * Convert RGB to hex
 */
export function rgbToHex(r: number, g: number, b: number): string {
  return (
    '#' +
    [r, g, b]
      .map((x) => {
        const hex = Math.max(0, Math.min(255, Math.round(x))).toString(16);
        return hex.length === 1 ? '0' + hex : hex;
      })
      .join('')
  );
}

/**
 * Interpolate between two colors
 */
export function lerpColor(
  color1: { r: number; g: number; b: number },
  color2: { r: number; g: number; b: number },
  t: number
): { r: number; g: number; b: number } {
  return {
    r: color1.r + (color2.r - color1.r) * t,
    g: color1.g + (color2.g - color1.g) * t,
    b: color1.b + (color2.b - color1.b) * t,
  };
}

/**
 * Get color from palette based on value (0-1)
 */
export function getPaletteColor(value: number, palette: string[]): { r: number; g: number; b: number } {
  // Normalize value to 0-1
  value = ((value % 1) + 1) % 1;
  
  const scaledValue = value * (palette.length - 1);
  const index = Math.floor(scaledValue);
  const t = scaledValue - index;
  
  const color1 = hexToRgb(palette[index % palette.length]);
  const color2 = hexToRgb(palette[(index + 1) % palette.length]);
  
  return lerpColor(color1, color2, t);
}

/**
 * Classic plasma calculation
 */
export function calculateClassicPlasma(
  x: number,
  y: number,
  time: number,
  complexity: number,
  scale: number
): number {
  const cx = x * complexity * scale;
  const cy = y * complexity * scale;
  
  const v1 = Math.sin(cx + time);
  const v2 = Math.sin(cy + time);
  const v3 = Math.sin(cx + cy + time);
  const v4 = Math.sin(Math.sqrt(cx * cx + cy * cy) + time);
  
  return (v1 + v2 + v3 + v4) / 4;
}

/**
 * Warping plasma calculation (fluid-like)
 */
export function calculateWarpingPlasma(
  x: number,
  y: number,
  time: number,
  complexity: number,
  scale: number
): number {
  const cx = x * complexity * scale;
  const cy = y * complexity * scale;
  
  const v1 = Math.sin(cx * 0.5 + time * 0.5);
  const v2 = Math.sin(cy * 0.5 + time * 0.7);
  const v3 = Math.sin(cx + cy + time);
  const v4 = Math.sin(Math.sqrt(cx * cx + cy * cy + 1) + time * 1.2);
  const v5 = Math.sin(Math.sqrt((cx - time) * (cx - time) + (cy - time) * (cy - time)));
  
  return (v1 + v2 + v3 + v4 + v5) / 5;
}

/**
 * Electric plasma calculation (high energy)
 */
export function calculateElectricPlasma(
  x: number,
  y: number,
  time: number,
  complexity: number,
  scale: number
): number {
  const cx = x * complexity * scale;
  const cy = y * complexity * scale;
  
  const v1 = Math.sin(cx * 2 + time * 2);
  const v2 = Math.cos(cy * 2 + time * 2);
  const v3 = Math.sin(cx * 3 + cy * 2 + time);
  const v4 = Math.cos(Math.sqrt(Math.abs(cx * cx - cy * cy)) + time * 3);
  const v5 = Math.sin(time * 4) * Math.cos(cx + cy);
  
  return (v1 + v2 + v3 + v4 + v5 * 0.5) / 4.5;
}

/**
 * Ripple plasma calculation (concentric)
 */
export function calculateRipplePlasma(
  x: number,
  y: number,
  time: number,
  complexity: number,
  scale: number
): number {
  const cx = (x - 0.5) * complexity * scale;
  const cy = (y - 0.5) * complexity * scale;
  
  const dist = Math.sqrt(cx * cx + cy * cy);
  const v1 = Math.sin(dist * 2 - time * 3);
  const v2 = Math.sin(cx * complexity * 10 + time);
  const v3 = Math.sin(cy * complexity * 10 + time);
  const v4 = Math.sin(dist * 0.5 + time * 0.5);
  
  return (v1 + v2 * 0.3 + v3 * 0.3 + v4) / 1.6;
}

/**
 * Nebula plasma calculation (cloud-like)
 */
export function calculateNebulaPlasma(
  x: number,
  y: number,
  time: number,
  complexity: number,
  scale: number
): number {
  const cx = x * complexity * scale;
  const cy = y * complexity * scale;
  
  const v1 = Math.sin(cx * 0.3 + time * 0.3);
  const v2 = Math.sin(cy * 0.3 + time * 0.4);
  const v3 = Math.sin((cx + cy) * 0.5 + time * 0.5);
  const v4 = Math.sin(Math.sqrt(cx * cx + cy * cy + 100) * 0.2 + time * 0.2);
  const v5 = Math.sin((cx - cy) * 0.5 + time * 0.6);
  
  // Layer multiple frequencies for cloud effect
  const base = (v1 + v2 + v3 + v4 + v5) / 5;
  const detail = Math.sin(base * 10 + time * 2) * 0.1;
  
  return base + detail;
}

/**
 * Get plasma calculation function based on type
 */
export function getPlasmaCalculator(type: PlasmaType) {
  switch (type) {
    case 'classic':
      return calculateClassicPlasma;
    case 'warping':
      return calculateWarpingPlasma;
    case 'electric':
      return calculateElectricPlasma;
    case 'ripple':
      return calculateRipplePlasma;
    case 'nebula':
      return calculateNebulaPlasma;
    default:
      return calculateClassicPlasma;
  }
}

/**
 * Generate plasma frame data
 */
export function generatePlasmaFrame(
  width: number,
  height: number,
  params: PlasmaParams
): Uint8ClampedArray {
  const { type, palette, speed, complexity, scale, time } = params;
  const calculator = getPlasmaCalculator(type);
  const pixels = new Uint8ClampedArray(width * height * 4);
  
  const scaleX = scale / width;
  const scaleY = scale / height;
  
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const value = calculator(x * scaleX, y * scaleY, time, complexity, 1);
      const color = getPaletteColor(value, palette);
      const index = (y * width + x) * 4;
      
      pixels[index] = color.r;
      pixels[index + 1] = color.g;
      pixels[index + 2] = color.b;
      pixels[index + 3] = 255;
    }
  }
  
  return pixels;
}

/**
 * Draw plasma directly to canvas context
 */
export function drawPlasmaToCanvas(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  params: PlasmaParams
): void {
  const imageData = ctx.createImageData(width, height);
  const pixels = generatePlasmaFrame(width, height, params);
  
  for (let i = 0; i < pixels.length; i++) {
    imageData.data[i] = pixels[i];
  }
  
  ctx.putImageData(imageData, 0, 0);
}

/**
 * Easing function for smooth animations
 */
export function easeInOut(t: number): number {
  return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
}

/**
 * Clamp value between min and max
 */
export function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

/**
 * Generate random palette from base colors
 */
export function generateRandomPalette(
  baseColors: string[],
  count: number = 5
): string[] {
  const shuffled = [...baseColors].sort(() => Math.random() - 0.5);
  return shuffled.slice(0, count);
}

