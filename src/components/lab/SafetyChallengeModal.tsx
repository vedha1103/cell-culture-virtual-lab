import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  FiShield,
  FiAlertTriangle,
  FiCheckCircle,
  FiXCircle,
  FiX,
  FiNavigation,
} from 'react-icons/fi';
import { SAFETY_SCENARIOS } from '@/data/safetyScenarios';
import { useLabStore } from '@/store/useLabStore';
import { LAB_ZONES } from '@/data/zones';
import { soundEngine } from '@/audio/soundEngine';

export function SafetyChallengeModal() {
  const mode = useLabStore((s) => s.mode);
  const setMode = useLabStore((s) => s.setMode);
  const completedSafetyIds = useLabStore((s) => s.completedSafetyIds);
  const completeSafetyScenario = useLabStore((s) => s.completeSafetyScenario);
  const focusZone = useLabStore((s) => s.focusZone);

  const [selectedIdx, setSelectedIdx] = useState(0);
  const [chosenOptionId, setChosenOptionId] = useState<string | null>(null);

  if (mode !== 'safety') return null;

  const scenario = SAFETY_SCENARIOS[selectedIdx];
  const chosenOption = scenario.options.find((o) => o.id === chosenOptionId);
  const isDone = completedSafetyIds.includes(scenario.id);

  const handleSelectOption = (optionId: string, isCorrect: boolean) => {
    setChosenOptionId(optionId);
    if (isCorrect) {
      soundEngine.playCorrect();
      completeSafetyScenario(scenario.id, scenario.xpReward);
    } else {
      soundEngine.playWrong();
    }
  };

  return (
    <div className="fixed inset-0 z-40 bg-slate-900/20 backdrop-blur-sm flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        className="glass-panel-strong rounded-3xl w-full max-w-4xl max-h-[88vh] flex flex-col overflow-hidden"
      >
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-200/80 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#E74C3C]/12 text-[#E74C3C] flex items-center justify-center">
              <FiShield className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-bold text-lg text-[#1F2937]">
                Biosafety Emergency Challenges
              </h2>
              <p className="text-xs text-[#64748B]">
                Resolved {completedSafetyIds.length} of {SAFETY_SCENARIOS.length} laboratory incidents
              </p>
            </div>
          </div>

          <button
            onClick={() => setMode('explore')}
            className="p-2 rounded-xl hover:bg-slate-100 text-[#64748B]"
            aria-label="Close safety challenge"
          >
            <FiX className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 grid md:grid-cols-12 overflow-hidden">
          {/* Scenario Selector Sidebar */}
          <div className="md:col-span-4 border-r border-slate-200/70 p-4 overflow-y-auto space-y-2 bg-[#F7F9FB]/60">
            {SAFETY_SCENARIOS.map((sc, idx) => {
              const completed = completedSafetyIds.includes(sc.id);
              const active = idx === selectedIdx;
              return (
                <button
                  key={sc.id}
                  onClick={() => {
                    soundEngine.playClick();
                    setSelectedIdx(idx);
                    setChosenOptionId(null);
                  }}
                  className={`w-full text-left rounded-2xl p-3.5 border transition ${
                    active
                      ? 'bg-white border-[#0F2A4A] shadow-sm'
                      : 'bg-white/60 border-slate-200/70 hover:bg-white'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-[#E74C3C]">
                      {sc.category}
                    </span>
                    {completed && (
                      <FiCheckCircle className="w-4 h-4 text-[#38C172]" />
                    )}
                  </div>
                  <div className="text-xs font-semibold text-[#1F2937]">
                    {sc.title}
                  </div>
                </button>
              );
            })}
          </div>

          {/* Active Scenario */}
          <div className="md:col-span-8 p-6 overflow-y-auto space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span
                className={`text-xs font-bold px-3 py-1 rounded-full ${
                  scenario.severity === 'Critical'
                    ? 'bg-[#E74C3C]/15 text-[#E74C3C]'
                    : 'bg-amber-100 text-amber-800'
                }`}
              >
                Severity: {scenario.severity}
              </span>

              <button
                onClick={() => {
                  const zone = LAB_ZONES.find((z) => z.id === scenario.zoneId);
                  if (zone) {
                    focusZone(zone.id, zone.cameraOffset, zone.lookAt);
                    setMode('explore');
                  }
                }}
                className="text-xs font-semibold text-[#0F2A4A] inline-flex items-center gap-1 hover:underline"
              >
                <FiNavigation className="w-3.5 h-3.5" /> Inspect Zone in 3D
              </button>
            </div>

            <div className="rounded-2xl bg-[#EEF3F8]/80 border border-[#DCE7F2] p-4">
              <h3 className="text-base font-bold text-[#1F2937] mb-2">
                {scenario.title}
              </h3>
              <p className="text-sm text-[#374151] leading-relaxed">
                {scenario.situation}
              </p>
              <div className="mt-3 text-xs font-medium text-[#E74C3C] flex items-center gap-1.5">
                <FiAlertTriangle className="shrink-0" />
                {scenario.visualCue}
              </div>
            </div>

            <div className="space-y-2.5">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#64748B]">
                Choose the correct emergency response:
              </p>
              {scenario.options.map((opt) => {
                const isChosen = chosenOptionId === opt.id;
                return (
                  <button
                    key={opt.id}
                    onClick={() => handleSelectOption(opt.id, opt.isCorrect)}
                    className={`w-full text-left rounded-2xl p-4 border text-sm transition ${
                      isChosen
                        ? opt.isCorrect
                          ? 'bg-[#38C172]/12 border-[#38C172] text-[#14532D]'
                          : 'bg-[#E74C3C]/10 border-[#E74C3C] text-[#7F1D1D]'
                        : 'bg-white border-slate-200 hover:border-[#0F2A4A]/60 text-[#1F2937]'
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>

            {chosenOption && (
              <motion.div
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                className={`rounded-2xl p-4 text-sm leading-relaxed flex items-start gap-3 ${
                  chosenOption.isCorrect
                    ? 'bg-[#38C172]/12 border border-[#38C172]/35 text-[#14532D]'
                    : 'bg-[#E74C3C]/10 border border-[#E74C3C]/35 text-[#7F1D1D]'
                }`}
              >
                {chosenOption.isCorrect ? (
                  <FiCheckCircle className="w-5 h-5 text-[#38C172] shrink-0 mt-0.5" />
                ) : (
                  <FiXCircle className="w-5 h-5 text-[#E74C3C] shrink-0 mt-0.5" />
                )}
                <div>
                  <div className="font-bold mb-1">
                    {chosenOption.isCorrect
                      ? `Safe Decision! ${isDone ? '' : `+${scenario.xpReward} XP`}`
                      : 'Unsafe Response — Why this fails:'}
                  </div>
                  <p>{chosenOption.explanation}</p>
                </div>
              </motion.div>
            )}
          </div>
        </div>
      </motion.div>
    </div>
  );
}
