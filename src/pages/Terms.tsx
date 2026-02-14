import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, Check } from '@phosphor-icons/react';
import { springs } from '@/lib/springs';
import { cn } from '@/lib/utils';
import { MouseAura } from '@/components/atmosphere/MouseAura';
import { GrainOverlay } from '@/components/atmosphere/GrainOverlay';

export function Terms() {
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

  const handleAccept = () => {
    localStorage.setItem('mira-terms-accepted', Date.now().toString());
    navigate('/chat');
  };

  const sections = [
    { id: 'byok', title: 'Bring Your Own Key' },
    { id: 'data', title: 'Data Storage' },
    { id: 'responsibility', title: 'User Responsibility' },
    { id: 'use', title: 'Acceptable Use' },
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
            <h1 className="text-xl font-semibold">Terms of Service</h1>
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
              <section id="byok" className="mb-12">
                <h2 className="text-2xl font-semibold mb-4">Bring Your Own Key</h2>
                <div className="w-[120px] h-px bg-gradient-to-r from-white/50 to-transparent mb-6" />
                <p className="text-white/85">
                  Mira operates on a Bring Your Own Key (BYOK) model. You must provide
                  your own OpenRouter API key to use the service. Mira does not provide
                  API keys or access to language models directly. All costs associated
                  with API usage are your responsibility and are charged directly by
                  OpenRouter to your account.
                </p>
              </section>

              <section id="data" className="mb-12">
                <h2 className="text-2xl font-semibold mb-4">Data Storage</h2>
                <div className="w-[120px] h-px bg-gradient-to-r from-white/50 to-transparent mb-6" />
                <p className="text-white/85">
                  Mira stores all data locally in your browser using localStorage. No
                  conversation data, API keys, or usage statistics are transmitted to
                  or stored on Mira&apos;s servers. Your data never leaves your device
                  except when sent directly to OpenRouter&apos;s API for processing.
                </p>
              </section>

              <section id="responsibility" className="mb-12">
                <h2 className="text-2xl font-semibold mb-4">User Responsibility</h2>
                <div className="w-[120px] h-px bg-gradient-to-r from-white/50 to-transparent mb-6" />
                <p className="text-white/85">
                  You are solely responsible for:
                </p>
                <ul className="list-disc list-inside mt-4 space-y-2 text-white/85">
                  <li>Securing your OpenRouter API key</li>
                  <li>Monitoring your API usage and associated costs</li>
                  <li>Compliance with OpenRouter&apos;s terms of service</li>
                  <li>Any content generated or transmitted through the service</li>
                  <li>Maintaining backups of your conversation history</li>
                </ul>
              </section>

              <section id="use" className="mb-24">
                <h2 className="text-2xl font-semibold mb-4">Acceptable Use</h2>
                <div className="w-[120px] h-px bg-gradient-to-r from-white/50 to-transparent mb-6" />
                <p className="text-white/85">
                  You agree not to use Mira for any unlawful purpose or in any way that
                  could damage, disable, overburden, or impair the service. This
                  includes but is not limited to:
                </p>
                <ul className="list-disc list-inside mt-4 space-y-2 text-white/85">
                  <li>Generating harmful, threatening, or abusive content</li>
                  <li>Attempting to gain unauthorized access to any part of the service</li>
                  <li>Using the service to violate the rights of others</li>
                  <li>Interfering with other users&apos; access to the service</li>
                </ul>
              </section>
            </motion.div>
          </div>
        </div>

        {/* Accept Footer */}
        <motion.div
          className={cn(
            'px-6 py-4 border-t border-white/[0.08]',
            scrollProgress > 0.8 ? 'opacity-100' : 'opacity-0 pointer-events-none'
          )}
          style={{
            background: 'rgba(5, 5, 5, 0.95)',
            backdropFilter: 'blur(20px)',
          }}
          initial={false}
          animate={{ y: scrollProgress > 0.8 ? 0 : 100 }}
          transition={springs.heavy}
        >
          <div className="max-w-[640px] mx-auto flex items-center justify-between">
            <p className="text-sm text-white/60">
              I have read and agree to the Terms of Service
            </p>
            <motion.button
              onClick={handleAccept}
              disabled={scrollProgress < 1}
              className={cn(
                'flex items-center gap-2 px-6 py-2.5 rounded-full',
                'bg-indigo-500 text-white font-medium',
                'transition-all',
                scrollProgress < 1
                  ? 'opacity-30 cursor-not-allowed'
                  : 'hover:bg-indigo-400 hover:shadow-[0_0_20px_rgba(99,102,241,0.3)]'
              )}
              whileTap={scrollProgress >= 1 ? { scale: 0.98 } : undefined}
            >
              <Check weight="bold" className="w-4 h-4" />
              Accept
            </motion.button>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
