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
  text?: string;
  shapeType?: string;
  src?: string;
  color?: string;
  fillColor?: string;
}

interface LayerPanelProps {
  elements: any[];
  selectedIndex: number | null;
  onSelect: (index: number) => void;
  onReorder: (fromIndex: number, toIndex: number) => void;
  onToggleVisibility: (index: number) => void;
  onToggleLock: (index: number) => void;
  onDuplicate: (index: number) => void;
  onDelete: (index: number) => void;
  isOpen: boolean;
  onToggle: () => void;
}

export default function LayerPanel({
  elements,
  selectedIndex,
  onSelect,
  onReorder,
  onToggleVisibility,
  onToggleLock,
  onDuplicate,
  onDelete,
  isOpen,
  onToggle,
}: LayerPanelProps) {
  const [draggedIndex, setDraggedIndex] = useState<number | null>(null);
  const [dragOverIndex, setDragOverIndex] = useState<number | null>(null);

  // Get layer icon based on element type
  const getLayerIcon = (element: Element) => {
    switch (element.type) {
      case 'text':
        return 'ri-text';
      case 'shape':
        switch (element.shapeType) {
          case 'rectangle':
            return 'ri-checkbox-blank-line';
          case 'circle':
            return 'ri-checkbox-blank-circle-line';
          case 'triangle':
            return 'ri-triangle-line';
          case 'star':
            return 'ri-star-line';
          case 'heart':
            return 'ri-heart-line';
          case 'arrow':
            return 'ri-arrow-right-line';
          case 'polygon':
            return 'ri-pentagon-line';
          case 'line':
            return 'ri-subtract-line';
          case 'ellipse':
            return 'ri-oval-line';
          default:
            return 'ri-shape-line';
        }
      case 'image':
        return 'ri-image-line';
      case 'drawing':
        return 'ri-pencil-line';
      case 'qrcode':
        return 'ri-qr-code-line';
      default:
        return 'ri-layout-grid-line';
    }
  };

  // Get layer name based on element
  const getLayerName = (element: Element, index: number) => {
    if (element.type === 'text' && element.text) {
      return element.text.length > 15 ? element.text.substring(0, 15) + '...' : element.text;
    }
    if (element.type === 'shape') {
      return (element.shapeType || 'shape').charAt(0).toUpperCase() + (element.shapeType || 'shape').slice(1);
    }
    if (element.type === 'image') {
      return 'Image ' + (index + 1);
    }
    return (element.type || 'Element').charAt(0).toUpperCase() + (element.type || 'element').slice(1) + ' ' + (index + 1);
  };

  // Handle drag start
  const handleDragStart = useCallback((index: number) => {
    setDraggedIndex(index);
  }, []);

  // Handle drag over
  const handleDragOver = useCallback((e: React.DragEvent, index: number) => {
    e.preventDefault();
    if (draggedIndex !== null && draggedIndex !== index) {
      setDragOverIndex(index);
    }
  }, [draggedIndex]);

  // Handle drag leave
  const handleDragLeave = useCallback(() => {
    setDragOverIndex(null);
  }, []);

  // Handle drag end
  const handleDragEnd = useCallback(() => {
    if (draggedIndex !== null && dragOverIndex !== null) {
      onReorder(draggedIndex, dragOverIndex);
    }
    setDraggedIndex(null);
    setDragOverIndex(null);
  }, [draggedIndex, dragOverIndex, onReorder]);

  // Drop indicator position
  const getDropIndicatorStyle = (index: number): React.CSSProperties => {
    if (dragOverIndex === null || draggedIndex === null) return {};
    
    const isAbove = dragOverIndex === index;
    const isBelow = dragOverIndex === index;
    
    return {
      borderTop: draggedIndex !== index && isAbove ? '2px solid #8b5cf6' : 'none',
      marginTop: draggedIndex !== index && isAbove ? '-1px' : 0,
    };
  };

  // Reverse elements for display (top layer first)
  const reversedElements = [...elements].reverse();
  const reversedIndex = selectedIndex !== null ? elements.length - 1 - selectedIndex : null;

  return (
    <div className="rounded-lg overflow-hidden">
      {/* Section Header */}
      <button
        onClick={onToggle}
        className="w-full flex items-center justify-between p-3 bg-gray-800 hover:bg-gray-750 rounded-lg transition-colors"
      >
        <div className="flex items-center gap-3">
          <i className="ri-layers-line text-lg text-purple-400"></i>
          <span className="text-sm font-medium text-white">Layers</span>
          <span className="text-xs bg-purple-500/30 text-purple-300 px-2 py-0.5 rounded-full">
            {elements.length}
          </span>
        </div>
        <i className={`ri-arrow-${isOpen ? 'down' : 'up'}-s-line text-gray-400 transition-transform ${isOpen ? '' : '-rotate-90'}`}></i>
      </button>

      {isOpen && (
        <div className="bg-gray-800/50">
          {/* Layer List */}
          {elements.length === 0 ? (
            <div className="p-4 text-center text-gray-500 text-sm">
              No elements on canvas
            </div>
          ) : (
            <div className="max-h-64 overflow-y-auto scrollbar-thin scrollbar-thumb-gray-700 scrollbar-track-transparent">
              {reversedElements.map((element, reversedIdx) => {
                const originalIdx = elements.length - 1 - reversedIdx;
                const isSelected = originalIdx === selectedIndex;
                const isDragging = draggedIndex === originalIdx;

                return (
                  <div
                    key={element.id}
                    draggable
                    onDragStart={() => handleDragStart(originalIdx)}
                    onDragOver={(e) => handleDragOver(e, originalIdx)}
                    onDragLeave={handleDragLeave}
                    onDragEnd={handleDragEnd}
                    onClick={() => onSelect(originalIdx)}
                    style={getDropIndicatorStyle(originalIdx)}
                    className={`
                      flex items-center gap-2 p-2 border-b border-gray-700/50 cursor-pointer
                      transition-all duration-200
                      ${isSelected ? 'bg-purple-500/20 border-l-2 border-l-purple-500' : 'hover:bg-gray-700/50'}
                      ${isDragging ? 'opacity-50 scale-98' : ''}
                      ${dragOverIndex === originalIdx && draggedIndex !== originalIdx ? 'bg-purple-500/10' : ''}
                    `}
                  >
                    {/* Drag Handle */}
                    <div className="cursor-grab active:cursor-grabbing text-gray-500 hover:text-gray-300">
                      <i className="ri-drag-move-line"></i>
                    </div>

                    {/* Layer Type Icon */}
                    <div className={`w-8 h-8 rounded flex items-center justify-center ${
                      isSelected ? 'bg-purple-500/30' : 'bg-gray-700'
                    }`}>
                      <i className={`${getLayerIcon(element)} ${
                        element.visible === false ? 'text-gray-500' : 'text-white'
                      }`}></i>
                    </div>

                    {/* Layer Name */}
                    <div className="flex-1 min-w-0">
                      <span className={`text-sm truncate block ${
                        element.visible === false ? 'text-gray-500' : 'text-white'
                      }`}>
                        {getLayerName(element, originalIdx)}
                      </span>
                    </div>

                    {/* Layer Actions */}
                    <div className="flex items-center gap-1">
                      {/* Visibility Toggle */}
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          onToggleVisibility(originalIdx);
                        }}
                        className={`w-7 h-7 rounded flex items-center justify-center transition-colors ${
                          element.visible === false
                            ? 'text-gray-500 hover:bg-gray-600'
                            : 'text-gray-300 hover:bg-gray-600'
                        }`}
                        title={element.visible === false ? 'Show' : 'Hide'}
                      >
                        <i className={`${element.visible === false ? 'ri-eye-off-line' : 'ri-eye-line'} text-sm`}></i>
                      </button>

                      {/* Lock Toggle */}
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          onToggleLock(originalIdx);
                        }}
                        className={`w-7 h-7 rounded flex items-center justify-center transition-colors ${
                          element.locked
                            ? 'text-yellow-500 bg-yellow-500/20'
                            : 'text-gray-300 hover:bg-gray-600'
                        }`}
                        title={element.locked ? 'Unlock' : 'Lock'}
                      >
                        <i className={`${element.locked ? 'ri-lock-line' : 'ri-lock-unlock-line'} text-sm`}></i>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Layer Actions Bar */}
          {elements.length > 0 && (
            <div className="p-2 border-t border-gray-700/50 flex gap-2">
              <button
                onClick={() => selectedIndex !== null && onDuplicate(selectedIndex)}
                disabled={selectedIndex === null}
                className="flex-1 py-1.5 px-2 bg-gray-700 hover:bg-gray-600 disabled:opacity-50 disabled:cursor-not-allowed rounded text-xs text-gray-300 flex items-center justify-center gap-1 transition-colors"
              >
                <i className="ri-file-copy-line"></i>
                Duplicate
              </button>
              <button
                onClick={() => selectedIndex !== null && onDelete(selectedIndex)}
                disabled={selectedIndex === null}
                className="flex-1 py-1.5 px-2 bg-gray-700 hover:bg-red-500/30 disabled:opacity-50 disabled:cursor-not-allowed rounded text-xs text-gray-300 hover:text-red-400 flex items-center justify-center gap-1 transition-colors"
              >
                <i className="ri-delete-bin-line"></i>
                Delete
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

