import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  FiX,
  FiVolume2,
  FiVolumeX,
  FiCheckCircle,
  FiBox,
  FiImage,
  FiAlertTriangle,
  FiTool,
  FiZap,
  FiPlay,
} from 'react-icons/fi';
import { useLabStore } from '@/store/useLabStore';
import { EQUIPMENT_BY_ID } from '@/data/equipment';
import { LAB_ZONES } from '@/data/zones';
import { EquipmentPreview3D } from '@/components/three/EquipmentPreview3D';
import { EquipmentDiagramSvg } from './EquipmentDiagramSvg';
import { soundEngine } from '@/audio/soundEngine';

type InfoTab = 'overview' | 'usage' | 'safety' | 'facts';

export function EquipmentInfoPanel() {
  const selectedId = useLabStore((s) => s.selectedEquipmentId);
  const selectEquipment = useLabStore((s) => s.selectEquipment);
  const learnedIds = useLabStore((s) => s.learnedEquipmentIds);
  const markEquipmentLearned = useLabStore((s) => s.markEquipmentLearned);
  const equipmentNotes = useLabStore((s) => s.equipmentNotes);
  const saveEquipmentNote = useLabStore((s) => s.saveEquipmentNote);
  const isNarrating = useLabStore((s) => s.isNarrating);
  const setIsNarrating = useLabStore((s) => s.setIsNarrating);

  // Interactive machine controls
  const bscActive = useLabStore((s) => s.bscActive);
  const toggleBsc = useLabStore((s) => s.toggleBsc);
  const centrifugeSpinning = useLabStore((s) => s.centrifugeSpinning);
  const triggerCentrifuge = useLabStore((s) => s.triggerCentrifuge);
  const vortexActive = useLabStore((s) => s.vortexActive);
  const toggleVortex = useLabStore((s) => s.toggleVortex);
  const microscopeIlluminated = useLabStore((s) => s.microscopeIlluminated);
  const toggleMicroscopeLight = useLabStore((s) => s.toggleMicroscopeLight);
  const incubatorDoorOpen = useLabStore((s) => s.incubatorDoorOpen);
  const toggleIncubatorDoor = useLabStore((s) => s.toggleIncubatorDoor);

  const [visualMode, setVisualMode] = useState<'3d' | 'schematic'>('3d');
  const [tab, setTab] = useState<InfoTab>('overview');

  const item = selectedId ? EQUIPMENT_BY_ID[selectedId] : null;
  const zone = item ? LAB_ZONES.find((z) => z.id === item.zoneId) : null;
  const isLearned = item ? learnedIds.includes(item.id) : false;

  const handleNarrate = () => {
    if (!item) return;
    if (isNarrating) {
      soundEngine.stopNarration();
      setIsNarrating(false);
    } else {
      setIsNarrating(true);
      soundEngine.speak(item.narrationScript, () => setIsNarrating(false));
    }
  };

  return (
    <AnimatePresence>
      {item && (
        <motion.aside
          key={item.id}
          initial={{ opacity: 0, x: 380 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: 380 }}
          transition={{ type: 'spring', damping: 28, stiffness: 260 }}
          className="fixed top-20 right-4 bottom-20 w-[390px] max-w-[calc(100vw-2rem)] z-30 glass-panel-strong rounded-3xl flex flex-col overflow-hidden"
        >
          {/* Header */}
          <div className="px-5 pt-5 pb-3 border-b border-slate-200/70 flex items-start justify-between gap-3">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-[#EEF3F8] text-[#0F2A4A]">
                  {zone ? `Zone ${zone.number} • ${zone.shortName}` : item.category}
                </span>
                {isLearned && (
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#38C172]/15 text-[#38C172] flex items-center gap-1">
                    <FiCheckCircle className="w-3 h-3" /> Learned
                  </span>
                )}
              </div>
              <h2 className="text-lg font-bold text-[#1F2937] leading-snug">
                {item.name}
              </h2>
              <p className="text-xs text-[#64748B] mt-0.5">{item.tagline}</p>
            </div>
            <button
              onClick={() => {
                soundEngine.stopNarration();
                setIsNarrating(false);
                selectEquipment(null);
              }}
              className="p-2 rounded-xl hover:bg-slate-100 text-[#64748B] transition"
              aria-label="Close equipment panel"
            >
              <FiX className="w-4 h-4" />
            </button>
          </div>

          {/* Scrollable Body */}
          <div className="flex-1 overflow-y-auto px-5 py-4 space-y-4">
            {/* Visual Switcher: 3D Rotation vs Clinical Reference */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <div className="inline-flex rounded-xl bg-[#EEF3F8] p-1 text-xs font-medium">
                  <button
                    onClick={() => setVisualMode('3d')}
                    className={`px-3 py-1 rounded-lg flex items-center gap-1.5 transition ${
                      visualMode === '3d'
                        ? 'bg-white text-[#0F2A4A] shadow-sm'
                        : 'text-[#64748B]'
                    }`}
                  >
                    <FiBox className="w-3.5 h-3.5" /> 3D Model
                  </button>
                  <button
                    onClick={() => setVisualMode('schematic')}
                    className={`px-3 py-1 rounded-lg flex items-center gap-1.5 transition ${
                      visualMode === 'schematic'
                        ? 'bg-white text-[#0F2A4A] shadow-sm'
                        : 'text-[#64748B]'
                    }`}
                  >
                    <FiImage className="w-3.5 h-3.5" /> Visual Spec
                  </button>
                </div>

                <button
                  onClick={handleNarrate}
                  className={`px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition ${
                    isNarrating
                      ? 'bg-[#0F2A4A] text-white'
                      : 'bg-[#EEF3F8] text-[#0F2A4A] hover:bg-[#E0ECFA]'
                  }`}
                >
                  {isNarrating ? <FiVolumeX className="w-3.5 h-3.5" /> : <FiVolume2 className="w-3.5 h-3.5" />}
                  {isNarrating ? 'Stop Voice' : 'Voice Guide'}
                </button>
              </div>

              {visualMode === '3d' ? (
                <EquipmentPreview3D modelType={item.modelType} />
              ) : (
                <EquipmentDiagramSvg item={item} />
              )}
            </div>

            {/* Interactive Machine Controls (live 3D scene manipulation!) */}
            {(item.id === 'biosafety-cabinet' ||
              item.id === 'centrifuge' ||
              item.id === 'vortex-mixer' ||
              item.id === 'microscope' ||
              item.id === 'co2-incubator') && (
              <div className="rounded-2xl bg-[#EEF3F8]/80 border border-[#DCE7F2] p-3 flex items-center justify-between">
                <span className="text-xs font-semibold text-[#1F2937] flex items-center gap-1.5">
                  <FiPlay className="w-3.5 h-3.5 text-[#0F2A4A]" />
                  Interactive Simulation Control
                </span>
                {item.id === 'biosafety-cabinet' && (
                  <button
                    onClick={toggleBsc}
                    className={`px-3 py-1 rounded-xl text-xs font-semibold transition ${
                      bscActive ? 'bg-[#38C172] text-white' : 'bg-white text-[#1F2937] border'
                    }`}
                  >
                    {bscActive ? 'Laminar Blower: ON' : 'Switch ON Blower'}
                  </button>
                )}
                {item.id === 'centrifuge' && (
                  <button
                    onClick={triggerCentrifuge}
                    className={`px-3 py-1 rounded-xl text-xs font-semibold transition ${
                      centrifugeSpinning ? 'bg-[#0F2A4A] text-white' : 'bg-white text-[#1F2937] border'
                    }`}
                  >
                    {centrifugeSpinning ? 'Stop Rotor' : 'Spin 200 × g'}
                  </button>
                )}
                {item.id === 'vortex-mixer' && (
                  <button
                    onClick={toggleVortex}
                    className={`px-3 py-1 rounded-xl text-xs font-semibold transition ${
                      vortexActive ? 'bg-[#0F2A4A] text-white' : 'bg-white text-[#1F2937] border'
                    }`}
                  >
                    {vortexActive ? 'Stop Agitation' : 'Test Pulse'}
                  </button>
                )}
                {item.id === 'microscope' && (
                  <button
                    onClick={toggleMicroscopeLight}
                    className={`px-3 py-1 rounded-xl text-xs font-semibold transition ${
                      microscopeIlluminated ? 'bg-[#1E4E79] text-white' : 'bg-white text-[#1F2937] border'
                    }`}
                  >
                    {microscopeIlluminated ? 'LED Condenser: ON' : 'LED Condenser: OFF'}
                  </button>
                )}
                {item.id === 'co2-incubator' && (
                  <button
                    onClick={toggleIncubatorDoor}
                    className={`px-3 py-1 rounded-xl text-xs font-semibold transition ${
                      incubatorDoorOpen ? 'bg-[#E74C3C] text-white' : 'bg-white text-[#1F2937] border'
                    }`}
                  >
                    {incubatorDoorOpen ? 'Close Outer Door' : 'Inspect Inner Door'}
                  </button>
                )}
              </div>
            )}

            {/* Spec Badges */}
            <div className="flex flex-wrap gap-1.5">
              {item.specBadges.map((b) => (
                <span
                  key={b}
                  className="text-[11px] font-medium px-2.5 py-0.5 rounded-full bg-white border border-slate-200 text-[#334155]"
                >
                  {b}
                </span>
              ))}
            </div>

            {/* Section Tabs */}
            <div className="grid grid-cols-4 gap-1 bg-[#EEF3F8] p-1 rounded-xl text-[11px] font-semibold">
              {(
                [
                  { id: 'overview', label: 'Principle' },
                  { id: 'usage', label: 'Usage' },
                  { id: 'safety', label: 'Safety' },
                  { id: 'facts', label: 'Facts' },
                ] as const
              ).map((t) => (
                <button
                  key={t.id}
                  onClick={() => setTab(t.id)}
                  className={`py-1.5 rounded-lg transition ${
                    tab === t.id ? 'bg-white text-[#0F2A4A] shadow-sm' : 'text-[#64748B]'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>

            {/* Tab Content */}
            {tab === 'overview' && (
              <div className="space-y-3 text-xs leading-relaxed text-[#374151]">
                <div className="rounded-2xl bg-white p-3.5 border border-slate-100">
                  <h4 className="font-semibold text-[#1F2937] mb-1">Purpose</h4>
                  <p>{item.purpose}</p>
                </div>
                <div className="rounded-2xl bg-white p-3.5 border border-slate-100">
                  <h4 className="font-semibold text-[#1F2937] mb-1">Operating Principle</h4>
                  <p>{item.principle}</p>
                </div>
              </div>
            )}

            {tab === 'usage' && (
              <div className="space-y-3 text-xs leading-relaxed text-[#374151]">
                <div className="rounded-2xl bg-white p-3.5 border border-slate-100">
                  <h4 className="font-semibold text-[#1F2937] mb-1.5">Applications</h4>
                  <ul className="list-disc pl-4 space-y-1">
                    {item.applications.map((a, idx) => (
                      <li key={idx}>{a}</li>
                    ))}
                  </ul>
                </div>
                <div className="rounded-2xl bg-[#EEF3F8]/70 p-3.5 border border-[#DCE7F2]">
                  <h4 className="font-semibold text-[#0F2A4A] mb-1">Real Laboratory Usage</h4>
                  <p>{item.realLabUsage}</p>
                </div>
              </div>
            )}

            {tab === 'safety' && (
              <div className="space-y-3 text-xs leading-relaxed text-[#374151]">
                <div className="rounded-2xl bg-white p-3.5 border border-red-100">
                  <h4 className="font-semibold text-[#E74C3C] mb-1.5 flex items-center gap-1.5">
                    <FiAlertTriangle /> Precautions
                  </h4>
                  <ul className="list-disc pl-4 space-y-1">
                    {item.precautions.map((p, idx) => (
                      <li key={idx}>{p}</li>
                    ))}
                  </ul>
                </div>
                <div className="rounded-2xl bg-white p-3.5 border border-slate-100">
                  <h4 className="font-semibold text-[#1F2937] mb-1.5 flex items-center gap-1.5">
                    <FiTool className="text-[#0F2A4A]" /> Maintenance
                  </h4>
                  <ul className="list-disc pl-4 space-y-1">
                    {item.maintenance.map((m, idx) => (
                      <li key={idx}>{m}</li>
                    ))}
                  </ul>
                </div>
              </div>
            )}

            {tab === 'facts' && (
              <div className="space-y-3 text-xs leading-relaxed text-[#374151]">
                <div className="rounded-2xl bg-white p-3.5 border border-slate-100">
                  <h4 className="font-semibold text-[#0F2A4A] mb-1.5 flex items-center gap-1.5">
                    <FiZap /> Interesting Scientific Facts
                  </h4>
                  <ul className="list-disc pl-4 space-y-1.5">
                    {item.interestingFacts.map((f, idx) => (
                      <li key={idx}>{f}</li>
                    ))}
                  </ul>
                </div>
                <div className="rounded-2xl bg-white p-3.5 border border-slate-100">
                  <label className="font-semibold text-[#1F2937] block mb-1.5">
                    Personal Study Notes
                  </label>
                  <textarea
                    rows={3}
                    value={equipmentNotes[item.id] ?? ''}
                    onChange={(e) => saveEquipmentNote(item.id, e.target.value)}
                    placeholder="Add your laboratory observations or protocol reminders…"
                    className="w-full rounded-xl border border-slate-200 p-2.5 text-xs focus:outline-none focus:ring-2 focus:ring-[#0F2A4A]/30 bg-[#F7F9FB]"
                  />
                </div>
              </div>
            )}
          </div>

          {/* Footer Action */}
          <div className="p-4 border-t border-slate-200/70 bg-white/60">
            <button
              onClick={() => markEquipmentLearned(item.id)}
              disabled={isLearned}
              className={`w-full py-2.5 rounded-xl text-xs font-semibold flex items-center justify-center gap-2 transition ${
                isLearned
                  ? 'bg-[#38C172]/15 text-[#38C172] cursor-default'
                  : 'bg-[#0F2A4A] hover:bg-[#173C66] text-white shadow-clinical'
              }`}
            >
              <FiCheckCircle className="w-4 h-4" />
              {isLearned ? 'Instrument Module Completed' : 'Mark as Learned (+30 XP)'}
            </button>
          </div>
        </motion.aside>
      )}
    </AnimatePresence>
  );
}
