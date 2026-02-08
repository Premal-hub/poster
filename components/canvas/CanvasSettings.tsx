"use client";

import { useState } from 'react';

interface CanvasSettingsProps {
  canvasSize: { width: number; height: number };
  showGrid: boolean;
  gridSize: number;
  snapToGrid: boolean;
  canvasRotation: number;
  onUpdateSettings: (settings: {
    width: number;
    height: number;
    showGrid: boolean;
    gridSize: number;
    snapToGrid: boolean;
    rotation: number;
  }) => void;
  isOpen: boolean;
  onToggle: () => void;
}

const presetSizes = [
  { name: 'Square (1:1)', width: 300, height: 300, category: 'Social Media' },
  { name: 'Portrait (4:5)', width: 300, height: 375, category: 'Social Media' },
  { name: 'Landscape (16:9)', width: 400, height: 225, category: 'Social Media' },
  { name: 'Story (9:16)', width: 225, height: 400, category: 'Social Media' },
  { name: 'Post (1:1.5)', width: 300, height: 450, category: 'Print' },
  { name: 'Banner', width: 600, height: 150, category: 'Marketing' },
  { name: 'A4', width: 248, height: 350, category: 'Print' },
  { name: 'A5', width: 175, height: 248, category: 'Print' },
  { name: 'Custom', width: 300, height: 400, category: 'Custom' },
];

const gridSizes = [
  { value: 5, label: '5px' },
  { value: 10, label: '10px' },
  { value: 20, label: '20px' },
  { value: 25, label: '25px' },
  { value: 50, label: '50px' },
  { value: 100, label: '100px' },
];

const rotations = [
  { value: 0, icon: 'ri-arrow-up-line', label: '0°' },
  { value: 90, icon: 'ri-arrow-right-line', label: '90°' },
  { value: 180, icon: 'ri-arrow-down-line', label: '180°' },
  { value: 270, icon: 'ri-arrow-left-line', label: '270°' },
];

export default function CanvasSettings({
  canvasSize,
  showGrid,
  gridSize,
  snapToGrid,
  canvasRotation,
  onUpdateSettings,
  isOpen,
  onToggle,
}: CanvasSettingsProps) {
  const [activeTab, setActiveTab] = useState<'size' | 'grid' | 'rotate'>('size');

  const handleSizeSelect = (size: typeof presetSizes[0]) => {
    onUpdateSettings({
      width: size.width,
      height: size.height,
      showGrid,
      gridSize,
      snapToGrid,
      rotation: canvasRotation,
    });
  };

  return (
    <div className="rounded-lg overflow-hidden">
      {/* Section Header */}
      <button
        onClick={onToggle}
        className="w-full flex items-center justify-between p-3 bg-gray-800 hover:bg-gray-750 rounded-lg transition-colors"
      >
        <div className="flex items-center gap-3">
          <i className="ri-aspect-ratio-line text-lg text-purple-400"></i>
          <span className="text-sm font-medium text-white">Canvas</span>
        </div>
        <i className={`ri-arrow-${isOpen ? 'down' : 'up'}-s-line text-gray-400 transition-transform ${isOpen ? '' : '-rotate-90'}`}></i>
      </button>

      {isOpen && (
        <div className="bg-gray-800/50 p-3 space-y-4">
          {/* Tabs */}
          <div className="flex bg-gray-700 rounded-lg p-1">
            {[
              { id: 'size', label: 'Size', icon: 'ri-aspect-ratio-line' },
              { id: 'grid', label: 'Grid', icon: 'ri-layout-grid-line' },
              { id: 'rotate', label: 'Rotate', icon: 'ri-rotate-lock-line' },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`flex-1 py-2 px-3 rounded text-xs font-medium transition-colors ${
                  activeTab === tab.id
                    ? 'bg-purple-500 text-white'
                    : 'text-gray-400 hover:text-gray-300'
                }`}
              >
                <i className={`${tab.icon} mr-1`}></i>
                {tab.label}
              </button>
            ))}
          </div>

          {/* Tab Content */}
          <div className="space-y-4">
            {/* Size Tab */}
            {activeTab === 'size' && (
              <>
                {/* Current Size Display */}
                <div className="p-4 bg-gray-700 rounded-xl text-center">
                  <div className="text-2xl font-bold text-white">
                    {canvasSize.width} × {canvasSize.height}
                  </div>
                  <div className="text-xs text-gray-400 mt-1">Current canvas size (pixels)</div>
                </div>

                {/* Size Presets */}
                <div className="space-y-2">
                  <label className="text-xs text-gray-400">Quick Presets</label>
                  <div className="grid grid-cols-2 gap-2">
                    {presetSizes.map((size) => (
                      <button
                        key={size.name}
                        onClick={() => handleSizeSelect(size)}
                        className={`p-3 rounded-xl border-2 transition-all ${
                          canvasSize.width === size.width && canvasSize.height === size.height
                            ? 'border-purple-500 bg-purple-500/20'
                            : 'border-gray-700 bg-gray-700 hover:border-gray-600'
                        }`}
                      >
                        <div className="text-sm font-medium text-white">{size.name}</div>
                        <div className="text-xs text-gray-400">{size.width}×{size.height}</div>
                        <div className="text-[10px] text-gray-500 mt-1">{size.category}</div>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Custom Size */}
                <div className="space-y-2">
                  <label className="text-xs text-gray-400">Custom Size</label>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="text-xs text-gray-500">Width</label>
                      <input
                        type="number"
                        value={canvasSize.width}
                        onChange={(e) => onUpdateSettings({
                          width: Number(e.target.value),
                          height: canvasSize.height,
                          showGrid,
                          gridSize,
                          snapToGrid,
                          rotation: canvasRotation,
                        })}
                        className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white text-sm"
                        min="50"
                        max="2000"
                      />
                    </div>
                    <div>
                      <label className="text-xs text-gray-500">Height</label>
                      <input
                        type="number"
                        value={canvasSize.height}
                        onChange={(e) => onUpdateSettings({
                          width: canvasSize.width,
                          height: Number(e.target.value),
                          showGrid,
                          gridSize,
                          snapToGrid,
                          rotation: canvasRotation,
                        })}
                        className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white text-sm"
                        min="50"
                        max="2000"
                      />
                    </div>
                  </div>
                </div>
              </>
            )}

            {/* Grid Tab */}
            {activeTab === 'grid' && (
              <>
                {/* Show Grid Toggle */}
                <div className="flex items-center justify-between p-3 bg-gray-700 rounded-xl">
                  <div className="flex items-center gap-3">
                    <i className="ri-layout-grid-line text-xl text-gray-400"></i>
                    <div>
                      <div className="text-sm text-white">Show Grid</div>
                      <div className="text-xs text-gray-400">Display grid overlay</div>
                    </div>
                  </div>
                  <button
                    onClick={() => onUpdateSettings({
                      width: canvasSize.width,
                      height: canvasSize.height,
                      showGrid: !showGrid,
                      gridSize,
                      snapToGrid,
                      rotation: canvasRotation,
                    })}
                    className={`w-12 h-6 rounded-full transition-colors ${
                      showGrid ? 'bg-purple-500' : 'bg-gray-600'
                    }`}
                  >
                    <div className={`w-5 h-5 bg-white rounded-full transform transition-transform ${
                      showGrid ? 'translate-x-6' : 'translate-x-1'
                    }`} />
                  </button>
                </div>

                {/* Snap to Grid Toggle */}
                <div className="flex items-center justify-between p-3 bg-gray-700 rounded-xl">
                  <div className="flex items-center gap-3">
                    <i className="ri-magnet-line text-xl text-gray-400"></i>
                    <div>
                      <div className="text-sm text-white">Snap to Grid</div>
                      <div className="text-xs text-gray-400">Align elements to grid</div>
                    </div>
                  </div>
                  <button
                    onClick={() => onUpdateSettings({
                      width: canvasSize.width,
                      height: canvasSize.height,
                      showGrid,
                      gridSize,
                      snapToGrid: !snapToGrid,
                      rotation: canvasRotation,
                    })}
                    className={`w-12 h-6 rounded-full transition-colors ${
                      snapToGrid ? 'bg-purple-500' : 'bg-gray-600'
                    }`}
                  >
                    <div className={`w-5 h-5 bg-white rounded-full transform transition-transform ${
                      snapToGrid ? 'translate-x-6' : 'translate-x-1'
                    }`} />
                  </button>
                </div>

                {/* Grid Size */}
                <div className="space-y-2">
                  <label className="text-xs text-gray-400">Grid Size</label>
                  <div className="grid grid-cols-3 gap-2">
                    {gridSizes.map((size) => (
                      <button
                        key={size.value}
                        onClick={() => onUpdateSettings({
                          width: canvasSize.width,
                          height: canvasSize.height,
                          showGrid,
                          gridSize: size.value,
                          snapToGrid,
                          rotation: canvasRotation,
                        })}
                        className={`py-2 px-3 rounded-lg text-sm transition-colors ${
                          gridSize === size.value
                            ? 'bg-purple-500 text-white'
                            : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                        }`}
                      >
                        {size.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Grid Preview */}
                <div className="p-3 bg-gray-700 rounded-xl">
                  <label className="text-xs text-gray-400 mb-2 block">Preview</label>
                  <div
                    className="w-full h-16 rounded-lg border border-gray-600 relative overflow-hidden"
                    style={{
                      backgroundImage: `
                        linear-gradient(to right, rgba(139, 92, 246, 0.2) 1px, transparent 1px),
                        linear-gradient(to bottom, rgba(139, 92, 246, 0.2) 1px, transparent 1px)
                      `,
                      backgroundSize: `${20 / (100 / gridSize)}px ${20 / (100 / gridSize)}px`,
                    }}
                  />
                </div>
              </>
            )}

            {/* Rotate Tab */}
            {activeTab === 'rotate' && (
              <>
                {/* Rotation Presets */}
                <div className="space-y-2">
                  <label className="text-xs text-gray-400">Quick Rotate</label>
                  <div className="grid grid-cols-4 gap-2">
                    {rotations.map((rot) => (
                      <button
                        key={rot.value}
                        onClick={() => onUpdateSettings({
                          width: canvasSize.width,
                          height: canvasSize.height,
                          showGrid,
                          gridSize,
                          snapToGrid,
                          rotation: rot.value,
                        })}
                        className={`p-3 rounded-xl border-2 transition-all ${
                          canvasRotation === rot.value
                            ? 'border-purple-500 bg-purple-500/20'
                            : 'border-gray-700 bg-gray-700 hover:border-gray-600'
                        }`}
                      >
                        <i className={`${rot.icon} text-xl mb-1 block ${
                          canvasRotation === rot.value ? 'text-purple-400' : 'text-gray-400'
                        }`}></i>
                        <span className={`text-xs ${
                          canvasRotation === rot.value ? 'text-purple-300' : 'text-gray-400'
                        }`}>{rot.label}</span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Custom Rotation */}
                <div className="space-y-2">
                  <label className="text-xs text-gray-400">Custom Rotation</label>
                  <div className="flex items-center gap-3">
                    <input
                      type="range"
                      min="0"
                      max="360"
                      value={canvasRotation}
                      onChange={(e) => onUpdateSettings({
                        width: canvasSize.width,
                        height: canvasSize.height,
                        showGrid,
                        gridSize,
                        snapToGrid,
                        rotation: Number(e.target.value),
                      })}
                      className="flex-1 h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-purple-500"
                    />
                    <span className="text-sm text-white w-16 text-center">{canvasRotation}°</span>
                  </div>
                </div>

                {/* Flip Options */}
                <div className="space-y-2">
                  <label className="text-xs text-gray-400">Flip</label>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      onClick={() => {
                        // Flip horizontal logic
                      }}
                      className="py-2 px-4 bg-gray-700 hover:bg-gray-600 rounded-lg text-sm text-gray-300 flex items-center justify-center gap-2"
                    >
                      <i className="ri-swap-box-line"></i>
                      Flip Horizontal
                    </button>
                    <button
                      onClick={() => {
                        // Flip vertical logic
                      }}
                      className="py-2 px-4 bg-gray-700 hover:bg-gray-600 rounded-lg text-sm text-gray-300 flex items-center justify-center gap-2"
                    >
                      <i className="ri-swap-box-horizontal-line"></i>
                      Flip Vertical
                    </button>
                  </div>
                </div>
              </>
            )}
          </div>

          {/* Canvas Info */}
          <div className="bg-purple-500/10 rounded-xl p-3 text-xs text-purple-300">
            <div className="flex items-start gap-2">
              <i className="ri-information-line mt-0.5"></i>
              <div>
                <strong>Tip:</strong> Use keyboard shortcuts R (rotate 90°) and F (flip) for quick adjustments.
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

