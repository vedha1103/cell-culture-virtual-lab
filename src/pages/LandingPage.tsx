import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  FiPlay,
  FiArrowRight,
  FiCheck,
  FiCompass,
  FiShield,
  FiLayers,
  FiAward,
  FiCpu,
} from 'react-icons/fi';
import { BiomedicalBackground } from '@/components/landing/BiomedicalBackground';
import { CellLogo } from '@/components/common/CellLogo';
import { EQUIPMENT_DATA } from '@/data/equipment';
import { EquipmentPreview3D } from '@/components/three/EquipmentPreview3D';
import { useLabStore } from '@/store/useLabStore';
import { soundEngine } from '@/audio/soundEngine';

const FEATURED_PREVIEW_IDS = [
  'biosafety-cabinet',
  'co2-incubator',
  'microscope',
  'centrifuge',
  'cryo-tank',
  'water-bath',
];

const CURRICULUM_MODULES = [
  {
    code: '01',
    title: 'Spatial Instrument Exploration',
    desc: 'Navigate an 18m × 14m BSL-2 room and inspect 31 instruments with 360° 3D rotation, technical principles, and audio guidance.',
    icon: <FiLayers className="w-4 h-4" />,
  },
  {
    code: '02',
    title: 'Task-Driven Equipment Matching',
    desc: 'Read real cell culture objectives—such as DMSO removal or 37°C media warming—and select the matching instrument in 3D.',
    icon: <FiCpu className="w-4 h-4" />,
  },
  {
    code: '03',
    title: '10-Step Aseptic Procedure',
    desc: 'Practice PPE gowning, 70% ethanol sanitization, BSC purging, pipetting, incubation, microscopy, and waste segregation.',
    icon: <FiCompass className="w-4 h-4" />,
  },
  {
    code: '04',
    title: 'Biosafety Drills & Certification',
    desc: 'Respond to laboratory spills, contamination blooms, and needle injuries, pass the competency quiz, and export a PDF certificate.',
    icon: <FiShield className="w-4 h-4" />,
  },
];

export function LandingPage() {
  const navigate = useNavigate();
  const setIntroPhase = useLabStore((s) => s.setIntroPhase);
  const setDoorOpen = useLabStore((s) => s.setDoorOpen);
  const setLightsLevel = useLabStore((s) => s.setLightsLevel);

  const featuredEquipment = EQUIPMENT_DATA.filter((e) =>
    FEATURED_PREVIEW_IDS.includes(e.id)
  );
  const [previewId, setPreviewId] = useState(featuredEquipment[0].id);
  const activePreview =
    featuredEquipment.find((e) => e.id === previewId) ?? featuredEquipment[0];

  const handleStartSimulation = () => {
    soundEngine.playClick();
    soundEngine.startAmbientHum(0.028);
    setDoorOpen(false);
    setLightsLevel(0.15);
    setIntroPhase('loading');
    navigate('/lab');
  };

  return (
    <div className="min-h-screen bg-[#F7F9FB] text-[#1F2937] relative overflow-x-hidden font-sans">
      <BiomedicalBackground />

      {/* Clean Clinical Top Bar */}
      <header className="sticky top-0 z-30 border-b border-[#DCE4EE] bg-white/88 backdrop-blur-md">
        <nav className="max-w-7xl mx-auto px-4 sm:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <CellLogo className="w-9 h-9 shrink-0" />
            <div>
              <span className="font-semibold text-sm tracking-tight text-[#0F2A4A] block leading-tight">
                Mammalian Cell Culture Simulator
              </span>
              <span className="text-[11px] text-[#64748B] font-medium">
                Virtual Laboratory Training Environment
              </span>
            </div>
          </div>

          <div className="hidden md:flex items-center gap-8 text-[13px] font-medium text-[#475569]">
            <a href="#curriculum" className="hover:text-[#0F2A4A] transition">
              Training Modules
            </a>
            <a href="#instruments" className="hover:text-[#0F2A4A] transition">
              Equipment Bench
            </a>
            <a href="#workflow" className="hover:text-[#0F2A4A] transition">
              Lab Workflow
            </a>
          </div>

          <button
            onClick={handleStartSimulation}
            className="inline-flex items-center gap-2 rounded-lg bg-[#0F2A4A] hover:bg-[#173C66] text-white text-[13px] font-semibold px-4 py-2 transition"
          >
            <FiPlay className="w-3.5 h-3.5" />
            Enter Laboratory
          </button>
        </nav>
      </header>

      <main className="relative z-10">
        {/* Hero Split Section */}
        <section className="max-w-7xl mx-auto px-4 sm:px-8 pt-12 pb-16 lg:pt-16 lg:pb-24 grid lg:grid-cols-12 gap-10 items-center">
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55 }}
            className="lg:col-span-6 space-y-6"
          >
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-md bg-white border border-[#D7E0EA] text-[11px] font-semibold uppercase tracking-wider text-[#0F2A4A]">
              <span className="w-1.5 h-1.5 rounded-full bg-[#38C172]" />
              BSL-2 Pre-Lab Training Simulation
            </div>

            <h1 className="text-3xl sm:text-4xl lg:text-[44px] font-bold tracking-tight text-[#0F2A4A] leading-[1.12]">
              Design and Development of a Virtual Learning Environment for Mammalian Cell Culture Laboratory Training
            </h1>

            <p className="text-[15px] text-[#475569] leading-relaxed max-w-xl">
              Walk through a bright 18m × 14m cleanroom facility, inspect 31 cell culture
              instruments in 3D, select the right hardware for real experimental tasks, and
              master aseptic procedures before entering a wet laboratory.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                onClick={handleStartSimulation}
                className="inline-flex items-center gap-2.5 rounded-lg bg-[#0F2A4A] hover:bg-[#173C66] text-white font-semibold px-6 py-3.5 text-sm shadow-clinical transition"
              >
                <FiPlay className="w-4 h-4" />
                Start Simulation
                <FiArrowRight className="w-4 h-4" />
              </button>

              <a
                href="#instruments"
                className="inline-flex items-center gap-2 rounded-lg bg-white border border-[#CBD5E1] hover:border-[#0F2A4A] px-5 py-3.5 text-sm font-semibold text-[#0F2A4A] transition"
              >
                Inspect Equipment Models
              </a>
            </div>

            <div className="pt-4 border-t border-[#E2E8F0] grid grid-cols-3 gap-6 max-w-md text-xs">
              <div>
                <div className="text-xl font-bold text-[#0F2A4A] tabular-nums">18 Zones</div>
                <div className="text-[#64748B]">Full cleanroom floorplan</div>
              </div>
              <div>
                <div className="text-xl font-bold text-[#0F2A4A] tabular-nums">31 Models</div>
                <div className="text-[#64748B]">Interactive 3D hardware</div>
              </div>
              <div>
                <div className="text-xl font-bold text-[#0F2A4A] tabular-nums">6 Drills</div>
                <div className="text-[#64748B]">Biosafety incidents</div>
              </div>
            </div>
          </motion.div>

          {/* Right Live 3D Instrument Inspector Console */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, delay: 0.1 }}
            className="lg:col-span-6"
          >
            <div className="bg-white rounded-xl border border-[#D7E0EA] shadow-glass p-5">
              <div className="flex items-center justify-between pb-3 mb-4 border-b border-[#EEF2F6]">
                <div>
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-[#64748B]">
                    Interactive Hardware Preview
                  </span>
                  <h2 className="text-base font-bold text-[#0F2A4A]">
                    {activePreview.name}
                  </h2>
                </div>
                <span className="px-2.5 py-1 rounded-md text-[11px] font-semibold bg-[#EEF3F8] text-[#0F2A4A]">
                  Drag to Orbit
                </span>
              </div>

              <EquipmentPreview3D modelType={activePreview.modelType} />

              <p className="text-xs text-[#475569] mt-4 leading-relaxed">
                {activePreview.purpose}
              </p>

              <div className="flex flex-wrap gap-1.5 mt-3">
                {activePreview.specBadges.map((b) => (
                  <span
                    key={b}
                    className="text-[11px] font-medium px-2.5 py-0.5 rounded bg-[#F7F9FB] border border-[#DCE4EE] text-[#0F2A4A]"
                  >
                    {b}
                  </span>
                ))}
              </div>
            </div>
          </motion.div>
        </section>

        {/* Equipment Selector Roster */}
        <section id="instruments" className="max-w-7xl mx-auto px-4 sm:px-8 py-12">
          <div className="bg-white rounded-xl border border-[#D7E0EA] p-6 sm:p-8">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
              <div>
                <span className="text-[11px] font-semibold uppercase tracking-wider text-[#0F2A4A]">
                  Core Cell Culture Instrumentation
                </span>
                <h2 className="text-xl sm:text-2xl font-bold text-[#0F2A4A] mt-1">
                  Select an Instrument to Inspect Above
                </h2>
              </div>
              <button
                onClick={handleStartSimulation}
                className="text-xs font-semibold text-[#0F2A4A] hover:underline inline-flex items-center gap-1"
              >
                Open full 31-instrument 3D lab <FiArrowRight />
              </button>
            </div>

            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
              {featuredEquipment.map((eq) => {
                const selected = eq.id === activePreview.id;
                return (
                  <button
                    key={eq.id}
                    onClick={() => {
                      soundEngine.playClick();
                      setPreviewId(eq.id);
                    }}
                    className={`text-left rounded-lg p-4 border transition ${
                      selected
                        ? 'bg-[#EEF3F8] border-[#0F2A4A]'
                        : 'bg-[#F7F9FB] border-[#E2E8F0] hover:bg-white hover:border-[#94A3B8]'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1.5">
                      <span className="font-semibold text-[13px] text-[#0F2A4A]">
                        {eq.name}
                      </span>
                      {selected && <FiCheck className="w-4 h-4 text-[#0F2A4A]" />}
                    </div>
                    <p className="text-xs text-[#475569] line-clamp-2 leading-relaxed">
                      {eq.tagline}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>
        </section>

        {/* Curriculum & Simulator Modes */}
        <section id="curriculum" className="max-w-7xl mx-auto px-4 sm:px-8 py-12">
          <div className="mb-8">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-[#0F2A4A]">
              Simulation Structure
            </span>
            <h2 className="text-xl sm:text-2xl font-bold text-[#0F2A4A] mt-1">
              Learn by Performing Real Laboratory Activities
            </h2>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
            {CURRICULUM_MODULES.map((m) => (
              <div
                key={m.code}
                className="bg-white rounded-xl border border-[#D7E0EA] p-5 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <span className="text-xs font-bold text-[#0F2A4A] tabular-nums">
                      MODULE {m.code}
                    </span>
                    <div className="w-8 h-8 rounded-lg bg-[#EEF3F8] text-[#0F2A4A] flex items-center justify-center">
                      {m.icon}
                    </div>
                  </div>
                  <h3 className="font-semibold text-sm text-[#0F2A4A] mb-2">
                    {m.title}
                  </h3>
                  <p className="text-xs text-[#475569] leading-relaxed">{m.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Aseptic Workflow Bar */}
        <section id="workflow" className="max-w-7xl mx-auto px-4 sm:px-8 py-10 pb-20">
          <div className="bg-[#0F2A4A] text-white rounded-xl p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="max-w-2xl">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-300">
                Competency Certification
              </span>
              <h2 className="text-xl sm:text-2xl font-bold mt-1">
                Ready to Enter the Mammalian Cell Culture Suite?
              </h2>
              <p className="text-xs sm:text-sm text-slate-200 mt-2 leading-relaxed">
                Complete equipment lessons, task selection challenges, practical aseptic
                workflows, safety drills, and the final assessment to generate your PDF training certificate.
              </p>
            </div>
            <button
              onClick={handleStartSimulation}
              className="inline-flex items-center gap-2 rounded-lg bg-white text-[#0F2A4A] hover:bg-[#EEF3F8] font-semibold px-6 py-3.5 text-sm shrink-0 transition"
            >
              <FiAward className="w-4 h-4" />
              Launch 3D Laboratory
            </button>
          </div>
        </section>
      </main>

      <footer className="relative z-10 border-t border-[#DCE4EE] bg-white py-6 px-6">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#64748B]">
          <div className="flex items-center gap-2 font-medium text-[#0F2A4A]">
            <CellLogo className="w-5 h-5" />
            Design and Development of a Virtual Learning Environment for Mammalian Cell Culture Laboratory Training
          </div>
          <div>Interactive 3D WebGL Training Simulator</div>
        </div>
      </footer>
    </div>
  );
}
