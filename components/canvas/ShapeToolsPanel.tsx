"use client";

import { useState } from 'react';

interface ShapeCategory {
  id: string;
  name: string;
  icon: string;
  shapes: ShapeItem[];
}

interface ShapeItem {
  id: string;
  name: string;
  icon: string;
  preview?: string;
}

const shapeCategories: ShapeCategory[] = [
  {
    id: 'basic',
    name: 'Basic',
    icon: 'ri-shape-line',
    shapes: [
      { id: 'rectangle', name: 'Rectangle', icon: 'ri-checkbox-blank-line' },
      { id: 'circle', name: 'Circle', icon: 'ri-checkbox-blank-circle-line' },
      { id: 'triangle', name: 'Triangle', icon: 'ri-triangle-line' },
      { id: 'ellipse', name: 'Ellipse', icon: 'ri-oval-line' },
      { id: 'line', name: 'Line', icon: 'ri-subtract-line' },
    ],
  },
  {
    id: 'stars',
    name: 'Stars',
    icon: 'ri-star-line',
    shapes: [
      { id: 'star-5', name: '5-Point Star', icon: 'ri-star-line' },
      { id: 'star-6', name: '6-Point Star', icon: 'ri-star-line' },
      { id: 'star-8', name: '8-Point Star', icon: 'ri-star-line' },
      { id: 'star-12', name: '12-Point Star', icon: 'ri-star-line' },
      { id: 'burst', name: 'Burst', icon: 'ri-star-s-fill' },
    ],
  },
  {
    id: 'polygons',
    name: 'Polygons',
    icon: 'ri-polygon-line',
    shapes: [
      { id: 'pentagon', name: 'Pentagon', icon: 'ri-pentagon-line' },
      { id: 'hexagon', name: 'Hexagon', icon: 'ri-hexagon-line' },
      { id: 'octagon', name: 'Octagon', icon: 'ri-octagon-line' },
      { id: 'diamond', name: 'Diamond', icon: 'ri-diamond-line' },
    ],
  },
  {
    id: 'arrows',
    name: 'Arrows',
    icon: 'ri-arrow-right-line',
    shapes: [
      { id: 'arrow-right', name: 'Right Arrow', icon: 'ri-arrow-right-line' },
      { id: 'arrow-left', name: 'Left Arrow', icon: 'ri-arrow-left-line' },
      { id: 'arrow-up', name: 'Up Arrow', icon: 'ri-arrow-up-line' },
      { id: 'arrow-down', name: 'Down Arrow', icon: 'ri-arrow-down-line' },
      { id: 'chevron-right', name: 'Chevron', icon: 'ri-arrow-right-s-line' },
    ],
  },
  {
    id: 'callouts',
    name: 'Callouts',
    icon: 'ri-chat-1-line',
    shapes: [
      { id: 'speech-bubble', name: 'Speech Bubble', icon: 'ri-chat-1-line' },
      { id: 'thought-bubble', name: 'Thought Bubble', icon: 'ri-chat-3-line' },
      { id: 'callout-rect', name: 'Rect Callout', icon: 'ri-dv-line' },
      { id: 'callout-oval', name: 'Oval Callout', icon: 'ri-chat-forward-line' },
    ],
  },
  {
    id: 'flowchart',
    name: 'Flowchart',
    icon: 'ri-flow-chart',
    shapes: [
      { id: 'flowchart-process', name: 'Process', icon: 'ri-layout-grid-line' },
      { id: 'flowchart-decision', name: 'Decision', icon: 'ri-checkbox-indeterminate-line' },
      { id: 'flowchart-input', name: 'Input/Output', icon: 'ri-database-2-line' },
      { id: 'flowchart-storage', name: 'Storage', icon: 'ri-inbox-line' },
      { id: 'flowchart-terminator', name: 'Terminator', icon: 'ri-stop-circle-line' },
    ],
  },
  {
    id: 'celebration',
    name: 'Celebration',
    icon: 'ri-celebration-line',
    shapes: [
      { id: 'heart', name: 'Heart', icon: 'ri-heart-line' },
      { id: 'balloon', name: 'Balloon', icon: 'ri-balloon-line' },
      { id: 'gift', name: 'Gift', icon: 'ri-gift-line' },
      { id: 'ribbon', name: 'Ribbon', icon: 'ri-ribbon-line' },
      { id: 'confetti', name: 'Confetti', icon: 'ri-sparkling-line' },
    ],
  },
];

interface ShapeToolsPanelProps {
  onSelectShape: (shape: { type: string; style?: string; category: string }) => void;
  onOpenCustomPolygon: () => void;
  isOpen: boolean;
  onToggle: () => void;
}

export default function ShapeToolsPanel({
  onSelectShape,
  onOpenCustomPolygon,
  isOpen,
  onToggle,
}: ShapeToolsPanelProps) {
  const [activeCategory, setActiveCategory] = useState(shapeCategories[0].id);
  const [selectedShape, setSelectedShape] = useState<string | null>(null);

  const currentCategory = shapeCategories.find(c => c.id === activeCategory) || shapeCategories[0];

  const handleSelectShape = (shape: ShapeItem) => {
    setSelectedShape(shape.id);
    let type = shape.id;
    let style = '';

    // Determine type and style based on shape ID
    if (shape.id.includes('star')) {
      const points = shape.id.split('-')[1];
      type = 'star';
      style = `${points}-point`;
    } else if (shape.id.includes('arrow')) {
      type = 'arrow';
      style = shape.id.replace('arrow-', '');
    } else if (shape.id.includes('callout')) {
      type = 'callout';
      style = shape.id.replace('callout-', '');
    } else if (shape.id.includes('flowchart')) {
      type = 'flowchart';
      style = shape.id.replace('flowchart-', '');
    }

    onSelectShape({ type, style, category: activeCategory });
  };

  return (
    <div className="rounded-lg overflow-hidden">
      {/* Section Header */}
      <button
        onClick={onToggle}
        className="w-full flex items-center justify-between p-3 bg-gray-800 hover:bg-gray-750 rounded-lg transition-colors"
      >
        <div className="flex items-center gap-3">
          <i className="ri-shape-line text-lg text-purple-400"></i>
          <span className="text-sm font-medium text-white">Shapes</span>
        </div>
        <i className={`ri-arrow-${isOpen ? 'down' : 'up'}-s-line text-gray-400 transition-transform ${isOpen ? '' : '-rotate-90'}`}></i>
      </button>

      {isOpen && (
        <div className="bg-gray-800/50 space-y-4">
          {/* Category Tabs */}
          <div className="flex overflow-x-auto p-2 gap-1 scrollbar-thin scrollbar-thumb-gray-700">
            {shapeCategories.map((category) => (
              <button
                key={category.id}
                onClick={() => setActiveCategory(category.id)}
                className={`flex-shrink-0 px-3 py-2 rounded-lg transition-colors ${
                  activeCategory === category.id
                    ? 'bg-purple-500/20 text-purple-300'
                    : 'bg-gray-700/50 text-gray-400 hover:bg-gray-700'
                }`}
              >
                <i className={`${category.icon} text-sm mr-1`}></i>
                <span className="text-xs">{category.name}</span>
              </button>
            ))}
          </div>

          {/* Shape Grid */}
          <div className="p-2">
            <div className="grid grid-cols-5 gap-2">
              {currentCategory.shapes.map((shape) => (
                <button
                  key={shape.id}
                  onClick={() => handleSelectShape(shape)}
                  className={`flex flex-col items-center p-3 rounded-xl transition-all ${
                    selectedShape === shape.id
                      ? 'bg-purple-500/30 border-2 border-purple-500'
                      : 'bg-gray-700 hover:bg-gray-600 border-2 border-transparent'
                  }`}
                  title={shape.name}
                >
                  <i className={`${shape.icon} text-2xl mb-1 ${
                    selectedShape === shape.id ? 'text-purple-400' : 'text-gray-300'
                  }`}></i>
                  <span className={`text-[10px] truncate w-full text-center ${
                    selectedShape === shape.id ? 'text-purple-300' : 'text-gray-400'
                  }`}>{shape.name}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Custom Shape Button */}
          <div className="p-2 pt-0">
            <button
              onClick={onOpenCustomPolygon}
              className="w-full p-3 bg-gradient-to-r from-purple-600/20 to-pink-600/20 hover:from-purple-600/30 hover:to-pink-600/30 border border-purple-500/30 rounded-xl transition-all flex items-center justify-center gap-2"
            >
              <i className="ri-edit-line text-purple-400"></i>
              <span className="text-sm text-purple-300">Custom Polygon</span>
            </button>
          </div>

          {/* Quick Actions */}
          <div className="p-2 pt-0 grid grid-cols-2 gap-2">
            <button
              onClick={() => {
                // Add recently used shapes logic
              }}
              className="p-2 bg-gray-700 hover:bg-gray-600 rounded-lg text-xs text-gray-300 flex items-center justify-center gap-1 transition-colors"
            >
              <i className="ri-time-line"></i>
              Recent
            </button>
            <button
              className="p-2 bg-gray-700 hover:bg-gray-600 rounded-lg text-xs text-gray-300 flex items-center justify-center gap-1 transition-colors"
            >
              <i className="ri-star-s-line"></i>
              Favorites
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

