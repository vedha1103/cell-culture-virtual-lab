import { AchievementBadge } from '@/types/lab';

export const ACHIEVEMENT_BADGES: AchievementBadge[] = [
  {
    id: 'curious-explorer',
    title: 'Lab Explorer',
    description: 'Inspected at least 5 laboratory instruments in 3D.',
    icon: 'microscope',
    xpBonus: 50,
  },
  {
    id: 'equipment-specialist',
    title: 'Instrument Specialist',
    description: 'Explored 15+ unique pieces of cell culture equipment.',
    icon: 'layers',
    xpBonus: 50,
  },
  {
    id: 'scholar',
    title: 'Cell Culture Scholar',
    description: 'Completed 10+ instrument study modules in Learning Mode.',
    icon: 'book',
    xpBonus: 50,
  },
  {
    id: 'aseptic-master',
    title: 'Aseptic Workflow Master',
    description: 'Completed all 10 practical mammalian cell culture steps.',
    icon: 'check',
    xpBonus: 50,
  },
  {
    id: 'eagle-eye',
    title: 'Equipment Spotter',
    description: 'Completed the 3D Equipment Identification Challenge.',
    icon: 'target',
    xpBonus: 50,
  },
  {
    id: 'biosafety-guardian',
    title: 'Biosafety Guardian',
    description: 'Resolved all 6 laboratory safety emergency scenarios.',
    icon: 'shield',
    xpBonus: 50,
  },
  {
    id: 'certified-scientist',
    title: 'Certified Cell Biologist',
    description: 'Scored 75% or higher on the Comprehensive Assessment Quiz.',
    icon: 'award',
    xpBonus: 50,
  },
];
