"use client";

interface Element {
  id: number;
  type: string;
  x: number;
  y: number;
  width: number;
  height: number;
  rotation: number;
  opacity?: number;
}

interface AlignmentToolbarProps {
  elements: Element[];
  selectedIndices: number[];
  canvasSize: { width: number; height: number };
  onUpdateElement: (index: number, property: string, value: any) => void;
  isOpen: boolean;
  onToggle: () => void;
}

export default function AlignmentToolbar({
  elements,
  selectedIndices,
  canvasSize,
  onUpdateElement,
  isOpen,
  onToggle,
}: AlignmentToolbarProps) {
  const selectedElements = selectedIndices.map(idx => elements[idx]).filter(Boolean);
  
  // Calculate bounding box of selected elements
  const getBoundingBox = () => {
    if (selectedElements.length === 0) return null;
    
    let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
    
    selectedElements.forEach(el => {
      minX = Math.min(minX, el.x);
      minY = Math.min(minY, el.y);
      maxX = Math.max(maxX, el.x + el.width);
      maxY = Math.max(maxY, el.y + el.height);
    });
    
    return {
      minX,
      minY,
      maxX,
      maxY,
      width: maxX - minX,
      height: maxY - minY,
      centerX: (minX + maxX) / 2,
      centerY: (minY + maxY) / 2
    };
  };

  const bbox = getBoundingBox();

  // Alignment functions
  const alignLeft = () => {
    if (!bbox) return;
    const left = bbox.minX;
    selectedIndices.forEach(idx => {
      onUpdateElement(idx, 'x', left);
    });
  };

  const alignCenter = () => {
    if (!bbox) return;
    const center = bbox.centerX;
    selectedIndices.forEach(idx => {
      onUpdateElement(idx, 'x', center - elements[idx].width / 2);
    });
  };

  const alignRight = () => {
    if (!bbox) return;
    const right = bbox.maxX;
    selectedIndices.forEach(idx => {
      onUpdateElement(idx, 'x', right - elements[idx].width);
    });
  };

  const alignTop = () => {
    if (!bbox) return;
    const top = bbox.minY;
    selectedIndices.forEach(idx => {
      onUpdateElement(idx, 'y', top);
    });
  };

  const alignMiddle = () => {
    if (!bbox) return;
    const middle = bbox.centerY;
    selectedIndices.forEach(idx => {
      onUpdateElement(idx, 'y', middle - elements[idx].height / 2);
    });
  };

  const alignBottom = () => {
    if (!bbox) return;
    const bottom = bbox.maxY;
    selectedIndices.forEach(idx => {
      onUpdateElement(idx, 'y', bottom - elements[idx].height);
    });
  };

  const alignToCanvasCenter = () => {
    const centerX = canvasSize.width / 2;
    const centerY = canvasSize.height / 2;
    selectedIndices.forEach(idx => {
      onUpdateElement(idx, 'x', centerX - elements[idx].width / 2);
      onUpdateElement(idx, 'y', centerY - elements[idx].height / 2);
    });
  };

  const distributeHorizontal = () => {
    if (selectedElements.length < 3) return;
    
    const sorted = [...selectedElements].sort((a, b) => a.x - b.x);
    const totalWidth = sorted[sorted.length - 1].x + sorted[sorted.length - 1].width - sorted[0].x;
    const gap = totalWidth / (sorted.length - 1);
    
    selectedIndices.forEach((idx, i) => {
      if (i === 0) {
        onUpdateElement(idx, 'x', elements[idx].x);
      } else if (i === sorted.length - 1) {
        onUpdateElement(idx, 'x', sorted[0].x + (sorted.length - 1) * gap - elements[idx].width + sorted[0].width);
      } else {
        onUpdateElement(idx, 'x', sorted[0].x + i * gap);
      }
    });
  };

  const distributeVertical = () => {
    if (selectedElements.length < 3) return;
    
    const sorted = [...selectedElements].sort((a, b) => a.y - b.y);
    const totalHeight = sorted[sorted.length - 1].y + sorted[sorted.length - 1].height - sorted[0].y;
    const gap = totalHeight / (sorted.length - 1);
    
    selectedIndices.forEach((idx, i) => {
      if (i === 0) {
        onUpdateElement(idx, 'y', elements[idx].y);
      } else if (i === sorted.length - 1) {
        onUpdateElement(idx, 'y', sorted[0].y + (sorted.length - 1) * gap - elements[idx].height + sorted[0].height);
      } else {
        onUpdateElement(idx, 'y', sorted[0].y + i * gap);
      }
    });
  };

  // Bring to front/back
  const bringToFront = () => {
    const maxOrder = Math.max(...elements.map((el, i) => selectedIndices.includes(i) ? i : -1));
    const nonSelected = elements.filter((_, i) => !selectedIndices.includes(i));
    const selected = selectedElements;
    const newOrder = [...nonSelected, ...selected];
    newOrder.forEach((el, newIdx) => {
      const oldIdx = elements.findIndex(e => e.id === el.id);
      if (oldIdx !== newIdx) {
        onUpdateElement(oldIdx, 'layerOrder', newIdx);
      }
    });
  };

  const sendToBack = () => {
    const selected = selectedElements;
    const nonSelected = elements.filter((_, i) => !selectedIndices.includes(i));
    const newOrder = [...selected, ...nonSelected];
    newOrder.forEach((el, newIdx) => {
      const oldIdx = elements.findIndex(e => e.id === el.id);
      if (oldIdx !== newIdx) {
        onUpdateElement(oldIdx, 'layerOrder', newIdx);
      }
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
          <i className="ri-layout-align-top-line text-lg text-purple-400"></i>
          <span className="text-sm font-medium text-white">Alignment</span>
        </div>
        <i className={`ri-arrow-${isOpen ? 'down' : 'up'}-s-line text-gray-400 transition-transform ${isOpen ? '' : '-rotate-90'}`}></i>
      </button>

      {isOpen && (
        <div className="bg-gray-800/50 p-3 space-y-4">
          {selectedIndices.length === 0 ? (
            <div className="text-center text-gray-500 text-sm py-4">
              Select elements to align
            </div>
          ) : selectedIndices.length === 1 ? (
            <div className="text-center text-gray-500 text-sm py-4">
              Select multiple elements to align
            </div>
          ) : (
            <>
              {/* Alignment Controls */}
              <div className="space-y-2">
                <label className="text-xs text-gray-400 block">Align</label>
                <div className="grid grid-cols-3 gap-1">
                  <button
                    onClick={alignLeft}
                    className="p-2 bg-gray-700 hover:bg-gray-600 rounded text-gray-300 flex items-center justify-center transition-colors"
                    title="Align Left"
                  >
                    <i className="ri-align-left"></i>
                  </button>
                  <button
                    onClick={alignCenter}
                    className="p-2 bg-gray-700 hover:bg-gray-600 rounded text-gray-300 flex items-center justify-center transition-colors"
                    title="Align Center"
                  >
                    <i className="ri-align-center"></i>
                  </button>
                  <button
                    onClick={alignRight}
                    className="p-2 bg-gray-700 hover:bg-gray-600 rounded text-gray-300 flex items-center justify-center transition-colors"
                    title="Align Right"
                  >
                    <i className="ri-align-right"></i>
                  </button>
                  <button
                    onClick={alignTop}
                    className="p-2 bg-gray-700 hover:bg-gray-600 rounded text-gray-300 flex items-center justify-center transition-colors"
                    title="Align Top"
                  >
                    <i className="ri-align-top"></i>
                  </button>
                  <button
                    onClick={alignMiddle}
                    className="p-2 bg-gray-700 hover:bg-gray-600 rounded text-gray-300 flex items-center justify-center transition-colors"
                    title="Align Middle"
                  >
                    <i className="ri-align-middle"></i>
                  </button>
                  <button
                    onClick={alignBottom}
                    className="p-2 bg-gray-700 hover:bg-gray-600 rounded text-gray-300 flex items-center justify-center transition-colors"
                    title="Align Bottom"
                  >
                    <i className="ri-align-bottom"></i>
                  </button>
                </div>
              </div>

              {/* Distribution Controls */}
              <div className="space-y-2">
                <label className="text-xs text-gray-400 block">Distribute</label>
                <div className="grid grid-cols-2 gap-1">
                  <button
                    onClick={distributeHorizontal}
                    disabled={selectedElements.length < 3}
                    className="p-2 bg-gray-700 hover:bg-gray-600 disabled:opacity-50 disabled:cursor-not-allowed rounded text-gray-300 flex items-center justify-center gap-1 transition-colors text-xs"
                    title="Distribute Horizontally"
                  >
                    <i className="ri-distribute-horizontal"></i>
                    Horizontal
                  </button>
                  <button
                    onClick={distributeVertical}
                    disabled={selectedElements.length < 3}
                    className="p-2 bg-gray-700 hover:bg-gray-600 disabled:opacity-50 disabled:cursor-not-allowed rounded text-gray-300 flex items-center justify-center gap-1 transition-colors text-xs"
                    title="Distribute Vertically"
                  >
                    <i className="ri-distribute-vertical"></i>
                    Vertical
                  </button>
                </div>
              </div>

              {/* Canvas Center */}
              <button
                onClick={alignToCanvasCenter}
                className="w-full py-2 bg-gray-700 hover:bg-gray-600 rounded text-gray-300 flex items-center justify-center gap-2 transition-colors text-sm"
              >
                <i className="ri-focus-3-line"></i>
                Align to Canvas Center
              </button>

              {/* Layer Order */}
              <div className="space-y-2">
                <label className="text-xs text-gray-400 block">Layer Order</label>
                <div className="grid grid-cols-2 gap-1">
                  <button
                    onClick={bringToFront}
                    className="p-2 bg-gray-700 hover:bg-gray-600 rounded text-gray-300 flex items-center justify-center gap-1 transition-colors text-xs"
                    title="Bring to Front"
                  >
                    <i className="ri-stack-line"></i>
                    Front
                  </button>
                  <button
                    onClick={sendToBack}
                    className="p-2 bg-gray-700 hover:bg-gray-600 rounded text-gray-300 flex items-center justify-center gap-1 transition-colors text-xs"
                    title="Send to Back"
                  >
                    <i className="ri-download-2-line"></i>
                    Back
                  </button>
                </div>
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
}

