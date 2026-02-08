"use client";

interface GridOverlayProps {
  visible: boolean;
  gridSize: number;
  canvasWidth: number;
  canvasHeight: number;
  zoom: number;
}

export default function GridOverlay({
  visible,
  gridSize,
  canvasWidth,
  canvasHeight,
  zoom,
}: GridOverlayProps) {
  if (!visible) return null;

  // Calculate grid display size based on zoom
  const displayGridSize = gridSize * zoom;

  return (
    <div
      className="absolute inset-0 pointer-events-none z-0"
      style={{
        width: '100%',
        height: '100%',
        backgroundImage: `
          linear-gradient(to right, rgba(139, 92, 246, 0.15) 1px, transparent 1px),
          linear-gradient(to bottom, rgba(139, 92, 246, 0.15) 1px, transparent 1px)
        `,
        backgroundSize: `${displayGridSize}px ${displayGridSize}px`,
        backgroundPosition: 'center',
      }}
    >
      {/* Center lines */}
      <div
        className="absolute"
        style={{
          left: '50%',
          top: 0,
          bottom: 0,
          width: '1px',
          backgroundColor: 'rgba(139, 92, 246, 0.3)',
          transform: 'translateX(-50%)',
        }}
      />
      <div
        className="absolute"
        style={{
          top: '50%',
          left: 0,
          right: 0,
          height: '1px',
          backgroundColor: 'rgba(139, 92, 246, 0.3)',
          transform: 'translateY(-50%)',
        }}
      />
    </div>
  );
}

