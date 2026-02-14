import { useState, useEffect, useRef } from 'react';

interface MousePosition {
  x: number;
  y: number;
}

interface SpringMousePosition {
  x: number;
  y: number;
  targetX: number;
  targetY: number;
}

export function useMousePosition(): MousePosition {
  const [position, setPosition] = useState<MousePosition>({ x: 0, y: 0 });

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      setPosition({ x: e.clientX, y: e.clientY });
    };

    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, []);

  return position;
}

export function useSpringMousePosition(
  stiffness: number = 0.07,
): MousePosition {
  const positionRef = useRef<SpringMousePosition>({
    x: 0,
    y: 0,
    targetX: 0,
    targetY: 0,
  });
  const rafRef = useRef<number | null>(null);
  const [, forceUpdate] = useState({});

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      positionRef.current.targetX = e.clientX;
      positionRef.current.targetY = e.clientY;
    };

    window.addEventListener('mousemove', handleMouseMove);

    const animate = () => {
      const pos = positionRef.current;
      
      // Spring physics
      const dx = pos.targetX - pos.x;
      const dy = pos.targetY - pos.y;
      
      pos.x += dx * stiffness;
      pos.y += dy * stiffness;

      forceUpdate({});
      rafRef.current = requestAnimationFrame(animate);
    };

    rafRef.current = requestAnimationFrame(animate);

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      if (rafRef.current) {
        cancelAnimationFrame(rafRef.current);
      }
    };
  }, [stiffness]);

  return {
    x: positionRef.current.x,
    y: positionRef.current.y,
  };
}
