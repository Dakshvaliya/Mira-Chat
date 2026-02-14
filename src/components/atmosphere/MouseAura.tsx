import { useEffect, useRef } from 'react';
import { useSettingsStore } from '@/stores/settingsStore';
import { getModelById } from '@/lib/models';

interface MouseAuraProps {
  settingsSlower?: boolean;
}

export function MouseAura({ settingsSlower = false }: MouseAuraProps) {
  const positionRef = useRef({ x: 0, y: 0, targetX: 0, targetY: 0 });
  const rafRef = useRef<number | null>(null);
  const divRef = useRef<HTMLDivElement>(null);
  
  const { mouseAuraEnabled, selectedModel, apiKeyValid } = useSettingsStore();

  useEffect(() => {
    if (!mouseAuraEnabled) return;

    const stiffness = settingsSlower ? 0.03 : 0.07;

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

      if (divRef.current) {
        divRef.current.style.transform = `translate(${pos.x - 300}px, ${pos.y - 300}px)`;
      }

      rafRef.current = requestAnimationFrame(animate);
    };

    rafRef.current = requestAnimationFrame(animate);

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      if (rafRef.current) {
        cancelAnimationFrame(rafRef.current);
      }
    };
  }, [mouseAuraEnabled, settingsSlower]);

  if (!mouseAuraEnabled) return null;

  // Determine aura color based on state
  const model = getModelById(selectedModel);
  const isPaid = model?.tier === 'paid';
  
  let auraColor: string;
  let opacity: number;
  
  if (!apiKeyValid) {
    auraColor = '255, 255, 255';
    opacity = 0.03;
  } else if (isPaid) {
    auraColor = '99, 102, 241'; // Indigo
    opacity = 0.10;
  } else {
    auraColor = '255, 255, 255';
    opacity = 0.05;
  }

  return (
    <div
      ref={divRef}
      className="fixed pointer-events-none z-0"
      style={{
        width: '600px',
        height: '600px',
        borderRadius: '50%',
        background: `radial-gradient(circle, rgba(${auraColor}, ${opacity}) 0%, transparent 70%)`,
        transform: 'translate(-300px, -300px)',
        willChange: 'transform',
      }}
    />
  );
}
