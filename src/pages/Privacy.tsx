import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft } from '@phosphor-icons/react';
import { springs } from '@/lib/springs';
import { cn } from '@/lib/utils';
import { MouseAura } from '@/components/atmosphere/MouseAura';
import { GrainOverlay } from '@/components/atmosphere/GrainOverlay';

export function Privacy() {
  const navigate = useNavigate();
  const [scrollProgress, setScrollProgress] = useState(0);
  const contentRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleScroll = () => {
      if (contentRef.current) {
        const { scrollTop, scrollHeight, clientHeight } = contentRef.current;
        const progress = scrollTop / (scrollHeight - clientHeight);
        setScrollProgress(progress);
      }
    };

    const content = contentRef.current;
    if (content) {
      content.addEventListener('scroll', handleScroll);
      return () => content.removeEventListener('scroll', handleScroll);
    }
  }, []);

  const sections = [
    { id: 'tracking', title: 'No Tracking' },
    { id: 'cookies', title: 'Cookies' },
    { id: 'storage', title: 'Local Storage' },
    { id: 'thirdparty', title: 'Third Parties' },
  ];

  return (
    <div className="h-screen bg-[#050505] text-white flex">
      <MouseAura />
      <GrainOverlay />

      {/* Progress Navigator */}
      <div className="fixed left-8 top-1/2 -translate-y-1/2 z-30 hidden md:block">
        <div className="relative h-[60vh] w-0.5 bg-white/10 rounded-full">
          <motion.div
            className="absolute top-0 left-0 w-full bg-indigo-500 rounded-full"
            style={{ height: `${scrollProgress * 100}%` }}
          />
          {sections.map((section, i) => (
            <button
              key={section.id}
              onClick={() => {
                const el = document.getElementById(section.id);
                el?.scrollIntoView({ behavior: 'smooth' });
              }}
              className={cn(
                'absolute left-1/2 -translate-x-1/2 w-3 h-3 rounded-full transition-colors',
                scrollProgress >= i / sections.length
                  ? 'bg-indigo-500'
                  : 'bg-white/20'
              )}
              style={{ top: `${(i / (sections.length - 1)) * 100}%` }}
              title={section.title}
            />
          ))}
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col">
        {/* Header */}
        <motion.header
          className="px-6 py-4 border-b border-white/[0.08]"
          style={{
            background: 'rgba(5, 5, 5, 0.8)',
            backdropFilter: 'blur(20px)',
          }}
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={springs.heavy}
        >
          <div className="max-w-[640px] mx-auto flex items-center justify-between">
            <motion.button
              onClick={() => navigate('/chat')}
              className="flex items-center gap-2 text-white/60 hover:text-white transition-colors"
              whileTap={{ scale: 0.95 }}
            >
              <ArrowLeft weight="bold" className="w-5 h-5" />
              <span className="text-sm">Back</span>
            </motion.button>
            <h1 className="text-xl font-semibold">Privacy Policy</h1>
            <div className="w-16" />
          </div>
        </motion.header>

        {/* Scrollable Content */}
        <div
          ref={contentRef}
          className="flex-1 overflow-y-auto px-6 py-8"
          style={{ lineHeight: 2 }}
        >
          <div className="max-w-[640px] mx-auto">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={springs.heavy}
            >
              <section id="tracking" className="mb-12">
                <h2 className="text-2xl font-semibold mb-4">No Tracking</h2>
                <div className="w-[120px] h-px bg-gradient-to-r from-white/50 to-transparent mb-6" />
                <p className="text-white/85">
                  Mira does not track your usage, collect analytics, or gather any
                  personal information. We have no interest in knowing what you ask
                  the AI or how you use the service. Your conversations are entirely
                  private and remain on your device.
                </p>
              </section>

              <section id="cookies" className="mb-12">
                <h2 className="text-2xl font-semibold mb-4">Cookies</h2>
                <div className="w-[120px] h-px bg-gradient-to-r from-white/50 to-transparent mb-6" />
                <p className="text-white/85">
                  Mira does not use cookies for tracking or advertising purposes. We
                  only use essential localStorage to save your preferences and
                  conversation history locally on your device. This data never leaves
                  your browser.
                </p>
              </section>

              <section id="storage" className="mb-12">
                <h2 className="text-2xl font-semibold mb-4">Local Storage</h2>
                <div className="w-[120px] h-px bg-gradient-to-r from-white/50 to-transparent mb-6" />
                <p className="text-white/85">
                  All data stored by Mira is kept in your browser&apos;s localStorage.
                  This includes:
                </p>
                <ul className="list-disc list-inside mt-4 space-y-2 text-white/85">
                  <li>Your conversation history</li>
                  <li>Your OpenRouter API key (if provided)</li>
                  <li>Your settings and preferences</li>
                  <li>Usage statistics for your reference</li>
                </ul>
                <p className="text-white/85 mt-4">
                  You can clear this data at any time through your browser settings
                  or using the &ldquo;Clear All Data&rdquo; option in Mira&apos;s settings.
                </p>
              </section>

              <section id="thirdparty" className="mb-12">
                <h2 className="text-2xl font-semibold mb-4">Third Parties</h2>
                <div className="w-[120px] h-px bg-gradient-to-r from-white/50 to-transparent mb-6" />
                <p className="text-white/85">
                  The only third party that receives your data is OpenRouter, and only
                  when you send a message. Your messages are sent directly to
                  OpenRouter&apos;s API using your own API key. OpenRouter&apos;s privacy
                  policy applies to this data transmission.
                </p>
                <p className="text-white/85 mt-4">
                  Mira&apos;s servers never see your messages, API key, or any other
                  personal data. The application is designed to be completely
                  stateless on our end.
                </p>
              </section>

              <section className="mb-12">
                <h2 className="text-2xl font-semibold mb-4">Contact</h2>
                <div className="w-[120px] h-px bg-gradient-to-r from-white/50 to-transparent mb-6" />
                <p className="text-white/85">
                  If you have any questions about this privacy policy or how Mira
                  handles your data, please reach out through the project&apos;s GitHub
                  repository.
                </p>
              </section>
            </motion.div>
          </div>
        </div>
      </div>
    </div>
  );
}
