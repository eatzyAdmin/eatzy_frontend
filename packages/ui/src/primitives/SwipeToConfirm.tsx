'use client';

import { useEffect, useRef, useState } from 'react';
import { ChevronsRight } from 'lucide-react';
import { colors } from '../tokens/colors';
import styles from './SwipeToConfirm.module.css';

type SwipeType = "primary" | "success" | "warning" | "danger" | "info" | "pink" | "withdrawal" | "deposit" | "unlock" | "update" | "add";

function isTouchEvent(e: React.MouseEvent | React.TouchEvent): e is React.TouchEvent {
  return (e as React.TouchEvent).touches !== undefined;
}

export function SwipeToConfirm({
  onComplete,
  text = "Quẹt để xác nhận",
  disabled = false,
  isLoading = false,
  className,
  type = "primary",
}: {
  onComplete?: () => void;
  text?: string;
  disabled?: boolean;
  isLoading?: boolean;
  className?: string;
  type?: SwipeType;
}) {
  const [isDragging, setIsDragging] = useState(false);
  const [dragPosition, setDragPosition] = useState(0);
  const [isComplete, setIsComplete] = useState(false);
  const [hasCompleted, setHasCompleted] = useState(false);
  const sliderRef = useRef<HTMLDivElement | null>(null);
  const knobRef = useRef<HTMLDivElement | null>(null);
  const initialPos = useRef<number | null>(null);
  const wasLoading = useRef(isLoading);
  const [sliderWidth, setSliderWidth] = useState(0);

  useEffect(() => {
    if (sliderRef.current) setSliderWidth(sliderRef.current.offsetWidth);
    const onResize = () => {
      if (sliderRef.current) setSliderWidth(sliderRef.current.offsetWidth);
    };
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  useEffect(() => {
    if (disabled && !isLoading && !isComplete) reset();
  }, [disabled, isLoading, isComplete]);

  useEffect(() => {
    // A settled request must allow the next step, or a retry after failure.
    if (wasLoading.current && !isLoading) {
      setIsDragging(false);
      initialPos.current = null;
      reset();
    }
    wasLoading.current = isLoading;
  }, [isLoading]);

  const startDrag = (e: React.MouseEvent | React.TouchEvent) => {
    if (disabled || isComplete || isLoading) return;
    const pos = isTouchEvent(e) ? e.touches[0]?.clientX ?? 0 : (e as React.MouseEvent).clientX;
    initialPos.current = pos;
    setIsDragging(true);
  };

  const onDrag = (e: React.MouseEvent | React.TouchEvent) => {
    if (!isDragging || disabled || isComplete || isLoading) return;
    e.preventDefault();
    const pos = isTouchEvent(e) ? e.touches[0]?.clientX ?? 0 : (e as React.MouseEvent).clientX;
    const knobWidth = knobRef.current ? knobRef.current.offsetWidth : 50;
    const maxDrag = sliderWidth - knobWidth - 8;
    const dragDistance = pos - (initialPos.current ?? pos);
    const newPos = Math.max(0, Math.min(dragDistance, maxDrag));
    setDragPosition(newPos);
    if (newPos >= maxDrag * 0.95 && !hasCompleted) {
      setIsComplete(true);
      setHasCompleted(true);
      setDragPosition(maxDrag);
      setIsDragging(false);
      onComplete && onComplete();
    }
  };

  const endDrag = () => {
    if (!isDragging || isComplete || isLoading) return;
    setIsDragging(false);
    if (!isComplete) {
      reset();
    }
  };

  const reset = () => {
    setDragPosition(0);
    setIsComplete(false);
    setHasCompleted(false);
  };

  const percent = isLoading ? 100 : Math.min(
    100,
    (dragPosition / (sliderWidth - (knobRef.current?.offsetWidth || 50) - 8)) * 100
  );

  const theme = (() => {
    switch (type) {
      case "success":
      case "primary":
        return { start: colors.primary, end: colors.primary };
      case "warning":
        return { start: colors.warning, end: colors.warning };
      case "danger":
        return { start: "#ef4444", end: "#dc2626" };
      case "info":
        return { start: "#3B82F6", end: "#60A5FA" };
      case "pink":
        return { start: "#db2777", end: "#ec4899" };
      case "unlock":
      case "update":
      case "add":
      case "withdrawal":
        return { start: "#3B82F6", end: "#60A5FA" };
      case "deposit":
        return { start: "#3B82F6", end: "#60A5FA" };
      default:
        return { start: colors.primary, end: colors.secondary || colors.primary };
    }
  })();

  return (
    <div
      ref={sliderRef}
      className={`relative flex items-center rounded-full h-14 w-full max-w-80 select-none overflow-hidden ${className || ""} ${!isLoading ? "shadow-md" : ""} ${disabled && !isLoading ? "grayscale opacity-80" : ""
        }`}
      style={{
        background: isLoading
          ? `linear-gradient(to right, #6b7280, #4b5563)`
          : disabled
            ? '#d1d5db'
            : `linear-gradient(to right, ${theme.start} ${percent}%, ${theme.end} ${percent}%)`,
      }}
    >
      {/* Shimmering overlay effect */}
      {!disabled && !isLoading && (
        <div className={`absolute inset-0 z-0 ${styles.shimmerOverlay}`} />
      )}

      {/* Touch/click capture area */}
      <div
        className="absolute inset-0 z-10"
        onMouseDown={startDrag}
        onTouchStart={startDrag}
        onMouseMove={onDrag}
        onTouchMove={onDrag}
        onMouseUp={endDrag}
        onTouchEnd={endDrag}
        onMouseLeave={endDrag}
      />

      {/* Slider Knob with shimmering effect */}
      {!isLoading && (
        <div
          ref={knobRef}
          className="absolute left-0 top-1/2 -translate-y-1/2 p-1.5 z-20 pointer-events-none"
          style={{
            transform: `translate(${dragPosition}px, -50%)`,
            transition: isDragging ? "none" : "transform 0.3s ease-out",
          }}
        >
          <div className="bg-white rounded-full h-11 w-11 flex items-center justify-center shadow-md overflow-hidden">
            <div className={!disabled ? styles.shimmerContainer : ""}>
              <ChevronsRight size={28} className={`text-neutral-700 ${!disabled ? styles.shimmerIcon : ""}`} strokeWidth={2.5} />
            </div>
          </div>
        </div>
      )}

      {/* Text with shimmering effect */}
      <span className={`flex-grow flex items-center justify-center gap-2 text-white text-lg font-semibold transition-all ${isLoading ? 'px-0' : 'pl-10 pr-4'} ${disabled ? 'text-gray-500' : ''}`}>
        {isLoading && <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />}
        {text}
      </span>
    </div>
  );
}

export default SwipeToConfirm;
