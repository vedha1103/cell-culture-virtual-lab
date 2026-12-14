import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useLabStore } from '@/store/useLabStore';
import { soundEngine } from '@/audio/soundEngine';
import { BiomedicalBackground } from '@/components/landing/BiomedicalBackground';
import { CellLogo } from '@/components/common/CellLogo';
import { FiVolume2, FiFastForward } from 'react-icons/fi';

export function CinematicIntro() {
  const introPhase = useLabStore((s) => s.introPhase);
  const setIntroPhase = useLabStore((s) => s.setIntroPhase);
  const setDoorOpen = useLabStore((s) => s.setDoorOpen);
  const setLightsLevel = useLabStore((s) => s.setLightsLevel);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    if (introPhase !== 'loading') return;

    soundEngine.startAmbientHum(0.032);
    let current = 0;
    const timer = window.setInterval(() => {
      current += Math.random() * 5 + 3.5;
      if (current >= 100) {
        current = 100;
        setProgress(100);
        window.clearInterval(timer);
        window.setTimeout(() => {
          setIntroPhase('door_opening');
        }, 450);
      } else {
        setProgress(Math.floor(current));
      }
    }, 80);

    return () => window.clearInterval(timer);
  }, [introPhase, setIntroPhase]);

  const handleSkip = () => {
    soundEngine.playClick();
    soundEngine.stopNarration();
    setDoorOpen(true);
    setLightsLevel(1);
    setIntroPhase('ready');
  };

  const showWhiteLoader = introPhase === 'loading';
  const showBanner =
    introPhase === 'door_opening' ||
    introPhase === 'flythrough' ||
    introPhase === 'welcome';

  return (
    <>
      <AnimatePresence>
        {showWhiteLoader && (
          <motion.div
            key="white-loader"
            initial={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.9, ease: 'easeInOut' }}
            className="fixed inset-0 z-50 bg-white flex flex-col items-center justify-center overflow-hidden"
          >
            <BiomedicalBackground intense />

            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.8 }}
              className="relative z-10 flex flex-col items-center text-center px-6 max-w-lg"
            >
              <CellLogo className="w-16 h-16 mb-5" />

              <p className="text-[11px] uppercase tracking-[0.22em] text-[#0F2A4A] font-semibold mb-2">
                BSL-2 Laboratory Training Simulator
              </p>
              <h1 className="text-xl sm:text-2xl font-bold text-[#0F2A4A] tracking-tight mb-2 leading-snug">
                Virtual Learning Environment for Mammalian Cell Culture Laboratory Training
              </h1>
              <p className="text-xs sm:text-sm text-[#64748B] mb-8">
                Initializing cleanroom laminar flow, 37.0°C CO₂ chamber &amp; 3D instrumentation…
              </p>

              <div className="w-72 h-1.5 rounded-full bg-[#EEF3F8] overflow-hidden mb-2.5">
                <motion.div
                  className="h-full bg-[#0F2A4A] rounded-full"
                  style={{ width: `${progress}%` }}
                />
              </div>
              <div className="flex items-center justify-between w-72 text-xs font-medium text-[#64748B]">
                <span>Preparing 3D Facility</span>
                <span className="text-[#0F2A4A] font-semibold tabular-nums">
                  {progress}%
                </span>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showBanner && (
          <motion.div
            key="flythrough-hud"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-x-0 bottom-10 z-40 flex flex-col items-center pointer-events-none px-4"
          >
            <div className="glass-panel-strong rounded-xl px-5 py-3.5 flex items-center gap-4 pointer-events-auto shadow-clinical">
              <div className="w-2.5 h-2.5 rounded-full bg-[#38C172] animate-pulse" />
              <div className="text-xs sm:text-sm">
                <p className="font-semibold text-[#0F2A4A]">
                  {introPhase === 'door_opening' && 'Airlock Positive Pressure Verified — Opening Entrance…'}
                  {introPhase === 'flythrough' && 'Entering Mammalian Cell Culture Suite (18m × 14m Cleanroom)…'}
                  {introPhase === 'welcome' && (
                    <span className="flex items-center gap-2">
                      <FiVolume2 className="text-[#0F2A4A]" />
                      “Welcome to the Virtual Mammalian Cell Culture Laboratory.”
                    </span>
                  )}
                </p>
              </div>
              <button
                onClick={handleSkip}
                className="ml-2 text-xs font-semibold text-[#0F2A4A] hover:bg-[#DCE5F0] flex items-center gap-1 px-2.5 py-1 rounded-md bg-[#EEF3F8] transition"
              >
                Skip <FiFastForward className="w-3 h-3" />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
