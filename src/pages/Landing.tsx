import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { springs } from '@/lib/springs';
import { cn } from '@/lib/utils';
import { MouseAura } from '@/components/atmosphere/MouseAura';
import { GrainOverlay } from '@/components/atmosphere/GrainOverlay';

gsap.registerPlugin(ScrollTrigger);

export function Landing() {
  const navigate = useNavigate();
  const containerRef = useRef<HTMLDivElement>(null);
  const heroRef = useRef<HTMLDivElement>(null);
  const lettersRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      // Hero letter animation on scroll
      if (lettersRef.current) {
        const letters = lettersRef.current.querySelectorAll('.hero-letter');
        
        gsap.to(letters, {
          scrollTrigger: {
            trigger: heroRef.current,
            start: 'top top',
            end: '+=500',
            scrub: 1,
          },
          y: (i) => (i % 2 === 0 ? -100 : 100),
          x: (i) => (i % 2 === 0 ? -50 : 50),
          rotation: (i) => (i % 2 === 0 ? -15 : 15),
          scale: 1.5,
          opacity: 0,
          stagger: 0.05,
          ease: 'power2.inOut',
        });
      }
    }, containerRef);

    return () => ctx.revert();
  }, []);

  const handleLaunch = () => {
    navigate('/chat');
  };

  return (
    <div ref={containerRef} className="relative bg-[#050505]">
      <MouseAura />
      <GrainOverlay />

      {/* Section I: Hero */}
      <section
        ref={heroRef}
        className="h-screen flex flex-col items-center justify-center relative overflow-hidden"
      >
        {/* MIRA Letters */}
        <div ref={lettersRef} className="relative">
          <div className="flex items-center justify-center">
            {'MIRA'.split('').map((letter, i) => (
              <motion.span
                key={i}
                className={cn(
                  'hero-letter text-[clamp(80px,20vw,200px)] font-black tracking-tighter',
                  'bg-gradient-to-br from-indigo-500 via-purple-500 to-indigo-500',
                  'bg-clip-text text-transparent'
                )}
                style={{
                  backgroundSize: '400% 400%',
                  animation: 'gradientShift 8s ease infinite',
                  fontFamily: 'var(--font-inter-tight)',
                }}
                initial={{ opacity: 0, y: 50 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ ...springs.heavy, delay: i * 0.1 }}
              >
                {letter}
              </motion.span>
            ))}
          </div>
        </div>

        {/* Subtitle */}
        <motion.p
          className="text-xl md:text-2xl text-white/60 mt-6 tracking-wide"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ ...springs.heavy, delay: 0.5 }}
        >
          Intelligence, refined.
        </motion.p>

        {/* CTA */}
        <motion.button
          onClick={handleLaunch}
          className={cn(
            'mt-12 px-8 py-4 rounded-full',
            'border border-white/[0.12]',
            'text-white font-medium',
            'hover:scale-[1.02] hover:border-white/[0.25]',
            'transition-all duration-300'
          )}
          style={{
            background: 'rgba(5, 5, 5, 0.82)',
            backdropFilter: 'blur(40px)',
          }}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ ...springs.heavy, delay: 0.7 }}
          whileTap={{ scale: 0.98 }}
        >
          Enter the Void
        </motion.button>

        {/* Scroll indicator */}
        <motion.div
          className="absolute bottom-8 left-1/2 -translate-x-1/2"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1 }}
        >
          <motion.div
            className="w-6 h-10 rounded-full border-2 border-white/20 flex items-start justify-center p-2"
            animate={{ y: [0, 5, 0] }}
            transition={{ duration: 1.5, repeat: Infinity }}
          >
            <motion.div
              className="w-1 h-2 rounded-full bg-white/40"
              animate={{ y: [0, 8, 0], opacity: [1, 0.3, 1] }}
              transition={{ duration: 1.5, repeat: Infinity }}
            />
          </motion.div>
        </motion.div>
      </section>

      {/* Section II: Chaos vs Clarity */}
      <ChaosClaritySection />

      {/* Section III: Intelligence Engine */}
      <IntelligenceEngineSection />

      {/* Section IV: Materiality Showcase */}
      <MaterialitySection />

      {/* Section V: Final Gate */}
      <FinalGateSection onLaunch={handleLaunch} />

      {/* CSS for gradient animation */}
      <style>{`
        @keyframes gradientShift {
          0%, 100% { background-position: 0% 50%; }
          50% { background-position: 100% 50%; }
        }
      `}</style>
    </div>
  );
}

// Chaos vs Clarity Section
function ChaosClaritySection() {
  const sectionRef = useRef<HTMLDivElement>(null);
  const clarityRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.fromTo(
        clarityRef.current,
        { x: '100%', scale: 0.9, opacity: 0 },
        {
          x: 0,
          scale: 1,
          opacity: 1,
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top center',
            end: 'center center',
            scrub: true,
          },
        }
      );
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      className="h-screen relative overflow-hidden flex items-center"
    >
      {/* Chaos Side */}
      <div className="absolute left-0 top-0 bottom-0 w-1/2 opacity-30">
        <div className="relative w-full h-full">
          {/* Fake UI elements */}
          <div className="absolute top-[10%] left-[10%] w-32 h-8 bg-zinc-700 rounded blur-[2px]" />
          <div className="absolute top-[20%] left-[20%] w-24 h-24 bg-zinc-700 rounded-lg blur-[2px]" />
          <div className="absolute top-[40%] left-[5%] w-40 h-6 bg-zinc-700 rounded blur-[2px]" />
          <div className="absolute top-[60%] left-[15%] w-28 h-28 bg-zinc-700 rounded-full blur-[2px]" />
          <div className="absolute top-[80%] left-[25%] w-36 h-10 bg-zinc-700 rounded-lg blur-[2px]" />
        </div>
      </div>

      {/* Clarity Side */}
      <div
        ref={clarityRef}
        className="absolute right-[10%] top-1/2 -translate-y-1/2"
      >
        <div
          className={cn(
            'p-12 rounded-3xl max-w-md',
            'border border-white/[0.08]'
          )}
          style={{
            background: 'rgba(5, 5, 5, 0.9)',
            backdropFilter: 'blur(40px)',
          }}
        >
          <p className="text-2xl text-white/90 leading-relaxed">
            &ldquo;Intelligence, refined.&rdquo;
          </p>
          <p className="text-white/50 mt-4">
            A precision instrument designed for those who believe that how you
            interact with intelligence matters.
          </p>
        </div>
      </div>
    </section>
  );
}

// Intelligence Engine Section
function IntelligenceEngineSection() {
  return (
    <section
      className="h-screen relative flex flex-col items-center justify-center"
    >
      <h2 className="text-4xl md:text-5xl font-bold text-white mb-16 text-center">
        Your Keys. Your Choice.
      </h2>

      {/* Crystal Container */}
      <div className="flex items-center justify-center gap-16">
        {/* Free Crystal */}
        <Crystal
          name="Free"
          color="white"
          complexity={1}
          description="8 open-source models"
        />

        {/* Pro Crystal */}
        <Crystal
          name="Pro"
          color="indigo"
          complexity={2}
          description="Premium performance"
          size="lg"
        />

        {/* Ultra Crystal */}
        <Crystal
          name="Ultra"
          color="purple"
          complexity={3}
          description="Maximum capability"
        />
      </div>

      {/* Animated lines */}
      <svg
        className="absolute inset-0 w-full h-full pointer-events-none"
        style={{ opacity: 0.3 }}
      >
        <defs>
          <linearGradient id="lineGradient" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#6366F1" stopOpacity="0" />
            <stop offset="50%" stopColor="#6366F1" stopOpacity="1" />
            <stop offset="100%" stopColor="#6366F1" stopOpacity="0" />
          </linearGradient>
        </defs>
        <motion.path
          d="M 50% 100% L 50% 60%"
          stroke="url(#lineGradient)"
          strokeWidth="2"
          fill="none"
          initial={{ pathLength: 0 }}
          whileInView={{ pathLength: 1 }}
          transition={{ duration: 2, ease: 'easeInOut' }}
        />
      </svg>
    </section>
  );
}

interface CrystalProps {
  name: string;
  color: string;
  complexity: number;
  description: string;
  size?: 'md' | 'lg';
}

function Crystal({ name, color, complexity, description, size = 'md' }: CrystalProps) {
  const sizeClasses = {
    md: 'w-24 h-24',
    lg: 'w-32 h-32',
  };

  const colorClasses: Record<string, string> = {
    white: 'bg-white/10 shadow-[0_0_30px_rgba(255,255,255,0.1)]',
    indigo: 'bg-indigo-500/20 shadow-[0_0_40px_rgba(99,102,241,0.3)]',
    purple: 'bg-purple-500/20 shadow-[0_0_50px_rgba(168,85,247,0.4)]',
  };

  return (
    <motion.div
      className="flex flex-col items-center"
      whileHover={{ scale: 1.05 }}
      transition={springs.gentle}
    >
      <div
        className={cn(
          sizeClasses[size],
          'relative rounded-2xl',
          'transform rotate-45',
          colorClasses[color],
          'border border-white/10'
        )}
        style={{
          animation: `crystalFloat ${3 + complexity}s ease-in-out infinite`,
        }}
      >
        {/* Inner glow */}
        <div
          className={cn(
            'absolute inset-2 rounded-xl',
            color === 'white' && 'bg-white/5',
            color === 'indigo' && 'bg-indigo-400/20',
            color === 'purple' && 'bg-purple-400/30'
          )}
        />
      </div>
      <p className="text-white/80 font-medium mt-8">{name}</p>
      <p className="text-white/40 text-sm mt-1">{description}</p>

      <style>{`
        @keyframes crystalFloat {
          0%, 100% { transform: rotate(45deg) translateY(0); }
          50% { transform: rotate(45deg) translateY(-10px); }
        }
      `}</style>
    </motion.div>
  );
}

// Materiality Showcase Section
function MaterialitySection() {
  const [displayText, setDisplayText] = useState('');
  const fullText = 'Designed for the focused mind.';

  useEffect(() => {
    let index = 0;
    let isDeleting = false;

    const type = () => {
      if (!isDeleting) {
        setDisplayText(fullText.slice(0, index + 1));
        index++;
        if (index === fullText.length) {
          setTimeout(() => {
            isDeleting = true;
          }, 2000);
        }
      } else {
        setDisplayText(fullText.slice(0, index - 1));
        index--;
        if (index === 0) {
          isDeleting = false;
        }
      }

      setTimeout(type, isDeleting ? 50 : 100);
    };

    const timer = setTimeout(type, 1000);
    return () => clearTimeout(timer);
  }, []);

  return (
    <section
      className="h-screen relative flex items-center justify-center"
      style={{
        background: 'linear-gradient(to bottom, #050505, #0A0A0A)',
      }}
    >
      {/* Oversized Input Stage */}
      <motion.div
        className={cn(
          'w-[90%] max-w-[800px] p-8 rounded-[32px]',
          'border border-white/[0.08]'
        )}
        style={{
          background: 'rgba(5, 5, 5, 0.9)',
          backdropFilter: 'blur(40px)',
          boxShadow: '0 25px 50px rgba(0,0,0,0.6), 0 0 100px rgba(99,102,241,0.05)',
          transform: 'scale(1.2)',
        }}
        initial={{ opacity: 0, y: 50 }}
        whileInView={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8 }}
      >
        <div className="flex items-center gap-4">
          <div className="flex-1">
            <p className="text-xl text-white/90">
              {displayText}
              <motion.span
                className="inline-block w-0.5 h-6 bg-indigo-400 ml-1"
                animate={{ opacity: [1, 0] }}
                transition={{ duration: 0.5, repeat: Infinity }}
              />
            </p>
          </div>
          <div className="w-12 h-12 rounded-full bg-white/10 flex items-center justify-center">
            <svg
              className="w-5 h-5 text-white/60"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8"
              />
            </svg>
          </div>
        </div>
      </motion.div>
    </section>
  );
}

// Final Gate Section
function FinalGateSection({ onLaunch }: { onLaunch: () => void }) {
  const [isLaunching, setIsLaunching] = useState(false);

  const handleLaunch = () => {
    setIsLaunching(true);
    setTimeout(() => {
      onLaunch();
    }, 600);
  };

  return (
    <section
      className="h-[60vh] relative flex flex-col items-center justify-center"
      style={{ background: '#0A0A0A' }}
    >
      <motion.p
        className="text-2xl md:text-3xl font-semibold text-white/80 tracking-tight mb-12"
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
      >
        The stage is set.
      </motion.p>

      <motion.button
        onClick={handleLaunch}
        className={cn(
          'relative w-[80%] max-w-[500px] py-5 rounded-2xl',
          'border border-white/[0.12]',
          'text-white text-lg font-medium',
          'overflow-hidden'
        )}
        style={{
          background: 'rgba(5, 5, 5, 0.9)',
          backdropFilter: 'blur(40px)',
        }}
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.2 }}
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.98 }}
      >
        {/* Flash animation */}
        <motion.div
          className="absolute inset-0 bg-indigo-500/20"
          initial={{ scale: 0, opacity: 0 }}
          animate={
            isLaunching
              ? { scale: 50, opacity: [0, 1, 0] }
              : { scale: 0, opacity: 0 }
          }
          transition={{ duration: 0.6, ease: 'easeOut' }}
          style={{ borderRadius: '50%', transformOrigin: 'center' }}
        />
        <span className="relative z-10">Launch Mira</span>
      </motion.button>
    </section>
  );
}
