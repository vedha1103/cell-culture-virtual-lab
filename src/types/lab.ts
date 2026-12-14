export type SimMode =
  | 'explore'
  | 'learning'
  | 'task_matcher'
  | 'equipment_game'
  | 'procedure'
  | 'safety'
  | 'quiz'
  | 'certificate';

export type IntroPhase =
  | 'idle'
  | 'loading'
  | 'door_opening'
  | 'flythrough'
  | 'welcome'
  | 'ready';

export type EquipmentCategory =
  | 'containment'
  | 'incubation'
  | 'imaging'
  | 'liquid_handling'
  | 'cryo_storage'
  | 'sterilization_safety'
  | 'workstation';

export interface LabZone {
  id: string;
  number: number;
  name: string;
  shortName: string;
  description: string;
  position: [number, number, number];
  cameraOffset: [number, number, number];
  lookAt: [number, number, number];
  accentColor?: string;
}

export interface EquipmentItem {
  id: string;
  name: string;
  category: EquipmentCategory;
  zoneId: string;
  position: [number, number, number];
  rotation?: [number, number, number];
  scale?: number;
  cameraOffset: [number, number, number];
  modelType: EquipmentModelType;
  /** Optional path to an external .glb in /public/models/ if user drops one in */
  glbPath?: string;
  tagline: string;
  purpose: string;
  principle: string;
  applications: string[];
  precautions: string[];
  maintenance: string[];
  interestingFacts: string[];
  realLabUsage: string;
  narrationScript: string;
  specBadges: string[];
  visualAccent: string;
}

export type EquipmentModelType =
  | 'microscope'
  | 'co2_incubator'
  | 'biosafety_cabinet'
  | 'centrifuge'
  | 'pipette'
  | 'petri_dish'
  | 'culture_flask'
  | 'culture_plate'
  | 'cryo_tank'
  | 'ln2_dewar'
  | 'autoclave'
  | 'refrigerator'
  | 'ultra_low_freezer'
  | 'cell_counter'
  | 'vortex_mixer'
  | 'water_bath'
  | 'beaker_set'
  | 'media_bottles'
  | 'ppe_set'
  | 'lab_chair'
  | 'desktop_computer'
  | 'keyboard'
  | 'monitor'
  | 'mouse'
  | 'waste_bin'
  | 'biohazard_bin'
  | 'fire_extinguisher'
  | 'first_aid_box'
  | 'hand_sanitizer'
  | 'emergency_shower'
  | 'eye_wash_station';

export interface ProcedureStep {
  id: string;
  stepNumber: number;
  title: string;
  instruction: string;
  targetEquipmentId: string;
  zoneId: string;
  scientificWhy: string;
  commonMistakeFeedback: Record<string, string>;
  defaultWrongFeedback: string;
  xpReward: number;
  checklistNote: string;
}

export interface SafetyOption {
  id: string;
  label: string;
  isCorrect: boolean;
  explanation: string;
}

export interface SafetyScenario {
  id: string;
  title: string;
  category: string;
  severity: 'High' | 'Critical' | 'Moderate';
  zoneId: string;
  focusEquipmentId: string;
  situation: string;
  visualCue: string;
  options: SafetyOption[];
  xpReward: number;
}

export type QuizQuestionType = 'mcq' | 'scenario' | 'image' | 'drag_drop';

export interface QuizQuestion {
  id: string;
  type: QuizQuestionType;
  category: string;
  prompt: string;
  equipmentVisualId?: string;
  options?: string[];
  correctIndex?: number;
  /** For drag_drop ordering questions */
  orderedItems?: string[];
  explanation: string;
  xpReward: number;
}

export interface AchievementBadge {
  id: string;
  title: string;
  description: string;
  icon: string;
  xpBonus: number;
}
