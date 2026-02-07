'use client';

import { useState, useRef, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';

interface Element {
  id: number;
  type: string;
  x: number;
  y: number;
  width: number;
  height: number;
  rotation: number;
  text?: string;
  fontSize?: number;
  color?: string;
  fontFamily?: string;
  shapeType?: string;
  fillColor?: string;
  strokeColor?: string;
  strokeWidth?: number;
  src?: string;
}

export default function CanvasEditor() {
  const [canvasSize, setCanvasSize] = useState({ width: 300, height: 400 });
  const [backgroundColor, setBackgroundColor] = useState('#FFFFFF');
  const [elements, setElements] = useState<Element[]>([]);
  const [selectedElement, setSelectedElement] = useState<number | null>(null);
  const [canvasZoom, setCanvasZoom] = useState(1);
  const [sidebarOpen, setSidebarOpen] = useState(true);

  // Collapsible section states
  const [openSections, setOpenSections] = useState<Set<string>>(new Set(['background', 'text', 'shapes']));

  const canvasRef = useRef<HTMLDivElement>(null);
  const router = useRouter();

  const canvasSizes = [
    { name: 'Square (1:1)', width: 300, height: 300 },
    { name: 'Portrait (4:5)', width: 300, height: 375 },
    { name: 'Landscape (16:9)', width: 400, height: 225 },
    { name: 'Story (9:16)', width: 225, height: 400 },
    { name: 'Custom', width: 300, height: 400 }
  ];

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
    { id: 'rectangle', icon: 'ri-rectangle-line', name: 'Rectangle' },
    { id: 'circle', icon: 'ri-checkbox-blank-circle-line', name: 'Circle' },
    { id: 'triangle', icon: 'ri-shape-line', name: 'Triangle' },
    { id: 'star', icon: 'ri-star-line', name: 'Star' },
    { id: 'heart', icon: 'ri-heart-line', name: 'Heart' },
    { id: 'arrow', icon: 'ri-arrow-right-line', name: 'Arrow' }
  ];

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
    if (typeof window === 'undefined') return { w: 300, h: 400, containerH: 500 };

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
      ...config
    };
    setElements([...elements, newElement]);
    setSelectedElement(elements.length);
  };

  const addText = () => {
    addElement('text', {
      text: 'Double tap to edit',
      fontSize: 24,
      color: '#000000',
      fontFamily: 'Inter',
      width: 200,
      height: 50
    });
  };

  const addShape = (shapeType: string) => {
    addElement('shape', {
      shapeType,
      fillColor: '#3B82F6',
      strokeColor: '#1E40AF',
      strokeWidth: 2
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
            height: 150
          });
        };
        reader.readAsDataURL(file);
      }
    };
    input.click();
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
      setElements([...elements, duplicate]);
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

  // Editor Screen - NEW LAYOUT with Right Sidebar
  return (
    <div className="fixed inset-0 bg-gray-900 flex flex-col overflow-hidden">
      {/* Header */}
      <div className="bg-gradient-to-r from-purple-600 to-pink-600 px-4 py-3 flex items-center justify-between flex-shrink-0 z-10">
        <div className="flex items-center gap-3">
          <button onClick={() => router.back()} className="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center text-white">
            <i className="ri-arrow-left-line text-xl"></i>
          </button>
          <span className="text-white font-semibold hidden sm:block">Canvas Editor</span>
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
              background: backgroundColor.startsWith('linear-gradient') ? backgroundColor : undefined,
              backgroundColor: !backgroundColor.startsWith('linear-gradient') ? backgroundColor : undefined
            }}
          >
            {/* Canvas Elements */}
            {elements.map((element, index) => (
              <div
                key={element.id}
                className={`absolute cursor-move select-none transform -translate-x-1/2 -translate-y-1/2 transition-transform ${
                  index === selectedElement ? 'z-50' : 'z-10'
                }`}
                style={{
                  left: `${element.x}%`,
                  top: `${element.y}%`,
                  width: `${element.width}px`,
                  height: `${element.height}px`,
                  transform: `rotate(${element.rotation}deg) scale(${canvasZoom})`,
                  transformOrigin: 'center'
                }}
                onMouseDown={(e) => {
                  e.stopPropagation();
                  setSelectedElement(index);
                }}
              >
                {element.type === 'text' && (
                  <div
                    style={{
                      fontSize: `${element.fontSize}px`,
                      color: element.color,
                      fontFamily: element.fontFamily,
                      width: '100%',
                      height: '100%',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      textShadow: '2px 2px 4px rgba(0,0,0,0.3)'
                    }}
                  >
                    {element.text}
                  </div>
                )}

                {element.type === 'shape' && (
                  <div
                    style={{
                      width: '100%',
                      height: '100%',
                      backgroundColor: element.fillColor,
                      border: `${element.strokeWidth}px solid ${element.strokeColor}`,
                      borderRadius: element.shapeType === 'circle' ? '50%' :
                                    element.shapeType === 'rectangle' ? '8px' : '0'
                    }}
                  />
                )}

                {element.type === 'image' && (
                  <img
                    src={element.src}
                    alt="Canvas element"
                    style={{
                      width: '100%',
                      height: '100%',
                      objectFit: 'cover',
                      borderRadius: '8px'
                    }}
                  />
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

            {/* Section 1: Background */}
            <div className="rounded-lg overflow-hidden">
              <SectionHeader
                id="background"
                icon="ri-palette-line"
                label="Background"
                isOpen={openSections.has('background')}
                onToggle={() => toggleSection('background')}
              />
              {openSections.has('background') && (
                <div className="p-3 bg-gray-800/50 space-y-4">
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
                  {selectedElement !== null && elements[selectedElement]?.type === 'text' && (
                    <div className="space-y-3">
                      <div>
                        <label className="text-xs text-gray-400 mb-1 block">Text Content</label>
                        <input
                          type="text"
                          value={elements[selectedElement].text}
                          onChange={(e) => {
                            const newElements = [...elements];
                            newElements[selectedElement].text = e.target.value;
                            setElements(newElements);
                          }}
                          className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white text-sm"
                          placeholder="Enter text"
                        />
                      </div>

                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label className="text-xs text-gray-400 mb-1 block">Size</label>
                          <input
                            type="range"
                            min="12"
                            max="48"
                            value={elements[selectedElement].fontSize}
                            onChange={(e) => {
                              const newElements = [...elements];
                              newElements[selectedElement].fontSize = Number(e.target.value);
                              setElements(newElements);
                            }}
                            className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-purple-500"
                          />
                          <span className="text-xs text-gray-500">{elements[selectedElement].fontSize}px</span>
                        </div>
                        <div>
                          <label className="text-xs text-gray-400 mb-1 block">Color</label>
                          <input
                            type="color"
                            value={elements[selectedElement].color}
                            onChange={(e) => {
                              const newElements = [...elements];
                              newElements[selectedElement].color = e.target.value;
                              setElements(newElements);
                            }}
                            className="w-full h-8 rounded border border-gray-600"
                          />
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
                <div className="p-3 bg-gray-800/50">
                  <div className="grid grid-cols-3 gap-2">
                    {shapes.map((shape) => (
                      <button
                        key={shape.id}
                        onClick={() => addShape(shape.id)}
                        className="flex flex-col items-center p-3 bg-gray-700 hover:bg-gray-600 rounded-lg transition-all hover:scale-105"
                      >
                        <i className={`${shape.icon} text-xl text-white mb-1`}></i>
                        <span className="text-xs text-gray-300">{shape.name}</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Section 4: Images */}
            <div className="rounded-lg overflow-hidden">
              <SectionHeader
                id="images"
                icon="ri-image-line"
                label="Images"
                isOpen={openSections.has('images')}
                onToggle={() => toggleSection('images')}
              />
              {openSections.has('images') && (
                <div className="p-3 bg-gray-800/50 space-y-4">
                  {/* Add Image Button */}
                  <button
                    onClick={addImage}
                    className="w-full bg-purple-600 hover:bg-purple-500 text-white py-3 rounded-lg font-medium transition-colors flex items-center justify-center gap-2"
                  >
                    <i className="ri-image-add-line"></i>
                    Upload Image
                  </button>

                  {/* Stock Images */}
                  <div>
                    <label className="text-xs text-gray-400 mb-2 block">Stock Images</label>
                    <div className="grid grid-cols-3 gap-2">
                      {[
                        'https://readdy.ai/api/search-image?query=Beautiful%20festival%20decoration%20elements%2C%20ornate%20patterns%2C%20traditional%20designs%2C%20celebration%20graphics&width=100&height=100&seq=stock1&orientation=squarish',
                        'https://readdy.ai/api/search-image?query=Geometric%20shapes%20and%20patterns%2C%20modern%20design%20elements%2C%20abstract%20graphics%2C%20colorful%20backgrounds&width=100&height=100&seq=stock2&orientation=squarish',
                        'https://readdy.ai/api/search-image?query=Nature%20elements%2C%20flowers%2C%20leaves%2C%20organic%20shapes%2C%20natural%20textures%20for%20design&width=100&height=100&seq=stock3&orientation=squarish'
                      ].map((img, index) => (
                        <button
                          key={index}
                          onClick={() => addElement('image', { src: img, width: 120, height: 120 })}
                          className="aspect-square bg-gray-700 rounded-lg overflow-hidden hover:bg-gray-600 transition-all hover:scale-105"
                        >
                          <img src={img} alt={`Stock ${index + 1}`} className="w-full h-full object-cover" />
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Section 5: Canvas Settings */}
            <div className="rounded-lg overflow-hidden">
              <SectionHeader
                id="canvas"
                icon="ri-artboard-line"
                label="Canvas"
                isOpen={openSections.has('canvas')}
                onToggle={() => toggleSection('canvas')}
              />
              {openSections.has('canvas') && (
                <div className="p-3 bg-gray-800/50 space-y-4">
                  {/* Canvas Sizes */}
                  <div>
                    <label className="text-xs text-gray-400 mb-2 block">Canvas Size</label>
                    <div className="space-y-1">
                      {canvasSizes.map((size, index) => (
                        <button
                          key={index}
                          onClick={() => setCanvasSize({ width: size.width, height: size.height })}
                          className={`w-full text-left px-3 py-2 rounded-lg text-sm transition-all ${
                            canvasSize.width === size.width && canvasSize.height === size.height
                              ? 'bg-purple-500 text-white'
                              : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                          }`}
                        >
                          {size.name} ({size.width}x{size.height})
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Zoom Control */}
                  <div>
                    <label className="text-xs text-gray-400 mb-2 block">Zoom: {Math.round(canvasZoom * 100)}%</label>
                    <input
                      type="range"
                      min="0.5"
                      max="2"
                      step="0.1"
                      value={canvasZoom}
                      onChange={(e) => setCanvasZoom(Number(e.target.value))}
                      className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-purple-500"
                    />
                  </div>
                </div>
              )}
            </div>

            {/* Section 6: Layers */}
            <div className="rounded-lg overflow-hidden">
              <SectionHeader
                id="layers"
                icon="ri-stack-line"
                label="Layers"
                badge={String(elements.length)}
                isOpen={openSections.has('layers')}
                onToggle={() => toggleSection('layers')}
              />
              {openSections.has('layers') && (
                <div className="p-3 bg-gray-800/50">
                  {elements.length === 0 ? (
                    <p className="text-sm text-gray-500 text-center py-4">No elements added yet</p>
                  ) : (
                    <div className="space-y-2 max-h-48 overflow-y-auto">
                      {elements.map((element, index) => (
                        <div
                          key={element.id}
                          onClick={() => setSelectedElement(index)}
                          className={`flex items-center justify-between p-2 rounded-lg cursor-pointer transition-all ${
                            selectedElement === index
                              ? 'bg-purple-900/50 border border-purple-500/30'
                              : 'bg-gray-700 hover:bg-gray-600'
                          }`}
                        >
                          <div className="flex items-center gap-2 min-w-0">
                            <span className="text-sm flex-shrink-0">
                              {element.type === 'text' ? '📝' :
                               element.type === 'shape' ? '⬜' :
                               element.type === 'image' ? '🖼️' : '📄'}
                            </span>
                            <span className="text-xs text-gray-300 truncate">
                              {element.type === 'text' ? element.text :
                               element.type === 'shape' ? 'Shape' :
                               element.type === 'image' ? 'Image' : 'Element'}
                            </span>
                          </div>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              const newElements = elements.filter((_, i) => i !== index);
                              setElements(newElements);
                              if (selectedElement === index) setSelectedElement(null);
                            }}
                            className="text-red-400 hover:text-red-300 p-1"
                          >
                            <i className="ri-delete-bin-line"></i>
                          </button>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Element Controls */}
                  {selectedElement !== null && elements.length > 0 && (
                    <div className="mt-3 space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="text-xs text-gray-400">Move Element</span>
                        <div className="flex space-x-1">
                          {['up', 'down', 'left', 'right'].map((direction) => (
                            <button
                              key={direction}
                              onClick={() => moveElement(direction)}
                              className="w-8 h-8 bg-gray-700 text-white rounded hover:bg-gray-600 transition-colors flex items-center justify-center"
                            >
                              <i className={`ri-arrow-${direction}-line text-xs`}></i>
                            </button>
                          ))}
                        </div>
                      </div>

                      <div className="flex space-x-2">
                        <button
                          onClick={duplicateElement}
                          className="flex-1 bg-gray-700 text-white py-2 rounded-lg text-sm font-medium hover:bg-gray-600 transition-colors flex items-center justify-center gap-1"
                        >
                          <i className="ri-file-copy-line"></i>
                          Duplicate
                        </button>
                        <button
                          onClick={deleteElement}
                          className="flex-1 bg-red-500/20 text-red-400 py-2 rounded-lg text-sm font-medium hover:bg-red-500/30 transition-colors flex items-center justify-center gap-1"
                        >
                          <i className="ri-delete-bin-line"></i>
                          Delete
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              )}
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
    </div>
  );
}
