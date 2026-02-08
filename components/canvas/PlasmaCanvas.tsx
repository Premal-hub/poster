"use client";

import React, { useRef, useEffect, useCallback, useState } from 'react';
import {
  PlasmaParams,
  PlasmaType,
  drawPlasmaToCanvas,
  clamp,
} from '@/lib/plasma-utils';

interface PlasmaCanvasProps {
  width: number;
  height: number;
  params: PlasmaParams;
  onFrameRendered?: (imageData: ImageData) => void;
  className?: string;
}

export default function PlasmaCanvas({
  width,
  height,
  params,
  onFrameRendered,
  className = '',
}: PlasmaCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animationRef = useRef<number>(0);
  const lastTimeRef = useRef<number>(0);
  const [isAnimating, setIsAnimating] = useState(true);

  const drawFrame = useCallback(
    (time: number) => {
      const canvas = canvasRef.current;
      if (!canvas) return;

      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      // Calculate delta time for smooth animation
      const deltaTime = lastTimeRef.current ? (time - lastTimeRef.current) / 1000 : 0;
      lastTimeRef.current = time;

      // Update time for animation
      const animatedParams: PlasmaParams = {
        ...params,
        time: params.time + deltaTime * params.speed,
      };

      // Draw plasma to canvas
      drawPlasmaToCanvas(ctx, width, height, animatedParams);

      // Callback with rendered frame
      if (onFrameRendered) {
        const imageData = ctx.getImageData(0, 0, width, height);
        onFrameRendered(imageData);
      }

      // Continue animation loop
      if (isAnimating) {
        animationRef.current = requestAnimationFrame(drawFrame);
      }
    },
    [params, width, height, isAnimating, onFrameRendered]
  );

  // Start/stop animation based on isAnimating state
  useEffect(() => {
    if (isAnimating) {
      lastTimeRef.current = 0;
      animationRef.current = requestAnimationFrame(drawFrame);
    } else {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    }

    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, [isAnimating, drawFrame]);

  // Handle parameter changes - restart animation if needed
  useEffect(() => {
    if (!isAnimating) {
      // Draw single frame when paused
      const canvas = canvasRef.current;
      if (canvas) {
        const ctx = canvas.getContext('2d');
        if (ctx) {
          drawPlasmaToCanvas(ctx, width, height, params);
        }
      }
    }
  }, [params, width, height, isAnimating]);

  // Pause animation when component unmounts or becomes invisible
  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.hidden) {
        setIsAnimating(false);
      } else {
        setIsAnimating(true);
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      width={width}
      height={height}
      className={`rounded-lg ${className}`}
      style={{
        width: '100%',
        height: '100%',
        objectFit: 'cover',
      }}
    />
  );
}

/**
 * Static plasma renderer - renders a single frame (no animation)
 */
export function StaticPlasmaCanvas({
  width,
  height,
  params,
  className = '',
}: {
  width: number;
  height: number;
  params: PlasmaParams;
  className?: string;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    drawPlasmaToCanvas(ctx, width, height, params);
  }, [params, width, height]);

  return (
    <canvas
      ref={canvasRef}
      width={width}
      height={height}
      className={`rounded-lg ${className}`}
      style={{
        width: '100%',
        height: '100%',
        objectFit: 'cover',
      }}
    />
  );
}

/**
 * Interactive plasma preview with play/pause controls
 */
interface PlasmaPreviewProps {
  width: number;
  height: number;
  params: PlasmaParams;
  onParamsChange: (params: PlasmaParams) => void;
  className?: string;
}

export function PlasmaPreview({
  width,
  height,
  params,
  onParamsChange,
  className = '',
}: PlasmaPreviewProps) {
  const [isPlaying, setIsPlaying] = useState(true);
  const [previewParams, setPreviewParams] = useState<PlasmaParams>(params);

  const handleFrameRendered = useCallback(
    (imageData: ImageData) => {
      // Can be used for thumbnail capture or effects
    },
    []
  );

  const togglePlayPause = useCallback(() => {
    setIsPlaying((prev) => !prev);
  }, []);

  const handleSpeedChange = useCallback(
    (speed: number) => {
      setPreviewParams((prev) => ({
        ...prev,
        speed: clamp(speed, 0.1, 10),
      }));
    },
    []
  );

  const handleComplexityChange = useCallback(
    (complexity: number) => {
      setPreviewParams((prev) => ({
        ...prev,
        complexity: clamp(complexity, 0.001, 0.05),
      }));
    },
    []
  );

  return (
    <div className={`space-y-3 ${className}`}>
      <PlasmaCanvas
        width={width}
        height={height}
        params={{
          ...previewParams,
          speed: isPlaying ? previewParams.speed : 0,
        }}
        onFrameRendered={handleFrameRendered}
        className="rounded-lg border border-gray-600"
      />

      {/* Controls */}
      <div className="flex items-center gap-2">
        <button
          onClick={togglePlayPause}
          className="p-2 bg-purple-600 hover:bg-purple-500 rounded-lg text-white transition-colors"
        >
          <i className={isPlaying ? 'ri-pause-line' : 'ri-play-line'}></i>
        </button>

        <div className="flex-1">
          <label className="text-xs text-gray-400 block mb-1">Speed</label>
          <input
            type="range"
            min="0.1"
            max="5"
            step="0.1"
            value={previewParams.speed}
            onChange={(e) => handleSpeedChange(Number(e.target.value))}
            className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-purple-500"
          />
        </div>

        <div className="flex-1">
          <label className="text-xs text-gray-400 block mb-1">Complexity</label>
          <input
            type="range"
            min="0.002"
            max="0.02"
            step="0.001"
            value={previewParams.complexity}
            onChange={(e) => handleComplexityChange(Number(e.target.value))}
            className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-purple-500"
          />
        </div>
      </div>

      {/* Apply button */}
      <button
        onClick={() => onParamsChange(previewParams)}
        className="w-full py-2 bg-purple-600 hover:bg-purple-500 text-white rounded-lg font-medium transition-colors"
      >
        Apply Changes
      </button>
    </div>
  );
}

