import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import {
  FiCheckCircle,
  FiXCircle,
  FiX,
  FiArrowUp,
  FiArrowDown,
  FiAward,
  FiRefreshCw,
} from 'react-icons/fi';
import { QUIZ_QUESTIONS } from '@/data/quizData';
import { EQUIPMENT_BY_ID } from '@/data/equipment';
import { EquipmentDiagramSvg } from './EquipmentDiagramSvg';
import { useLabStore } from '@/store/useLabStore';
import { soundEngine } from '@/audio/soundEngine';

export function QuizModal() {
  const mode = useLabStore((s) => s.mode);
  const setMode = useLabStore((s) => s.setMode);
  const submitQuizResult = useLabStore((s) => s.submitQuizResult);

  const [qIndex, setQIndex] = useState(0);
  const [selectedChoice, setSelectedChoice] = useState<number | null>(null);
  const [dragOrder, setDragOrder] = useState<string[]>(() => {
    const firstDrag = QUIZ_QUESTIONS.find((q) => q.type === 'drag_drop');
    return firstDrag?.orderedItems ? [...firstDrag.orderedItems].reverse() : [];
  });
  const [draggedIdx, setDraggedIdx] = useState<number | null>(null);
  const [checked, setChecked] = useState(false);
  const [isCorrectCurrent, setIsCorrectCurrent] = useState(false);
  const [score, setScore] = useState(0);
  const [finished, setFinished] = useState(false);

  const question = QUIZ_QUESTIONS[qIndex];
  const visualItem = useMemo(
    () =>
      question?.equipmentVisualId
        ? EQUIPMENT_BY_ID[question.equipmentVisualId]
        : undefined,
    [question]
  );

  if (mode !== 'quiz') return null;

  const moveDragItem = (from: number, to: number) => {
    if (checked || to < 0 || to >= dragOrder.length) return;
    soundEngine.playClick();
    const copy = [...dragOrder];
    const [item] = copy.splice(from, 1);
    copy.splice(to, 0, item);
    setDragOrder(copy);
  };

  const handleCheckAnswer = () => {
    if (checked) return;

    let ok = false;
    if (question.type === 'drag_drop' && question.orderedItems) {
      ok = dragOrder.every((val, i) => val === question.orderedItems![i]);
    } else if (typeof question.correctIndex === 'number') {
      ok = selectedChoice === question.correctIndex;
    }

    setChecked(true);
    setIsCorrectCurrent(ok);
    if (ok) {
      soundEngine.playCorrect();
      setScore((s) => s + 1);
    } else {
      soundEngine.playWrong();
    }
  };

  const handleNext = () => {
    soundEngine.playClick();
    if (qIndex + 1 >= QUIZ_QUESTIONS.length) {
      const xpEarned = score * 25;
      submitQuizResult(score, QUIZ_QUESTIONS.length, xpEarned);
      setFinished(true);
    } else {
      const nextQ = QUIZ_QUESTIONS[qIndex + 1];
      setQIndex(qIndex + 1);
      setSelectedChoice(null);
      setChecked(false);
      setIsCorrectCurrent(false);
      if (nextQ.type === 'drag_drop' && nextQ.orderedItems) {
        setDragOrder([...nextQ.orderedItems].reverse());
      }
    }
  };

  const handleRestart = () => {
    soundEngine.playClick();
    const firstDrag = QUIZ_QUESTIONS.find((q) => q.type === 'drag_drop');
    setQIndex(0);
    setSelectedChoice(null);
    setDragOrder(firstDrag?.orderedItems ? [...firstDrag.orderedItems].reverse() : []);
    setChecked(false);
    setIsCorrectCurrent(false);
    setScore(0);
    setFinished(false);
  };

  return (
    <div className="fixed inset-0 z-40 bg-slate-900/20 backdrop-blur-sm flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        className="glass-panel-strong rounded-3xl w-full max-w-3xl max-h-[90vh] flex flex-col overflow-hidden"
      >
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-200/80 flex items-center justify-between">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#0F2A4A]">
              Competency Assessment
            </span>
            <h2 className="font-bold text-lg text-[#1F2937]">
              Cell Culture Mastery Quiz
            </h2>
          </div>
          <button
            onClick={() => setMode('explore')}
            className="p-2 rounded-xl hover:bg-slate-100 text-[#64748B]"
            aria-label="Close quiz"
          >
            <FiX className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6">
          {!finished ? (
            <div className="space-y-5">
              {/* Progress */}
              <div className="flex items-center justify-between text-xs font-semibold text-[#64748B]">
                <span>
                  Question {qIndex + 1} of {QUIZ_QUESTIONS.length} •{' '}
                  <span className="text-[#0F2A4A]">{question.category}</span>
                </span>
                <span className="uppercase px-2.5 py-0.5 rounded-full bg-[#EEF3F8] text-[#0F2A4A]">
                  {question.type.replace('_', ' ')}
                </span>
              </div>
              <div className="w-full h-1.5 rounded-full bg-[#EEF3F8] overflow-hidden">
                <div
                  className="h-full bg-[#0F2A4A] transition-all duration-300"
                  style={{ width: `${((qIndex + 1) / QUIZ_QUESTIONS.length) * 100}%` }}
                />
              </div>

              {visualItem && <EquipmentDiagramSvg item={visualItem} />}

              <h3 className="text-base font-bold text-[#1F2937] leading-snug">
                {question.prompt}
              </h3>

              {/* MCQ / Image / Scenario Options */}
              {question.type !== 'drag_drop' && question.options && (
                <div className="space-y-2.5">
                  {question.options.map((opt, idx) => {
                    const isSelected = selectedChoice === idx;
                    const isRight = idx === question.correctIndex;
                    return (
                      <button
                        key={idx}
                        disabled={checked}
                        onClick={() => {
                          soundEngine.playClick();
                          setSelectedChoice(idx);
                        }}
                        className={`w-full text-left rounded-2xl p-4 border text-sm transition ${
                          checked
                            ? isRight
                              ? 'bg-[#38C172]/12 border-[#38C172] text-[#14532D]'
                              : isSelected
                              ? 'bg-[#E74C3C]/10 border-[#E74C3C] text-[#7F1D1D]'
                              : 'bg-white/60 border-slate-200 text-[#64748B]'
                            : isSelected
                            ? 'bg-[#EEF3F8] border-[#0F2A4A] text-[#1F2937] font-medium'
                            : 'bg-white border-slate-200 hover:border-[#0F2A4A]/50'
                        }`}
                      >
                        {opt}
                      </button>
                    );
                  })}
                </div>
              )}

              {/* Drag & Drop Sequence Question */}
              {question.type === 'drag_drop' && (
                <div className="space-y-2">
                  <p className="text-xs text-[#64748B]">
                    Drag cards or use the arrows to arrange the aseptic workflow from Step 1 (top) to Step 5 (bottom):
                  </p>
                  {dragOrder.map((text, idx) => (
                    <div
                      key={text}
                      draggable={!checked}
                      onDragStart={() => setDraggedIdx(idx)}
                      onDragOver={(e) => e.preventDefault()}
                      onDrop={() => {
                        if (draggedIdx !== null && draggedIdx !== idx) {
                          moveDragItem(draggedIdx, idx);
                        }
                        setDraggedIdx(null);
                      }}
                      className={`rounded-2xl p-3.5 border flex items-center justify-between gap-3 bg-white transition ${
                        checked
                          ? text === question.orderedItems?.[idx]
                            ? 'border-[#38C172] bg-[#38C172]/10'
                            : 'border-[#E74C3C] bg-[#E74C3C]/10'
                          : 'border-slate-200 cursor-grab active:cursor-grabbing hover:border-[#0F2A4A]'
                      }`}
                    >
                      <div className="flex items-center gap-3 text-sm">
                        <span className="w-6 h-6 rounded-full bg-[#EEF3F8] text-[#0F2A4A] text-xs font-bold flex items-center justify-center shrink-0">
                          {idx + 1}
                        </span>
                        <span className="text-[#1F2937]">{text}</span>
                      </div>
                      {!checked && (
                        <div className="flex items-center gap-1 shrink-0">
                          <button
                            onClick={() => moveDragItem(idx, idx - 1)}
                            disabled={idx === 0}
                            className="p-1.5 rounded-lg hover:bg-slate-100 disabled:opacity-30"
                            aria-label="Move up"
                          >
                            <FiArrowUp className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => moveDragItem(idx, idx + 1)}
                            disabled={idx === dragOrder.length - 1}
                            className="p-1.5 rounded-lg hover:bg-slate-100 disabled:opacity-30"
                            aria-label="Move down"
                          >
                            <FiArrowDown className="w-4 h-4" />
                          </button>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}

              {/* Instant Explanation Result */}
              {checked && (
                <div
                  className={`rounded-2xl p-4 text-sm flex items-start gap-3 ${
                    isCorrectCurrent
                      ? 'bg-[#38C172]/12 border border-[#38C172]/30 text-[#14532D]'
                      : 'bg-[#E74C3C]/10 border border-[#E74C3C]/30 text-[#7F1D1D]'
                  }`}
                >
                  {isCorrectCurrent ? (
                    <FiCheckCircle className="w-5 h-5 text-[#38C172] shrink-0 mt-0.5" />
                  ) : (
                    <FiXCircle className="w-5 h-5 text-[#E74C3C] shrink-0 mt-0.5" />
                  )}
                  <div>
                    <div className="font-bold mb-1">
                      {isCorrectCurrent
                        ? `Correct! +${question.xpReward} XP`
                        : 'Review Scientific Explanation:'}
                    </div>
                    <p>{question.explanation}</p>
                  </div>
                </div>
              )}

              {/* Footer Controls */}
              <div className="flex justify-end gap-3 pt-2">
                {!checked ? (
                  <button
                    onClick={handleCheckAnswer}
                    disabled={question.type !== 'drag_drop' && selectedChoice === null}
                    className="px-6 py-2.5 rounded-xl bg-[#0F2A4A] hover:bg-[#173C66] disabled:opacity-40 text-white text-sm font-semibold shadow-clinical transition"
                  >
                    Verify Answer
                  </button>
                ) : (
                  <button
                    onClick={handleNext}
                    className="px-6 py-2.5 rounded-xl bg-[#38C172] hover:opacity-95 text-white text-sm font-semibold shadow-sm transition"
                  >
                    {qIndex + 1 >= QUIZ_QUESTIONS.length ? 'Finish Assessment' : 'Next Question'}
                  </button>
                )}
              </div>
            </div>
          ) : (
            <div className="text-center py-6 space-y-5">
              <div className="w-16 h-16 rounded-2xl bg-[#0F2A4A]/12 text-[#0F2A4A] flex items-center justify-center mx-auto">
                <FiAward className="w-8 h-8" />
              </div>
              <div>
                <h3 className="text-2xl font-bold text-[#1F2937]">
                  Assessment Complete!
                </h3>
                <p className="text-sm text-[#64748B] mt-1">
                  You scored{' '}
                  <span className="font-bold text-[#0F2A4A]">
                    {score} / {QUIZ_QUESTIONS.length}
                  </span>{' '}
                  ({Math.round((score / QUIZ_QUESTIONS.length) * 100)}%)
                </p>
              </div>
              <div className="flex flex-wrap justify-center gap-3">
                <button
                  onClick={handleRestart}
                  className="px-5 py-2.5 rounded-xl bg-[#EEF3F8] text-[#1F2937] text-sm font-semibold inline-flex items-center gap-2"
                >
                  <FiRefreshCw /> Retake Quiz
                </button>
                <button
                  onClick={() => setMode('certificate')}
                  className="px-5 py-2.5 rounded-xl bg-[#0F2A4A] text-white text-sm font-semibold shadow-clinical inline-flex items-center gap-2"
                >
                  <FiAward /> Generate Certificate
                </button>
              </div>
            </div>
          )}
        </div>
      </motion.div>
    </div>
  );
}
