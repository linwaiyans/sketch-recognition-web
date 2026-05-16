"use client";

import { useCallback, useEffect, useRef } from "react";

interface Props {
  /** Maximum display width in CSS px. Canvas is square, fluid below this. */
  maxSize?: number;
  /** Stroke width in CSS px. */
  strokeWidth?: number;
  /** Stroke color. */
  inkColor?: string;
  onDraw?: (canvas: HTMLCanvasElement) => void;
  /** Increment from a parent to force a clear. */
  clearSignal?: number;
}

export default function SketchCanvas({
  maxSize = 640,
  strokeWidth = 8,
  inkColor = "#1a1a1a",
  onDraw,
  clearSignal = 0,
}: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const drawing = useRef(false);
  const lastPos = useRef({ x: 0, y: 0 });
  const lastInfer = useRef(0);

  const setupCanvas = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    if (rect.width === 0) return;

    const dpr = window.devicePixelRatio || 1;
    canvas.width = Math.round(rect.width * dpr);
    canvas.height = Math.round(rect.height * dpr);

    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.scale(dpr, dpr);

    // Pure white fill — preprocessing depends on near-white background.
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, rect.width, rect.height);

    ctx.strokeStyle = inkColor;
    ctx.lineWidth = strokeWidth;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
  }, [strokeWidth, inkColor]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const observer = new ResizeObserver(setupCanvas);
    observer.observe(canvas);
    return () => observer.disconnect();
  }, [setupCanvas]);

  useEffect(() => {
    if (clearSignal > 0) setupCanvas();
  }, [clearSignal, setupCanvas]);

  const getPos = (e: React.PointerEvent) => {
    const r = canvasRef.current!.getBoundingClientRect();
    return { x: e.clientX - r.left, y: e.clientY - r.top };
  };

  const start = (e: React.PointerEvent) => {
    e.preventDefault();
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      /* not all pointer types support capture */
    }
    drawing.current = true;
    lastPos.current = getPos(e);

    const ctx = canvasRef.current!.getContext("2d")!;
    ctx.beginPath();
    ctx.arc(
      lastPos.current.x,
      lastPos.current.y,
      strokeWidth / 2.3,
      0,
      Math.PI * 2,
    );
    ctx.fillStyle = inkColor;
    ctx.fill();
  };

  const move = (e: React.PointerEvent) => {
    if (!drawing.current) return;
    e.preventDefault();
    const canvas = canvasRef.current!;
    const ctx = canvas.getContext("2d")!;
    const p = getPos(e);
    ctx.beginPath();
    ctx.moveTo(lastPos.current.x, lastPos.current.y);
    ctx.lineTo(p.x, p.y);
    ctx.stroke();
    lastPos.current = p;

    const now = performance.now();
    if (now - lastInfer.current > 100) {
      lastInfer.current = now;
      onDraw?.(canvas);
    }
  };

  const end = (e: React.PointerEvent) => {
    if (!drawing.current) return;
    drawing.current = false;
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {
      /* pointer may already be released */
    }
    if (canvasRef.current) onDraw?.(canvasRef.current);
  };

  return (
    <div
      className="canvas-paper-frame"
      style={{
        width: "100%",
        maxWidth: `${maxSize}px`,
        aspectRatio: "1 / 1",
      }}
    >
      <canvas
        ref={canvasRef}
        onPointerDown={start}
        onPointerMove={move}
        onPointerUp={end}
        onPointerCancel={end}
        onPointerLeave={end}
        className="block brush-cursor"
        style={{
          width: "100%",
          height: "100%",
          touchAction: "none",
          borderRadius: "calc(1.5rem - 3px)",
        }}
      />
    </div>
  );
}
