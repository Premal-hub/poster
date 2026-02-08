"use client";

import { useState, useRef, useEffect, useCallback, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import PlasmaGenerator from '@/components/canvas/PlasmaGenerator';
import QRCodeGenerator from '@/components/canvas/QRCodeGenerator';
import { PlasmaParams } from '@/lib/plasma-utils';
import { getHistoryManager, resetHistoryManager, HistoryState } from '@/lib/history-manager';
import LayerPanel from '@/components/canvas/LayerPanel';
import PropertiesPanel from '@/components/canvas/PropertiesPanel';

// Enhanced Element interface with all advanced properties
interface Element {
  id: number;
  type: string;
  x: number;
  y: number;
  width: number;
  height: number;
  rotation: number;
  opacity?: number;
  shadow?: {
    color: string;
    blur: number;
    offsetX: number;
    offsetY: number;
  };
  borderRadius?: number;
  locked?: boolean;
  visible?: boolean;
  filter?: string;
  text?: string;
  fontSize?: number;
  color?: string;
  fontFamily?: string;
  fontWeight?: string;
  fontStyle?: string;
  textDecoration?: string;
  textAlign?: 'left' | 'center' | 'right' | 'justify';
  shapeType?: string;
  fillColor?: string;
  strokeColor?: string;
  strokeWidth?: number;
  src?: string;
  // Advanced properties
  layerId?: string;
  groupId?: string;
  layerOrder?: number;
  blendMode?: string;
  letterSpacing?: number;
  lineHeight?: number;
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
  maskShape?: string;
  points?: { x: number; y: number }[];
  brushSettings?: {
    size: number;
    color: string;
    hardness: number;
    opacity: number;
    tool: string;
  };
  pathData?: string;
  // Image adjustments
  imageAdjustment?: {
    brightness: number;
    contrast: number;
    saturation: number;
    hue: number;
  };
}

export default function CanvasEditor() {
  const [canvasSize, setCanvasSize] = useState({ width: 300, height: 400 });
  const [backgroundColor, setBackgroundColor] = useState('#FFFFFF');
  const [elements, setElements] = useState<Element[]>([]);
  const [selectedElement, setSelectedElement] = useState<number | null>(null);
  const [canvasZoom, setCanvasZoom] = useState(1);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [mounted, setMounted] = useState(false);
  
  // History states
  const [canUndo, setCanUndo] = useState(false);
  const [canRedo, setCanRedo] = useState(false);

  // Layer panel state
  const [layersOpen, setLayersOpen] = useState(true);

  // Collapsible section states
  const [openSections, setOpenSections] = useState<Set<string>>(new Set(['background', 'text', 'shapes', 'history', 'layers']));

  // Advanced tool states
  const [selectedColor, setSelectedColor] = useState('#3B82F6');
  const [rgbColor, setRgbColor] = useState({ r: 59, g: 130, b: 246 });
  const [hslColor, setHslColor] = useState({ h: 217, s: 91, l: 60 });
  const [hexColor, setHexColor] = useState('#3B82F6');
  const [colorMode, setColorMode] = useState<'rgb' | 'hsl' | 'hex'>('hex');
  const [showColorPicker, setShowColorPicker] = useState(false);

  // Plasma states
  const [showPlasmaGenerator, setShowPlasmaGenerator] = useState(false);
  const [plasmaParams, setPlasmaParams] = useState<PlasmaParams>({
    type: 'classic',
    palette: ['#FF00FF', '#00FFFF', '#FF0080', '#8000FF', '#FFFF00'],
    speed: 1,
    complexity: 0.008,
    scale: 100,
    time: 0,
  });
  const [isPlasmaAnimating, setIsPlasmaAnimating] = useState(true);
  const plasmaCanvasRef = useRef<HTMLCanvasElement>(null);
  const plasmaAnimationRef = useRef<number>(0);

  const canvasRef = useRef<HTMLDivElement>(null);
  const router = useRouter();

  // Set mounted state for hydration
  useEffect(() => {
    setMounted(true);
  }, []);

  // Initialize history manager
  useEffect(() => {
    const initialState: HistoryState = {
      elements: [],
      backgroundColor: '#FFFFFF',
      canvasSize: { width: 300, height: 400 },
      timestamp: Date.now()
    };
    resetHistoryManager(initialState);
    updateHistoryButtons();
  }, []);

  // Update undo/redo button states
  const updateHistoryButtons = useCallback(() => {
    const historyManager = getHistoryManager();
    setCanUndo(historyManager.canUndo());
    setCanRedo(historyManager.canRedo());
  }, []);

  // Keyboard shortcuts for undo/redo
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey) {
        if (e.key === 'z' && !e.shiftKey) {
          e.preventDefault();
          handleUndo();
        } else if ((e.key === 'z' && e.shiftKey) || e.key === 'y') {
          e.preventDefault();
          handleRedo();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Undo handler
  const handleUndo = useCallback(() => {
    const historyManager = getHistoryManager();
    const previousState = historyManager.undo();
    if (previousState) {
      setElements(previousState.elements as Element[]);
      // Don't restore canvas size during undo to prevent size jumps
      // Only restore background color
      setBackgroundColor(previousState.backgroundColor);
      updateHistoryButtons();
    }
  }, [updateHistoryButtons]);

  // Redo handler
  const handleRedo = useCallback(() => {
    const historyManager = getHistoryManager();
    const nextState = historyManager.redo();
    if (nextState) {
      setElements(nextState.elements as Element[]);
      // Don't restore canvas size during redo to prevent size jumps
      // Only restore background color
      setBackgroundColor(nextState.backgroundColor);
      updateHistoryButtons();
    }
  }, [updateHistoryButtons]);

  // Save current state to history
  const saveToHistory = useCallback((description: string = 'State Change') => {
    const historyManager = getHistoryManager();
    const currentState: HistoryState = {
      elements: elements,
      backgroundColor: backgroundColor,
      canvasSize: canvasSize,
      plasmaParams: plasmaParams,
      timestamp: Date.now()
    };
    historyManager.saveState(currentState, description);
    updateHistoryButtons();
  }, [elements, backgroundColor, canvasSize, plasmaParams, updateHistoryButtons]);

  // Save state on element changes (with debounce)
  useEffect(() => {
    const timer = setTimeout(() => {
      if (elements.length >= 0) {
        saveToHistory('Element change');
      }
    }, 500);
    return () => clearTimeout(timer);
  }, [elements, saveToHistory]);

  // Save state on background change
  useEffect(() => {
    saveToHistory('Background change');
  }, [backgroundColor, saveToHistory]);

  // Canvas size presets with horizontal and vertical options
  const canvasSizePresets = [
    // Vertical/Orientation options
    { name: 'Vertical', icon: 'ri-layout-top-line', category: 'vertical' },
    { name: 'Horizontal', icon: 'ri-layout-left-line', category: 'horizontal' },
  ];

  const verticalSizes = [
    { name: 'Story (9:16)', width: 225, height: 400 },
    { name: 'Portrait (4:5)', width: 300, height: 375 },
    { name: 'Square (1:1)', width: 300, height: 300 },
    { name: 'Post (3:4)', width: 300, height: 400 },
    { name: 'A5', width: 175, height: 248 },
  ];

const horizontalSizes = [
    { name: 'Landscape (16:9)', width: 400, height: 225 },
    { name: 'Banner', width: 600, height: 150 },
    { name: 'Square (1:1)', width: 300, height: 300 },
    { name: 'Post (4:3)', width: 400, height: 300 },
    { name: 'A4', width: 248, height: 175 },
  ];

  // Canvas orientation state (after canvas size arrays)
  const [activeOrientation, setActiveOrientation] = useState<'vertical' | 'horizontal'>('vertical');
  
  // Size option type
  interface SizeOption {
    name: string;
    width: number;
    height: number;
  }
  
  // Get current size list based on orientation (defined after arrays)
  const currentSizeList: SizeOption[] = activeOrientation === 'vertical' ? verticalSizes : horizontalSizes;

  // Background colors array
  const backgroundColors = [
    '#FFFFFF', '#000000', '#FF6B6B', '#4ECDC4', '#45B7D1',
    '#96CEB4', '#FFEAA7', '#DDA0DD', '#98D8C8', '#F7DC6F'
  ];

  const gradients = [
    'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
    'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
    'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)',
    'linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)',
    'linear-gradient(135deg, #fa709a 0%, #fee140 100%)',
    'linear-gradient(135deg, #a8edea 0%, #fed6e3 100%)'
  ];

const shapes = [
    // Basic Shapes
    { id: 'rectangle', icon: 'ri-square-line', name: 'Rectangle' },
    { id: 'circle', icon: 'ri-checkbox-blank-circle-line', name: 'Circle' },
    { id: 'triangle', icon: 'ri-triangle-line', name: 'Triangle' },
    { id: 'ellipse', icon: 'ri-oval-line', name: 'Ellipse' },
    
    // Stars
    { id: 'star-4', icon: 'ri-star-line', name: '4-Point Star' },
    { id: 'star-5', icon: 'ri-star-fill', name: '5-Point Star' },
    { id: 'star-6', icon: 'ri-star-line', name: '6-Point Star' },
    { id: 'star-8', icon: 'ri-star-line', name: '8-Point Star' },
    
    // Arrows
    { id: 'arrow', icon: 'ri-arrow-right-line', name: 'Arrow' },
    { id: 'arrow-double', icon: 'ri-arrow-right-double-line', name: 'Double Arrow' },
    { id: 'arrow-curved', icon: 'ri-arrow-up-line', name: 'Curved Arrow' },
    
    // Callouts
    { id: 'speech-bubble', icon: 'ri-chat-1-line', name: 'Speech Bubble' },
    { id: 'thought-bubble', icon: 'ri-chat-3-line', name: 'Thought Bubble' },
    { id: 'heart', icon: 'ri-heart-line', name: 'Heart' },
    
    // Polygons
    { id: 'polygon', icon: 'ri-pentagon-line', name: 'Pentagon' },
    { id: 'hexagon', icon: 'ri-hexagon-line', name: 'Hexagon' },
    { id: 'octagon', icon: 'ri-stop-line', name: 'Octagon' },
    { id: 'diamond', icon: 'ri-diamond-line', name: 'Diamond' },
    
    // Flowchart Symbols
    { id: 'flowchart-process', icon: 'ri-layout-grid-line', name: 'Process' },
    { id: 'flowchart-decision', icon: 'ri-discuss-line', name: 'Decision' },
    { id: 'flowchart-data', icon: 'ri-database-2-line', name: 'Data' },
    { id: 'flowchart-document', icon: 'ri-file-text-line', name: 'Document' },
    
    // Basic Symbols
    { id: 'line', icon: 'ri-subtract-line', name: 'Line' },
    { id: 'cross', icon: 'ri-add-fill', name: 'Plus' },
    { id: 'x-mark', icon: 'ri-close-line', name: 'X' },
    { id: 'check', icon: 'ri-check-line', name: 'Check' },
    
    // Special
    { id: 'lightning', icon: 'ri-flashlight-line', name: 'Lightning' },
    { id: 'moon', icon: 'ri-moon-line', name: 'Moon' },
    { id: 'sun', icon: 'ri-sun-line', name: 'Sun' },
    { id: 'cloud', icon: 'ri-cloud-line', name: 'Cloud' },
    { id: 'flag', icon: 'ri-flag-line', name: 'Flag' },
    { id: 'bookmark', icon: 'ri-bookmark-line', name: 'Bookmark' },
    { id: 'pin', icon: 'ri-map-pin-line', name: 'Pin' },
    { id: 'bell', icon: 'ri-notification-line', name: 'Bell' },
  ];

  const fonts = [
    { name: 'Inter', family: 'Inter, sans-serif' },
    { name: 'Roboto', family: 'Roboto, sans-serif' },
    { name: 'Open Sans', family: 'Open Sans, sans-serif' },
    { name: 'Lato', family: 'Lato, sans-serif' },
    { name: 'Poppins', family: 'Poppins, sans-serif' },
    { name: 'Montserrat', family: 'Montserrat, sans-serif' },
    { name: 'Playfair Display', family: 'Playfair Display, serif' },
    { name: 'Pacifico', family: 'Pacifico, cursive' }
  ];

  const textAlignments = [
    { id: 'left', icon: 'ri-align-left', name: 'Left' },
    { id: 'center', icon: 'ri-align-center', name: 'Center' },
    { id: 'right', icon: 'ri-align-right', name: 'Right' },
    { id: 'justify', icon: 'ri-align-justify', name: 'Justify' }
  ];

  const filters = [
    { name: 'None', filter: 'none' },
    { name: 'Blur', filter: 'blur(2px)' },
    { name: 'Brightness', filter: 'brightness(1.2)' },
    { name: 'Contrast', filter: 'contrast(1.2)' },
    { name: 'Grayscale', filter: 'grayscale(100%)' },
    { name: 'Sepia', filter: 'sepia(100%)' },
    { name: 'Hue Rotate', filter: 'hue-rotate(90deg)' },
    { name: 'Invert', filter: 'invert(100%)' },
    { name: 'Saturate', filter: 'saturate(2)' }
  ];

  // Color conversion functions
  const hexToRgb = (hex: string) => {
    const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
    return result ? {
      r: parseInt(result[1], 16),
      g: parseInt(result[2], 16),
      b: parseInt(result[3], 16)
    } : null;
  };

  const rgbToHsl = (r: number, g: number, b: number) => {
    r /= 255;
    g /= 255;
    b /= 255;
    const max = Math.max(r, g, b), min = Math.min(r, g, b);
    let h: number, s: number, l = (max + min) / 2;

    if (max === min) {
      h = s = 0;
    } else {
      const d = max - min;
      s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
      switch (max) {
        case r: h = (g - b) / d + (g < b ? 6 : 0); break;
        case g: h = (b - r) / d + 2; break;
        case b: h = (r - g) / d + 4; break;
        default: h = 0;
      }
      h /= 6;
    }

    return { h: Math.round(h * 360), s: Math.round(s * 100), l: Math.round(l * 100) };
  };

  const updateColorFromHex = (hex: string) => {
    const rgb = hexToRgb(hex);
    if (rgb) {
      setRgbColor(rgb);
      setHslColor(rgbToHsl(rgb.r, rgb.g, rgb.b));
      setHexColor(hex);
      setSelectedColor(hex);
    }
  };

  const updateColorFromRgb = (r: number, g: number, b: number) => {
    const hex = `#${r.toString(16).padStart(2, '0')}${g.toString(16).padStart(2, '0')}${b.toString(16).padStart(2, '0')}`;
    setRgbColor({ r, g, b });
    setHslColor(rgbToHsl(r, g, b));
    setHexColor(hex);
    setSelectedColor(hex);
  };

  const updateColorFromHsl = (h: number, s: number, l: number) => {
    // Convert HSL to RGB
    const c = (1 - Math.abs(2 * l / 100 - 1)) * (s / 100);
    const x = c * (1 - Math.abs((h / 60) % 2 - 1));
    const m = l / 100 - c / 2;
    let r = 0, g = 0, b = 0;

    if (0 <= h && h < 60) { r = c; g = x; b = 0; }
    else if (60 <= h && h < 120) { r = x; g = c; b = 0; }
    else if (120 <= h && h < 180) { r = 0; g = c; b = x; }
    else if (180 <= h && h < 240) { r = 0; g = x; b = c; }
    else if (240 <= h && h < 300) { r = x; g = 0; b = c; }
    else if (300 <= h && h < 360) { r = c; g = 0; b = x; }

    r = Math.round((r + m) * 255);
    g = Math.round((g + m) * 255);
    b = Math.round((b + m) * 255);

    updateColorFromRgb(r, g, b);
  };

  // Plasma animation effect
  useEffect(() => {
    if (!isPlasmaAnimating || !plasmaCanvasRef.current) return;

    let animationFrameId: number;
    let lastTime = performance.now();

    const animate = (currentTime: number) => {
      const deltaTime = (currentTime - lastTime) / 1000;
      lastTime = currentTime;

      const canvas = plasmaCanvasRef.current;
      if (!canvas) return;

      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      // Import and use drawPlasmaToCanvas
      import('@/lib/plasma-utils').then(({ drawPlasmaToCanvas }) => {
        drawPlasmaToCanvas(
          ctx,
          canvas.width,
          canvas.height,
          { ...plasmaParams, time: plasmaParams.time + deltaTime * plasmaParams.speed }
        );
      });

      animationFrameId = requestAnimationFrame(animate);
    };

    animationFrameId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(animationFrameId);
    };
  }, [plasmaParams, isPlasmaAnimating]);

  // Handle plasma generator
  const handlePlasmaGenerate = (params: PlasmaParams) => {
    setPlasmaParams(params);
    setBackgroundColor('plasma');
    setShowPlasmaGenerator(false);
  };

  // Toggle section function
  const toggleSection = (sectionId: string) => {
    setOpenSections(prev => {
      const newSet = new Set(prev);
      if (newSet.has(sectionId)) {
        newSet.delete(sectionId);
      } else {
        newSet.add(sectionId);
      }
      return newSet;
    });
  };

  // Calculate canvas size based on viewport
  const getCanvasSize = useCallback(() => {
    if (typeof window === 'undefined' || !mounted) return { w: 300, h: 400, containerH: 500 };

    const w = window.innerWidth;
    const h = window.innerHeight;
    const sidebarWidth = sidebarOpen ? 280 : 60;
    const headerHeight = 60;
    const padding = 20;
    const availableW = w - sidebarWidth - padding * 2;
    const availableH = h - headerHeight - padding * 2;
    const aspectRatio = canvasSize.width / canvasSize.height;

    let canvasW = Math.min(availableW - 40, availableH * aspectRatio);
    let canvasH = canvasW / aspectRatio;

    // Ensure minimum size
    canvasW = Math.max(canvasW, 240);
    canvasH = Math.max(canvasH, 320);

    return { w: canvasW, h: canvasH, containerH: availableH };
  }, [sidebarOpen, canvasSize]);

  const size = getCanvasSize();

  const addElement = (type: string, config: any = {}) => {
    const newElement: Element = {
      id: Date.now(),
      type,
      x: 50,
      y: 50,
      width: 100,
      height: 100,
      rotation: 0,
      opacity: 1,
      ...config
    };
    setElements(prevElements => [...prevElements, newElement]);
    setSelectedElement(elements.length);
  };

  const addText = () => {
    addElement('text', {
      text: 'Double tap to edit',
      fontSize: 24,
      color: selectedColor,
      fontFamily: 'Inter, sans-serif',
      width: 200,
      height: 50
    });
  };

  const addShape = (shapeType: string) => {
    addElement('shape', {
      shapeType,
      fillColor: selectedColor,
      strokeColor: '#000000',
      strokeWidth: 2,
      borderRadius: shapeType === 'rectangle' ? 8 : 0
    });
  };

  const addImage = () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'image/*';
    input.onchange = (e) => {
      const file = (e.target as HTMLInputElement).files?.[0];
      if (file) {
        const reader = new FileReader();
        reader.onload = (e) => {
          addElement('image', {
            src: e.target?.result as string,
            width: 150,
            height: 150,
            opacity: 1
          });
        };
        reader.readAsDataURL(file);
      }
    };
    input.click();
  };

// QR Code state
  const [showQRCodeGenerator, setShowQRCodeGenerator] = useState(false);

  const addQRCode = (data: {
    data: string;
    color: string;
    backgroundColor: string;
    errorCorrection: string;
    logo?: string;
  }) => {
    addElement('qrcode', {
      qrData: data.data,
      qrColor: data.color,
      qrBackgroundColor: data.backgroundColor,
      qrErrorCorrection: data.errorCorrection as 'L' | 'M' | 'Q' | 'H',
      qrLogo: data.logo,
      width: 150,
      height: 150,
      opacity: 1
    });
    setShowQRCodeGenerator(false);
  };

  const duplicateElement = () => {
    if (selectedElement !== null) {
      const element = elements[selectedElement];
      const duplicate: Element = {
        ...element,
        id: Date.now(),
        x: element.x + 20,
        y: element.y + 20
      };
      setElements(prevElements => [...prevElements, duplicate]);
    }
  };

  const deleteElement = () => {
    if (selectedElement !== null) {
      const newElements = elements.filter((_, index) => index !== selectedElement);
      setElements(newElements);
      setSelectedElement(null);
    }
  };

  const moveElement = (direction: string) => {
    if (selectedElement !== null) {
      const newElements = [...elements];
      const element = newElements[selectedElement];
      const step = 5;

      switch (direction) {
        case 'up': element.y = Math.max(0, element.y - step); break;
        case 'down': element.y = Math.min(canvasSize.height - element.height, element.y + step); break;
        case 'left': element.x = Math.max(0, element.x - step); break;
        case 'right': element.x = Math.min(canvasSize.width - element.width, element.x + step); break;
      }
      setElements(newElements);
    }
  };

  const updateElementProperty = (property: string, value: any) => {
    if (selectedElement !== null) {
      const newElements = [...elements];
      (newElements[selectedElement] as any)[property] = value;
      setElements(newElements);
    }
  };

  // Layer management handlers
  const handleReorderLayer = (fromIndex: number, toIndex: number) => {
    const newElements = [...elements];
    const [movedElement] = newElements.splice(fromIndex, 1);
    newElements.splice(toIndex, 0, movedElement);
    setElements(newElements);
  };

  const handleToggleVisibility = (index: number) => {
    const newElements = [...elements];
    newElements[index] = {
      ...newElements[index],
      visible: newElements[index].visible === undefined ? false : !newElements[index].visible
    };
    setElements(newElements);
  };

  const handleToggleLock = (index: number) => {
    const newElements = [...elements];
    newElements[index] = {
      ...newElements[index],
      locked: newElements[index].locked === undefined ? true : !newElements[index].locked
    };
    setElements(newElements);
  };

  const handleDuplicateLayer = (index: number) => {
    const element = elements[index];
    const duplicate: Element = {
      ...element,
      id: Date.now(),
      x: (element.x as number) + 20,
      y: (element.y as number) + 20
    };
    setElements(prevElements => [...prevElements, duplicate]);
  };

  const handleDeleteLayer = (index: number) => {
    const newElements = elements.filter((_, i) => i !== index);
    setElements(newElements);
    setSelectedElement(null);
  };

  // Shape Renderer Component
const ShapeRenderer = ({ element }: { element: Element }) => {
    const { shapeType, fillColor, strokeColor, strokeWidth = 2, width, height } = element;

    // Helper function to generate star points
    const getStarPoints = (points: number, outerRadius: number, innerRadius: number, cx: number, cy: number): string => {
      let path = '';
      for (let i = 0; i < points * 2; i++) {
        const radius = i % 2 === 0 ? outerRadius : innerRadius;
        const angle = (Math.PI / points) * i - Math.PI / 2;
        const x = cx + radius * Math.cos(angle);
        const y = cy + radius * Math.sin(angle);
        path += (i === 0 ? 'M' : 'L') + ` ${x} ${y} `;
      }
      return path + 'Z';
    };

    // Helper function to generate polygon points
    const getPolygonPoints = (sides: number, radius: number, cx: number, cy: number): string => {
      let path = '';
      for (let i = 0; i < sides; i++) {
        const angle = (2 * Math.PI / sides) * i - Math.PI / 2;
        const x = cx + radius * Math.cos(angle);
        const y = cy + radius * Math.sin(angle);
        path += (i === 0 ? 'M' : 'L') + ` ${x} ${y} `;
      }
      return path + 'Z';
    };

    // Get SVG path for different shapes
    const getShapePath = (type: string, w: number, h: number): string => {
      const cx = w / 2;
      const cy = h / 2;
      const radius = Math.min(w, h) / 2 - strokeWidth;

      switch (type) {
        // Basic shapes
        case 'triangle':
          return `M ${w / 2} ${strokeWidth} L ${w - strokeWidth} ${h - strokeWidth} L ${strokeWidth} ${h - strokeWidth} Z`;
        
        // Stars
        case 'star-4':
          return getStarPoints(4, radius, radius * 0.4, cx, cy);
        case 'star-5':
          return getStarPoints(5, radius, radius * 0.4, cx, cy);
        case 'star-6':
          return getStarPoints(6, radius, radius * 0.4, cx, cy);
        case 'star-8':
          return getStarPoints(8, radius, radius * 0.5, cx, cy);
        
        // Arrows
        case 'arrow':
          return `M ${w * 0.35} ${h * 0.2} L ${w * 0.65} ${h * 0.2} L ${w * 0.65} ${h * 0.4} L ${w} ${h * 0.4} L ${w / 2} ${h} L 0 ${h * 0.4} L ${w * 0.35} ${h * 0.4} Z`;
        case 'arrow-double':
          return `M ${w * 0.2} ${h * 0.35} L ${w * 0.4} ${h * 0.35} L ${w * 0.4} ${h * 0.15} L ${w * 0.8} ${h * 0.5} L ${w * 0.4} ${h * 0.85} L ${w * 0.4} ${h * 0.65} L ${w * 0.2} ${h * 0.65} Z`;
        case 'arrow-curved':
          return `M ${w * 0.1} ${h * 0.8} Q ${w * 0.3} ${h * 0.5} ${w * 0.5} ${h * 0.2} L ${w * 0.55} ${h * 0.15} Q ${w * 0.3} ${h * 0.55} ${w * 0.05} ${h * 0.9} Z`;
        
        // Callouts
        case 'speech-bubble':
          return `M ${w * 0.1} ${h * 0.1} L ${w * 0.9} ${h * 0.1} L ${w * 0.9} ${h * 0.7} L ${w * 0.7} ${h * 0.7} L ${w * 0.6} ${h * 0.9} L ${w * 0.5} ${h * 0.7} L ${w * 0.1} ${h * 0.7} Z`;
        case 'thought-bubble':
          return `M ${w * 0.1} ${h * 0.1} Q ${w * 0.1} ${h * 0.1} ${w * 0.2} ${h * 0.1} Q ${w * 0.9} ${h * 0.1} ${w * 0.9} ${h * 0.5} Q ${w * 0.9} ${h * 0.9} ${w * 0.5} ${h * 0.9} Q ${w * 0.1} ${h * 0.9} ${w * 0.1} ${h * 0.5} Q ${w * 0.1} ${h * 0.2} ${w * 0.1} ${h * 0.1} Z M ${w * 0.2} ${h * 0.85} Q ${w * 0.25} ${h * 0.95} ${w * 0.35} ${h * 0.85} Q ${w * 0.3} ${h * 0.75} ${w * 0.2} ${h * 0.85} Z M ${w * 0.35} ${h * 0.8} Q ${w * 0.4} ${h * 0.9} ${w * 0.5} ${h * 0.8} Q ${w * 0.45} ${h * 0.7} ${w * 0.35} ${h * 0.8} Z`;
        case 'heart':
          return `M ${w / 2} ${h * 0.3} C ${w / 2} ${h * 0.1}, 0 ${h * 0.1}, 0 ${h * 0.35} C 0 ${h * 0.6}, ${w * 0.25}, ${h * 0.8}, ${w / 2} ${h} C ${w * 0.75}, ${h * 0.8}, ${w}, ${h * 0.6}, ${w}, ${h * 0.35} C ${w}, ${h * 0.1}, ${w / 2}, ${h * 0.1}, ${w / 2} ${h * 0.3} Z`;
        
        // Polygons
        case 'polygon':
          return getPolygonPoints(5, radius, cx, cy);
        case 'hexagon':
          return getPolygonPoints(6, radius, cx, cy);
        case 'octagon':
          return getPolygonPoints(8, radius, cx, cy);
        case 'diamond':
          return `M ${w / 2} ${strokeWidth} L ${w - strokeWidth} ${h / 2} L ${w / 2} ${h - strokeWidth} L ${strokeWidth} ${h / 2} Z`;
        
        // Flowchart symbols
        case 'flowchart-process':
          return `M ${strokeWidth} ${strokeWidth} L ${w - strokeWidth} ${strokeWidth} L ${w - strokeWidth} ${h - strokeWidth} L ${strokeWidth} ${h - strokeWidth} Z`;
        case 'flowchart-decision':
          return `M ${w / 2} ${strokeWidth} L ${w - strokeWidth} ${h / 2} L ${w / 2} ${h - strokeWidth} L ${strokeWidth} ${h / 2} Z`;
        case 'flowchart-data':
          return `M ${strokeWidth} ${strokeWidth} L ${w - strokeWidth} ${strokeWidth} L ${w - strokeWidth} ${h * 0.7} L ${strokeWidth} ${h * 0.7} Z M ${strokeWidth} ${h * 0.75} L ${w - strokeWidth} ${h * 0.75} L ${w - strokeWidth} ${h - strokeWidth} L ${strokeWidth} ${h - strokeWidth} Z`;
        case 'flowchart-document':
          return `M ${w * 0.3} ${strokeWidth} L ${w - strokeWidth} ${strokeWidth} L ${w - strokeWidth} ${h - strokeWidth} L ${strokeWidth} ${h - strokeWidth} L ${strokeWidth} ${h * 0.3} L ${strokeWidth} ${strokeWidth} Z M ${strokeWidth} ${strokeWidth} L ${w * 0.3} ${strokeWidth} L ${w * 0.3} ${h * 0.3} L ${strokeWidth} ${h * 0.3} Z`;
        
        // Basic symbols
        case 'cross':
          return `M ${w * 0.3} 0 L ${w * 0.7} 0 L ${w * 0.7} ${h * 0.3} L ${w} ${h * 0.3} L ${w} ${h * 0.7} L ${w * 0.7} ${h * 0.7} L ${w * 0.7} ${h} L ${w * 0.3} ${h} L ${w * 0.3} ${h * 0.7} L 0 ${h * 0.7} L 0 ${h * 0.3} L ${w * 0.3} ${h * 0.3} Z`;
        case 'x-mark':
          return `M ${w * 0.2} ${h * 0.2} L ${w * 0.5} ${h * 0.5} L ${w * 0.2} ${h * 0.8} L ${w * 0.3} ${h * 0.8} L ${w * 0.6} ${h * 0.5} L ${w * 0.9} ${h * 0.8} L ${w * 0.8} ${h * 0.8} L ${w * 0.5} ${h * 0.5} L ${w * 0.8} ${h * 0.2} L ${w * 0.7} ${h * 0.2} L ${w * 0.4} ${h * 0.5} Z`;
        case 'check':
          return `M ${w * 0.2} ${h * 0.5} L ${w * 0.4} ${h * 0.7} L ${w * 0.8} ${h * 0.2} L ${w * 0.7} ${h * 0.1} L ${w * 0.4} ${h * 0.6} L ${w * 0.3} ${h * 0.5} Z`;
        
        // Special shapes
        case 'lightning':
          return `M ${w * 0.55} 0 L ${w * 0.45} ${h * 0.4} L ${w * 0.65} ${h * 0.4} L ${w * 0.45} ${h} L ${w * 0.55} ${h * 0.6} L ${w * 0.35} ${h * 0.6} L ${w * 0.55} 0 Z`;
        case 'moon':
          return `M ${w * 0.7} 0 A ${h / 2} ${h / 2} 0 1 1 ${w * 0.3} ${h} A ${h * 0.6} ${h * 0.6} 0 0 0 ${w * 0.7} 0 Z`;
        case 'sun':
          return `M ${w / 2} ${strokeWidth} L ${w / 2} ${h * 0.3} L ${w * 0.8} ${h * 0.2} L ${w * 0.7} ${h * 0.5} L ${w} ${h * 0.5} L ${w * 0.8} ${h * 0.7} L ${w * 0.7} ${h} L ${w * 0.5} ${h * 0.8} L ${w * 0.3} ${h} L ${w * 0.2} ${h * 0.7} L 0 ${h * 0.5} L ${w * 0.3} ${h * 0.5} L ${w * 0.2} ${h * 0.2} L ${w * 0.5} ${h * 0.3} Z`;
        case 'cloud':
          return `M ${w * 0.2} ${h * 0.7} Q ${w * 0.2} ${h * 0.4} ${w * 0.4} ${h * 0.4} Q ${w * 0.4} ${h * 0.2} ${w * 0.6} ${h * 0.3} Q ${w * 0.8} ${h * 0.2} ${w * 0.8} ${h * 0.5} Q ${w * 0.9} ${h * 0.7} ${w * 0.8} ${h * 0.8} L ${w * 0.2} ${h * 0.8} Z`;
        case 'flag':
          return `M ${strokeWidth} ${strokeWidth} L ${strokeWidth} ${h - strokeWidth} L ${w * 0.3} ${h - strokeWidth} L ${w * 0.3} ${h * 0.7} L ${w} ${h * 0.55} L ${w * 0.3} ${h * 0.4} L ${w * 0.3} ${strokeWidth} Z`;
        case 'bookmark':
          return `M ${strokeWidth} ${strokeWidth} L ${strokeWidth} ${h - strokeWidth} L ${w * 0.4} ${h - strokeWidth} L ${w * 0.4} ${h * 0.4} L ${w} ${h * 0.3} L ${w} ${strokeWidth} Z`;
        case 'pin':
          return `M ${w / 2} ${strokeWidth} Q ${w * 0.8} ${h * 0.3} ${w * 0.8} ${h * 0.6} Q ${w * 0.8} ${h * 0.9} ${w / 2} ${h - strokeWidth} Q ${w * 0.2} ${h * 0.9} ${w * 0.2} ${h * 0.6} Q ${w * 0.2} ${h * 0.3} ${w / 2} ${strokeWidth} Z`;
        case 'bell':
          return `M ${w / 2} ${strokeWidth} Q ${w * 0.9} ${strokeWidth} ${w * 0.9} ${h * 0.5} L ${w * 0.9} ${h * 0.7} L ${strokeWidth} ${h * 0.7} L ${strokeWidth} ${h * 0.5} Q ${strokeWidth} ${strokeWidth} ${w / 2} ${strokeWidth} Z M ${w * 0.3} ${h * 0.8} L ${w * 0.7} ${h * 0.8} L ${w * 0.65} ${h} L ${w * 0.35} ${h} Z`;
        
        // Default rectangle
        default:
          return `M ${strokeWidth} ${strokeWidth} L ${w - strokeWidth} ${strokeWidth} L ${w - strokeWidth} ${h - strokeWidth} L ${strokeWidth} ${h - strokeWidth} Z`;
      }
    };

    // Handle circle
    if (shapeType === 'circle') {
      return (
        <svg width={width} height={height} style={{ overflow: 'visible' }}>
          <circle
            cx={width / 2}
            cy={height / 2}
            r={(Math.min(width, height) / 2) - strokeWidth}
            fill={fillColor}
            stroke={strokeColor}
            strokeWidth={strokeWidth}
          />
        </svg>
      );
    }

    // Handle ellipse
    if (shapeType === 'ellipse') {
      return (
        <svg width={width} height={height} style={{ overflow: 'visible' }}>
          <ellipse
            cx={width / 2}
            cy={height / 2}
            rx={width / 2 - strokeWidth}
            ry={height / 2 - strokeWidth}
            fill={fillColor}
            stroke={strokeColor}
            strokeWidth={strokeWidth}
          />
        </svg>
      );
    }

    // Handle line
    if (shapeType === 'line') {
      return (
        <svg width={width} height={height} style={{ overflow: 'visible' }}>
          <line
            x1={strokeWidth}
            y1={height / 2}
            x2={width - strokeWidth}
            y2={height / 2}
            stroke={strokeColor}
            strokeWidth={strokeWidth * 2}
            strokeLinecap="round"
          />
        </svg>
      );
    }

    // Handle all other shapes as SVG paths
    const path = getShapePath(shapeType || 'rectangle', width, height);
    return (
      <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} style={{ overflow: 'visible' }}>
        <path
          d={path}
          fill={fillColor}
          stroke={strokeColor}
          strokeWidth={strokeWidth}
          strokeLinejoin="round"
        />
      </svg>
    );
  };

  // Collapsible Section Component
  const SectionHeader = ({ id, icon, label, isOpen, onToggle, badge }: { id: string, icon: string, label: string, isOpen: boolean, onToggle: () => void, badge?: string }) => (
    <button
      onClick={onToggle}
      className="w-full flex items-center justify-between p-3 bg-gray-800 hover:bg-gray-750 rounded-lg transition-colors"
    >
      <div className="flex items-center gap-3">
        <i className={`${icon} text-lg text-purple-400`}></i>
        <span className="text-sm font-medium text-white">{label}</span>
        {badge && <span className="text-xs bg-purple-500/30 text-purple-300 px-2 py-0.5 rounded-full">{badge}</span>}
      </div>
      <i className={`ri-arrow-${isOpen ? 'down' : 'up'}-s-line text-gray-400 transition-transform ${isOpen ? '' : '-rotate-90'}`}></i>
    </button>
  );

  // Color Picker Component
  const ColorPicker = () => (
    <div className="space-y-3">
      {/* Color Mode Tabs */}
      <div className="flex bg-gray-700 rounded-lg p-1">
        {(['hex', 'rgb', 'hsl'] as const).map((mode) => (
          <button
            key={mode}
            onClick={() => setColorMode(mode)}
            className={`flex-1 py-1 px-3 rounded text-xs font-medium transition-colors ${
              colorMode === mode ? 'bg-purple-500 text-white' : 'text-gray-300 hover:bg-gray-600'
            }`}
          >
            {mode.toUpperCase()}
          </button>
        ))}
      </div>

      {/* Color Input Based on Mode */}
      {colorMode === 'hex' && (
        <div>
          <label className="text-xs text-gray-400 mb-1 block">Hex Color</label>
          <input
            type="text"
            value={hexColor}
            onChange={(e) => updateColorFromHex(e.target.value)}
            className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white text-sm"
            placeholder="#3B82F6"
          />
        </div>
      )}

      {colorMode === 'rgb' && (
        <div className="space-y-2">
          <label className="text-xs text-gray-400 mb-1 block">RGB Color</label>
          <div className="grid grid-cols-3 gap-2">
            <div>
              <label className="text-xs text-gray-500">R</label>
              <input
                type="number"
                min="0"
                max="255"
                value={rgbColor.r}
                onChange={(e) => updateColorFromRgb(Number(e.target.value), rgbColor.g, rgbColor.b)}
                className="w-full px-2 py-1 bg-gray-700 border border-gray-600 rounded text-white text-sm"
              />
            </div>
            <div>
              <label className="text-xs text-gray-500">G</label>
              <input
                type="number"
                min="0"
                max="255"
                value={rgbColor.g}
                onChange={(e) => updateColorFromRgb(rgbColor.r, Number(e.target.value), rgbColor.b)}
                className="w-full px-2 py-1 bg-gray-700 border border-gray-600 rounded text-white text-sm"
              />
            </div>
            <div>
              <label className="text-xs text-gray-500">B</label>
              <input
                type="number"
                min="0"
                max="255"
                value={rgbColor.b}
                onChange={(e) => updateColorFromRgb(rgbColor.r, rgbColor.g, Number(e.target.value))}
                className="w-full px-2 py-1 bg-gray-700 border border-gray-600 rounded text-white text-sm"
              />
            </div>
          </div>
        </div>
      )}

      {colorMode === 'hsl' && (
        <div className="space-y-2">
          <label className="text-xs text-gray-400 mb-1 block">HSL Color</label>
          <div className="grid grid-cols-3 gap-2">
            <div>
              <label className="text-xs text-gray-500">H</label>
              <input
                type="number"
                min="0"
                max="360"
                value={hslColor.h}
                onChange={(e) => updateColorFromHsl(Number(e.target.value), hslColor.s, hslColor.l)}
                className="w-full px-2 py-1 bg-gray-700 border border-gray-600 rounded text-white text-sm"
              />
            </div>
            <div>
              <label className="text-xs text-gray-500">S</label>
              <input
                type="number"
                min="0"
                max="100"
                value={hslColor.s}
                onChange={(e) => updateColorFromHsl(hslColor.h, Number(e.target.value), hslColor.l)}
                className="w-full px-2 py-1 bg-gray-700 border border-gray-600 rounded text-white text-sm"
              />
            </div>
            <div>
              <label className="text-xs text-gray-500">L</label>
              <input
                type="number"
                min="0"
                max="100"
                value={hslColor.l}
                onChange={(e) => updateColorFromHsl(hslColor.h, hslColor.s, Number(e.target.value))}
                className="w-full px-2 py-1 bg-gray-700 border border-gray-600 rounded text-white text-sm"
              />
            </div>
          </div>
        </div>
      )}

      {/* Color Preview */}
      <div className="flex items-center gap-3">
        <div
          className="w-12 h-12 rounded-lg border-2 border-gray-600"
          style={{ backgroundColor: selectedColor }}
        />
        <div className="text-xs text-gray-400">
          {colorMode === 'hex' && hexColor}
          {colorMode === 'rgb' && `rgb(${rgbColor.r}, ${rgbColor.g}, ${rgbColor.b})`}
          {colorMode === 'hsl' && `hsl(${hslColor.h}, ${hslColor.s}%, ${hslColor.l}%)`}
        </div>
      </div>
    </div>
  );

  // Editor Screen - NEW LAYOUT with Right Sidebar
  // Safely get selected element
  const selectedEl: Element | null = selectedElement !== null ? elements[selectedElement] : null;

  // Display canvas dimensions
  const canvasDisplaySize = `${canvasSize.width} × ${canvasSize.height}px`;

  return (
    <div className="fixed inset-0 bg-gray-900 flex flex-col overflow-hidden">
      {/* Header */}
      <div className="bg-gradient-to-r from-purple-600 to-pink-600 px-4 py-3 flex items-center justify-between flex-shrink-0 z-10">
        <div className="flex items-center gap-3">
          <button onClick={() => router.back()} className="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center text-white">
            <i className="ri-arrow-left-line text-xl"></i>
          </button>
          
          {/* Canvas Size Selector */}
          <div className="relative group">
            <button className="flex items-center gap-2 px-3 py-2 bg-white/20 hover:bg-white/30 rounded-lg transition-colors">
              <i className="ri-aspect-ratio-line text-lg"></i>
              <span className="text-white text-sm hidden md:inline">{canvasDisplaySize}</span>
              <i className="ri-arrow-down-s-line text-white/70"></i>
            </button>
            
            {/* Dropdown Menu */}
            <div className="absolute top-full left-0 mt-2 w-72 bg-gray-800 rounded-xl shadow-2xl opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all z-50 border border-gray-700">
              {/* Orientation Tabs */}
              <div className="flex border-b border-gray-700">
                {canvasSizePresets.map((preset) => (
                  <button
                    key={preset.category}
                    onClick={() => setActiveOrientation(preset.category as 'vertical' | 'horizontal')}
                    className={`flex-1 py-3 px-4 text-sm font-medium transition-colors flex items-center justify-center gap-2 ${
                      activeOrientation === preset.category
                        ? 'bg-purple-500/20 text-purple-300 border-b-2 border-purple-500'
                        : 'text-gray-400 hover:text-white hover:bg-gray-700/50'
                    }`}
                  >
                    <i className={`${preset.icon}`}></i>
                    {preset.name}
                  </button>
                ))}
              </div>
              
              {/* Size Options */}
              <div className="p-3 space-y-2 max-h-64 overflow-y-auto">
                {currentSizeList.map((size) => (
                  <button
                    key={size.name}
                    onClick={() => setCanvasSize({ width: size.width, height: size.height })}
                    className={`w-full flex items-center justify-between p-3 rounded-lg transition-colors ${
                      canvasSize.width === size.width && canvasSize.height === size.height
                        ? 'bg-purple-500/20 border border-purple-500/50'
                        : 'bg-gray-700/50 hover:bg-gray-700 border border-transparent'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      {/* Size Preview */}
                      <div 
                        className="w-10 h-8 bg-white/20 rounded border border-white/30 flex-shrink-0"
                        style={{
                          width: `${Math.min(40, 40 * (size.width / size.height))}px`,
                        }}
                      />
                      <div className="text-left">
                        <div className="text-sm font-medium text-white">{size.name}</div>
                        <div className="text-xs text-gray-400">{size.width} × {size.height}px</div>
                      </div>
                    </div>
                    {canvasSize.width === size.width && canvasSize.height === size.height && (
                      <i className="ri-check-line text-purple-400"></i>
                    )}
                  </button>
                ))}
              </div>
              
              {/* Footer */}
              <div className="p-3 border-t border-gray-700 bg-gray-800/50">
                <div className="flex items-center justify-between text-xs text-gray-400">
                  <span>Current: <strong className="text-white">{canvasDisplaySize}</strong></span>
                  <span>{(canvasSize.width * canvasSize.height / 1000).toFixed(1)}K px</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Undo/Redo Buttons */}
        <div className="flex items-center gap-2">
          <button
            onClick={handleUndo}
            disabled={!canUndo}
            className={`w-10 h-10 rounded-full flex items-center justify-center text-white transition-colors ${
              canUndo ? 'bg-white/20 hover:bg-white/30' : 'bg-white/10 opacity-50 cursor-not-allowed'
            }`}
            title="Undo (Ctrl+Z)"
          >
            <i className="ri-arrow-go-back-line text-xl"></i>
          </button>
          <button
            onClick={handleRedo}
            disabled={!canRedo}
            className={`w-10 h-10 rounded-full flex items-center justify-center text-white transition-colors ${
              canRedo ? 'bg-white/20 hover:bg-white/30' : 'bg-white/10 opacity-50 cursor-not-allowed'
            }`}
            title="Redo (Ctrl+Y)"
          >
            <i className="ri-arrow-go-forward-line text-xl"></i>
          </button>
        </div>

        {/* Mobile sidebar toggle */}
        <button
          onClick={() => setSidebarOpen(!sidebarOpen)}
          className="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center text-white lg:hidden"
        >
          <i className={`ri-menu-${sidebarOpen ? 'close' : 'line'} text-xl`}></i>
        </button>

        <div className="flex gap-2">
          <button className="px-4 py-2 bg-white/20 rounded-full text-white text-sm hidden sm:block">Share</button>
          <button className="px-4 py-2 bg-white text-purple-600 rounded-full text-sm font-medium">Save</button>
        </div>
      </div>

      {/* Main Content Area - Flex row for desktop, column for mobile */}
      <div className="flex-1 flex overflow-hidden">

        {/* Canvas Area - Takes remaining space */}
        <div className="flex-1 flex items-center justify-center p-4 bg-gray-800 overflow-auto">
          {/* Framed Canvas Container */}
          <div
            ref={canvasRef}
            className="relative bg-white rounded-xl shadow-2xl overflow-hidden cursor-move"
            style={{
              width: size.w,
              height: size.h,
              borderRadius: '12px',
              boxShadow: '0 20px 50px rgba(0,0,0,0.5)',
              background: backgroundColor === 'plasma' ? undefined : (backgroundColor.startsWith('linear-gradient') ? backgroundColor : undefined),
              backgroundColor: backgroundColor === 'plasma' ? undefined : (!backgroundColor.startsWith('linear-gradient') ? backgroundColor : undefined)
            }}
          >
            {/* Plasma Background Canvas */}
            {backgroundColor === 'plasma' && (
              <canvas
                ref={plasmaCanvasRef}
                width={Math.floor(size.w)}
                height={Math.floor(size.h)}
                className="absolute inset-0 w-full h-full"
                style={{ width: '100%', height: '100%' }}
              />
            )}
            {/* Canvas Elements */}
            {elements.map((element, index) => (
              <div
                key={element.id}
                className={`absolute select-none transform -translate-x-1/2 -translate-y-1/2 transition-shadow ${
                  index === selectedElement ? 'z-50' : 'z-10'
                } ${element.locked ? '' : 'cursor-move'}`}
                style={{
                  left: `${element.x}%`,
                  top: `${element.y}%`,
                  width: `${element.width}px`,
                  height: `${element.height}px`,
                  transform: `rotate(${element.rotation}deg) scale(${canvasZoom})`,
                  transformOrigin: 'center',
                  opacity: element.visible === false ? 0.3 : (element.opacity || 1),
                  filter: element.filter || 'none',
                  boxShadow: index === selectedElement 
                    ? element.shadow 
                      ? `0px ${element.shadow.offsetY}px ${element.shadow.blur}px ${element.shadow.color}`
                      : '0 0 0 2px rgba(59, 130, 246, 0.8)'
                    : element.shadow 
                      ? `0px ${element.shadow.offsetY}px ${element.shadow.blur}px ${element.shadow.color}`
                      : 'none'
                }}
                onMouseDown={(e) => {
                  if (element.locked) return;
                  e.stopPropagation();
                  const startX = e.clientX;
                  const startY = e.clientY;
                  const startElementX = element.x;
                  const startElementY = element.y;
                  
                  const handleMouseMove = (moveEvent: MouseEvent) => {
                    // Calculate delta in pixels relative to canvas
                    const dx = moveEvent.clientX - startX;
                    const dy = moveEvent.clientY - startY;
                    
                    // Convert pixel delta to percentage of canvas size
                    const dxPercent = (dx / size.w) * 100;
                    const dyPercent = (dy / size.h) * 100;
                    
                    // Calculate new position in percentage
                    let newX = startElementX + dxPercent;
                    let newY = startElementY + dyPercent;
                    
                    // Convert element dimensions to percentage for boundary calculation
                    const elementWidthPercent = (element.width / canvasSize.width) * 100;
                    const elementHeightPercent = (element.height / canvasSize.height) * 100;
                    
                    // Constrain to canvas boundaries (element must stay fully inside)
                    newX = Math.max(elementWidthPercent / 2, Math.min(100 - elementWidthPercent / 2, newX));
                    newY = Math.max(elementHeightPercent / 2, Math.min(100 - elementHeightPercent / 2, newY));
                    
                    setElements(prev => {
                      const newElements = [...prev];
                      newElements[index] = {
                        ...element,
                        x: newX,
                        y: newY
                      };
                      return newElements;
                    });
                  };
                  
                  const handleMouseUp = () => {
                    setSelectedElement(index);
                    window.removeEventListener('mousemove', handleMouseMove);
                    window.removeEventListener('mouseup', handleMouseUp);
                  };
                  
                  window.addEventListener('mousemove', handleMouseMove);
                  window.addEventListener('mouseup', handleMouseUp);
                }}
              >
                {element.type === 'text' && (
                  <div
                    className="w-full h-full flex items-center justify-center"
                    style={{
                      fontSize: `${element.fontSize}px`,
                      color: element.color,
                      fontFamily: element.fontFamily,
                      fontWeight: element.fontWeight,
                      fontStyle: element.fontStyle,
                      textDecoration: element.textDecoration,
                      textAlign: element.textAlign,
                      textShadow: '2px 2px 4px rgba(0,0,0,0.3)',
                      pointerEvents: 'none'
                    }}
                  >
                    {element.text}
                  </div>
                )}

                {element.type === 'shape' && <ShapeRenderer element={element} />}

                {element.type === 'image' && (
                  <img
                    src={element.src}
                    alt="Canvas element"
                    className="w-full h-full object-cover pointer-events-none"
                    style={{ borderRadius: element.borderRadius || '8px' }}
                  />
                )}
                
                {/* Selection handles */}
                {index === selectedElement && !element.locked && (
                  <>
                    {/* Corner handles */}
                    <div 
                      className="absolute -top-1.5 -left-1.5 w-3 h-3 bg-white border-2 border-purple-500 rounded-full cursor-nw-resize"
                      onMouseDown={(e) => {
                        e.stopPropagation();
                        const rect = (e.target as HTMLElement).getBoundingClientRect();
                        const startX = e.clientX;
                        const startY = e.clientY;
                        const startWidth = element.width;
                        const startHeight = element.height;
                        const startLeft = element.x;
                        const startTop = element.y;
                        
                        const handleResize = (moveEvent: MouseEvent) => {
                          const dx = ((moveEvent.clientX - startX) / size.w) * canvasSize.width;
                          const dy = ((moveEvent.clientY - startY) / size.h) * canvasSize.height;
                          const newWidth = Math.max(20, startWidth - dx);
                          const newHeight = Math.max(20, startHeight - dy);
                          
                          setElements(prev => {
                            const newElements = [...prev];
                            newElements[index] = {
                              ...element,
                              x: startLeft + (startWidth - newWidth),
                              y: startTop + (startHeight - newHeight),
                              width: newWidth,
                              height: newHeight
                            };
                            return newElements;
                          });
                        };
                        
                        const handleUp = () => {
                          window.removeEventListener('mousemove', handleResize);
                          window.removeEventListener('mouseup', handleUp);
                        };
                        
                        window.addEventListener('mousemove', handleResize);
                        window.addEventListener('mouseup', handleUp);
                      }}
                    />
                    <div 
                      className="absolute -top-1.5 -right-1.5 w-3 h-3 bg-white border-2 border-purple-500 rounded-full cursor-ne-resize"
                      onMouseDown={(e) => {
                        e.stopPropagation();
                        const rect = (e.target as HTMLElement).getBoundingClientRect();
                        const startX = e.clientX;
                        const startY = e.clientY;
                        const startWidth = element.width;
                        const startHeight = element.height;
                        const startTop = element.y;
                        
                        const handleResize = (moveEvent: MouseEvent) => {
                          const dx = ((moveEvent.clientX - startX) / size.w) * canvasSize.width;
                          const dy = ((moveEvent.clientY - startY) / size.h) * canvasSize.height;
                          const newWidth = Math.max(20, startWidth + dx);
                          const newHeight = Math.max(20, startHeight - dy);
                          
                          setElements(prev => {
                            const newElements = [...prev];
                            newElements[index] = {
                              ...element,
                              y: startTop + (startHeight - newHeight),
                              width: newWidth,
                              height: newHeight
                            };
                            return newElements;
                          });
                        };
                        
                        const handleUp = () => {
                          window.removeEventListener('mousemove', handleResize);
                          window.removeEventListener('mouseup', handleUp);
                        };
                        
                        window.addEventListener('mousemove', handleResize);
                        window.addEventListener('mouseup', handleUp);
                      }}
                    />
                    <div 
                      className="absolute -bottom-1.5 -left-1.5 w-3 h-3 bg-white border-2 border-purple-500 rounded-full cursor-sw-resize"
                      onMouseDown={(e) => {
                        e.stopPropagation();
                        const rect = (e.target as HTMLElement).getBoundingClientRect();
                        const startX = e.clientX;
                        const startY = e.clientY;
                        const startWidth = element.width;
                        const startHeight = element.height;
                        const startLeft = element.x;
                        
                        const handleResize = (moveEvent: MouseEvent) => {
                          const dx = ((moveEvent.clientX - startX) / size.w) * canvasSize.width;
                          const dy = ((moveEvent.clientY - startY) / size.h) * canvasSize.height;
                          const newWidth = Math.max(20, startWidth - dx);
                          const newHeight = Math.max(20, startHeight + dy);
                          
                          setElements(prev => {
                            const newElements = [...prev];
                            newElements[index] = {
                              ...element,
                              x: startLeft + (startWidth - newWidth),
                              width: newWidth,
                              height: newHeight
                            };
                            return newElements;
                          });
                        };
                        
                        const handleUp = () => {
                          window.removeEventListener('mousemove', handleResize);
                          window.removeEventListener('mouseup', handleUp);
                        };
                        
                        window.addEventListener('mousemove', handleResize);
                        window.addEventListener('mouseup', handleUp);
                      }}
                    />
                    <div 
                      className="absolute -bottom-1.5 -right-1.5 w-3 h-3 bg-white border-2 border-purple-500 rounded-full cursor-se-resize"
                      onMouseDown={(e) => {
                        e.stopPropagation();
                        const rect = (e.target as HTMLElement).getBoundingClientRect();
                        const startX = e.clientX;
                        const startY = e.clientY;
                        const startWidth = element.width;
                        const startHeight = element.height;
                        
                        const handleResize = (moveEvent: MouseEvent) => {
                          const dx = ((moveEvent.clientX - startX) / size.w) * canvasSize.width;
                          const dy = ((moveEvent.clientY - startY) / size.h) * canvasSize.height;
                          const newWidth = Math.max(20, startWidth + dx);
                          const newHeight = Math.max(20, startHeight + dy);
                          
                          setElements(prev => {
                            const newElements = [...prev];
                            newElements[index] = {
                              ...element,
                              width: newWidth,
                              height: newHeight
                            };
                            return newElements;
                          });
                        };
                        
                        const handleUp = () => {
                          window.removeEventListener('mousemove', handleResize);
                          window.removeEventListener('mouseup', handleUp);
                        };
                        
                        window.addEventListener('mousemove', handleResize);
                        window.addEventListener('mouseup', handleUp);
                      }}
                    />
                    
                    {/* Side handles */}
                    <div 
                      className="absolute -top-1.5 left-1/2 -translate-x-1/2 w-3 h-3 bg-white border-2 border-purple-500 rounded-full cursor-n-resize"
                      onMouseDown={(e) => {
                        e.stopPropagation();
                        const startY = e.clientY;
                        const startHeight = element.height;
                        const startTop = element.y;
                        
                        const handleResize = (moveEvent: MouseEvent) => {
                          const dy = ((moveEvent.clientY - startY) / size.h) * canvasSize.height;
                          const newHeight = Math.max(20, startHeight - dy);
                          
                          setElements(prev => {
                            const newElements = [...prev];
                            newElements[index] = {
                              ...element,
                              y: startTop + (startHeight - newHeight),
                              height: newHeight
                            };
                            return newElements;
                          });
                        };
                        
                        const handleUp = () => {
                          window.removeEventListener('mousemove', handleResize);
                          window.removeEventListener('mouseup', handleUp);
                        };
                        
                        window.addEventListener('mousemove', handleResize);
                        window.addEventListener('mouseup', handleUp);
                      }}
                    />
                    <div 
                      className="absolute -bottom-1.5 left-1/2 -translate-x-1/2 w-3 h-3 bg-white border-2 border-purple-500 rounded-full cursor-s-resize"
                      onMouseDown={(e) => {
                        e.stopPropagation();
                        const startY = e.clientY;
                        const startHeight = element.height;
                        
                        const handleResize = (moveEvent: MouseEvent) => {
                          const dy = ((moveEvent.clientY - startY) / size.h) * canvasSize.height;
                          const newHeight = Math.max(20, startHeight + dy);
                          
                          setElements(prev => {
                            const newElements = [...prev];
                            newElements[index] = {
                              ...element,
                              height: newHeight
                            };
                            return newElements;
                          });
                        };
                        
                        const handleUp = () => {
                          window.removeEventListener('mousemove', handleResize);
                          window.removeEventListener('mouseup', handleUp);
                        };
                        
                        window.addEventListener('mousemove', handleResize);
                        window.addEventListener('mouseup', handleUp);
                      }}
                    />
                    <div 
                      className="absolute -left-1.5 top-1/2 -translate-y-1/2 w-3 h-3 bg-white border-2 border-purple-500 rounded-full cursor-w-resize"
                      onMouseDown={(e) => {
                        e.stopPropagation();
                        const startX = e.clientX;
                        const startWidth = element.width;
                        const startLeft = element.x;
                        
                        const handleResize = (moveEvent: MouseEvent) => {
                          const dx = ((moveEvent.clientX - startX) / size.w) * canvasSize.width;
                          const newWidth = Math.max(20, startWidth - dx);
                          
                          setElements(prev => {
                            const newElements = [...prev];
                            newElements[index] = {
                              ...element,
                              x: startLeft + (startWidth - newWidth),
                              width: newWidth
                            };
                            return newElements;
                          });
                        };
                        
                        const handleUp = () => {
                          window.removeEventListener('mousemove', handleResize);
                          window.removeEventListener('mouseup', handleUp);
                        };
                        
                        window.addEventListener('mousemove', handleResize);
                        window.addEventListener('mouseup', handleUp);
                      }}
                    />
                    <div 
                      className="absolute -right-1.5 top-1/2 -translate-y-1/2 w-3 h-3 bg-white border-2 border-purple-500 rounded-full cursor-e-resize"
                      onMouseDown={(e) => {
                        e.stopPropagation();
                        const startX = e.clientX;
                        const startWidth = element.width;
                        
                        const handleResize = (moveEvent: MouseEvent) => {
                          const dx = ((moveEvent.clientX - startX) / size.w) * canvasSize.width;
                          const newWidth = Math.max(20, startWidth + dx);
                          
                          setElements(prev => {
                            const newElements = [...prev];
                            newElements[index] = {
                              ...element,
                              width: newWidth
                            };
                            return newElements;
                          });
                        };
                        
                        const handleUp = () => {
                          window.removeEventListener('mousemove', handleResize);
                          window.removeEventListener('mouseup', handleUp);
                        };
                        
                        window.addEventListener('mousemove', handleResize);
                        window.addEventListener('mouseup', handleUp);
                      }}
                    />
                  </>
                )}
                
                {/* Lock indicator */}
                {element.locked && (
                  <div className="absolute -top-4 left-1/2 -translate-x-1/2 bg-gray-800 text-white text-xs px-1.5 py-0.5 rounded">
                    <i className="ri-lock-line"></i>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Right Sidebar - Editor Tools */}
        <div className={`
          fixed lg:relative
          right-0 top-0 bottom-0
          bg-gray-900 border-l border-gray-700
          flex flex-col
          transition-all duration-300 ease-in-out
          z-40
          ${sidebarOpen ? 'w-72 translate-x-0' : 'w-72 translate-x-full lg:translate-x-0 lg:w-16'}
        `}>
          {/* Sidebar Header */}
          <div className="p-3 border-b border-gray-700 flex items-center justify-between">
            <div className={`flex items-center gap-3 ${sidebarOpen ? '' : 'lg:hidden'}`}>
              <i className="ri-tools-line text-purple-400 text-lg"></i>
              <span className="text-sm font-bold text-white">Canvas Tools</span>
            </div>
            <button
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-gray-800 text-gray-400"
            >
              <i className={`ri-arrow-${sidebarOpen ? 'right' : 'left'}-s-line text-lg`}></i>
            </button>
          </div>

          {/* Tools Container - Scrollable */}
          <div className="flex-1 overflow-y-auto p-3 space-y-3 scrollbar-thin scrollbar-thumb-gray-700 scrollbar-track-transparent">

            {/* Section 0: Color Picker */}
            <div className="rounded-lg overflow-hidden">
              <SectionHeader
                id="color-picker"
                icon="ri-palette-line"
                label="Color Picker"
                isOpen={openSections.has('color-picker')}
                onToggle={() => toggleSection('color-picker')}
              />
              {openSections.has('color-picker') && (
                <div className="p-3 bg-gray-800/50">
                  <ColorPicker />
                </div>
              )}
            </div>

            {/* Section 1: Background */}
            <div className="rounded-lg overflow-hidden">
              <SectionHeader
                id="background"
                icon="ri-image-line"
                label="Background"
                isOpen={openSections.has('background')}
                onToggle={() => toggleSection('background')}
              />
              {openSections.has('background') && (
                <div className="p-3 bg-gray-800/50 space-y-4">
                  {/* Canvas Size */}
                  <div>
                    <label className="text-xs text-gray-400 mb-2 block">Canvas Size</label>
                    <select
                      value={`${canvasSize.width}x${canvasSize.height}`}
                      onChange={(e) => {
                        const sizes: Record<string, { width: number; height: number }> = {
                          '300x300': { width: 300, height: 300 },
                          '300x375': { width: 300, height: 375 },
                          '400x225': { width: 400, height: 225 },
                          '225x400': { width: 225, height: 400 },
                          '300x400': { width: 300, height: 400 },
                        };
                        const newSize = sizes[e.target.value];
                        if (newSize) {
                          setCanvasSize(newSize);
                        }
                      }}
                      className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white text-sm"
                    >
                      <option value="300x300">Square (1:1) - 300x300</option>
                      <option value="300x375">Portrait (4:5) - 300x375</option>
                      <option value="400x225">Landscape (16:9) - 400x225</option>
                      <option value="225x400">Story (9:16) - 225x400</option>
                      <option value="300x400">Custom (3:4) - 300x400</option>
                    </select>
                  </div>

                  {/* Solid Colors */}
                  <div>
                    <label className="text-xs text-gray-400 mb-2 block">Solid Colors</label>
                    <div className="grid grid-cols-5 gap-2">
                      {backgroundColors.map((color) => (
                        <button
                          key={color}
                          onClick={() => setBackgroundColor(color)}
                          className={`w-8 h-8 rounded-full border-2 transition-all ${
                            backgroundColor === color ? 'border-purple-400 scale-110' : 'border-gray-600'
                          }`}
                          style={{ backgroundColor: color }}
                        />
                      ))}
                    </div>
                  </div>

                  {/* Gradients */}
                  <div>
                    <label className="text-xs text-gray-400 mb-2 block">Gradients</label>
                    <div className="grid grid-cols-3 gap-2">
                      {gradients.map((gradient, index) => (
                        <button
                          key={index}
                          onClick={() => setBackgroundColor(gradient)}
                          className={`w-12 h-8 rounded border-2 transition-all ${
                            backgroundColor === gradient ? 'border-purple-400 scale-110' : 'border-gray-600'
                          }`}
                          style={{ background: gradient }}
                        />
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Section 1.5: Plasma Effects */}
            <div className="rounded-lg overflow-hidden">
              <SectionHeader
                id="plasma"
                icon="ri-water-flash-line"
                label="Plasma Effects"
                isOpen={openSections.has('plasma')}
                onToggle={() => toggleSection('plasma')}
              />
              {openSections.has('plasma') && (
                <div className="p-3 bg-gray-800/50 space-y-4">
                  {/* Plasma Preview */}
                  <div className="relative bg-gray-900 rounded-lg overflow-hidden" style={{ height: 120 }}>
                    <canvas
                      ref={plasmaCanvasRef}
                      width={240}
                      height={120}
                      className="w-full h-full"
                    />
                    {backgroundColor !== 'plasma' && (
                      <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
                        <span className="text-xs text-gray-400">Not applied</span>
                      </div>
                    )}
                  </div>

                  {/* Apply/Edit Plasma Button */}
                  <button
                    onClick={() => setShowPlasmaGenerator(true)}
                    className="w-full bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-500 hover:to-pink-500 text-white py-3 rounded-lg font-medium transition-colors flex items-center justify-center gap-2"
                  >
                    <i className="ri-magic-line"></i>
                    {backgroundColor === 'plasma' ? 'Edit Plasma' : 'Create Plasma'}
                  </button>

                  {/* Remove Plasma */}
                  {backgroundColor === 'plasma' && (
                    <button
                      onClick={() => {
                        setBackgroundColor('#FFFFFF');
                        setIsPlasmaAnimating(false);
                      }}
                      className="w-full bg-red-500/20 hover:bg-red-500/30 text-red-400 py-2 rounded-lg text-sm transition-colors"
                    >
                      Remove Plasma Background
                    </button>
                  )}
                </div>
              )}
            </div>

            {/* Section 2: Text */}
            <div className="rounded-lg overflow-hidden">
              <SectionHeader
                id="text"
                icon="ri-text"
                label="Text"
                isOpen={openSections.has('text')}
                onToggle={() => toggleSection('text')}
              />
              {openSections.has('text') && (
                <div className="p-3 bg-gray-800/50 space-y-4">
                  {/* Add Text Button */}
                  <button
                    onClick={addText}
                    className="w-full bg-purple-600 hover:bg-purple-500 text-white py-3 rounded-lg font-medium transition-colors flex items-center justify-center gap-2"
                  >
                    <i className="ri-add-line"></i>
                    Add Text
                  </button>

                  {/* Text Editing Controls */}
                {selectedEl && selectedEl.type === 'text' && (
                    <div className="space-y-3">
                      <div>
                        <label className="text-xs text-gray-400 mb-1 block">Text Content</label>
                        <input
                          type="text"
                          value={selectedEl.text || ''}
                          onChange={(e) => updateElementProperty('text', e.target.value)}
                          className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white text-sm"
                          placeholder="Enter text"
                        />
                      </div>

                      {/* Font Family */}
                      <div>
                        <label className="text-xs text-gray-400 mb-1 block">Font Family</label>
                        <select
                          value={selectedEl.fontFamily || 'Inter, sans-serif'}
                          onChange={(e) => updateElementProperty('fontFamily', e.target.value)}
                          className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white text-sm"
                        >
                          {fonts.map((font) => (
                            <option key={font.family} value={font.family}>{font.name}</option>
                          ))}
                        </select>
                      </div>

                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label className="text-xs text-gray-400 mb-1 block">Size</label>
                          <input
                            type="range"
                            min="12"
                            max="72"
                            value={selectedEl.fontSize || 24}
                            onChange={(e) => updateElementProperty('fontSize', Number(e.target.value))}
                            className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-purple-500"
                          />
                          <span className="text-xs text-gray-500">{selectedEl.fontSize || 24}px</span>
                        </div>
                        <div>
                          <label className="text-xs text-gray-400 mb-1 block">Color</label>
                          <input
                            type="color"
                            value={selectedEl.color || '#000000'}
                            onChange={(e) => updateElementProperty('color', e.target.value)}
                            className="w-full h-8 rounded border border-gray-600"
                          />
                        </div>
                      </div>

                      {/* Text Formatting */}
                      <div>
                        <label className="text-xs text-gray-400 mb-2 block">Formatting</label>
                        <div className="flex flex-wrap gap-2">
                          <button
                            onClick={() => updateElementProperty('fontWeight', selectedEl.fontWeight === 'bold' ? 'normal' : 'bold')}
                            className={`px-3 py-1 rounded text-xs font-medium transition-colors ${
                              selectedEl.fontWeight === 'bold' ? 'bg-purple-500 text-white' : 'bg-gray-700 text-gray-300'
                            }`}
                          >
                            <i className="ri-bold"></i>
                          </button>
                          <button
                            onClick={() => updateElementProperty('fontStyle', selectedEl.fontStyle === 'italic' ? 'normal' : 'italic')}
                            className={`px-3 py-1 rounded text-xs font-medium transition-colors ${
                              selectedEl.fontStyle === 'italic' ? 'bg-purple-500 text-white' : 'bg-gray-700 text-gray-300'
                            }`}
                          >
                            <i className="ri-italic"></i>
                          </button>
                          <button
                            onClick={() => updateElementProperty('textDecoration', selectedEl.textDecoration === 'underline' ? 'none' : 'underline')}
                            className={`px-3 py-1 rounded text-xs font-medium transition-colors ${
                              selectedEl.textDecoration === 'underline' ? 'bg-purple-500 text-white' : 'bg-gray-700 text-gray-300'
                            }`}
                          >
                            <i className="ri-underline"></i>
                          </button>
                        </div>
                      </div>

                      {/* Text Alignment */}
                      <div>
                        <label className="text-xs text-gray-400 mb-2 block">Alignment</label>
                        <div className="flex gap-1">
                          {textAlignments.map((align) => (
                            <button
                              key={align.id}
                              onClick={() => updateElementProperty('textAlign', align.id)}
                              className={`flex-1 p-2 rounded text-xs transition-colors ${
                                selectedEl.textAlign === align.id ? 'bg-purple-500 text-white' : 'bg-gray-700 text-gray-300'
                              }`}
                            >
                              <i className={`${align.icon} text-sm`}></i>
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Section 3: Shapes */}
            <div className="rounded-lg overflow-hidden">
              <SectionHeader
                id="shapes"
                icon="ri-shape-line"
                label="Shapes"
                isOpen={openSections.has('shapes')}
                onToggle={() => toggleSection('shapes')}
              />
{openSections.has('shapes') && (
                <div className="p-3 bg-gray-800/50 space-y-4">
                  <div className="max-h-64 overflow-y-auto scrollbar-thin scrollbar-thumb-gray-700 scrollbar-track-transparent pr-1">
                    <div className="grid grid-cols-3 gap-2">
                      {shapes.map((shape) => (
                        <button
                          key={shape.id}
                          onClick={() => addShape(shape.id)}
                          className="flex flex-col items-center p-2 bg-gray-700 hover:bg-gray-600 rounded-lg transition-all hover:scale-105"
                        >
                          <i className={`${shape.icon} text-lg text-white mb-1`}></i>
                          <span className="text-xs text-gray-300 truncate w-full text-center">{shape.name}</span>
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Shape Properties */}
                  {selectedEl && selectedEl.type === 'shape' && (
                    <div className="space-y-3 border-t border-gray-700 pt-3">
                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label className="text-xs text-gray-400 mb-1 block">Fill Color</label>
                          <input
                            type="color"
                            value={selectedEl.fillColor || '#000000'}
                            onChange={(e) => updateElementProperty('fillColor', e.target.value)}
                            className="w-full h-8 rounded border border-gray-600"
                          />
                        </div>
                        <div>
                          <label className="text-xs text-gray-400 mb-1 block">Stroke Color</label>
                          <input
                            type="color"
                            value={selectedEl.strokeColor || '#000000'}
                            onChange={(e) => updateElementProperty('strokeColor', e.target.value)}
                            className="w-full h-8 rounded border border-gray-600"
                          />
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Section 4: History */}
            <div className="rounded-lg overflow-hidden">
              <SectionHeader
                id="history"
                icon="ri-history-line"
                label="History"
                isOpen={openSections.has('history')}
                onToggle={() => toggleSection('history')}
                badge={canUndo || canRedo ? 'Active' : undefined}
              />
              {openSections.has('history') && (
                <div className="p-3 bg-gray-800/50 space-y-4">
                  {/* Undo/Redo Controls */}
                  <div className="grid grid-cols-2 gap-3">
                    <button
                      onClick={handleUndo}
                      disabled={!canUndo}
                      className={`flex items-center justify-center gap-2 py-3 rounded-lg font-medium transition-colors ${
                        canUndo 
                          ? 'bg-purple-600 hover:bg-purple-500 text-white' 
                          : 'bg-gray-700 text-gray-500 cursor-not-allowed'
                      }`}
                    >
                      <i className="ri-arrow-go-back-line"></i>
                      Undo
                    </button>
                    <button
                      onClick={handleRedo}
                      disabled={!canRedo}
                      className={`flex items-center justify-center gap-2 py-3 rounded-lg font-medium transition-colors ${
                        canRedo 
                          ? 'bg-purple-600 hover:bg-purple-500 text-white' 
                          : 'bg-gray-700 text-gray-500 cursor-not-allowed'
                      }`}
                    >
                      <i className="ri-arrow-go-forward-line"></i>
                      Redo
                    </button>
                  </div>

                  {/* Keyboard Shortcuts Info */}
                  <div className="bg-gray-700/50 rounded-lg p-3 space-y-2">
                    <h4 className="text-xs font-medium text-gray-400">Keyboard Shortcuts</h4>
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-gray-300">Undo</span>
                      <kbd className="px-2 py-1 bg-gray-600 rounded text-gray-300">Ctrl + Z</kbd>
                    </div>
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-gray-300">Redo</span>
                      <kbd className="px-2 py-1 bg-gray-600 rounded text-gray-300">Ctrl + Y</kbd>
                    </div>
                  </div>

                  {/* Clear History */}
                  <button
                    onClick={() => {
                      resetHistoryManager({
                        elements,
                        backgroundColor,
                        canvasSize,
                        timestamp: Date.now()
                      });
                      updateHistoryButtons();
                    }}
                    className="w-full bg-red-500/20 hover:bg-red-500/30 text-red-400 py-2 rounded-lg text-sm transition-colors flex items-center justify-center gap-2"
                  >
                    <i className="ri-delete-bin-line"></i>
                    Clear History
                  </button>
                </div>
              )}
            </div>

            {/* Section 5: Layers */}
            <LayerPanel
              elements={elements}
              selectedIndex={selectedElement}
              onSelect={setSelectedElement}
              onReorder={handleReorderLayer}
              onToggleVisibility={handleToggleVisibility}
              onToggleLock={handleToggleLock}
              onDuplicate={handleDuplicateLayer}
              onDelete={handleDeleteLayer}
              isOpen={layersOpen}
              onToggle={() => setLayersOpen(!layersOpen)}
            />

{/* Section 6: Properties */}
            <PropertiesPanel
              element={selectedEl}
              onUpdate={updateElementProperty}
              isOpen={openSections.has('properties')}
              onToggle={() => toggleSection('properties')}
            />

            {/* Section 7: QR Code */}
            <div className="rounded-lg overflow-hidden">
              <button
                onClick={() => setShowQRCodeGenerator(true)}
                className="w-full flex items-center justify-between p-3 bg-gray-800 hover:bg-gray-750 rounded-lg transition-colors"
              >
                <div className="flex items-center gap-3">
                  <i className="ri-qr-code-line text-lg text-purple-400"></i>
                  <span className="text-sm font-medium text-white">QR Code</span>
                </div>
                <i className="ri-add-line text-gray-400"></i>
              </button>
            </div>

          </div>
        </div>

        {/* Mobile sidebar backdrop */}
        {sidebarOpen && (
          <div
            className="fixed inset-0 bg-black/50 lg:hidden z-30"
            onClick={() => setSidebarOpen(false)}
          />
        )}

      </div>

{/* Plasma Generator Modal */}
      {showPlasmaGenerator && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4">
          <div className="bg-gray-900 rounded-2xl w-full max-w-lg max-h-[90vh] overflow-auto">
            <PlasmaGenerator
              onGenerate={handlePlasmaGenerate}
              onCancel={() => setShowPlasmaGenerator(false)}
              initialParams={plasmaParams}
            />
          </div>
        </div>
      )}

      {/* QR Code Generator Modal */}
      {showQRCodeGenerator && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4">
          <div className="bg-gray-900 rounded-2xl w-full max-w-lg max-h-[90vh] overflow-auto">
            <QRCodeGenerator
              onGenerate={addQRCode}
              onCancel={() => setShowQRCodeGenerator(false)}
            />
          </div>
        </div>
      )}
    </div>
  );
}
