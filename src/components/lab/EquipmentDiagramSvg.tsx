import { EquipmentItem } from '@/types/lab';

interface EquipmentDiagramSvgProps {
  item: EquipmentItem;
}

/**
 * Clean clinical biomedical schematic / reference visual for the Equipment Info Panel
 * and Quiz Image Questions.
 */
export function EquipmentDiagramSvg({ item }: EquipmentDiagramSvgProps) {
  const accent = item.visualAccent || '#0F2A4A';

  return (
    <div className="w-full h-52 rounded-2xl bg-gradient-to-br from-[#F7F9FB] via-[#FFFFFF] to-[#EEF3F8] border border-[#DDE7F2] p-4 flex flex-col justify-between relative overflow-hidden">
      {/* Technical blueprint grid */}
      <svg
        className="absolute inset-0 w-full h-full opacity-35 pointer-events-none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <pattern id={`grid-${item.id}`} width="24" height="24" patternUnits="userSpaceOnUse">
            <path d="M 24 0 L 0 0 0 24" fill="none" stroke="#CBD5E1" strokeWidth="0.6" />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill={`url(#grid-${item.id})`} />
      </svg>

      <div className="relative z-10 flex items-center justify-between text-[11px] font-semibold">
        <span className="px-2.5 py-0.5 rounded-full bg-white border border-slate-200 text-[#1F2937]">
          CLINICAL SCHEMATIC
        </span>
        <span style={{ color: accent }}>{item.category.replace('_', ' ').toUpperCase()}</span>
      </div>

      {/* Equipment-specific crisp technical SVG */}
      <div className="relative z-10 flex items-center justify-center my-1">
        <svg width="190" height="105" viewBox="0 0 190 105" fill="none">
          {item.modelType === 'biosafety_cabinet' && (
            <g>
              <rect x="35" y="10" width="120" height="72" rx="6" fill="#FFFFFF" stroke="#0F2A4A" strokeWidth="2" />
              <rect x="44" y="24" width="102" height="44" rx="3" fill="#E0F2FE" stroke="#1E4E79" strokeWidth="1.5" />
              <path d="M62 28 V60 M95 28 V60 M128 28 V60" stroke="#0F2A4A" strokeWidth="1.5" strokeDasharray="3 3" />
              <polygon points="62,62 58,56 66,56" fill="#0F2A4A" />
              <polygon points="95,62 91,56 99,56" fill="#0F2A4A" />
              <polygon points="128,62 124,56 132,56" fill="#0F2A4A" />
              <rect x="48" y="82" width="8" height="16" fill="#94A3B8" />
              <rect x="134" y="82" width="8" height="16" fill="#94A3B8" />
            </g>
          )}
          {item.modelType === 'co2_incubator' && (
            <g>
              <rect x="52" y="8" width="86" height="88" rx="6" fill="#FFFFFF" stroke="#38C172" strokeWidth="2" />
              <rect x="62" y="28" width="66" height="58" rx="3" fill="#FFF7ED" stroke="#C8845B" strokeWidth="1.5" />
              <line x1="65" y1="48" x2="125" y2="48" stroke="#C8845B" strokeWidth="2" />
              <line x1="65" y1="68" x2="125" y2="68" stroke="#C8845B" strokeWidth="2" />
              <rect x="66" y="12" width="58" height="12" rx="2" fill="#0F172A" />
              <text x="95" y="21" textAnchor="middle" fill="#38C172" fontSize="7" fontWeight="bold">
                37.0°C | 5.0% CO₂
              </text>
            </g>
          )}
          {item.modelType === 'microscope' && (
            <g>
              <rect x="55" y="80" width="80" height="12" rx="4" fill="#FFFFFF" stroke="#1E4E79" strokeWidth="2" />
              <path d="M115 80 V24 H78 V38" stroke="#1F2937" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" />
              <rect x="62" y="54" width="48" height="6" rx="2" fill="#0F2A4A" />
              <circle cx="82" cy="50" r="6" fill="#FB7185" opacity="0.8" />
              <line x1="82" y1="36" x2="82" y2="46" stroke="#1E4E79" strokeWidth="3" strokeDasharray="2 2" />
            </g>
          )}
          {item.modelType === 'cryo_tank' && (
            <g>
              <rect x="62" y="18" width="66" height="72" rx="10" fill="#E2E8F0" stroke="#0F2A4A" strokeWidth="2" />
              <rect x="62" y="26" width="66" height="10" fill="#0F2A4A" />
              <rect x="78" y="8" width="34" height="12" rx="3" fill="#CBD5E1" stroke="#64748B" strokeWidth="1.5" />
              <text x="95" y="64" textAnchor="middle" fill="#1F2937" fontSize="11" fontWeight="bold">
                -196°C LN₂
              </text>
            </g>
          )}
          {item.modelType !== 'biosafety_cabinet' &&
            item.modelType !== 'co2_incubator' &&
            item.modelType !== 'microscope' &&
            item.modelType !== 'cryo_tank' && (
              <g>
                <rect x="42" y="14" width="106" height="76" rx="12" fill="#FFFFFF" stroke={accent} strokeWidth="2" />
                <circle cx="95" cy="48" r="22" fill="#EEF3F8" stroke={accent} strokeWidth="2" />
                <circle cx="95" cy="48" r="9" fill={accent} opacity="0.25" />
                <text x="95" y="81" textAnchor="middle" fill="#475569" fontSize="8" fontWeight="bold">
                  {item.specBadges[0] || 'BIOMEDICAL UNIT'}
                </text>
              </g>
            )}
        </svg>
      </div>

      <div className="relative z-10 flex items-center justify-between text-[11px] text-[#64748B]">
        <span>{item.name}</span>
        <span className="font-medium text-[#1F2937]">{item.specBadges[0]}</span>
      </div>
    </div>
  );
}
