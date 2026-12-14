import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  FiCheckCircle,
  FiChevronLeft,
  FiChevronRight,
  FiNavigation,
  FiRefreshCw,
  FiTarget,
  FiVolume2,
  FiAlertCircle,
  FiBookOpen,
  FiCpu,
  FiArrowRight,
} from 'react-icons/fi';
import { useLabStore } from '@/store/useLabStore';
import { EQUIPMENT_BY_ID, EQUIPMENT_DATA } from '@/data/equipment';
import { PRACTICAL_PROCEDURE } from '@/data/procedures';
import { LAB_TASK_CHALLENGES } from '@/data/taskChallenges';
import { LAB_ZONES } from '@/data/zones';
import { soundEngine } from '@/audio/soundEngine';

export function ModePanels() {
  const mode = useLabStore((s) => s.mode);
  const learnedIds = useLabStore((s) => s.learnedEquipmentIds);
  const selectEquipment = useLabStore((s) => s.selectEquipment);
  const selectedEquipmentId = useLabStore((s) => s.selectedEquipmentId);
  const focusZone = useLabStore((s) => s.focusZone);

  // Learning mode cursor
  const [learnIndex, setLearnIndex] = useState(0);

  // Practical mode
  const currentProcedureIndex = useLabStore((s) => s.currentProcedureIndex);
  const completedProcedureIds = useLabStore((s) => s.completedProcedureIds);
  const procedureFeedback = useLabStore((s) => s.procedureFeedback);
  const resetProcedure = useLabStore((s) => s.resetProcedure);

  // Equipment Game
  const gameQueue = useLabStore((s) => s.gameQueue);
  const gameIndex = useLabStore((s) => s.gameIndex);
  const gameScore = useLabStore((s) => s.gameScore);
  const gameStreak = useLabStore((s) => s.gameStreak);
  const gameFeedback = useLabStore((s) => s.gameFeedback);
  const initEquipmentGame = useLabStore((s) => s.initEquipmentGame);

  // Task Matcher Simulation Game
  const taskIndex = useLabStore((s) => s.taskIndex);
  const completedTaskIds = useLabStore((s) => s.completedTaskIds);
  const taskFeedback = useLabStore((s) => s.taskFeedback);
  const nextTaskChallenge = useLabStore((s) => s.nextTaskChallenge);
  const resetTasks = useLabStore((s) => s.resetTasks);

  // Initialize game queue when entering equipment_game mode
  useEffect(() => {
    if (mode === 'equipment_game' && gameQueue.length === 0) {
      initEquipmentGame(EQUIPMENT_DATA.map((e) => e.id));
    }
  }, [mode, gameQueue.length, initEquipmentGame]);

  const focusEquipmentItem = (idx: number) => {
    const safeIdx = (idx + EQUIPMENT_DATA.length) % EQUIPMENT_DATA.length;
    setLearnIndex(safeIdx);
    const item = EQUIPMENT_DATA[safeIdx];
    const [px, py, pz] = item.position;
    const [ox, oy, oz] = item.cameraOffset;
    selectEquipment(item.id, {
      position: [px + ox, Math.max(1.05, py + oy), pz + oz],
      lookAt: [px, py + 0.55, pz],
      timestamp: Date.now(),
    });
  };

  if (mode === 'task_matcher') {
    const task = LAB_TASK_CHALLENGES[taskIndex];
    const allTasksDone = taskIndex >= LAB_TASK_CHALLENGES.length;
    const solvedCurrent = task ? taskFeedback?.type === 'correct' : false;

    return (
      <motion.div
        initial={{ opacity: 0, x: -340 }}
        animate={{ opacity: 1, x: 0 }}
        className="fixed top-20 left-4 z-20 w-[360px] max-w-[calc(100vw-2rem)] glass-panel-strong rounded-xl p-5 space-y-4"
      >
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold uppercase tracking-wider text-[#0F2A4A] flex items-center gap-1.5">
            <FiCpu /> Lab Activity Simulator
          </span>
          <span className="text-xs font-semibold text-[#2E8B57] tabular-nums">
            {completedTaskIds.length} / {LAB_TASK_CHALLENGES.length} Tasks
          </span>
        </div>

        <div className="w-full h-1.5 rounded-full bg-[#EEF3F8] overflow-hidden">
          <div
            className="h-full bg-[#0F2A4A] transition-all duration-500"
            style={{
              width: `${(completedTaskIds.length / LAB_TASK_CHALLENGES.length) * 100}%`,
            }}
          />
        </div>

        {!allTasksDone && task ? (
          <>
            <div className="rounded-lg bg-white p-4 border border-[#D7E0EA] space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold px-2 py-0.5 rounded bg-[#EEF3F8] text-[#0F2A4A]">
                  TASK {task.taskNumber} • {task.category}
                </span>
                <button
                  onClick={() => {
                    const zone = LAB_ZONES.find((z) => z.id === task.hintZoneId);
                    if (zone) focusZone(zone.id, zone.cameraOffset, zone.lookAt);
                  }}
                  className="text-[11px] font-semibold text-[#0F2A4A] inline-flex items-center gap-1 hover:underline"
                >
                  <FiNavigation className="w-3 h-3" /> Hint Zone
                </button>
              </div>
              <p className="text-xs text-[#374151] leading-relaxed">{task.scenario}</p>
              <p className="text-xs font-bold text-[#0F2A4A] pt-2 border-t border-slate-100">
                Objective: {task.objective}
              </p>
            </div>

            <AnimatePresence>
              {taskFeedback && (
                <motion.div
                  initial={{ opacity: 0, y: -6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className={`rounded-2xl p-3.5 text-xs leading-relaxed ${
                    taskFeedback.type === 'correct'
                      ? 'bg-[#38C172]/15 text-[#14532D] border border-[#38C172]/35'
                      : 'bg-[#E74C3C]/12 text-[#7F1D1D] border border-[#E74C3C]/35'
                  }`}
                >
                  <div className="font-bold mb-1">
                    {taskFeedback.type === 'correct'
                      ? `Equipment Activated! +${task.xpReward} XP`
                      : 'Incorrect Instrument'}
                  </div>
                  <p>{taskFeedback.message}</p>
                </motion.div>
              )}
            </AnimatePresence>

            {solvedCurrent ? (
              <button
                onClick={nextTaskChallenge}
                className="w-full py-2.5 rounded-xl bg-[#38C172] hover:opacity-95 text-white text-xs font-semibold flex items-center justify-center gap-1.5 shadow-sm transition"
              >
                Next Lab Task <FiArrowRight />
              </button>
            ) : (
              <div className="text-[11px] text-center text-[#64748B]">
                Walk or orbit around the 3D lab and click the matching instrument.
              </div>
            )}
          </>
        ) : (
          <div className="rounded-2xl bg-[#38C172]/12 border border-[#38C172]/30 p-4 text-center space-y-3">
            <FiCheckCircle className="w-7 h-7 text-[#38C172] mx-auto" />
            <h3 className="font-bold text-sm text-[#1F2937]">
              All Cell Culture Tasks Mastered!
            </h3>
            <p className="text-xs text-[#4B5563]">
              You correctly matched every core instrument to its laboratory function.
            </p>
            <button
              onClick={resetTasks}
              className="px-4 py-2 rounded-xl bg-[#0F2A4A] text-white text-xs font-semibold inline-flex items-center gap-1.5"
            >
              <FiRefreshCw className="w-3.5 h-3.5" /> Replay Tasks
            </button>
          </div>
        )}
      </motion.div>
    );
  }

  if (mode === 'learning') {
    const activeItem =
      (selectedEquipmentId && EQUIPMENT_BY_ID[selectedEquipmentId]) ||
      EQUIPMENT_DATA[learnIndex];
    const pct = Math.round((learnedIds.length / EQUIPMENT_DATA.length) * 100);

    return (
      <motion.div
        initial={{ opacity: 0, x: -320 }}
        animate={{ opacity: 1, x: 0 }}
        className="fixed top-20 left-4 w-80 max-w-[calc(100vw-2rem)] z-20 glass-panel-strong rounded-xl p-5 space-y-4"
      >
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold uppercase tracking-wider text-[#0F2A4A] flex items-center gap-1.5">
            <FiBookOpen /> Learning Mode
          </span>
          <span className="text-xs font-semibold text-[#64748B] tabular-nums">
            {learnedIds.length} / {EQUIPMENT_DATA.length}
          </span>
        </div>

        <div className="w-full h-1.5 rounded-full bg-[#EEF3F8] overflow-hidden">
          <div
            className="h-full bg-[#0F2A4A] transition-all duration-500"
            style={{ width: `${pct}%` }}
          />
        </div>

        <div className="rounded-lg bg-white p-3.5 border border-[#D7E0EA]">
          <div className="text-[11px] font-semibold text-[#0F2A4A]">
            Module {learnIndex + 1} of {EQUIPMENT_DATA.length}
          </div>
          <h3 className="font-bold text-sm text-[#0F2A4A] mt-0.5">
            {activeItem.name}
          </h3>
          <p className="text-xs text-[#64748B] mt-1 line-clamp-3">
            {activeItem.purpose}
          </p>
          <button
            onClick={() => soundEngine.speak(activeItem.narrationScript)}
            className="mt-2.5 text-xs font-semibold text-[#0F2A4A] inline-flex items-center gap-1 hover:underline"
          >
            <FiVolume2 className="w-3.5 h-3.5" /> Play Voice Narration
          </button>
        </div>

        <div className="flex items-center justify-between gap-2">
          <button
            onClick={() => focusEquipmentItem(learnIndex - 1)}
            className="flex-1 py-2 rounded-lg bg-[#EEF3F8] hover:bg-[#DCE5F0] text-xs font-semibold text-[#0F2A4A] flex items-center justify-center gap-1 transition"
          >
            <FiChevronLeft /> Prev
          </button>
          <button
            onClick={() => focusEquipmentItem(learnIndex)}
            className="px-3 py-2 rounded-lg bg-white border border-[#CBD5E1] text-xs font-semibold text-[#0F2A4A] hover:bg-[#F7F9FB] transition"
          >
            Focus
          </button>
          <button
            onClick={() => focusEquipmentItem(learnIndex + 1)}
            className="flex-1 py-2 rounded-lg bg-[#0F2A4A] hover:bg-[#173C66] text-xs font-semibold text-white flex items-center justify-center gap-1 transition"
          >
            Next <FiChevronRight />
          </button>
        </div>
      </motion.div>
    );
  }

  if (mode === 'procedure') {
    const activeStep = PRACTICAL_PROCEDURE[currentProcedureIndex];
    const allDone = currentProcedureIndex >= PRACTICAL_PROCEDURE.length;

    return (
      <motion.div
        initial={{ opacity: 0, x: -340 }}
        animate={{ opacity: 1, x: 0 }}
        className="fixed top-20 left-4 bottom-24 w-88 max-w-[calc(100vw-2rem)] z-20 glass-panel-strong rounded-3xl p-5 flex flex-col overflow-hidden"
        style={{ width: '340px' }}
      >
        <div className="flex items-center justify-between mb-3">
          <span className="text-xs font-bold uppercase tracking-wider text-[#38C172]">
            Practical Procedure
          </span>
          <span className="text-xs font-semibold text-[#64748B]">
            {completedProcedureIds.length} / {PRACTICAL_PROCEDURE.length} Steps
          </span>
        </div>

        <div className="w-full h-2 rounded-full bg-[#EEF3F8] overflow-hidden mb-4">
          <div
            className="h-full bg-[#38C172] transition-all duration-500"
            style={{
              width: `${(completedProcedureIds.length / PRACTICAL_PROCEDURE.length) * 100}%`,
            }}
          />
        </div>

        {!allDone && activeStep ? (
          <div className="rounded-2xl bg-white p-4 border border-[#38C172]/30 shadow-sm mb-3">
            <div className="flex items-center justify-between mb-1">
              <span className="text-[11px] font-bold text-[#38C172]">
                STEP {activeStep.stepNumber} OF 10
              </span>
              <button
                onClick={() => {
                  const zone = LAB_ZONES.find((z) => z.id === activeStep.zoneId);
                  if (zone) focusZone(zone.id, zone.cameraOffset, zone.lookAt);
                }}
                className="text-[11px] font-semibold text-[#0F2A4A] inline-flex items-center gap-1 hover:underline"
              >
                <FiNavigation className="w-3 h-3" /> Glide to Zone
              </button>
            </div>
            <h3 className="font-bold text-sm text-[#1F2937]">{activeStep.title}</h3>
            <p className="text-xs text-[#4B5563] mt-1.5 leading-relaxed">
              {activeStep.instruction}
            </p>
          </div>
        ) : (
          <div className="rounded-2xl bg-[#38C172]/10 border border-[#38C172]/30 p-4 mb-3">
            <h3 className="font-bold text-sm text-[#1F2937] flex items-center gap-1.5">
              <FiCheckCircle className="text-[#38C172]" /> Aseptic Workflow Complete!
            </h3>
            <p className="text-xs text-[#4B5563] mt-1">
              You executed all 10 mammalian cell culture procedures cleanly.
            </p>
            <button
              onClick={resetProcedure}
              className="mt-3 text-xs font-semibold text-[#0F2A4A] inline-flex items-center gap-1 hover:underline"
            >
              <FiRefreshCw className="w-3 h-3" /> Practice Procedure Again
            </button>
          </div>
        )}

        <AnimatePresence>
          {procedureFeedback && (
            <motion.div
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className={`rounded-2xl p-3 text-xs leading-relaxed mb-3 flex items-start gap-2 ${
                procedureFeedback.type === 'success'
                  ? 'bg-[#38C172]/15 text-[#14532D] border border-[#38C172]/30'
                  : 'bg-[#E74C3C]/12 text-[#7F1D1D] border border-[#E74C3C]/30'
              }`}
            >
              {procedureFeedback.type === 'success' ? (
                <FiCheckCircle className="w-4 h-4 text-[#38C172] shrink-0 mt-0.5" />
              ) : (
                <FiAlertCircle className="w-4 h-4 text-[#E74C3C] shrink-0 mt-0.5" />
              )}
              <span>{procedureFeedback.message}</span>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Scrollable Step Checklist */}
        <div className="flex-1 overflow-y-auto space-y-1.5 pr-1">
          {PRACTICAL_PROCEDURE.map((step, idx) => {
            const done = completedProcedureIds.includes(step.id);
            const active = idx === currentProcedureIndex;
            return (
              <div
                key={step.id}
                className={`rounded-xl px-3 py-2 text-xs flex items-center gap-2.5 border ${
                  done
                    ? 'bg-[#38C172]/10 border-[#38C172]/25 text-[#1F2937]'
                    : active
                    ? 'bg-white border-[#0F2A4A] text-[#1F2937] font-semibold'
                    : 'bg-white/50 border-slate-100 text-[#64748B]'
                }`}
              >
                <span
                  className={`w-5 h-5 rounded-full text-[10px] font-bold flex items-center justify-center shrink-0 ${
                    done
                      ? 'bg-[#38C172] text-white'
                      : active
                      ? 'bg-[#0F2A4A] text-white'
                      : 'bg-slate-200 text-slate-600'
                  }`}
                >
                  {done ? '✓' : step.stepNumber}
                </span>
                <span className="truncate">{step.title}</span>
              </div>
            );
          })}
        </div>
      </motion.div>
    );
  }

  if (mode === 'equipment_game') {
    const targetId = gameQueue[gameIndex];
    const targetItem = targetId ? EQUIPMENT_BY_ID[targetId] : null;
    const finished = gameQueue.length > 0 && gameIndex >= gameQueue.length;

    return (
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="fixed top-20 left-1/2 -translate-x-1/2 z-20 w-[520px] max-w-[calc(100vw-2rem)] glass-panel-strong rounded-xl p-5 shadow-clinical"
      >
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs font-bold uppercase tracking-wider text-[#0F2A4A] flex items-center gap-1.5">
            <FiTarget /> Equipment Identification Challenge
          </span>
          <div className="flex items-center gap-3 text-xs font-semibold tabular-nums">
            <span className="text-[#2E8B57]">Score: {gameScore} / {gameQueue.length}</span>
            <span className="text-[#0F2A4A]">Streak: {gameStreak}</span>
          </div>
        </div>

        {!finished && targetItem ? (
          <div className="text-center py-2">
            <p className="text-xs text-[#64748B]">
              Round {gameIndex + 1} of {gameQueue.length} — Walk or orbit around the 3D lab and click:
            </p>
            <h3 className="text-lg font-bold text-[#1F2937] mt-1">
              Select the <span className="text-[#0F2A4A] underline decoration-[#0F2A4A]/40 underline-offset-4">{targetItem.name}</span>
            </h3>
          </div>
        ) : (
          <div className="text-center py-2">
            <h3 className="text-lg font-bold text-[#2E8B57]">
              Challenge Complete! Final Score: {gameScore} / {gameQueue.length}
            </h3>
            <button
              onClick={() => initEquipmentGame(EQUIPMENT_DATA.map((e) => e.id))}
              className="mt-2 inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#0F2A4A] text-white text-xs font-semibold"
            >
              <FiRefreshCw /> Play New Round
            </button>
          </div>
        )}

        {gameFeedback && (
          <motion.div
            key={gameFeedback.message}
            initial={{ scale: 0.96, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className={`mt-3 rounded-2xl px-4 py-2.5 text-xs font-medium text-center ${
              gameFeedback.type === 'correct'
                ? 'bg-[#38C172]/15 text-[#14532D] border border-[#38C172]/30'
                : 'bg-[#E74C3C]/12 text-[#7F1D1D] border border-[#E74C3C]/30'
            }`}
          >
            {gameFeedback.message}
          </motion.div>
        )}
      </motion.div>
    );
  }

  return null;
}
