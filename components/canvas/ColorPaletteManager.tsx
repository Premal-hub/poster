"use client";

import { useState, useEffect, useCallback } from 'react';

interface ColorPaletteManagerProps {
  selectedColor: string;
  onSelectColor: (color: string) => void;
  isOpen: boolean;
  onToggle: () => void;
}

interface SavedPalette {
  id: string;
  name: string;
  colors: string[];
  createdAt: number;
}

const presetPalettes = [
  {
    name: 'Sunset',
    colors: ['#FF6B6B', '#FFE66D', '#FF8E53', '#FF6B6B', '#4ECDC4', '#45B7D1']
  },
  {
    name: 'Ocean',
    colors: ['#006994', '#00A8CC', '#4ECDC4', '#45B7D1', '#96CEB4', '#C7F464']
  },
  {
    name: 'Forest',
    colors: ['#2D5016', '#4A7C23', '#7CB342', '#9CCC65', '#C5E1A5', '#E8F5E9']
  },
  {
    name: 'Berry',
    colors: ['#8E24AA', '#AB47BC', '#BA68C8', '#CE93D8', '#F3E5F5', '#E1BEE7']
  },
  {
    name: 'Neon',
    colors: ['#FF00FF', '#00FFFF', '#FF0080', '#8000FF', '#FFFF00', '#00FF00']
  },
  {
    name: 'Pastel',
    colors: ['#FFB6C1', '#87CEEB', '#DDA0DD', '#F0E68C', '#98D8C8', '#FFB6C1']
  },
  {
    name: 'Vintage',
    colors: ['#D4A574', '#C19A6B', '#8B7355', '#6B4423', '#4A3728', '#2C1810']
  },
  {
    name: 'Festival India',
    colors: ['#FF6B6B', '#FF9933', '#FFE66D', '#FF5722', '#E91E63', '#9C27B0']
  },
];

const colorHarmonies = {
  analogous: (hex: string) => {
    const rgb = hexToRgb(hex);
    if (!rgb) return [hex, hex, hex, hex, hex, hex];
    const [r, g, b] = [rgb.r, rgb.g, rgb.b];
    return [
      hex,
      `hsl(${(rgbToHsl(r, g, b).h + 30) % 360}, 70%, 60%)`,
      `hsl(${(rgbToHsl(r, g, b).h + 60) % 360}, 70%, 60%)`,
      hex,
      `hsl(${(rgbToHsl(r, g, b).h - 30 + 360) % 360}, 70%, 60%)`,
      `hsl(${(rgbToHsl(r, g, b).h - 60 + 360) % 360}, 70%, 60%)`,
    ];
  },
  complementary: (hex: string) => {
    const rgb = hexToRgb(hex);
    if (!rgb) return [hex, hex, hex, hex, hex, hex];
    const hsl = rgbToHsl(rgb.r, rgb.g, rgb.b);
    return [
      hex,
      `hsl(${(hsl.h + 180) % 360}, ${hsl.s}%, ${hsl.l}%)`,
      `hsl(${(hsl.h + 180) % 360}, ${hsl.s * 0.7}%, ${hsl.l * 0.8}%)`,
      hex,
      `hsl(${hsl.h}, ${hsl.s * 0.5}%, ${hsl.l * 0.9}%)`,
      `hsl(${(hsl.h + 180) % 360}, ${hsl.s * 0.3}%, ${hsl.l * 1.1}%)`,
    ];
  },
  triadic: (hex: string) => {
    const rgb = hexToRgb(hex);
    if (!rgb) return [hex, hex, hex, hex, hex, hex];
    const hsl = rgbToHsl(rgb.r, rgb.g, rgb.b);
    return [
      hex,
      `hsl(${(hsl.h + 120) % 360}, ${hsl.s}%, ${hsl.l}%)`,
      `hsl(${(hsl.h + 240) % 360}, ${hsl.s}%, ${hsl.l}%)`,
      hex,
      `hsl(${(hsl.h + 120) % 360}, ${hsl.s * 0.7}%, ${hsl.l * 0.8}%)`,
      `hsl(${(hsl.h + 240) % 360}, ${hsl.s * 0.7}%, ${hsl.l * 0.8}%)`,
    ];
  },
  monochromatic: (hex: string) => {
    const rgb = hexToRgb(hex);
    if (!rgb) return [hex, hex, hex, hex, hex, hex];
    const hsl = rgbToHsl(rgb.r, rgb.g, rgb.b);
    return [
      `hsl(${hsl.h}, ${hsl.s}%, ${Math.max(hsl.l - 40, 10)}%)`,
      `hsl(${hsl.h}, ${hsl.s}%, ${Math.max(hsl.l - 20, 20)}%)`,
      hex,
      `hsl(${hsl.h}, ${hsl.s}%, ${Math.min(hsl.l + 20, 90)}%)`,
      `hsl(${hsl.h}, ${hsl.s}%, ${Math.min(hsl.l + 40, 95)}%)`,
      `hsl(${hsl.h}, ${Math.max(hsl.s - 20, 10)}%, ${Math.min(hsl.l + 30, 97)}%)`,
    ];
  },
};

// Helper functions
function hexToRgb(hex: string) {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  return result ? {
    r: parseInt(result[1], 16),
    g: parseInt(result[2], 16),
    b: parseInt(result[3], 16)
  } : null;
}

function rgbToHsl(r: number, g: number, b: number) {
  r /= 255;
  g /= 255;
  b /= 255;
  const max = Math.max(r, g, b), min = Math.min(r, g, b);
  let h = 0, s = 0, l = (max + min) / 2;

  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case r: h = (g - b) / d + (g < b ? 6 : 0); break;
      case g: h = (b - r) / d + 2; break;
      case b: h = (r - g) / d + 4; break;
    }
    h /= 6;
  }

  return { h: Math.round(h * 360), s: Math.round(s * 100), l: Math.round(l * 100) };
}

export default function ColorPaletteManager({
  selectedColor,
  onSelectColor,
  isOpen,
  onToggle,
}: ColorPaletteManagerProps) {
  const [savedPalettes, setSavedPalettes] = useState<SavedPalette[]>([]);
  const [recentColors, setRecentColors] = useState<string[]>([]);
  const [harmonyType, setHarmonyType] = useState<'analogous' | 'complementary' | 'triadic' | 'monochromatic'>('analogous');
  const [activeTab, setActiveTab] = useState<'palettes' | 'recent' | 'harmony'>('palettes');
  const [newPaletteName, setNewPaletteName] = useState('');
  const [showSaveDialog, setShowSaveDialog] = useState(false);

  // Load saved data from localStorage
  useEffect(() => {
    const saved = localStorage.getItem('colorPalettes');
    const recent = localStorage.getItem('recentColors');
    if (saved) {
      setSavedPalettes(JSON.parse(saved));
    }
    if (recent) {
      setRecentColors(JSON.parse(recent));
    }
  }, []);

  // Add color to recent
  const addToRecent = useCallback((color: string) => {
    setRecentColors(prev => {
      const filtered = prev.filter(c => c.toLowerCase() !== color.toLowerCase());
      const updated = [color, ...filtered].slice(0, 20);
      localStorage.setItem('recentColors', JSON.stringify(updated));
      return updated;
    });
  }, []);

  // Handle color selection
  const handleSelectColor = (color: string) => {
    onSelectColor(color);
    addToRecent(color);
  };

  // Save current palette
  const handleSavePalette = () => {
    if (!newPaletteName.trim()) return;
    const newPalette: SavedPalette = {
      id: Date.now().toString(),
      name: newPaletteName,
      colors: recentColors.slice(0, 6),
      createdAt: Date.now(),
    };
    const updated = [...savedPalettes, newPalette];
    setSavedPalettes(updated);
    localStorage.setItem('colorPalettes', JSON.stringify(updated));
    setNewPaletteName('');
    setShowSaveDialog(false);
  };

  // Delete palette
  const handleDeletePalette = (id: string) => {
    const updated = savedPalettes.filter(p => p.id !== id);
    setSavedPalettes(updated);
    localStorage.setItem('colorPalettes', JSON.stringify(updated));
  };

  // Get harmony colors
  const harmonyColors = colorHarmonies[harmonyType](selectedColor);

  // Preset colors
  const presetColors = [
    '#000000', '#FFFFFF', '#FF6B6B', '#4ECDC4', '#45B7D1',
    '#96CEB4', '#FFEAA7', '#DDA0DD', '#98D8C8', '#F7DC6F',
    '#E74C3C', '#3498DB', '#2ECC71', '#9B59B6', '#34495E',
    '#1ABC9C', '#E67E22', '#BDC3C7', '#95A5A6', '#7F8C8D',
    '#F39C12', '#D35400', '#C0392B', '#8E44AD', '#2C3E50',
  ];

  return (
    <div className="rounded-lg overflow-hidden">
      {/* Section Header */}
      <button
        onClick={onToggle}
        className="w-full flex items-center justify-between p-3 bg-gray-800 hover:bg-gray-750 rounded-lg transition-colors"
      >
        <div className="flex items-center gap-3">
          <i className="ri-palette-line text-lg text-purple-400"></i>
          <span className="text-sm font-medium text-white">Color Palette</span>
        </div>
        <i className={`ri-arrow-${isOpen ? 'down' : 'up'}-s-line text-gray-400 transition-transform ${isOpen ? '' : '-rotate-90'}`}></i>
      </button>

      {isOpen && (
        <div className="bg-gray-800/50 p-3 space-y-4">
          {/* Tabs */}
          <div className="flex bg-gray-700 rounded-lg p-1">
            {(['palettes', 'recent', 'harmony'] as const).map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`flex-1 py-2 px-3 rounded text-xs font-medium transition-colors ${
                  activeTab === tab
                    ? 'bg-purple-500 text-white'
                    : 'text-gray-400 hover:text-gray-300'
                }`}
              >
                {tab === 'palettes' && <><i className="ri-booklet-line mr-1"></i>Palettes</>}
                {tab === 'recent' && <><i className="ri-history-line mr-1"></i>Recent</>}
                {tab === 'harmony' && <><i className="ri-contrast-drop-2-line mr-1"></i>Harmony</>}
              </button>
            ))}
          </div>

          {/* Tab Content */}
          <div className="space-y-4">
            {/* Palettes Tab */}
            {activeTab === 'palettes' && (
              <>
                {/* Preset Palettes */}
                <div className="space-y-2">
                  <label className="text-xs text-gray-400">Preset Palettes</label>
                  <div className="grid grid-cols-2 gap-2">
                    {presetPalettes.map((palette) => (
                      <button
                        key={palette.name}
                        onClick={() => palette.colors.forEach(c => addToRecent(c))}
                        className="p-2 bg-gray-700 hover:bg-gray-600 rounded-lg transition-colors"
                      >
                        <div className="flex h-6 rounded overflow-hidden mb-1">
                          {palette.colors.slice(0, 6).map((color, i) => (
                            <div
                              key={i}
                              className="flex-1"
                              style={{ backgroundColor: color }}
                            />
                          ))}
                        </div>
                        <span className="text-xs text-gray-300">{palette.name}</span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Saved Palettes */}
                {savedPalettes.length > 0 && (
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <label className="text-xs text-gray-400">My Palettes</label>
                      <button
                        onClick={() => setShowSaveDialog(true)}
                        className="text-xs text-purple-400 hover:text-purple-300"
                      >
                        <i className="ri-add-line mr-1"></i>Save Current
                      </button>
                    </div>
                    <div className="space-y-2">
                      {savedPalettes.map((palette) => (
                        <div
                          key={palette.id}
                          className="flex items-center gap-2 p-2 bg-gray-700 rounded-lg group"
                        >
                          <div className="flex flex-1 h-8 rounded overflow-hidden">
                            {palette.colors.map((color, i) => (
                              <button
                                key={i}
                                onClick={() => handleSelectColor(color)}
                                className="flex-1 transition-transform hover:scale-110"
                                style={{ backgroundColor: color }}
                              />
                            ))}
                          </div>
                          <div className="flex items-center gap-1">
                            <span className="text-xs text-gray-300">{palette.name}</span>
                            <button
                              onClick={() => handleDeletePalette(palette.id)}
                              className="opacity-0 group-hover:opacity-100 p-1 text-gray-400 hover:text-red-400 transition-all"
                            >
                              <i className="ri-delete-bin-line text-sm"></i>
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Save Dialog */}
                {showSaveDialog && (
                  <div className="bg-gray-700 rounded-lg p-3 space-y-2">
                    <input
                      type="text"
                      value={newPaletteName}
                      onChange={(e) => setNewPaletteName(e.target.value)}
                      placeholder="Palette name..."
                      className="w-full px-3 py-2 bg-gray-600 border border-gray-500 rounded-lg text-white text-sm"
                    />
                    <div className="flex gap-2">
                      <button
                        onClick={() => setShowSaveDialog(false)}
                        className="flex-1 py-2 bg-gray-600 hover:bg-gray-500 rounded-lg text-gray-300 text-sm"
                      >
                        Cancel
                      </button>
                      <button
                        onClick={handleSavePalette}
                        disabled={!newPaletteName.trim()}
                        className="flex-1 py-2 bg-purple-600 hover:bg-purple-500 disabled:opacity-50 rounded-lg text-white text-sm"
                      >
                        Save
                      </button>
                    </div>
                  </div>
                )}
              </>
            )}

            {/* Recent Tab */}
            {activeTab === 'recent' && (
              <div className="space-y-2">
                <label className="text-xs text-gray-400">Recent Colors</label>
                {recentColors.length > 0 ? (
                  <div className="grid grid-cols-5 gap-2">
                    {recentColors.map((color, index) => (
                      <button
                        key={index}
                        onClick={() => handleSelectColor(color)}
                        className={`aspect-square rounded-lg border-2 transition-all hover:scale-105 ${
                          selectedColor.toLowerCase() === color.toLowerCase()
                            ? 'border-purple-500 scale-110'
                            : 'border-gray-600 hover:border-gray-500'
                        }`}
                        style={{ backgroundColor: color }}
                        title={color}
                      />
                    ))}
                  </div>
                ) : (
                  <div className="text-center text-gray-500 py-8">
                    <i className="ri-paint-brush-line text-3xl mb-2"></i>
                    <p className="text-sm">No recent colors</p>
                    <p className="text-xs">Colors you select will appear here</p>
                  </div>
                )}
              </div>
            )}

            {/* Harmony Tab */}
            {activeTab === 'harmony' && (
              <>
                {/* Harmony Type Selector */}
                <div className="space-y-2">
                  <label className="text-xs text-gray-400">Color Harmony</label>
                  <div className="grid grid-cols-2 gap-2">
                    {[
                      { value: 'analogous', label: 'Analogous', icon: 'ri-contrast-drop-2-line' },
                      { value: 'complementary', label: 'Complementary', icon: 'ri-contrast-line' },
                      { value: 'triadic', label: 'Triadic', icon: 'ri-triangle-line' },
                      { value: 'monochromatic', label: 'Monochromatic', icon: 'ri-square-line' },
                    ].map((harmony) => (
                      <button
                        key={harmony.value}
                        onClick={() => setHarmonyType(harmony.value as any)}
                        className={`p-2 rounded-lg border-2 transition-all ${
                          harmonyType === harmony.value
                            ? 'border-purple-500 bg-purple-500/20'
                            : 'border-gray-600 bg-gray-700 hover:border-gray-500'
                        }`}
                      >
                        <i className={`${harmony.icon} text-lg mb-1 ${
                          harmonyType === harmony.value ? 'text-purple-400' : 'text-gray-400'
                        }`}></i>
                        <span className={`text-xs block ${
                          harmonyType === harmony.value ? 'text-purple-300' : 'text-gray-400'
                        }`}>{harmony.label}</span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Base Color */}
                <div className="space-y-2">
                  <label className="text-xs text-gray-400">Base Color</label>
                  <div className="flex items-center gap-2">
                    <div
                      className="w-10 h-10 rounded-lg border-2 border-gray-600"
                      style={{ backgroundColor: selectedColor }}
                    />
                    <input
                      type="color"
                      value={selectedColor}
                      onChange={(e) => handleSelectColor(e.target.value)}
                      className="w-10 h-10 rounded-lg border border-gray-600 cursor-pointer opacity-0 absolute"
                    />
                    <input
                      type="text"
                      value={selectedColor}
                      onChange={(e) => handleSelectColor(e.target.value)}
                      className="flex-1 px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white text-sm uppercase"
                    />
                  </div>
                </div>

                {/* Generated Colors */}
                <div className="space-y-2">
                  <label className="text-xs text-gray-400">Generated Colors</label>
                  <div className="grid grid-cols-6 gap-2">
                    {harmonyColors.map((color, index) => (
                      <button
                        key={index}
                        onClick={() => handleSelectColor(color)}
                        className={`aspect-square rounded-lg border-2 transition-all hover:scale-105 ${
                          selectedColor.toLowerCase() === color.toLowerCase()
                            ? 'border-purple-500 scale-110'
                            : 'border-gray-600 hover:border-gray-500'
                        }`}
                        style={{ backgroundColor: color }}
                        title={color}
                      />
                    ))}
                  </div>
                </div>
              </>
            )}

            {/* Preset Colors (Always Visible) */}
            <div className="space-y-2">
              <label className="text-xs text-gray-400">Quick Colors</label>
              <div className="grid grid-cols-5 gap-2">
                {presetColors.map((color) => (
                  <button
                    key={color}
                    onClick={() => handleSelectColor(color)}
                    className={`aspect-square rounded-lg border-2 transition-all hover:scale-105 ${
                      selectedColor.toLowerCase() === color.toLowerCase()
                        ? 'border-purple-500 scale-110'
                        : 'border-gray-600 hover:border-gray-500'
                    }`}
                    style={{ backgroundColor: color }}
                  />
                ))}
              </div>
            </div>

            {/* Current Color Display */}
            <div className="flex items-center gap-3 p-3 bg-gray-700 rounded-lg">
              <div
                className="w-12 h-12 rounded-lg border-2 border-gray-600 shadow-inner"
                style={{ backgroundColor: selectedColor }}
              />
              <div className="flex-1">
                <div className="text-sm text-white uppercase">{selectedColor}</div>
                <div className="text-xs text-gray-400">Selected color</div>
              </div>
              <button
                onClick={() => navigator.clipboard.writeText(selectedColor)}
                className="p-2 bg-gray-600 hover:bg-gray-500 rounded-lg text-gray-300 transition-colors"
                title="Copy color"
              >
                <i className="ri-file-copy-line"></i>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

