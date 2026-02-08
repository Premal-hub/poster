"use client";

import { useState, useCallback } from 'react';

interface BrushSettings {
  size: number;
  color: string;
  hardness: number;
  opacity: number;
  tool: string;
}

interface DrawingPanelProps {
  brushSettings: BrushSettings;
  onUpdate: (settings: BrushSettings) => void;
  isOpen: boolean;
  onToggle: () => void;
  onStartDrawing: () => void;
}

const tools = [
  { id: 'pen', name: 'Pen', icon: 'ri-pen-nib-line', description: 'Smooth lines' },
  { id: 'brush', name: 'Brush', icon: 'ri-brush-line', description: 'Soft brush' },
  { id: 'pencil', name: 'Pencil', icon: 'ri-pencil-line', description: 'Sharp lines' },
  { id: 'highlighter', name: 'Highlighter', icon: 'ri-mark-pen-line', description: 'Transparent' },
  { id: 'eraser', name: 'Eraser', icon: 'ri-eraser-line', description: 'Remove ink' },
];

const presetColors = [
  '#000000', '#FFFFFF', '#FF6B6B', '#4ECDC4', '#45B7D1',
  '#96CEB4', '#FFEAA7', '#DDA0DD', '#98D8C8', '#F7DC6F',
  '#E74C3C', '#3498DB', '#2ECC71', '#9B59B6', '#34495E'
];

const presetSizes = [
  { value: 2, label: 'Fine' },
  { value: 5, label: 'Small' },
  { value: 10, label: 'Medium' },
  { value: 20, label: 'Large' },
  { value: 40, label: 'XL' },
];

const presetHardness = [
  { value: 0, label: 'Soft' },
  { value: 50, label: 'Medium' },
  { value: 100, label: 'Hard' },
];

export default function DrawingPanel({
  brushSettings,
  onUpdate,
  isOpen,
  onToggle,
  onStartDrawing,
}: DrawingPanelProps) {
  const [showColorPicker, setShowColorPicker] = useState(false);
  const [activeCategory, setActiveCategory] = useState<'tools' | 'size' | 'color'>('tools');

  // Section Header Component
  const SectionHeader = ({ id, icon, label, badge }: { id: 'tools' | 'size' | 'color', icon: string, label: string, badge?: string }) => (
    <button
      onClick={() => setActiveCategory(activeCategory === id ? 'tools' : id)}
      className={`w-full flex items-center justify-between p-3 rounded-lg transition-colors ${
        activeCategory === id ? 'bg-purple-500/20' : 'bg-gray-800 hover:bg-gray-750'
      }`}
    >
      <div className="flex items-center gap-3">
        <i className={`${icon} text-lg ${activeCategory === id ? 'text-purple-400' : 'text-gray-400'}`}></i>
        <span className={`text-sm font-medium ${activeCategory === id ? 'text-purple-300' : 'text-white'}`}>{label}</span>
        {badge && <span className="text-xs bg-purple-500/30 text-purple-300 px-2 py-0.5 rounded-full">{badge}</span>}
      </div>
      <i className={`ri-arrow-${activeCategory === id ? 'down' : 'up'}-s-line text-gray-400 transition-transform ${activeCategory === id ? '' : '-rotate-90'}`}></i>
    </button>
  );

  return (
    <div className="rounded-lg overflow-hidden">
      {/* Section Header */}
      <button
        onClick={onToggle}
        className="w-full flex items-center justify-between p-3 bg-gray-800 hover:bg-gray-750 rounded-lg transition-colors"
      >
        <div className="flex items-center gap-3">
          <i className="ri-pencil-line text-lg text-purple-400"></i>
          <span className="text-sm font-medium text-white">Drawing</span>
        </div>
        <i className={`ri-arrow-${isOpen ? 'down' : 'up'}-s-line text-gray-400 transition-transform ${isOpen ? '' : '-rotate-90'}`}></i>
      </button>

      {isOpen && (
        <div className="bg-gray-800/50 p-3 space-y-4">
          {/* Start Drawing Button */}
          <button
            onClick={onStartDrawing}
            className="w-full bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-500 hover:to-pink-500 text-white py-3 rounded-xl font-medium transition-all flex items-center justify-center gap-2 shadow-lg shadow-purple-500/25"
          >
            <i className="ri-edit-line"></i>
            Start Drawing
          </button>

          {/* Tool Selection */}
          <div className="space-y-2">
            <label className="text-xs text-gray-400">Tools</label>
            <div className="grid grid-cols-5 gap-2">
              {tools.map((tool) => (
                <button
                  key={tool.id}
                  onClick={() => onUpdate({ ...brushSettings, tool: tool.id })}
                  className={`flex flex-col items-center p-2 rounded-lg transition-all ${
                    brushSettings.tool === tool.id
                      ? 'bg-purple-500/30 border border-purple-500'
                      : 'bg-gray-700 hover:bg-gray-600 border border-transparent'
                  }`}
                  title={tool.description}
                >
                  <i className={`${tool.icon} text-lg mb-1 ${
                    brushSettings.tool === tool.id ? 'text-purple-400' : 'text-gray-300'
                  }`}></i>
                  <span className={`text-[10px] ${
                    brushSettings.tool === tool.id ? 'text-purple-300' : 'text-gray-400'
                  }`}>{tool.name}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Brush Size */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <label className="text-xs text-gray-400">Size</label>
              <span className="text-xs text-gray-500">{brushSettings.size}px</span>
            </div>
            
            {/* Size Slider */}
            <input
              type="range"
              min="1"
              max="100"
              value={brushSettings.size}
              onChange={(e) => onUpdate({ ...brushSettings, size: Number(e.target.value) })}
              className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-purple-500"
            />
            
            {/* Size Presets */}
            <div className="flex gap-1">
              {presetSizes.map((size) => (
                <button
                  key={size.value}
                  onClick={() => onUpdate({ ...brushSettings, size: size.value })}
                  className={`flex-1 py-1 rounded text-xs transition-colors ${
                    brushSettings.size === size.value
                      ? 'bg-purple-500 text-white'
                      : 'bg-gray-700 text-gray-400 hover:bg-gray-600'
                  }`}
                  title={size.label}
                >
                  {size.label}
                </button>
              ))}
            </div>
          </div>

          {/* Hardness */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <label className="text-xs text-gray-400">Hardness</label>
              <span className="text-xs text-gray-500">{brushSettings.hardness}%</span>
            </div>
            
            {/* Hardness Slider */}
            <input
              type="range"
              min="0"
              max="100"
              value={brushSettings.hardness}
              onChange={(e) => onUpdate({ ...brushSettings, hardness: Number(e.target.value) })}
              className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-purple-500"
            />
            
            {/* Hardness Presets */}
            <div className="flex gap-1">
              {presetHardness.map((hardness) => (
                <button
                  key={hardness.value}
                  onClick={() => onUpdate({ ...brushSettings, hardness: hardness.value })}
                  className={`flex-1 py-1 rounded text-xs transition-colors ${
                    brushSettings.hardness === hardness.value
                      ? 'bg-purple-500 text-white'
                      : 'bg-gray-700 text-gray-400 hover:bg-gray-600'
                  }`}
                >
                  {hardness.label}
                </button>
              ))}
            </div>
          </div>

          {/* Opacity */}
          {brushSettings.tool !== 'eraser' && (
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label className="text-xs text-gray-400">Opacity</label>
                <span className="text-xs text-gray-500">{brushSettings.opacity}%</span>
              </div>
              <input
                type="range"
                min="1"
                max="100"
                value={brushSettings.opacity}
                onChange={(e) => onUpdate({ ...brushSettings, opacity: Number(e.target.value) })}
                className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-purple-500"
              />
            </div>
          )}

          {/* Color */}
          {brushSettings.tool !== 'eraser' && (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <label className="text-xs text-gray-400">Color</label>
                <div className="flex items-center gap-2">
                  <div
                    className="w-6 h-6 rounded-full border-2 border-gray-600"
                    style={{ backgroundColor: brushSettings.color }}
                  />
                  <span className="text-xs text-gray-500 uppercase">{brushSettings.color}</span>
                </div>
              </div>
              
              {/* Color Presets */}
              <div className="grid grid-cols-5 gap-2">
                {presetColors.map((color) => (
                  <button
                    key={color}
                    onClick={() => onUpdate({ ...brushSettings, color })}
                    className={`w-full aspect-square rounded-lg border-2 transition-all ${
                      brushSettings.color === color
                        ? 'border-purple-500 scale-110'
                        : 'border-gray-600 hover:border-gray-500'
                    }`}
                    style={{ backgroundColor: color }}
                  />
                ))}
              </div>
              
              {/* Custom Color Input */}
              <div className="flex items-center gap-2">
                <input
                  type="color"
                  value={brushSettings.color}
                  onChange={(e) => onUpdate({ ...brushSettings, color: e.target.value })}
                  className="w-10 h-10 rounded-lg border border-gray-600 cursor-pointer"
                />
                <input
                  type="text"
                  value={brushSettings.color}
                  onChange={(e) => onUpdate({ ...brushSettings, color: e.target.value })}
                  className="flex-1 px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white text-sm uppercase"
                  placeholder="#000000"
                />
              </div>
            </div>
          )}

          {/* Brush Preview */}
          <div className="space-y-2">
            <label className="text-xs text-gray-400">Preview</label>
            <div className="h-16 bg-gray-900 rounded-lg flex items-center justify-center overflow-hidden">
              <div
                className="rounded-full"
                style={{
                  width: `${Math.min(brushSettings.size, 60)}px`,
                  height: `${Math.min(brushSettings.size, 60)}px`,
                  backgroundColor: brushSettings.tool === 'eraser' ? '#ff6b6b' : brushSettings.color,
                  opacity: brushSettings.opacity / 100,
                  boxShadow: brushSettings.hardness < 50 
                    ? `0 0 ${brushSettings.size / 4}px ${brushSettings.color}`
                    : 'none'
                }}
              />
            </div>
          </div>

          {/* Quick Actions */}
          <div className="grid grid-cols-2 gap-2 pt-2 border-t border-gray-700">
            <button
              onClick={() => onUpdate({ ...brushSettings, size: 10, hardness: 50, opacity: 100, color: '#000000' })}
              className="py-2 bg-gray-700 hover:bg-gray-600 rounded-lg text-xs text-gray-300 transition-colors"
            >
              <i className="ri-refresh-line mr-1"></i>
              Reset Brush
            </button>
            <button
              onClick={() => onUpdate({ ...brushSettings, size: 30, hardness: 0, opacity: 30, color: '#FFEAA7' })}
              className="py-2 bg-gray-700 hover:bg-gray-600 rounded-lg text-xs text-gray-300 transition-colors"
            >
              <i className="ri-star-line mr-1"></i>
              Highlighter Preset
            </button>
          </div>

          {/* Tips */}
          <div className="bg-purple-500/10 rounded-lg p-3 text-xs text-purple-300">
            <div className="flex items-start gap-2">
              <i className="ri-lightbulb-line mt-0.5"></i>
              <div>
                <strong>Tips:</strong>
                <ul className="mt-1 space-y-1 text-gray-400">
                  <li>• Hold Shift for straight lines</li>
                  <li>• Hold Ctrl for circles</li>
                  <li>• Use eraser to fix mistakes</li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

