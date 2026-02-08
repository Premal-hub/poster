"use client";

import { useState } from 'react';

interface FrameElement {
  style: string;
  name: string;
  icon: string;
  description: string;
}

const frames: FrameElement[] = [
  { style: 'simple', name: 'Simple', icon: 'ri-checkbox-blank-line', description: 'Clean border' },
  { style: 'ornate', name: 'Ornate', icon: 'ri-broadcaster-line', description: 'Decorative corners' },
  { style: 'polaroid', name: 'Polaroid', icon: 'ri-image-line', description: 'Classic photo frame' },
  { style: 'mockup-phone', name: 'Phone', icon: 'ri-smartphone-line', description: 'Mobile device' },
  { style: 'mockup-laptop', name: 'Laptop', icon: 'ri-laptop-line', description: 'Laptop computer' },
  { style: 'mockup-tablet', name: 'Tablet', icon: 'ri-tablet-line', description: 'Tablet device' },
  { style: 'badge-circle', name: 'Badge', icon: 'ri-vip-diamond-line', description: 'Circular badge' },
  { style: 'badge-shield', name: 'Shield', icon: 'ri-shield-star-line', description: 'Shield shape' },
  { style: 'seasonal-diwali', name: 'Diwali', icon: 'ri-lamp-line', description: 'Festival frame' },
  { style: 'seasonal-christmas', name: 'Christmas', icon: 'ri-tree-line', description: 'Holiday frame' },
  { style: 'seasonal-holi', name: 'Holi', icon: 'ri-drop-line', description: 'Festival frame' },
  { style: 'frame-golden', name: 'Golden', icon: 'ri-vip-line', description: 'Luxury gold' },
];

const frameColors = [
  { name: 'Black', value: '#1a1a1a' },
  { name: 'White', value: '#ffffff' },
  { name: 'Gold', value: '#ffd700' },
  { name: 'Silver', value: '#c0c0c0' },
  { name: 'Bronze', value: '#cd7f32' },
  { name: 'Red', value: '#e74c3c' },
  { name: 'Blue', value: '#3498db' },
  { name: 'Green', value: '#2ecc71' },
  { name: 'Purple', value: '#9b59b6' },
  { name: 'Pink', value: '#e91e63' },
];

interface FrameToolsProps {
  onSelectFrame: (frame: {
    style: string;
    color: string;
    width: number;
    padding: number;
  }) => void;
  onCancel: () => void;
}

export default function FrameTools({ onSelectFrame, onCancel }: FrameToolsProps) {
  const [selectedFrame, setSelectedFrame] = useState(frames[0]);
  const [frameColor, setFrameColor] = useState(frameColors[2].value);
  const [frameWidth, setFrameWidth] = useState(8);
  const [framePadding, setFramePadding] = useState(10);
  const [activeCategory, setActiveCategory] = useState<'basic' | 'mockup' | 'badge' | 'seasonal'>('basic');

  const categories = [
    { id: 'basic', name: 'Basic', icon: 'ri-layout-line' },
    { id: 'mockup', name: 'Devices', icon: 'ri-device-line' },
    { id: 'badge', name: 'Badges', icon: 'ri-vip-diamond-line' },
    { id: 'seasonal', name: 'Seasonal', icon: 'ri-calendar-event-line' },
  ];

  const filteredFrames = frames.filter(frame => {
    if (activeCategory === 'basic') {
      return ['simple', 'ornate', 'polaroid', 'frame-golden'].includes(frame.style);
    }
    if (activeCategory === 'mockup') {
      return frame.style.startsWith('mockup');
    }
    if (activeCategory === 'badge') {
      return frame.style.startsWith('badge');
    }
    if (activeCategory === 'seasonal') {
      return frame.style.startsWith('seasonal');
    }
    return true;
  });

  const handleAddFrame = () => {
    onSelectFrame({
      style: selectedFrame.style,
      color: frameColor,
      width: frameWidth,
      padding: framePadding,
    });
  };

  return (
    <div className="bg-gray-900 rounded-2xl w-full max-w-lg max-h-[90vh] overflow-hidden flex flex-col">
      {/* Header */}
      <div className="p-4 border-b border-gray-700 flex items-center justify-between flex-shrink-0">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-purple-500/20 rounded-lg flex items-center justify-center">
            <i className="ri-frame-line text-xl text-purple-400"></i>
          </div>
          <div>
            <h2 className="text-lg font-bold text-white">Frame Tools</h2>
            <p className="text-xs text-gray-400">Add decorative frames to your design</p>
          </div>
        </div>
        <button
          onClick={onCancel}
          className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-gray-800 text-gray-400 transition-colors"
        >
          <i className="ri-close-line text-lg"></i>
        </button>
      </div>

      <div className="flex-1 overflow-auto p-4 space-y-6">
        {/* Frame Preview */}
        <div className="space-y-2">
          <label className="text-sm font-medium text-gray-300">Preview</label>
          <div className="flex justify-center p-8 bg-gray-800 rounded-xl">
            <div
              className="relative bg-white rounded-lg overflow-hidden"
              style={{
                width: 150,
                height: 150,
                border: `${frameWidth}px solid ${frameColor}`,
                borderRadius: selectedFrame.style === 'polaroid' ? '2px' : 
                              selectedFrame.style === 'badge-circle' ? '50%' : '8px',
                boxShadow: selectedFrame.style === 'polaroid' 
                  ? '0 4px 15px rgba(0,0,0,0.3)' 
                  : 'none',
                transform: selectedFrame.style === 'polaroid' ? 'rotate(-2deg)' : 'none',
              }}
            >
              <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-purple-500/20 to-pink-500/20">
                <i className="ri-image-line text-4xl text-purple-400"></i>
              </div>
            </div>
          </div>
        </div>

        {/* Categories */}
        <div className="space-y-2">
          <label className="text-sm font-medium text-gray-300">Categories</label>
          <div className="grid grid-cols-4 gap-2">
            {categories.map((cat) => (
              <button
                key={cat.id}
                onClick={() => setActiveCategory(cat.id as any)}
                className={`p-3 rounded-xl border-2 transition-all ${
                  activeCategory === cat.id
                    ? 'border-purple-500 bg-purple-500/20'
                    : 'border-gray-700 bg-gray-800 hover:border-gray-600'
                }`}
              >
                <i className={`${cat.icon} text-lg mb-1 block ${
                  activeCategory === cat.id ? 'text-purple-400' : 'text-gray-400'
                }`}></i>
                <span className={`text-xs ${
                  activeCategory === cat.id ? 'text-purple-300' : 'text-gray-400'
                }`}>{cat.name}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Frame Styles */}
        <div className="space-y-2">
          <label className="text-sm font-medium text-gray-300">Frame Style</label>
          <div className="grid grid-cols-4 gap-2">
            {filteredFrames.map((frame) => (
              <button
                key={frame.style}
                onClick={() => setSelectedFrame(frame)}
                className={`p-3 rounded-xl border-2 transition-all ${
                  selectedFrame.style === frame.style
                    ? 'border-purple-500 bg-purple-500/20'
                    : 'border-gray-700 bg-gray-800 hover:border-gray-600'
                }`}
              >
                <i className={`${frame.icon} text-xl mb-1 block ${
                  selectedFrame.style === frame.style ? 'text-purple-400' : 'text-gray-400'
                }`}></i>
                <span className={`text-xs ${
                  selectedFrame.style === frame.style ? 'text-purple-300' : 'text-gray-400'
                }`}>{frame.name}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Frame Color */}
        <div className="space-y-2">
          <label className="text-sm font-medium text-gray-300">Frame Color</label>
          <div className="flex items-center gap-3">
            <input
              type="color"
              value={frameColor}
              onChange={(e) => setFrameColor(e.target.value)}
              className="w-12 h-12 rounded-xl border-2 border-gray-700 cursor-pointer"
            />
            <input
              type="text"
              value={frameColor}
              onChange={(e) => setFrameColor(e.target.value)}
              className="flex-1 px-3 py-2 bg-gray-800 border border-gray-700 rounded-lg text-white text-sm uppercase"
            />
          </div>
          {/* Preset Colors */}
          <div className="flex flex-wrap gap-2 mt-2">
            {frameColors.map((color) => (
              <button
                key={color.name}
                onClick={() => setFrameColor(color.value)}
                className={`w-8 h-8 rounded-full border-2 transition-all ${
                  frameColor === color.value ? 'border-purple-500 scale-110' : 'border-gray-600 hover:border-gray-500'
                }`}
                style={{ backgroundColor: color.value }}
                title={color.name}
              />
            ))}
          </div>
        </div>

        {/* Frame Width */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <label className="text-sm font-medium text-gray-300">Frame Width</label>
            <span className="text-xs text-gray-500">{frameWidth}px</span>
          </div>
          <input
            type="range"
            min="2"
            max="30"
            value={frameWidth}
            onChange={(e) => setFrameWidth(Number(e.target.value))}
            className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-purple-500"
          />
        </div>

        {/* Frame Padding */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <label className="text-sm font-medium text-gray-300">Padding</label>
            <span className="text-xs text-gray-500">{framePadding}px</span>
          </div>
          <input
            type="range"
            min="0"
            max="30"
            value={framePadding}
            onChange={(e) => setFramePadding(Number(e.target.value))}
            className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-purple-500"
          />
        </div>
      </div>

      {/* Footer */}
      <div className="p-4 border-t border-gray-700 flex gap-3">
        <button
          onClick={onCancel}
          className="flex-1 px-4 py-3 bg-gray-800 border border-gray-700 rounded-xl text-gray-300 font-medium hover:bg-gray-750 transition-colors"
        >
          Cancel
        </button>
        <button
          onClick={handleAddFrame}
          className="flex-1 px-4 py-3 bg-purple-600 hover:bg-purple-500 rounded-xl text-white font-medium transition-colors flex items-center justify-center gap-2"
        >
          <i className="ri-add-line"></i>
          Add Frame
        </button>
      </div>
    </div>
  );
}

