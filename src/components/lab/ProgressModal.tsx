import { motion } from 'framer-motion';
import { FiAward, FiClock, FiCheckCircle, FiX, FiStar } from 'react-icons/fi';
import { useLabStore } from '@/store/useLabStore';
import { ACHIEVEMENT_BADGES } from '@/data/badges';
import { EQUIPMENT_DATA } from '@/data/equipment';
import { PRACTICAL_PROCEDURE } from '@/data/procedures';
import { SAFETY_SCENARIOS } from '@/data/safetyScenarios';

interface ProgressModalProps {
  open: boolean;
  onClose: () => void;
}

export function ProgressModal({ open, onClose }: ProgressModalProps) {
  const xp = useLabStore((s) => s.xp);
  const timeSpentSeconds = useLabStore((s) => s.timeSpentSeconds);
  const learnedEquipmentIds = useLabStore((s) => s.learnedEquipmentIds);
  const inspectedEquipmentIds = useLabStore((s) => s.inspectedEquipmentIds);
  const completedProcedureIds = useLabStore((s) => s.completedProcedureIds);
  const completedSafetyIds = useLabStore((s) => s.completedSafetyIds);
  const quizScore = useLabStore((s) => s.quizScore);
  const quizTotal = useLabStore((s) => s.quizTotal);
  const quizCompleted = useLabStore((s) => s.quizCompleted);
  const unlockedBadges = useLabStore((s) => s.unlockedBadges);

  if (!open) return null;

  const mins = Math.floor(timeSpentSeconds / 60);
  const secs = timeSpentSeconds % 60;
  const overallCompletion = Math.round(
    ((learnedEquipmentIds.length / EQUIPMENT_DATA.length) * 0.35 +
      (completedProcedureIds.length / PRACTICAL_PROCEDURE.length) * 0.35 +
      (completedSafetyIds.length / SAFETY_SCENARIOS.length) * 0.15 +
      (quizCompleted ? 0.15 : 0)) *
      100
  );

  return (
    <div className="fixed inset-0 z-40 bg-slate-900/20 backdrop-blur-sm flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        className="glass-panel-strong rounded-3xl w-full max-w-2xl max-h-[88vh] flex flex-col overflow-hidden"
      >
        <div className="px-6 py-4 border-b border-slate-200/80 flex items-center justify-between">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#0F2A4A]">
              Training Telemetry
            </span>
            <h2 className="font-bold text-lg text-[#1F2937]">
              Progress &amp; Achievements
            </h2>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl hover:bg-slate-100 text-[#64748B]"
            aria-label="Close progress"
          >
            <FiX className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {/* Top Metrics */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="rounded-2xl bg-white p-4 border border-slate-100">
              <div className="text-xs text-[#64748B] flex items-center gap-1">
                <FiStar className="text-[#0F2A4A]" /> Total XP
              </div>
              <div className="text-2xl font-bold text-[#0F2A4A] mt-1">{xp}</div>
            </div>
            <div className="rounded-2xl bg-white p-4 border border-slate-100">
              <div className="text-xs text-[#64748B] flex items-center gap-1">
                <FiCheckCircle className="text-[#38C172]" /> Overall
              </div>
              <div className="text-2xl font-bold text-[#1F2937] mt-1">
                {overallCompletion}%
              </div>
            </div>
            <div className="rounded-2xl bg-white p-4 border border-slate-100">
              <div className="text-xs text-[#64748B] flex items-center gap-1">
                <FiAward className="text-[#0F2A4A]" /> Quiz Best
              </div>
              <div className="text-2xl font-bold text-[#1F2937] mt-1">
                {quizCompleted ? `${quizScore}/${quizTotal}` : '—'}
              </div>
            </div>
            <div className="rounded-2xl bg-white p-4 border border-slate-100">
              <div className="text-xs text-[#64748B] flex items-center gap-1">
                <FiClock className="text-[#1E4E79]" /> Lab Time
              </div>
              <div className="text-2xl font-bold text-[#1F2937] mt-1 tabular-nums">
                {mins}:{secs.toString().padStart(2, '0')}
              </div>
            </div>
          </div>

          {/* Module Bars */}
          <div className="rounded-2xl bg-white p-4 border border-slate-100 space-y-3 text-xs">
            {[
              {
                label: 'Equipment Inspected in 3D',
                val: inspectedEquipmentIds.length,
                max: EQUIPMENT_DATA.length,
                color: '#1E4E79',
              },
              {
                label: 'Instrument Lessons Completed',
                val: learnedEquipmentIds.length,
                max: EQUIPMENT_DATA.length,
                color: '#0F2A4A',
              },
              {
                label: 'Aseptic Practical Steps',
                val: completedProcedureIds.length,
                max: PRACTICAL_PROCEDURE.length,
                color: '#38C172',
              },
              {
                label: 'Safety Emergency Drills',
                val: completedSafetyIds.length,
                max: SAFETY_SCENARIOS.length,
                color: '#E74C3C',
              },
            ].map((row) => (
              <div key={row.label}>
                <div className="flex justify-between font-medium text-[#374151] mb-1">
                  <span>{row.label}</span>
                  <span>
                    {row.val} / {row.max}
                  </span>
                </div>
                <div className="w-full h-2 rounded-full bg-[#EEF3F8] overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-500"
                    style={{
                      width: `${Math.min(100, (row.val / row.max) * 100)}%`,
                      backgroundColor: row.color,
                    }}
                  />
                </div>
              </div>
            ))}
          </div>

          {/* Badges */}
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#64748B] mb-3">
              Achievements ({unlockedBadges.length} / {ACHIEVEMENT_BADGES.length})
            </h3>
            <div className="grid sm:grid-cols-2 gap-3">
              {ACHIEVEMENT_BADGES.map((b) => {
                const unlocked = unlockedBadges.includes(b.id);
                return (
                  <div
                    key={b.id}
                    className={`rounded-2xl p-3.5 border flex items-start gap-3 ${
                      unlocked
                        ? 'bg-white border-[#38C172]/40 shadow-sm'
                        : 'bg-[#F7F9FB]/60 border-slate-200/60 opacity-60'
                    }`}
                  >
                    <div
                      className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                        unlocked
                          ? 'bg-[#38C172]/15 text-[#38C172]'
                          : 'bg-slate-200 text-slate-500'
                      }`}
                    >
                      <FiAward className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="text-xs font-bold text-[#1F2937]">
                        {b.title}
                      </div>
                      <p className="text-[11px] text-[#64748B] mt-0.5">
                        {b.description}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
