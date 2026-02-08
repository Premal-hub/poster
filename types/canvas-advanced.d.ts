// Advanced Canvas Element Types
// Extended from base types for advanced canvas features

// ====================
// Element Types
// ====================

export type ElementType = 
  | 'text'
  | 'shape'
  | 'image'
  | 'drawing'
  | 'qrcode'
  | 'icon'
  | 'sticker'
  | 'frame'
  | 'chart'
  | 'path';

// ====================
// Base Element Interface
// ====================

export interface CanvasElement {
  id: number;
  type: ElementType;
  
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
  blendMode?: BlendMode;
  
  // Metadata
  createdAt?: number;
  updatedAt?: number;
  createdBy?: string;
}

// ====================
// Blend Modes
// ====================

export type BlendMode = 
  | 'normal'
  | 'multiply'
  | 'screen'
  | 'overlay'
  | 'darken'
  | 'lighten'
  | 'color-dodge'
  | 'color-burn'
  | 'hard-light'
  | 'soft-light'
  | 'difference'
  | 'exclusion'
  | 'hue'
  | 'saturation'
  | 'color'
  | 'luminosity';

// ====================
// Text Element
// ====================

export interface TextElement extends CanvasElement {
  type: 'text';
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
  
  // Curved text
  curvedText?: boolean;
  curveRadius?: number;
  textOnPath?: string;
}

// ====================
// Shape Element
// ====================

export interface ShapeElement extends CanvasElement {
  type: 'shape';
  shapeType?: ShapeType;
  fillColor?: string;
  strokeColor?: string;
  strokeWidth?: number;
  
  // Custom polygon points
  points?: Point[];
  starPoints?: number;
  starInnerRadius?: number;
  
  // Arrow properties
  arrowStyle?: ArrowStyle;
  arrowStart?: boolean;
  arrowEnd?: boolean;
  
  // Callout properties
  calloutType?: CalloutType;
  pointerLength?: number;
  pointerWidth?: number;
}

export type ShapeType = 
  | 'rectangle'
  | 'circle'
  | 'triangle'
  | 'star'
  | 'heart'
  | 'arrow'
  | 'polygon'
  | 'line'
  | 'ellipse'
  | 'custom'
  | 'callout'
  | 'flowchart-rect'
  | 'flowchart-diamond'
  | 'flowchart-parallelogram'
  | 'flowchart-input'
  | 'flowchart-storage'
  | 'flowchart-decision';

export type ArrowStyle = 
  | 'simple'
  | 'double'
  | 'triangle'
  | 'open'
  | 'stealth'
  | 'diamond'
  | 'block';

export type CalloutType = 
  | 'speech'
  | 'thought'
  | 'bubble'
  | 'oval'
  | 'rectangle'
  | 'cloud';

export interface Point {
  x: number;
  y: number;
}

// ====================
// Image Element
// ====================

export interface ImageElement extends CanvasElement {
  type: 'image';
  src?: string;
  
  // Masking
  maskShape?: MaskShape;
  maskPoints?: Point[];
  
  // Image adjustments
  imageAdjustment?: ImageAdjustment;
  
  // Image filters
  filter?: string;
  filterIntensity?: number;
}

export type MaskShape = 
  | 'none'
  | 'circle'
  | 'heart'
  | 'star'
  | 'polygon'
  | 'custom'
  | 'blob';

export interface ImageAdjustment {
  brightness?: number;
  contrast?: number;
  saturation?: number;
  hue?: number;
  blur?: number;
  sharpen?: number;
}

// ====================
// Drawing Element
// ====================

export interface DrawingElement extends CanvasElement {
  type: 'drawing';
  paths?: DrawingPath[];
  brushSettings?: BrushSettings;
  thumbnail?: string;
}

export interface DrawingPath {
  id: string;
  points: Point[];
  strokeColor: string;
  strokeWidth: number;
  opacity?: number;
  tool?: DrawingTool;
  closed?: boolean;
}

export type DrawingTool = 
  | 'pen'
  | 'brush'
  | 'pencil'
  | 'highlighter'
  | 'eraser'
  | 'fill';

export interface BrushSettings {
  size: number;
  color: string;
  hardness: number;
  opacity: number;
  tool: DrawingTool;
  
  // Advanced brush settings
  spacing?: number;
  flow?: number;
  blendMode?: BlendMode;
  
  // Pressure sensitivity
  pressureEnabled?: boolean;
  pressureMultiplier?: number;
}

// ====================
// QR Code Element
// ====================

export interface QRCodeElement extends CanvasElement {
  type: 'qrcode';
  qrData?: string;
  qrColor?: string;
  qrBackgroundColor?: string;
  qrErrorCorrection?: ErrorCorrection;
  qrLogo?: string;
  qrStyle?: QRCodeStyle;
  qrDotStyle?: QRDotStyle;
}

export type ErrorCorrection = 'L' | 'M' | 'Q' | 'H';

export type QRCodeStyle = 'square' | 'dots' | 'rounded' | 'extra-rounded' | 'dots' | 'classy' | 'classy-rounded';

export type QRDotStyle = 'square' | 'dots' | 'rounded';

// ====================
// Icon Element
// ====================

export interface IconElement extends CanvasElement {
  type: 'icon';
  iconName?: string;
  iconSet?: IconSet;
  iconSize?: number;
  iconColor?: string;
  iconStyle?: IconStyle;
}

export type IconSet = 
  | 'remix'
  | 'festive'
  | 'decoration'
  | 'symbol';

export type IconStyle = 
  | 'line'
  | 'fill'
  | 'dual-tone';

// ====================
// Sticker Element
// ====================

export interface StickerElement extends CanvasElement {
  type: 'sticker';
  stickerCategory?: StickerCategory;
  stickerId?: string;
  stickerUrl?: string;
  emoji?: string;
}

export type StickerCategory = 
  | 'festival'
  | 'celebration'
  | 'decoration'
  | 'badge'
  | 'frame'
  | 'overlay';

// ====================
// Frame Element
// ====================

export interface FrameElement extends CanvasElement {
  type: 'frame';
  frameStyle?: FrameStyle;
  frameColor?: string;
  frameWidth?: number;
  framePadding?: number;
  innerContent?: boolean;
}

export type FrameStyle = 
  | 'simple'
  | 'ornate'
  | 'polaroid'
  | 'mockup-phone'
  | 'mockup-laptop'
  | 'mockup-tablet'
  | 'badge-circle'
  | 'badge-shield'
  | 'seasonal'
  | 'custom';

// ====================
// Chart Element
// ====================

export interface ChartElement extends CanvasElement {
  type: 'chart';
  chartType?: ChartType;
  chartData?: ChartData;
  chartColors?: string[];
  chartOptions?: ChartOptions;
}

export type ChartType = 
  | 'bar'
  | 'pie'
  | 'doughnut'
  | 'line'
  | 'area';

export interface ChartData {
  labels: string[];
  datasets: ChartDataset[];
}

export interface ChartDataset {
  label: string;
  data: number[];
  backgroundColor?: string | string[];
  borderColor?: string;
  borderWidth?: number;
}

export interface ChartOptions {
  showLegend?: boolean;
  showLabels?: boolean;
  legendPosition?: 'top' | 'bottom' | 'left' | 'right';
  title?: string;
}

// ====================
// Path Element
// ====================

export interface PathElement extends CanvasElement {
  type: 'path';
  pathData?: string;
  pathStrokeColor?: string;
  pathFillColor?: string;
  pathStrokeWidth?: number;
  closed?: boolean;
}

// ====================
// Canvas Configuration
// ====================

export interface CanvasConfig {
  width: number;
  height: number;
  backgroundColor: string | 'plasma';
  plasmaParams?: PlasmaParams;
  
  // Grid settings
  showGrid?: boolean;
  gridSize?: number;
  gridColor?: string;
  
  // Guide settings
  showSmartGuides?: boolean;
  snapToGrid?: boolean;
  snapToGuides?: boolean;
}

// ====================
// Plasma Effect Parameters
// ====================

export interface PlasmaParams {
  type: 'classic' | 'wave' | 'ripple' | 'spiral' | 'pulse';
  palette: string[];
  speed: number;
  complexity: number;
  scale: number;
  time: number;
}

// ====================
// Layer Configuration
// ====================

export interface LayerConfig {
  id: string;
  name: string;
  elementIds: number[];
  visible: boolean;
  locked: boolean;
  opacity: number;
  blendMode: BlendMode;
  children?: LayerConfig[];
}

// ====================
// History State
// ====================

export interface HistoryState {
  elements: CanvasElement[];
  backgroundColor: string;
  canvasSize: { width: number; height: number };
  plasmaParams?: PlasmaParams;
  timestamp: number;
}

// ====================
// Color Palette
// ====================

export interface ColorPalette {
  id: string;
  name: string;
  colors: string[];
  createdAt?: number;
  updatedAt?: number;
}

export interface ColorSwatch {
  hex: string;
  rgb: { r: number; g: number; b: number };
  hsl: { h: number; s: number; l: number };
  name?: string;
}

// ====================
// Tool Types
// ====================

export type ToolType = 
  | 'select'
  | 'hand'
  | 'text'
  | 'shape'
  | 'image'
  | 'drawing'
  | 'pen'
  | 'eraser'
  | 'picker'
  | 'lasso'
  | 'qrcode'
  | 'crop'
  | 'zoom';

// ====================
// Selection Types
// ====================

export interface SelectionBox {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface LassoSelection {
  points: Point[];
  mode?: 'add' | 'subtract';
}

// ====================
// Export Types
// ====================

export interface ExportOptions {
  format: 'png' | 'jpg' | 'jpeg' | 'webp' | 'svg';
  quality?: number;
  scale?: number;
  background?: string | 'transparent';
  selectedOnly?: boolean;
}

// ====================
// Template Types
// ====================

export interface CanvasTemplate {
  id: string;
  name: string;
  category: TemplateCategory;
  thumbnail?: string;
  elements: CanvasElement[];
  canvasSize: { width: number; height: number };
  backgroundColor: string;
  tags?: string[];
  createdAt?: number;
}

export type TemplateCategory = 
  | 'festival'
  | 'social-media'
  | 'business'
  | 'personal'
  | 'educational'
  | 'marketing';

// ====================
// Keyboard Shortcuts
// ====================

export interface KeyboardShortcut {
  key: string;
  ctrl?: boolean;
  shift?: boolean;
  alt?: boolean;
  action: string;
  description: string;
}

// ====================
// Filter Presets
// ====================

export interface FilterPreset {
  name: string;
  filter: string;
  preview: string;
}

export interface AdvancedFilter {
  name: string;
  brightness?: number;
  contrast?: number;
  saturation?: number;
  hue?: number;
  blur?: number;
  sepia?: number;
  grayscale?: number;
  invert?: number;
}

// ====================
// Brush Presets
// ====================

export interface BrushPreset {
  id: string;
  name: string;
  size: number;
  hardness: number;
  opacity: number;
  tool: DrawingTool;
  color?: string;
}

// ====================
// Notification Types
// ====================

export interface Notification {
  id: string;
  type: 'success' | 'error' | 'warning' | 'info';
  message: string;
  duration?: number;
}

// ====================
// Context Menu Types
// ====================

export interface ContextMenuItem {
  id: string;
  label: string;
  icon?: string;
  shortcut?: string;
  disabled?: boolean;
  divider?: boolean;
  submenu?: ContextMenuItem[];
}

// ====================
// Drag and Drop Types
// ====================

export interface DragData {
  type: 'element' | 'icon' | 'sticker' | 'template' | 'color';
  element?: CanvasElement;
  iconName?: string;
  stickerId?: string;
  templateId?: string;
  color?: string;
}

export interface DropZone {
  id: string;
  accepts: string[];
  onDrop: (data: DragData) => void;
}

