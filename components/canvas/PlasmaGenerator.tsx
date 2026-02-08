"use client";

import React, { useState, useCallback, useMemo } from 'react';
import {
  PlasmaParams,
  PlasmaType,
  plasmaPalettes,
  getPlasmaCalculator,
} from '@/lib/plasma-utils';
import PlasmaCanvas from './PlasmaCanvas';

interface PlasmaGeneratorProps {
  onGenerate: (params: PlasmaParams) => void;
  onCancel: () => void;
  initialParams?: PlasmaParams;
}

const plasmaTypes: { id: PlasmaType; name: string; icon: string; description: string }[] = [
  { id: 'classic', name: 'Classic', icon: 'ri-water-flash-line', description: 'Traditional flowing plasma' },
  { id: 'warping', name: 'Warping', icon: 'ri-wave-line', description: 'Fluid-like warping patterns' },
  { id: 'electric', name: 'Electric', icon: 'ri-flashlight-line', description: 'High-energy electric effects' },
  { id: 'ripple', name: 'Ripple', icon: 'ri-oval-ring', description: 'Concentric ripple patterns' },
  { id: 'nebula', name: 'Nebula', icon: 'ri-cloud-line', description: 'Cloud-like cosmic effects' },
];

export default function PlasmaGenerator({
  onGenerate,
  onCancel,
  initialParams,
}: PlasmaGeneratorProps) {
  const [selectedType, setSelectedType] = useState<PlasmaType>(initialParams?.type || 'classic');
  const [selectedPaletteIndex, setSelectedPaletteIndex] = useState(0);
  const [customColors, setCustomColors] = useState<string[]>(
    initialParams?.palette || plasmaPalettes[0].colors
  );
  const [speed, setSpeed] = useState(initialParams?.speed ?? 1);
  const [complexity, setComplexity] = useState(initialParams?.complexity ?? 0.008);
  const [scale, setScale] = useState(initialParams?.scale ?? 100);
  const [isPlaying, setIsPlaying] = useState(true);
  const [time, setTime] = useState(0);
  const [activeTab, setActiveTab] = useState<'presets' | 'custom' | 'advanced'>('presets');
  const [colorEditingIndex, setColorEditingIndex] = useState<number | null>(null);

  const currentPalette = useMemo(() => {
    return activeTab === 'presets'
      ? plasmaPalettes[selectedPaletteIndex].colors
      : customColors;
  }, [activeTab, selectedPaletteIndex, customColors]);

  const currentParams: PlasmaParams = {
    type: selectedType,
    palette: currentPalette,
    speed: isPlaying ? speed : 0,
    complexity,
    scale,
    time,
  };

  const handleApply = useCallback(() => {
    onGenerate({
      ...currentParams,
      speed,
      complexity,
      scale,
    });
  }, [onGenerate, currentParams, speed, complexity, scale]);

  const handlePaletteSelect = useCallback((index: number) => {
    setSelectedPaletteIndex(index);
    setCustomColors(plasmaPalettes[index].colors);
    setActiveTab('presets');
  }, []);

  const handleColorChange = useCallback((index: number, color: string) => {
    const newColors = [...customColors];
    newColors[index] = color;
    setCustomColors(newColors);
    setActiveTab('custom');
  }, [customColors]);

  const handleAddColor = useCallback(() => {
    if (customColors.length < 8) {
      setCustomColors([...customColors, '#FFFFFF']);
      setColorEditingIndex(customColors.length);
    }
  }, [customColors]);

  const handleRemoveColor = useCallback((index: number) => {
    if (customColors.length > 2) {
      const newColors = customColors.filter((_, i) => i !== index);
      setCustomColors(newColors);
    }
  }, [customColors]);

  return (
    <div className="bg-gray-800 rounded-xl p-4 space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-bold text-white">Plasma Generator</h3>
        <div className="flex gap-2">
          <button
            onClick={onCancel}
            className="px-3 py-1.5 bg-gray-700 hover:bg-gray-600 text-gray-300 rounded-lg text-sm transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={handleApply}
            className="px-3 py-1.5 bg-purple-600 hover:bg-purple-500 text-white rounded-lg text-sm font-medium transition-colors"
          >
            Apply
          </button>
        </div>
      </div>

      {/* Preview Canvas */}
      <div className="relative bg-gray-900 rounded-lg overflow-hidden" style={{ height: 200 }}>
        <PlasmaCanvas
          width={400}
          height={200}
          params={currentParams}
          className="w-full h-full"
        />
        {/* Play/Pause overlay */}
        <button
          onClick={() => setIsPlaying(!isPlaying)}
          className="absolute bottom-2 right-2 w-10 h-10 bg-black/50 hover:bg-black/70 rounded-full flex items-center justify-center text-white transition-colors"
        >
          <i className={isPlaying ? 'ri-pause-line' : 'ri-play-line'}></i>
        </button>
      </div>

      {/* Tab Navigation */}
      <div className="flex gap-1 bg-gray-700 rounded-lg p-1">
        {(['presets', 'custom', 'advanced'] as const).map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`flex-1 py-2 px-3 rounded text-sm font-medium transition-colors ${
              activeTab === tab
                ? 'bg-purple-600 text-white'
                : 'text-gray-400 hover:text-white hover:bg-gray-600'
            }`}
          >
            {tab.charAt(0).toUpperCase() + tab.slice(1)}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      {activeTab === 'presets' && (
        <div className="space-y-4">
          {/* Plasma Type Selection */}
          <div>
            <label className="text-xs text-gray-400 block mb-2">Plasma Type</label>
            <div className="grid grid-cols-5 gap-2">
              {plasmaTypes.map((type) => (
                <button
                  key={type.id}
                  onClick={() => setSelectedType(type.id)}
                  className={`p-2 rounded-lg text-center transition-all ${
                    selectedType === type.id
                      ? 'bg-purple-600 text-white'
                      : 'bg-gray-700 text-gray-400 hover:bg-gray-600'
                  }`}
                  title={type.description}
                >
                  <i className={`${type.icon} text-xl block mb-1`}></i>
                  <span className="text-xs">{type.name}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Color Palette Selection */}
          <div>
            <label className="text-xs text-gray-400 block mb-2">Color Palette</label>
            <div className="grid grid-cols-2 gap-2">
              {plasmaPalettes.map((palette, index) => (
                <button
                  key={palette.name}
                  onClick={() => handlePaletteSelect(index)}
                  className={`p-2 rounded-lg border-2 transition-all ${
                    selectedPaletteIndex === index && activeTab === 'presets'
                      ? 'border-purple-500 bg-gray-700'
                      : 'border-transparent bg-gray-700 hover:bg-gray-600'
                  }`}
                >
                  <div className="flex gap-0.5 mb-1">
                    {palette.colors.slice(0, 5).map((color, i) => (
                      <div
                        key={i}
                        className="w-4 h-4 rounded-full"
                        style={{ backgroundColor: color }}
                      />
                    ))}
                  </div>
                  <span className="text-xs text-gray-300">{palette.name}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {activeTab === 'custom' && (
        <div className="space-y-4">
          {/* Custom Color Editor */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-xs text-gray-400">Custom Colors</label>
              {customColors.length < 8 && (
                <button
                  onClick={handleAddColor}
                  className="text-xs text-purple-400 hover:text-purple-300"
                >
                  + Add Color
                </button>
              )}
            </div>
            <div className="space-y-2">
              {customColors.map((color, index) => (
                <div
                  key={index}
                  className="flex items-center gap-2 bg-gray-700 rounded-lg p-2"
                >
                  <div
                    className="w-10 h-10 rounded border-2 border-gray-600 cursor-pointer relative"
                    style={{ backgroundColor: color }}
                  >
                    <input
                      type="color"
                      value={color}
                      onChange={(e) => handleColorChange(index, e.target.value)}
                      className="absolute inset-0 opacity-0 cursor-pointer w-full h-full"
                    />
                  </div>
                  <input
                    type="text"
                    value={color}
                    onChange={(e) => handleColorChange(index, e.target.value)}
                    className="flex-1 px-2 py-1 bg-gray-800 border border-gray-600 rounded text-white text-sm font-mono uppercase"
                  />
                  {customColors.length > 2 && (
                    <button
                      onClick={() => handleRemoveColor(index)}
                      className="p-1 text-red-400 hover:text-red-300"
                    >
                      <i className="ri-close-line"></i>
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Quick Color Presets */}
          <div>
            <label className="text-xs text-gray-400 block mb-2">Quick Add Colors</label>
            <div className="flex flex-wrap gap-2">
              {[
                '#FF00FF',
                '#00FFFF',
                '#FF0080',
                '#00FF00',
                '#FFFF00',
                '#FF4500',
                '#9400D3',
                '#0066FF',
              ].map((color) => (
                <button
                  key={color}
                  onClick={() => {
                    if (customColors.length < 8) {
                      handleAddColor();
                      setTimeout(() => handleColorChange(customColors.length - 1, color), 0);
                    }
                  }}
                  className="w-8 h-8 rounded border-2 border-gray-600 hover:scale-110 transition-transform"
                  style={{ backgroundColor: color }}
                />
              ))}
            </div>
          </div>
        </div>
      )}

      {activeTab === 'advanced' && (
        <div className="space-y-4">
          {/* Speed Control */}
          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="text-xs text-gray-400">Animation Speed</label>
              <span className="text-xs text-purple-400">{speed.toFixed(1)}x</span>
            </div>
            <input
              type="range"
              min="0.1"
              max="5"
              step="0.1"
              value={speed}
              onChange={(e) => setSpeed(Number(e.target.value))}
              className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-purple-500"
            />
          </div>

          {/* Complexity Control */}
          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="text-xs text-gray-400">Pattern Complexity</label>
              <span className="text-xs text-purple-400">{complexity.toFixed(4)}</span>
            </div>
            <input
              type="range"
              min="0.002"
              max="0.03"
              step="0.001"
              value={complexity}
              onChange={(e) => setComplexity(Number(e.target.value))}
              className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-purple-500"
            />
            <p className="text-xs text-gray-500 mt-1">
              Higher values create more detailed patterns
            </p>
          </div>

          {/* Scale Control */}
          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="text-xs text-gray-400">Pattern Scale</label>
              <span className="text-xs text-purple-400">{scale}</span>
            </div>
            <input
              type="range"
              min="30"
              max="300"
              step="10"
              value={scale}
              onChange={(e) => setScale(Number(e.target.value))}
              className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-purple-500"
            />
          </div>

          {/* Reset Button */}
          <button
            onClick={() => {
              setSpeed(1);
              setComplexity(0.008);
              setScale(100);
            }}
            className="w-full py-2 bg-gray-700 hover:bg-gray-600 text-gray-300 rounded-lg text-sm transition-colors"
          >
            Reset to Defaults
          </button>
        </div>
      )}

      {/* Apply Button (Mobile-friendly bottom action) */}
      <button
        onClick={handleApply}
        className="w-full py-3 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-500 hover:to-pink-500 text-white rounded-lg font-bold transition-all shadow-lg"
      >
        Apply Plasma Background
      </button>
    </div>
  );
}

