import { motion } from 'framer-motion';
import { jsPDF } from 'jspdf';
import { FiAward, FiDownload, FiX } from 'react-icons/fi';
import { useLabStore } from '@/store/useLabStore';
import { soundEngine } from '@/audio/soundEngine';

export function CertificateModal() {
  const mode = useLabStore((s) => s.mode);
  const setMode = useLabStore((s) => s.setMode);
  const studentName = useLabStore((s) => s.studentName);
  const setStudentName = useLabStore((s) => s.setStudentName);
  const xp = useLabStore((s) => s.xp);
  const quizScore = useLabStore((s) => s.quizScore);
  const quizTotal = useLabStore((s) => s.quizTotal);
  const completedProcedureIds = useLabStore((s) => s.completedProcedureIds);

  if (mode !== 'certificate') return null;

  const today = new Date().toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  const handleDownloadPdf = () => {
    soundEngine.playCorrect();
    const doc = new jsPDF({ orientation: 'landscape', unit: 'mm', format: 'a4' });

    // Clean biomedical light background & frame
    doc.setFillColor(247, 249, 251);
    doc.rect(0, 0, 297, 210, 'F');

    doc.setFillColor(255, 255, 255);
    doc.roundedRect(14, 14, 269, 182, 4, 4, 'F');

    doc.setDrawColor(15, 42, 74);
    doc.setLineWidth(1.2);
    doc.roundedRect(18, 18, 261, 174, 3, 3, 'S');

    doc.setDrawColor(30, 78, 121);
    doc.setLineWidth(0.4);
    doc.roundedRect(21, 21, 255, 168, 2, 2, 'S');

    // Header
    doc.setTextColor(15, 42, 74);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(11);
    doc.text('BIOMEDICAL CELL CULTURE TRAINING ACADEMY', 148.5, 38, { align: 'center' });

    doc.setTextColor(31, 41, 55);
    doc.setFontSize(28);
    doc.text('Certificate of Laboratory Training', 148.5, 54, { align: 'center' });

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(12);
    doc.setTextColor(100, 116, 139);
    doc.text('This certifies that', 148.5, 72, { align: 'center' });

    // Student Name
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(26);
    doc.setTextColor(15, 42, 74);
    doc.text(studentName.trim() || 'Trainee Researcher', 148.5, 90, {
      align: 'center',
    });

    doc.setDrawColor(203, 213, 225);
    doc.line(78, 95, 219, 95);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(12);
    doc.setTextColor(55, 65, 81);
    doc.text(
      'has successfully completed pre-entry simulation training in the',
      148.5,
      108,
      { align: 'center' }
    );
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(14);
    doc.setTextColor(31, 41, 55);
    doc.text(
      'Design and Development of a Virtual Learning Environment for Mammalian Cell Culture Laboratory Training',
      148.5,
      118,
      { align: 'center' }
    );

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(10.5);
    doc.setTextColor(100, 116, 139);
    doc.text(
      `Practical Steps Completed: ${completedProcedureIds.length}/10   •   Assessment Score: ${quizScore}/${quizTotal}   •   Earned XP: ${xp}`,
      148.5,
      132,
      { align: 'center' }
    );

    // Signatures & Date
    doc.setDrawColor(148, 163, 184);
    doc.line(48, 164, 118, 164);
    doc.line(179, 164, 249, 164);

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(11);
    doc.setTextColor(31, 41, 55);
    doc.text(today, 83, 160, { align: 'center' });
    doc.setFont('helvetica', 'italic');
    doc.text('Dr. Elena Vance, Ph.D.', 214, 160, { align: 'center' });

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9.5);
    doc.setTextColor(100, 116, 139);
    doc.text('Completion Date', 83, 171, { align: 'center' });
    doc.text('Laboratory Director (Instructor Signature)', 214, 171, {
      align: 'center',
    });

    doc.save('CellCore-Cell-Culture-Training-Certificate.pdf');
  };

  return (
    <div className="fixed inset-0 z-40 bg-slate-900/20 backdrop-blur-sm flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        className="glass-panel-strong rounded-3xl w-full max-w-2xl overflow-hidden"
      >
        <div className="px-6 py-4 border-b border-slate-200/80 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <FiAward className="w-5 h-5 text-[#0F2A4A]" />
            <h2 className="font-bold text-lg text-[#1F2937]">
              Completion Certificate Generator
            </h2>
          </div>
          <button
            onClick={() => setMode('explore')}
            className="p-2 rounded-xl hover:bg-slate-100 text-[#64748B]"
            aria-label="Close certificate"
          >
            <FiX className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-5">
          <div>
            <label className="block text-xs font-semibold text-[#4B5563] mb-1.5">
              Student / Researcher Name
            </label>
            <input
              type="text"
              value={studentName}
              onChange={(e) => setStudentName(e.target.value)}
              placeholder="Enter full name for certificate…"
              className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#0F2A4A]/30"
            />
          </div>

          {/* Live Certificate Preview Card */}
          <div className="rounded-2xl bg-white border-2 border-[#0F2A4A]/35 p-6 text-center shadow-sm relative overflow-hidden">
            <div className="text-[10px] font-bold tracking-[0.22em] text-[#0F2A4A] uppercase">
              Biomedical Cell Culture Training Academy
            </div>
            <h3 className="text-xl font-bold text-[#1F2937] mt-1">
              Certificate of Laboratory Training
            </h3>
            <p className="text-xs text-[#64748B] mt-3">Awarded to</p>
            <div className="text-2xl font-bold text-[#0F2A4A] my-1">
              {studentName.trim() || 'Trainee Researcher'}
            </div>
            <p className="text-xs text-[#4B5563] max-w-md mx-auto">
              For completing interactive training in the{' '}
              <strong>Virtual Mammalian Cell Culture Laboratory</strong>.
            </p>

            <div className="grid grid-cols-3 gap-2 mt-5 pt-4 border-t border-slate-100 text-[11px]">
              <div>
                <div className="font-semibold text-[#1F2937]">{today}</div>
                <div className="text-[#94A3B8]">Completion Date</div>
              </div>
              <div>
                <div className="font-semibold text-[#0F2A4A]">
                  {xp} XP • {quizScore}/{quizTotal} Quiz
                </div>
                <div className="text-[#94A3B8]">Performance</div>
              </div>
              <div>
                <div className="font-semibold italic text-[#1F2937]">
                  Dr. Elena Vance, Ph.D.
                </div>
                <div className="text-[#94A3B8]">Instructor Signature</div>
              </div>
            </div>
          </div>

          <button
            onClick={handleDownloadPdf}
            className="w-full py-3 rounded-2xl bg-gradient-to-r from-[#0F2A4A] to-[#1E4E79] text-white font-semibold text-sm shadow-clinical flex items-center justify-center gap-2 hover:opacity-95 transition"
          >
            <FiDownload className="w-4 h-4" />
            Download Official PDF Certificate
          </button>
        </div>
      </motion.div>
    </div>
  );
}
