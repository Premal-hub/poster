// Enhanced Canvas Element Types
// Extended from the base Element interface for advanced canvas features

export interface CanvasElement {
  id: number;
  type: 'text' | 'shape' | 'image' | 'drawing' | 'qrcode' | 'path';
  
  // Base positioning
  x: number;
  y: number;
  width: number;
  height: number;
  rotation: number;
  
  // Basic styling
  opacity?: number;
  filter?: string;
  
  // Shadow effects
  shadow?: {
    color: string;
    blur: number;
    offsetX: number;
    offsetY: number;
  };
  
  // Border
  borderRadius?: number;
  locked?: boolean;
  visible?: boolean;
  
  // Layer management
  layerId?: string;
  groupId?: string;
  layerOrder?: number;
  
  // Blend mode
  blendMode?: 'normal' | 'multiply' | 'screen' | 'overlay' | 'darken' | 'lighten' | 'color-dodge' | 'color-burn' | 'hard-light' | 'soft-light' | 'difference' | 'exclusion' | 'hue' | 'saturation' | 'color' | 'luminosity';
  
  // Text element properties
  text?: string;
  fontSize?: number;
  color?: string;
  fontFamily?: string;
  fontWeight?: string;
  fontStyle?: string;
  textDecoration?: string;
  textAlign?: 'left' | 'center' | 'right' | 'justify';
  letterSpacing?: number;
  lineHeight?: number;
  
  // Advanced text effects
  textShadow?: {
    color: string;
    blur: number;
    offsetX: number;
    offsetY: number;
  };
  textStroke?: {
    color: string;
    width: number;
  };
  gradient?: {
    type: 'linear' | 'radial';
    colors: string[];
    angle?: number;
  };
  
  // Shape element properties
  shapeType?: 'rectangle' | 'circle' | 'triangle' | 'star' | 'heart' | 'arrow' | 'polygon' | 'line' | 'ellipse' | 'custom' | 'callout' | 'flowchart';
  fillColor?: string;
  strokeColor?: string;
  strokeWidth?: number;
  
  // Custom polygon points
  points?: { x: number; y: number }[];
  starPoints?: number;
  starInnerRadius?: number;
  
  // Image element properties
  src?: string;
  maskShape?: 'none' | 'circle' | 'heart' | 'star' | 'polygon' | 'custom';
  imageAdjustment?: {
    brightness: number;
    contrast: number;
    saturation: number;
    hue: number;
  };
  
  // Drawing/brush properties
  brushSettings?: {
    size: number;
    color: string;
    hardness: number;
    opacity: number;
    tool: 'pen' | 'brush' | 'pencil' | 'highlighter' | 'eraser';
  };
  
  // Path data for drawings
  pathData?: string;
  
  // QR Code properties
  qrData?: string;
  qrColor?: string;
  qrBackgroundColor?: string;
  qrErrorCorrection?: 'L' | 'M' | 'Q' | 'H';
  
  // Metadata
  createdAt?: number;
  updatedAt?: number;
  createdBy?: string;
}

// Canvas configuration
export interface CanvasConfig {
  width: number;
  height: number;
  backgroundColor: string | 'plasma';
  plasmaParams?: PlasmaParams;
}

// Plasma effect parameters
export interface PlasmaParams {
  type: 'classic' | 'wave' | 'ripple' | 'spiral' | 'pulse';
  palette: string[];
  speed: number;
  complexity: number;
  scale: number;
  time: number;
}

// Layer configuration
export interface LayerConfig {
  id: string;
  name: string;
  elementIds: number[];
  visible: boolean;
  locked: boolean;
  opacity: number;
  blendMode: string;
}

// History state
export interface HistoryState {
  elements: CanvasElement[];
  backgroundColor: string;
  canvasSize: { width: number; height: number };
  plasmaParams?: PlasmaParams;
  timestamp: number;
}

// Tool types
export type ToolType = 
  | 'select'
  | 'hand'
  | 'text'
  | 'shape'
  | 'image'
  | 'pen'
  | 'brush'
  | 'eraser'
  | 'fill'
  | 'picker'
  | 'lasso'
  | 'qrcode'
  | 'crop';

// Shape tool sub-types
export type ShapeToolType =
  | 'rectangle'
  | 'circle'
  | 'triangle'
  | 'star'
  | 'heart'
  | 'arrow'
  | 'polygon'
  | 'line'
  | 'ellipse'
  | 'callout'
  | 'flowchart-rect'
  | 'flowchart-diamond'
  | 'flowchart-parallelogram';

// Brush presets
export interface BrushPreset {
  name: string;
  size: number;
  hardness: number;
  opacity: number;
  tool: 'pen' | 'brush' | 'pencil' | 'highlighter' | 'eraser';
}

// Filter presets
export interface FilterPreset {
  name: string;
  filter: string;
  preview: string;
}

// Color palette
export interface ColorPalette {
  id: string;
  name: string;
  colors: string[];
}

// Template
export interface Template {
  id: string;
  name: string;
  category: 'festival' | 'social' | 'business' | 'personal';
  thumbnail: string;
  elements: CanvasElement[];
  canvasSize: { width: number; height: number };
  backgroundColor: string;
}

// Keyboard shortcuts
export interface KeyboardShortcut {
  key: string;
  ctrl?: boolean;
  shift?: boolean;
  alt?: boolean;
  action: string;
  description: string;
}

