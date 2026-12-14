import { QuizQuestion } from '@/types/lab';

export const QUIZ_QUESTIONS: QuizQuestion[] = [
  {
    id: 'q1',
    type: 'mcq',
    category: 'Incubation Physiology',
    prompt: 'Why is 5.0% CO₂ maintained inside a mammalian cell culture incubator?',
    options: [
      'It serves as the primary carbon nutrient for glycolysis.',
      'It buffers sodium bicarbonate in culture media to maintain physiological pH (7.2–7.4).',
      'It sterilizes airborne bacterial spores inside the chamber.',
      'It prevents water evaporation from the humidity pan.',
    ],
    correctIndex: 1,
    explanation:
      'Dissolved CO₂ forms carbonic acid (H₂CO₃), establishing an equilibrium with NaHCO₃ in DMEM/RPMI media to hold pH steady between 7.2 and 7.4.',
    xpReward: 25,
  },
  {
    id: 'q2',
    type: 'image',
    category: 'Instrument Recognition',
    equipmentVisualId: 'biosafety-cabinet',
    prompt: 'Examine this containment unit with a vertical laminar HEPA curtain and front glass sash. Which protection profile does a Class II Type A2 Biosafety Cabinet provide?',
    options: [
      'Product protection only (protects cells, blows aerosols at the user).',
      'Personnel, environmental, and product (cell culture) protection simultaneously.',
      'Volatile toxic chemical fume extraction without HEPA filtration.',
      'High-pressure steam sterilization at 121°C.',
    ],
    correctIndex: 1,
    explanation:
      'A Class II Type A2 BSC protects the user via the inward front air curtain, the cell culture via HEPA-filtered vertical laminar downflow, and the environment via HEPA-filtered exhaust.',
    xpReward: 25,
  },
  {
    id: 'q3',
    type: 'scenario',
    category: 'Aseptic Troubleshooting',
    prompt: 'You retrieve your DMEM + phenol red flask from the incubator and notice the medium has turned bright orange-yellow and slightly cloudy. What is the most appropriate scientific conclusion?',
    options: [
      'CO₂ supply ran out, making the medium overly alkaline.',
      'Acidification from extreme cell overgrowth or acute microbial contamination.',
      'The water bath temperature was set 1°C too low.',
      'The flask cap was left completely sealed with a vented filter.',
    ],
    correctIndex: 1,
    explanation:
      'Phenol red shifts yellow below pH 6.8. Combined with cloudiness/turbidity, this strongly indicates bacterial contamination or severe metabolic lactic acid buildup.',
    xpReward: 30,
  },
  {
    id: 'q4',
    type: 'drag_drop',
    category: 'Workflow Ordering',
    prompt: 'Arrange the core steps of mammalian cell subculturing (passaging) in the correct chronological sequence from top to bottom:',
    orderedItems: [
      'Don PPE, sanitize gloves, and purge the Class II Biosafety Cabinet',
      'Inspect flask confluency under the Inverted Microscope',
      'Aspirate spent media, wash with Ca²⁺/Mg²⁺-free PBS, and add Trypsin-EDTA',
      'Neutralize trypsin with FBS-containing media and centrifuge at 200 × g',
      'Resuspend cell pellet, count viability, seed new flask, and incubate at 37°C / 5% CO₂',
    ],
    explanation:
      'Always verify culture health microscopically before opening in a running BSC, wash out divalent cations (Ca²⁺/Mg²⁺) that inhibit trypsin, neutralize trypsin with serum, pellet gently, and seed into fresh pre-warmed media.',
    xpReward: 40,
  },
  {
    id: 'q5',
    type: 'mcq',
    category: 'Disinfection Science',
    prompt: 'Why is 70% ethanol more effective for surface disinfection in a cell culture lab than 100% absolute ethanol?',
    options: [
      '70% ethanol is completely non-flammable.',
      'The 30% water slows evaporation and enables alcohol to penetrate microbial cell membranes and denature proteins.',
      '100% ethanol freezes inside the biosafety cabinet.',
      '70% ethanol dissolves plastic culture flasks for easier recycling.',
    ],
    correctIndex: 1,
    explanation:
      'Pure 100% ethanol rapidly dehydrates/coagulates outer cell-wall proteins and evaporates before entering the microbe, whereas 70% ethanol penetrates thoroughly.',
    xpReward: 25,
  },
  {
    id: 'q6',
    type: 'image',
    category: 'Cryopreservation Safety',
    equipmentVisualId: 'cryo-tank',
    prompt: 'When retrieving a cryovial from this -196°C Liquid Nitrogen Cryogenic Tank, why do standard protocols store vials in the vapor phase and thaw rapidly at 37°C?',
    options: [
      'To keep vials warm enough for continuous cell division during storage.',
      'Vapor phase prevents liquid N₂ from leaking into vials (explosion risk on thaw), and rapid 37°C warming minimizes lethal intracellular ice recrystallization.',
      'Because DMSO only dissolves in liquid nitrogen above 0°C.',
      'To avoid having to wear cryogenic gloves or a face shield.',
    ],
    correctIndex: 1,
    explanation:
      'Vapor-phase storage eliminates liquid N₂ ingress into cryovials, and rapid 37°C thawing moves cells quickly past the -20°C to 0°C ice-recrystallization danger zone before diluting toxic DMSO.',
    xpReward: 30,
  },
  {
    id: 'q7',
    type: 'scenario',
    category: 'Centrifugation Physics',
    prompt: 'You have 1 conical 15 mL tube containing 10 mL of HEK293 cell suspension to spin at 200 × g for 5 minutes. What must you place in the opposite rotor bucket?',
    options: [
      'Nothing; 10 mL is light enough not to affect a benchtop centrifuge.',
      'An identical 15 mL conical tube filled with an equal mass/volume (10 mL) of water directly opposite.',
      'A 50 mL conical tube filled halfway with ethanol.',
      'Two empty open caps.',
    ],
    correctIndex: 1,
    explanation:
      'Centrifuge rotors must always be balanced symmetrically by exact mass/weight across the spindle axis to prevent bearing damage, rotor failure, and bio-aerosol release.',
    xpReward: 25,
  },
  {
    id: 'q8',
    type: 'mcq',
    category: 'Biosafety & Waste',
    prompt: 'Where should a used disposable serological pipette or broken glass Pasteur pipette contaminated with mammalian cells be discarded?',
    options: [
      'The blue general paper recycling bin.',
      'An open cardboard box on the benchtop.',
      'A rigid, puncture-resistant biohazard sharps/pipette container for autoclaving.',
      'The 37°C water bath drain.',
    ],
    correctIndex: 2,
    explanation:
      'Sharp tips and glass pipettes tear soft autoclave bags; rigid puncture-proof biohazard containers protect waste handlers and allow safe autoclaving.',
    xpReward: 25,
  },
];
