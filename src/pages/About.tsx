import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft } from '@phosphor-icons/react';
import { springs } from '@/lib/springs';
import { cn } from '@/lib/utils';
import { MouseAura } from '@/components/atmosphere/MouseAura';
import { GrainOverlay } from '@/components/atmosphere/GrainOverlay';

export function About() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-[#050505] text-white relative">
      <MouseAura />
      <GrainOverlay />

      {/* Watermark */}
      <div
        className="fixed top-[30vh] left-1/2 -translate-x-1/2 pointer-events-none select-none"
        style={{ opacity: 0.08 }}
      >
        <span
          className="text-[20vw] font-black tracking-tighter"
          style={{ fontFamily: 'var(--font-inter-tight)' }}
        >
          MIRA
        </span>
      </div>

      {/* Header */}
      <motion.header
        className="fixed top-0 left-0 right-0 z-40 px-6 py-4"
        style={{
          background: 'rgba(5, 5, 5, 0.8)',
          backdropFilter: 'blur(20px)',
        }}
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={springs.heavy}
      >
        <div className="max-w-[720px] mx-auto">
          <motion.button
            onClick={() => navigate('/chat')}
            className="flex items-center gap-2 text-white/60 hover:text-white transition-colors"
            whileTap={{ scale: 0.95 }}
          >
            <ArrowLeft weight="bold" className="w-5 h-5" />
            <span className="text-sm">Back to Chat</span>
          </motion.button>
        </div>
      </motion.header>

      {/* Content */}
      <main className="pt-24 pb-24 px-6 relative z-10">
        <div className="max-w-[720px] mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={springs.heavy}
          >
            <h1
              className="text-4xl md:text-5xl font-bold mb-12 tracking-tight"
              style={{ fontFamily: 'var(--font-inter-tight)' }}
            >
              The Origin
            </h1>

            <div className="space-y-8 text-lg leading-relaxed text-white/80">
              <p>
                Mira is not another chatbot wrapper. It is a lens — a precision
                instrument designed for those who believe that how you interact with
                intelligence matters as much as the intelligence itself.
              </p>

              <p>
                We built Mira on a simple principle: your keys, your models, your
                data. No accounts. No tracking. No compromise. Every conversation
                lives on your machine and nowhere else.
              </p>

              <p>
                The interface is the experience. Every pixel, every animation, every
                shadow exists because we believe that tools should inspire the people
                who use them.
              </p>
            </div>

            {/* SVG Signature */}
            <motion.div
              className="my-16 flex justify-center"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.5 }}
            >
              <svg
                width="200"
                height="60"
                viewBox="0 0 200 60"
                fill="none"
                className="text-indigo-400"
              >
                <motion.path
                  d="M10 50 Q 50 10, 100 30 T 190 20"
                  stroke="currentColor"
                  strokeWidth="2"
                  fill="none"
                  initial={{ pathLength: 0 }}
                  animate={{ pathLength: 1 }}
                  transition={{ duration: 2, delay: 0.8 }}
                />
              </svg>
            </motion.div>

            {/* Tech Stack */}
            <div className="mt-16">
              <p className="text-sm text-white/40 uppercase tracking-wider mb-4">
                Built with
              </p>
              <div className="flex flex-wrap gap-3">
                {['React', 'TypeScript', 'Tailwind CSS', 'OpenRouter', 'Framer Motion', 'Vite'].map(
                  (tech) => (
                    <span
                      key={tech}
                      className={cn(
                        'px-4 py-2 rounded-full text-sm',
                        'bg-white/[0.05] border border-white/[0.08]',
                        'text-white/70'
                      )}
                    >
                      {tech}
                    </span>
                  )
                )}
              </div>
            </div>
          </motion.div>
        </div>
      </main>
    </div>
  );
}
