"use client";

import { useMemo } from 'react';

interface SmartGuidesProps {
  visible: boolean;
  canvasWidth: number;
  canvasHeight: number;
  zoom: number;
  selectedElement: {
    x: number;
    y: number;
    width: number;
    height: number;
    centerX: number;
    centerY: number;
    left: number;
    right: number;
    top: number;
    bottom: number;
  } | null;
  allElements: Array<{
    x: number;
    y: number;
    width: number;
    height: number;
  }>;
}

interface GuideLine {
  type: 'horizontal' | 'vertical';
  position: number;
  color: string;
}

export default function SmartGuides({
  visible,
  canvasWidth,
  canvasHeight,
  zoom,
  selectedElement,
  allElements,
}: SmartGuidesProps) {
  const guideLines: GuideLine[] = useMemo(() => {
    if (!visible || !selectedElement) return [];

    const guides: GuideLine[] = [];
    const threshold = 10 * zoom; // Detection threshold in display pixels

    const selLeft = selectedElement.left;
    const selRight = selectedElement.right;
    const selTop = selectedElement.top;
    const selBottom = selectedElement.bottom;
    const selCenterX = selectedElement.centerX;
    const selCenterY = selectedElement.centerY;

    // Check each element for alignment
    allElements.forEach((el, index) => {
      if (el === selectedElement) return; // Skip self

      const elLeft = el.x;
      const elRight = el.x + el.width;
      const elTop = el.y;
      const elBottom = el.y + el.height;
      const elCenterX = el.x + el.width / 2;
      const elCenterY = el.y + el.height / 2;

      // Left edge alignment
      if (Math.abs(selLeft - elLeft) < threshold) {
        guides.push({
          type: 'vertical',
          position: elLeft * zoom,
          color: '#8B5CF6', // Purple
        });
      }

      // Center alignment
      if (Math.abs(selCenterX - elCenterX) < threshold) {
        guides.push({
          type: 'vertical',
          position: elCenterX * zoom,
          color: '#F59E0B', // Amber
        });
      }

      // Right edge alignment
      if (Math.abs(selRight - elRight) < threshold) {
        guides.push({
          type: 'vertical',
          position: elRight * zoom,
          color: '#8B5CF6',
        });
      }

      // Top edge alignment
      if (Math.abs(selTop - elTop) < threshold) {
        guides.push({
          type: 'horizontal',
          position: elTop * zoom,
          color: '#8B5CF6',
        });
      }

      // Center alignment Y
      if (Math.abs(selCenterY - elCenterY) < threshold) {
        guides.push({
          type: 'horizontal',
          position: elCenterY * zoom,
          color: '#F59E0B',
        });
      }

      // Bottom edge alignment
      if (Math.abs(selBottom - elBottom) < threshold) {
        guides.push({
          type: 'horizontal',
          position: elBottom * zoom,
          color: '#8B5CF6',
        });
      }
    });

    // Also check canvas boundaries
    // Left edge
    if (selLeft < threshold) {
      guides.push({
        type: 'vertical',
        position: 0,
        color: '#10B981', // Green
      });
    }

    // Right edge
    if (canvasWidth - selRight < threshold) {
      guides.push({
        type: 'vertical',
        position: canvasWidth * zoom,
        color: '#10B981',
      });
    }

    // Top edge
    if (selTop < threshold) {
      guides.push({
        type: 'horizontal',
        position: 0,
        color: '#10B981',
      });
    }

    // Bottom edge
    if (canvasHeight - selBottom < threshold) {
      guides.push({
        type: 'horizontal',
        position: canvasHeight * zoom,
        color: '#10B981',
      });
    }

    // Center of canvas
    if (Math.abs(selCenterX - canvasWidth / 2) < threshold) {
      guides.push({
        type: 'vertical',
        position: (canvasWidth / 2) * zoom,
        color: '#EF4444', // Red
      });
    }

    if (Math.abs(selCenterY - canvasHeight / 2) < threshold) {
      guides.push({
        type: 'horizontal',
        position: (canvasHeight / 2) * zoom,
        color: '#EF4444',
      });
    }

    return guides;
  }, [visible, selectedElement, allElements, canvasWidth, canvasHeight, zoom]);

  if (!visible || guideLines.length === 0) return null;

  return (
    <div className="absolute inset-0 pointer-events-none z-50">
      {/* Horizontal guides */}
      {guideLines
        .filter((g) => g.type === 'horizontal')
        .map((guide, index) => (
          <div
            key={`h-${index}`}
            className="absolute left-0 right-0 h-px"
            style={{
              top: `${guide.position}px`,
              backgroundColor: guide.color,
              boxShadow: `0 0 4px ${guide.color}`,
            }}
          >
            {/* Guide label */}
            <div
              className="absolute left-2 px-1.5 py-0.5 text-[10px] text-white rounded"
              style={{
                backgroundColor: guide.color,
                top: '-8px',
              }}
            >
              {Math.round(guide.position / zoom)}px
            </div>
          </div>
        ))}

      {/* Vertical guides */}
      {guideLines
        .filter((g) => g.type === 'vertical')
        .map((guide, index) => (
          <div
            key={`v-${index}`}
            className="absolute top-0 bottom-0 w-px"
            style={{
              left: `${guide.position}px`,
              backgroundColor: guide.color,
              boxShadow: `0 0 4px ${guide.color}`,
            }}
          >
            {/* Guide label */}
            <div
              className="absolute top-2 px-1.5 py-0.5 text-[10px] text-white rounded"
              style={{
                backgroundColor: guide.color,
                left: '-8px',
              }}
            >
              {Math.round(guide.position / zoom)}px
            </div>
          </div>
        ))}
    </div>
  );
}

