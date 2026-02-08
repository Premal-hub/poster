"use client";

import { useState, useCallback } from 'react';

interface Element {
  id: number;
  type: string;
  x: number;
  y: number;
  width: number;
  height: number;
  rotation: number;
  opacity?: number;
  locked?: boolean;
  visible?: boolean;
  shadow?: {
    color: string;
    blur: number;
    offsetX: number;
    offsetY: number;
  };
  borderRadius?: number;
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
  blendMode?: string;
  letterSpacing?: number;
  lineHeight?: number;
  textShadow?: {
    color: string;
    blur: number;
    offsetX: number;
    offsetY: number;
  };
}

interface PropertiesPanelProps {
  element: Element | null;
  onUpdate: (property: string, value: any) => void;
  isOpen: boolean;
  onToggle: () => void;
}

const blendModes = [
  { value: 'normal', label: 'Normal' },
  { value: 'multiply', label: 'Multiply' },
  { value: 'screen', label: 'Screen' },
  { value: 'overlay', label: 'Overlay' },
  { value: 'darken', label: 'Darken' },
  { value: 'lighten', label: 'Lighten' },
  { value: 'color-dodge', label: 'Color Dodge' },
  { value: 'color-burn', label: 'Color Burn' },
  { value: 'hard-light', label: 'Hard Light' },
  { value: 'soft-light', label: 'Soft Light' },
  { value: 'difference', label: 'Difference' },
  { value: 'exclusion', label: 'Exclusion' },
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

export default function PropertiesPanel({
  element,
  onUpdate,
  isOpen,
  onToggle,
}: PropertiesPanelProps) {
  const [activeTab, setActiveTab] = useState<'basic' | 'effects' | 'text'>('basic');

  // If no element is selected, show placeholder
  if (!element) {
    return (
      <div className="rounded-lg overflow-hidden">
        {/* Section Header */}
        <button
          onClick={onToggle}
          className="w-full flex items-center justify-between p-3 bg-gray-800 hover:bg-gray-750 rounded-lg transition-colors"
        >
          <div className="flex items-center gap-3">
            <i className="ri-settings-3-line text-lg text-purple-400"></i>
            <span className="text-sm font-medium text-white">Properties</span>
          </div>
          <i className={`ri-arrow-${isOpen ? 'down' : 'up'}-s-line text-gray-400 transition-transform ${isOpen ? '' : '-rotate-90'}`}></i>
        </button>

        {isOpen && (
          <div className="p-4 text-center text-gray-500 text-sm bg-gray-800/50">
            Select an element to edit its properties
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="rounded-lg overflow-hidden">
      {/* Section Header */}
      <button
        onClick={onToggle}
        className="w-full flex items-center justify-between p-3 bg-gray-800 hover:bg-gray-750 rounded-lg transition-colors"
      >
        <div className="flex items-center gap-3">
          <i className="ri-settings-3-line text-lg text-purple-400"></i>
          <span className="text-sm font-medium text-white">Properties</span>
        </div>
        <i className={`ri-arrow-${isOpen ? 'down' : 'up'}-s-line text-gray-400 transition-transform ${isOpen ? '' : '-rotate-90'}`}></i>
      </button>

      {isOpen && element && (
        <div className="bg-gray-800/50">
          {/* Tabs */}
          <div className="flex border-b border-gray-700">
            <button
              onClick={() => setActiveTab('basic')}
              className={`flex-1 py-2 text-xs font-medium transition-colors ${
                activeTab === 'basic'
                  ? 'text-purple-400 border-b-2 border-purple-400'
                  : 'text-gray-400 hover:text-gray-300'
              }`}
            >
              Basic
            </button>
            <button
              onClick={() => setActiveTab('effects')}
              className={`flex-1 py-2 text-xs font-medium transition-colors ${
                activeTab === 'effects'
                  ? 'text-purple-400 border-b-2 border-purple-400'
                  : 'text-gray-400 hover:text-gray-300'
              }`}
            >
              Effects
            </button>
            {element.type === 'text' && (
              <button
                onClick={() => setActiveTab('text')}
                className={`flex-1 py-2 text-xs font-medium transition-colors ${
                  activeTab === 'text'
                    ? 'text-purple-400 border-b-2 border-purple-400'
                    : 'text-gray-400 hover:text-gray-300'
                }`}
              >
                Text
              </button>
            )}
          </div>

          {/* Tab Content */}
          <div className="p-3 space-y-4">
            {/* Basic Tab */}
            {activeTab === 'basic' && (
              <>
                {/* Opacity */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <label className="text-xs text-gray-400">Opacity</label>
                    <span className="text-xs text-gray-500">{Math.round((element.opacity || 1) * 100)}%</span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="100"
                    value={(element.opacity || 1) * 100}
                    onChange={(e) => onUpdate('opacity', Number(e.target.value) / 100)}
                    className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-purple-500"
                  />
                </div>

                {/* Blend Mode */}
                <div className="space-y-2">
                  <label className="text-xs text-gray-400 block">Blend Mode</label>
                  <select
                    value={element.blendMode || 'normal'}
                    onChange={(e) => onUpdate('blendMode', e.target.value)}
                    className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white text-sm"
                  >
                    {blendModes.map((mode) => (
                      <option key={mode.value} value={mode.value}>{mode.label}</option>
                    ))}
                  </select>
                </div>

                {/* Position */}
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="text-xs text-gray-400">X Position</label>
                    <input
                      type="number"
                      value={Math.round(element.x)}
                      onChange={(e) => onUpdate('x', Number(e.target.value))}
                      className="w-full px-2 py-1.5 bg-gray-700 border border-gray-600 rounded text-white text-sm"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs text-gray-400">Y Position</label>
                    <input
                      type="number"
                      value={Math.round(element.y)}
                      onChange={(e) => onUpdate('y', Number(e.target.value))}
                      className="w-full px-2 py-1.5 bg-gray-700 border border-gray-600 rounded text-white text-sm"
                    />
                  </div>
                </div>

                {/* Size */}
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="text-xs text-gray-400">Width</label>
                    <input
                      type="number"
                      value={element.width}
                      onChange={(e) => onUpdate('width', Number(e.target.value))}
                      className="w-full px-2 py-1.5 bg-gray-700 border border-gray-600 rounded text-white text-sm"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs text-gray-400">Height</label>
                    <input
                      type="number"
                      value={element.height}
                      onChange={(e) => onUpdate('height', Number(e.target.value))}
                      className="w-full px-2 py-1.5 bg-gray-700 border border-gray-600 rounded text-white text-sm"
                    />
                  </div>
                </div>

                {/* Rotation */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <label className="text-xs text-gray-400">Rotation</label>
                    <span className="text-xs text-gray-500">{element.rotation}°</span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="360"
                    value={element.rotation}
                    onChange={(e) => onUpdate('rotation', Number(e.target.value))}
                    className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-purple-500"
                  />
                </div>

                {/* Border Radius (for shapes and images) */}
                {(element.type === 'shape' || element.type === 'image') && (
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <label className="text-xs text-gray-400">Border Radius</label>
                      <span className="text-xs text-gray-500">{element.borderRadius || 0}px</span>
                    </div>
                    <input
                      type="range"
                      min="0"
                      max="100"
                      value={element.borderRadius || 0}
                      onChange={(e) => onUpdate('borderRadius', Number(e.target.value))}
                      className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-purple-500"
                    />
                  </div>
                )}
              </>
            )}

            {/* Effects Tab */}
            {activeTab === 'effects' && (
              <>
                {/* Shadow */}
                <div className="space-y-3">
                  <label className="text-xs text-gray-400 block">Shadow</label>
                  
                  <div className="grid grid-cols-2 gap-2">
                    <div className="space-y-1">
                      <label className="text-xs text-gray-500">Color</label>
                      <input
                        type="color"
                        value={element.shadow?.color || '#000000'}
                        onChange={(e) => onUpdate('shadow', { ...element.shadow, color: e.target.value })}
                        className="w-full h-8 rounded border border-gray-600"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-xs text-gray-500">Blur</label>
                      <input
                        type="number"
                        min="0"
                        max="100"
                        value={element.shadow?.blur || 0}
                        onChange={(e) => onUpdate('shadow', { ...element.shadow, blur: Number(e.target.value) })}
                        className="w-full px-2 py-1.5 bg-gray-700 border border-gray-600 rounded text-white text-sm"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div className="space-y-1">
                      <label className="text-xs text-gray-500">Offset X</label>
                      <input
                        type="number"
                        min="-100"
                        max="100"
                        value={element.shadow?.offsetX || 0}
                        onChange={(e) => onUpdate('shadow', { ...element.shadow, offsetX: Number(e.target.value) })}
                        className="w-full px-2 py-1.5 bg-gray-700 border border-gray-600 rounded text-white text-sm"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-xs text-gray-500">Offset Y</label>
                      <input
                        type="number"
                        min="-100"
                        max="100"
                        value={element.shadow?.offsetY || 0}
                        onChange={(e) => onUpdate('shadow', { ...element.shadow, offsetY: Number(e.target.value) })}
                        className="w-full px-2 py-1.5 bg-gray-700 border border-gray-600 rounded text-white text-sm"
                      />
                    </div>
                  </div>

                  <button
                    onClick={() => onUpdate('shadow', undefined)}
                    className="w-full py-1.5 bg-gray-700 hover:bg-gray-600 rounded text-xs text-gray-400 transition-colors"
                  >
                    Remove Shadow
                  </button>
                </div>

                {/* Text Shadow (for text elements) */}
                {element.type === 'text' && (
                  <div className="space-y-3 pt-3 border-t border-gray-700">
                    <label className="text-xs text-gray-400 block">Text Shadow</label>
                    
                    <div className="grid grid-cols-2 gap-2">
                      <div className="space-y-1">
                        <label className="text-xs text-gray-500">Color</label>
                        <input
                          type="color"
                          value={element.textShadow?.color || '#000000'}
                          onChange={(e) => onUpdate('textShadow', { ...element.textShadow, color: e.target.value })}
                          className="w-full h-8 rounded border border-gray-600"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-xs text-gray-500">Blur</label>
                        <input
                          type="number"
                          min="0"
                          max="50"
                          value={element.textShadow?.blur || 0}
                          onChange={(e) => onUpdate('textShadow', { ...element.textShadow, blur: Number(e.target.value) })}
                          className="w-full px-2 py-1.5 bg-gray-700 border border-gray-600 rounded text-white text-sm"
                        />
                      </div>
                    </div>

                    <button
                      onClick={() => onUpdate('textShadow', undefined)}
                      className="w-full py-1.5 bg-gray-700 hover:bg-gray-600 rounded text-xs text-gray-400 transition-colors"
                    >
                      Remove Text Shadow
                    </button>
                  </div>
                )}
              </>
            )}

            {/* Text Tab */}
            {activeTab === 'text' && element.type === 'text' && (
              <>
                {/* Font Family */}
                <div className="space-y-2">
                  <label className="text-xs text-gray-400 block">Font Family</label>
                  <select
                    value={element.fontFamily || 'Inter, sans-serif'}
                    onChange={(e) => onUpdate('fontFamily', e.target.value)}
                    className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white text-sm"
                  >
                    {fonts.map((font) => (
                      <option key={font.family} value={font.family}>{font.name}</option>
                    ))}
                  </select>
                </div>

                {/* Font Size */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <label className="text-xs text-gray-400">Font Size</label>
                    <span className="text-xs text-gray-500">{element.fontSize}px</span>
                  </div>
                  <input
                    type="range"
                    min="8"
                    max="120"
                    value={element.fontSize || 24}
                    onChange={(e) => onUpdate('fontSize', Number(e.target.value))}
                    className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-purple-500"
                  />
                </div>

                {/* Letter Spacing */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <label className="text-xs text-gray-400">Letter Spacing</label>
                    <span className="text-xs text-gray-500">{element.letterSpacing || 0}px</span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="20"
                    value={element.letterSpacing || 0}
                    onChange={(e) => onUpdate('letterSpacing', Number(e.target.value))}
                    className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-purple-500"
                  />
                </div>

                {/* Line Height */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <label className="text-xs text-gray-400">Line Height</label>
                    <span className="text-xs text-gray-500">{element.lineHeight || 1.2}</span>
                  </div>
                  <input
                    type="range"
                    min="0.8"
                    max="3"
                    step="0.1"
                    value={element.lineHeight || 1.2}
                    onChange={(e) => onUpdate('lineHeight', Number(e.target.value))}
                    className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-purple-500"
                  />
                </div>

                {/* Text Weight */}
                <div className="space-y-2">
                  <label className="text-xs text-gray-400 block">Font Weight</label>
                  <div className="flex gap-2">
                    <button
                      onClick={() => onUpdate('fontWeight', 'normal')}
                      className={`flex-1 py-1.5 rounded text-xs font-medium transition-colors ${
                        element.fontWeight === 'normal' ? 'bg-purple-500 text-white' : 'bg-gray-700 text-gray-400'
                      }`}
                    >
                      Normal
                    </button>
                    <button
                      onClick={() => onUpdate('fontWeight', 'bold')}
                      className={`flex-1 py-1.5 rounded text-xs font-medium transition-colors ${
                        element.fontWeight === 'bold' ? 'bg-purple-500 text-white' : 'bg-gray-700 text-gray-400'
                      }`}
                    >
                      Bold
                    </button>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

