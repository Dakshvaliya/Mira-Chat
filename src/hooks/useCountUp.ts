import { useState, useEffect, useRef, useCallback } from 'react';

interface UseCountUpOptions {
  duration?: number;
  easing?: (t: number) => number;
}

// Cubic deceleration easing: 1 - (1-t)^3
const defaultEasing = (t: number): number => {
  return 1 - Math.pow(1 - t, 3);
};

export function useCountUp(
  target: number,
  trigger: boolean = true,
  options: UseCountUpOptions = {}
): number {
  const { duration = 600, easing = defaultEasing } = options;
  const [displayValue, setDisplayValue] = useState(0);
  const animationRef = useRef<number | null>(null);
  const startTimeRef = useRef<number | null>(null);
  const startValueRef = useRef(0);

  const animate = useCallback(
    (timestamp: number) => {
      if (!startTimeRef.current) {
        startTimeRef.current = timestamp;
      }

      const elapsed = timestamp - startTimeRef.current;
      const progress = Math.min(elapsed / duration, 1);
      const easedProgress = easing(progress);
      
      const currentValue = startValueRef.current + (target - startValueRef.current) * easedProgress;
      setDisplayValue(currentValue);

      if (progress < 1) {
        animationRef.current = requestAnimationFrame(animate);
      } else {
        setDisplayValue(target);
      }
    },
    [target, duration, easing]
  );

  useEffect(() => {
    if (trigger) {
      startTimeRef.current = null;
      startValueRef.current = 0;
      animationRef.current = requestAnimationFrame(animate);
    }

    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, [trigger, animate]);

  return displayValue;
}

export function useAnimatedNumber(
  value: number,
  isActive: boolean = true,
  duration: number = 600
): string {
  const animatedValue = useCountUp(value, isActive, { duration });
  
  // Format based on magnitude
  if (value < 1000) {
    return Math.round(animatedValue).toString();
  } else if (value < 1000000) {
    return `${(animatedValue / 1000).toFixed(1)}k`;
  } else {
    return `${(animatedValue / 1000000).toFixed(2)}M`;
  }
}
