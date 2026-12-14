import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  FiCompass,
  FiBookOpen,
  FiTarget,
  FiCheckSquare,
  FiShield,
  FiHelpCircle,
  FiAward,
  FiVolume2,
  FiVolumeX,
  FiRotateCcw,
  FiHome,
  FiBarChart2,
  FiMapPin,
  FiCpu,
} from 'react-icons/fi';
import { useLabStore } from '@/store/useLabStore';
import { LAB_ZONES } from '@/data/zones';
import { CellLogo } from '@/components/common/CellLogo';
import { LabScene } from '@/components/three/LabScene';
import { CinematicIntro } from '@/components/lab/CinematicIntro';
import { EquipmentInfoPanel } from '@/components/lab/EquipmentInfoPanel';
import { ModePanels } from '@/components/lab/ModePanels';
import { SafetyChallengeModal } from '@/components/lab/SafetyChallengeModal';
import { QuizModal } from '@/components/lab/QuizModal';
import { ProgressModal } from '@/components/lab/ProgressModal';
import { CertificateModal } from '@/components/lab/CertificateModal';
import { SimMode } from '@/types/lab';
import { soundEngine } from '@/audio/soundEngine';

const MODES: { id: SimMode; label: string; icon: JSX.Element }[] = [
  { id: 'explore', label: 'Explore', icon: <FiCompass className="w-3.5 h-3.5" /> },
  { id: 'learning', label: 'Learning', icon: <FiBookOpen className="w-3.5 h-3.5" /> },
  { id: 'task_matcher', label: 'Lab Tasks', icon: <FiCpu className="w-3.5 h-3.5" /> },
  { id: 'equipment_game', label: 'Spot Game', icon: <FiTarget className="w-3.5 h-3.5" /> },
  { id: 'procedure', label: 'Procedure', icon: <FiCheckSquare className="w-3.5 h-3.5" /> },
  { id: 'safety', label: 'Safety', icon: <FiShield className="w-3.5 h-3.5" /> },
  { id: 'quiz', label: 'Quiz', icon: <FiHelpCircle className="w-3.5 h-3.5" /> },
  { id: 'certificate', label: 'Certificate', icon: <FiAward className="w-3.5 h-3.5" /> },
];

export function VirtualLabPage() {
  const navigate = useNavigate();
  const introPhase = useLabStore((s) => s.introPhase);
  const setIntroPhase = useLabStore((s) => s.setIntroPhase);
  const setDoorOpen = useLabStore((s) => s.setDoorOpen);
  const setLightsLevel = useLabStore((s) => s.setLightsLevel);
  const mode = useLabStore((s) => s.mode);
  const setMode = useLabStore((s) => s.setMode);
  const xp = useLabStore((s) => s.xp);
  const audioEnabled = useLabStore((s) => s.audioEnabled);
  const toggleAudio = useLabStore((s) => s.toggleAudio);
  const resetCamera = useLabStore((s) => s.resetCamera);
  const activeZoneId = useLabStore((s) => s.activeZoneId);
  const focusZone = useLabStore((s) => s.focusZone);
  const tickSecond = useLabStore((s) => s.tickSecond);
  const recentToast = useLabStore((s) => s.recentToast);
  const clearToast = useLabStore((s) => s.clearToast);

  const [progressOpen, setProgressOpen] = useState(false);

  // If user opens /lab directly via URL, start the intro automatically
  useEffect(() => {
    if (introPhase === 'idle') {
      setDoorOpen(false);
      setLightsLevel(0.15);
      setIntroPhase('loading');
    }
  }, [introPhase, setDoorOpen, setLightsLevel, setIntroPhase]);

  // Track active lab training time
  useEffect(() => {
    const id = window.setInterval(() => {
      if (useLabStore.getState().introPhase === 'ready') {
        tickSecond();
      }
    }, 1000);
    return () => window.clearInterval(id);
  }, [tickSecond]);

  // Auto-dismiss XP / badge toast
  useEffect(() => {
    if (!recentToast) return;
    const t = window.setTimeout(() => clearToast(), 3400);
    return () => window.clearTimeout(t);
  }, [recentToast, clearToast]);

  const isReady = introPhase === 'ready';

  return (
    <div className="w-screen h-screen overflow-hidden relative bg-[#F7F9FB] select-none">
      {/* 3D WebGL Laboratory */}
      <LabScene />

      {/* Cinematic First-30-Second Intro */}
      <CinematicIntro />

      {/* Main Glass HUD (visible once user controls unlock) */}
      {isReady && (
        <>
          {/* Top Navigation & Mode Bar */}
          <header className="fixed top-3 inset-x-3 z-20 flex flex-wrap items-center justify-between gap-2 pointer-events-none">
            <div className="glass-panel rounded-xl px-3 py-1.5 flex items-center gap-2.5 pointer-events-auto">
              <button
                onClick={() => {
                  soundEngine.stopNarration();
                  navigate('/');
                }}
                className="p-1.5 rounded-lg hover:bg-[#EEF3F8] text-[#0F2A4A] transition"
                title="Return to Landing Page"
              >
                <FiHome className="w-4 h-4" />
              </button>
              <div className="h-5 w-px bg-[#D7E0EA]" />
              <CellLogo className="w-6 h-6 shrink-0" />
              <div className="hidden xl:flex items-center gap-2 pr-1">
                <span className="text-xs font-bold text-[#0F2A4A]">
                  Cell Culture Lab
                </span>
                <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-[#38C172]/15 text-[#15803D] flex items-center gap-1 tabular-nums">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#38C172] animate-pulse" />
                  37.0°C • 5.0% CO₂
                </span>
              </div>
            </div>

            {/* Mode Switcher */}
            <nav className="glass-panel rounded-xl p-1 flex items-center gap-1 overflow-x-auto max-w-full pointer-events-auto">
              {MODES.map((m) => {
                const active = mode === m.id;
                return (
                  <button
                    key={m.id}
                    onClick={() => setMode(m.id)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap transition ${
                      active
                        ? 'bg-[#0F2A4A] text-white'
                        : 'text-[#475569] hover:bg-[#EEF3F8] hover:text-[#0F2A4A]'
                    }`}
                  >
                    {m.icon}
                    {m.label}
                  </button>
                );
              })}
            </nav>

            {/* Telemetry & Controls */}
            <div className="glass-panel rounded-xl px-2 py-1.5 flex items-center gap-1.5 pointer-events-auto">
              <button
                onClick={() => {
                  soundEngine.playClick();
                  setProgressOpen(true);
                }}
                className="px-3 py-1.5 rounded-lg bg-[#EEF3F8] hover:bg-[#DCE5F0] text-xs font-bold text-[#0F2A4A] flex items-center gap-1.5 transition"
                title="View Progress & Achievements"
              >
                <FiBarChart2 className="w-3.5 h-3.5" />
                <span className="tabular-nums">{xp} XP</span>
              </button>
              <button
                onClick={resetCamera}
                className="p-2 rounded-lg hover:bg-[#EEF3F8] text-[#0F2A4A] transition"
                title="Reset Camera View"
              >
                <FiRotateCcw className="w-4 h-4" />
              </button>
              <button
                onClick={toggleAudio}
                className="p-2 rounded-lg hover:bg-[#EEF3F8] text-[#0F2A4A] transition"
                title={audioEnabled ? 'Mute Audio' : 'Enable Audio'}
              >
                {audioEnabled ? (
                  <FiVolume2 className="w-4 h-4 text-[#0F2A4A]" />
                ) : (
                  <FiVolumeX className="w-4 h-4 text-[#94A3B8]" />
                )}
              </button>
            </div>
          </header>

          {/* Left Mode HUDs (Learning / Procedure / Game) */}
          <ModePanels />

          {/* Right Equipment Inspection Drawer */}
          <EquipmentInfoPanel />

          {/* Modals */}
          <SafetyChallengeModal />
          <QuizModal />
          <CertificateModal />
          <ProgressModal open={progressOpen} onClose={() => setProgressOpen(false)} />

          {/* Bottom 18-Zone Teleport Bar + Navigation Controls Hint */}
          <footer className="fixed bottom-3 inset-x-3 z-20 flex flex-col items-center gap-1.5 pointer-events-none">
            <div className="glass-panel rounded-xl px-2.5 py-1.5 max-w-full overflow-x-auto flex items-center gap-1 pointer-events-auto">
              <span className="text-[10px] font-bold uppercase tracking-wider text-[#0F2A4A] px-2 flex items-center gap-1 shrink-0">
                <FiMapPin className="text-[#0F2A4A]" /> 18 Zones
              </span>
              {LAB_ZONES.map((z) => {
                const active = activeZoneId === z.id;
                return (
                  <button
                    key={z.id}
                    onClick={() => focusZone(z.id, z.cameraOffset, z.lookAt)}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-medium whitespace-nowrap transition shrink-0 ${
                      active
                        ? 'bg-[#0F2A4A] text-white'
                        : 'bg-white/80 text-[#475569] hover:bg-[#EEF3F8] hover:text-[#0F2A4A]'
                    }`}
                    title={z.description}
                  >
                    {z.number}. {z.shortName}
                  </button>
                );
              })}
            </div>

            <div className="text-[11px] text-[#475569] bg-white/90 backdrop-blur px-3.5 py-1 rounded-md border border-[#D7E0EA]">
              Drag to look • Click floor to walk • <strong className="text-[#0F2A4A]">WASD / Arrows</strong> to move • Click any instrument to inspect
            </div>
          </footer>

          {/* XP & Achievement Toast */}
          <AnimatePresence>
            {recentToast && (
              <motion.div
                initial={{ opacity: 0, y: 20, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 10 }}
                className="fixed bottom-24 right-4 z-40 glass-panel-strong rounded-xl px-4 py-3 border border-[#0F2A4A]/25 shadow-clinical"
              >
                <div className="text-xs font-bold text-[#0F2A4A]">
                  {recentToast.title}
                </div>
                <div className="text-[11px] text-[#475569]">
                  {recentToast.subtitle}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </>
      )}
    </div>
  );
}
