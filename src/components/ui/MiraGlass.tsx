import { forwardRef } from 'react';
import { cn } from '@/lib/utils';

interface MiraGlassProps {
  children: React.ReactNode;
  className?: string;
  style?: React.CSSProperties;
  hover?: boolean;
}

export const MiraGlass = forwardRef<HTMLDivElement, MiraGlassProps>(
  ({ children, className, style, hover = true }, ref) => {
    return (
      <div
        ref={ref}
        className={cn(
          'relative rounded-[24px]',
          'before:absolute before:inset-0 before:rounded-[24px] before:p-[1px]',
          'before:bg-gradient-to-b before:from-white/[0.12] before:to-white/[0.02]',
          'before:-z-10 before:content-[""]',
          hover && 'transition-all duration-300',
          className
        )}
        style={{
          background: 'rgba(5, 5, 5, 0.82)',
          backdropFilter: 'blur(40px) saturate(180%)',
          WebkitBackdropFilter: 'blur(40px) saturate(180%)',
          ...style,
        }}
      >
        <div className="relative z-10 w-full h-full rounded-[23px] overflow-hidden">
          {children}
        </div>
      </div>
    );
  }
);
MiraGlass.displayName = 'MiraGlass';

interface MiraPillProps {
  children: React.ReactNode;
  className?: string;
  style?: React.CSSProperties;
  onClick?: () => void;
}

export const MiraPill = forwardRef<HTMLDivElement, MiraPillProps>(
  ({ children, className, style, onClick }, ref) => {
    return (
      <div
        ref={ref}
        onClick={onClick}
        className={cn(
          'relative rounded-full cursor-pointer',
          'before:absolute before:inset-0 before:rounded-full before:p-[1px]',
          'before:bg-gradient-to-b before:from-white/[0.12] before:to-white/[0.02]',
          'before:-z-10 before:content-[""]',
          'transition-all duration-300 hover:scale-[1.02]',
          className
        )}
        style={{
          background: 'rgba(5, 5, 5, 0.82)',
          backdropFilter: 'blur(40px) saturate(180%)',
          WebkitBackdropFilter: 'blur(40px) saturate(180%)',
          ...style,
        }}
      >
        <div className="relative z-10 w-full h-full rounded-full overflow-hidden flex items-center justify-center">
          {children}
        </div>
      </div>
    );
  }
);
MiraPill.displayName = 'MiraPill';
