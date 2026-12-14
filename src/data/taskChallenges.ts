export interface LabTaskChallenge {
  id: string;
  taskNumber: number;
  category: string;
  scenario: string;
  objective: string;
  targetEquipmentId: string;
  hintZoneId: string;
  successExplanation: string;
  specificWrongFeedback: Record<string, string>;
  xpReward: number;
}

export const LAB_TASK_CHALLENGES: LabTaskChallenge[] = [
  {
    id: 'task-1',
    taskNumber: 1,
    category: 'Aseptic Containment',
    scenario:
      'You are ready to open a sterile T-75 flask of HEK293 cells and aspirate spent media without exposing the culture to room bacteria or exposing yourself to aerosols.',
    objective: 'Select the primary containment equipment where all open cell culture work must be performed.',
    targetEquipmentId: 'biosafety-cabinet',
    hintZoneId: 'zone-bsc',
    successExplanation:
      'Correct! The Biosafety Cabinet Class II creates a sterile HEPA-filtered vertical laminar curtain that protects both your cells and you.',
    specificWrongFeedback: {
      'co2-incubator': 'The CO₂ incubator grows cells long-term—never open flasks or pipette inside it!',
      'beaker-set': 'An open benchtop has room air currents carrying fungal spores and bacteria.',
    },
    xpReward: 40,
  },
  {
    id: 'task-2',
    taskNumber: 2,
    category: 'Cell Inspection',
    scenario:
      'Before passaging your HeLa cells, you need to check whether the monolayer has reached 80% confluency and confirm there is no bacterial cloudiness—without opening the flask.',
    objective: 'Select the instrument used to observe living adherent cells directly through the bottom of a culture flask.',
    targetEquipmentId: 'microscope',
    hintZoneId: 'zone-microscope',
    successExplanation:
      'Spot on! The Inverted Phase-Contrast Microscope illuminates from above and views upward through the flask bottom, keeping cultures sterile and alive.',
    specificWrongFeedback: {
      'cell-counter': 'An automated cell counter requires detaching and staining a 10 µL sample first—it cannot view an intact monolayer inside a T-75 flask.',
    },
    xpReward: 40,
  },
  {
    id: 'task-3',
    taskNumber: 3,
    category: 'Post-Thaw Recovery',
    scenario:
      'You just thawed a vial of cryopreserved CHO cells containing 10% DMSO cryoprotectant, which becomes toxic to cells at 37°C. You need to gently pellet the cells to remove the DMSO supernatant.',
    objective: 'Select the equipment that separates mammalian cells from liquid media at 200 × g.',
    targetEquipmentId: 'centrifuge',
    hintZoneId: 'zone-centrifuge',
    successExplanation:
      'Excellent! Gentle centrifugation at 200 × g for 5 minutes pellets viable mammalian cells at the bottom of a conical tube so DMSO can be aspirated cleanly.',
    specificWrongFeedback: {
      'vortex-mixer': 'Never vortex live mammalian cells—the shear stress tears cell membranes apart!',
    },
    xpReward: 45,
  },
  {
    id: 'task-4',
    taskNumber: 4,
    category: 'Reagent Preparation',
    scenario:
      'Your bottle of DMEM + 10% FBS medium was just taken out of the 4°C refrigerator. Adding ice-cold media directly onto cells causes thermal shock and detachment.',
    objective: 'Select the instrument used to bring refrigerated media quickly to 37°C.',
    targetEquipmentId: 'water-bath',
    hintZoneId: 'zone-media',
    successExplanation:
      'Correct! The 37°C Water Bath warms media rapidly and uniformly. Just remember to keep bottle caps above the waterline and spray with 70% ethanol afterward!',
    specificWrongFeedback: {
      'co2-incubator': 'Warming cold bottles inside the CO₂ incubator steals heat from growing cultures and raises contamination risk.',
      'autoclave': '121°C steam in an autoclave would destroy heat-sensitive FBS growth factors, vitamins, and L-glutamine!',
    },
    xpReward: 40,
  },
  {
    id: 'task-5',
    taskNumber: 5,
    category: 'Long-Term Growth',
    scenario:
      'You have seeded 500,000 cells into a fresh T-75 vented flask with phenol-red buffered DMEM. They now need 48 hours at physiological temperature and buffered pH (7.2–7.4).',
    objective: 'Select the chamber that maintains 37.0°C, 5.0% CO₂, and >93% humidity.',
    targetEquipmentId: 'co2-incubator',
    hintZoneId: 'zone-incubator',
    successExplanation:
      'Right! The CO₂ Incubator supplies 5% CO₂ to buffer sodium bicarbonate in the media while keeping temperature at 37.0°C and humidity high to prevent evaporation.',
    specificWrongFeedback: {
      'laboratory-refrigerator': '4°C arrests cell division; mammalian lines require 37°C.',
      'water-bath': 'A water bath warms reagents, but lacks sterile 5% CO₂ gas buffering for multi-day culture.',
    },
    xpReward: 40,
  },
  {
    id: 'task-6',
    taskNumber: 6,
    category: 'Viability & Seeding Math',
    scenario:
      'Your experiment requires seeding exactly 2.0 × 10⁵ viable cells per well into a 6-well plate. You mixed 10 µL of cell suspension 1:1 with Trypan Blue dye.',
    objective: 'Select the benchtop analyzer that measures live/dead cell percentage and concentration (cells/mL).',
    targetEquipmentId: 'cell-counter',
    hintZoneId: 'zone-workbench',
    successExplanation:
      'Correct! The Automated Cell Counter uses Trypan Blue exclusion optics to report exact live cell concentration and percent viability in seconds.',
    specificWrongFeedback: {
      'microscope': 'While you can manually count on a hemocytometer under a microscope, the Automated Cell Counter directly processes the Trypan Blue slide for rapid concentration math.',
    },
    xpReward: 45,
  },
  {
    id: 'task-7',
    taskNumber: 7,
    category: 'Cryopreservation Banking',
    scenario:
      'You prepared low-passage master cell stock vials cooled overnight at -80°C and now need to archive them for multi-year storage below -150°C.',
    objective: 'Select the liquid nitrogen vessel designed for long-term master cell banking.',
    targetEquipmentId: 'cryo-tank',
    hintZoneId: 'zone-freezer',
    successExplanation:
      'Spot on! The Cryogenic Storage Tank preserves mammalian cell stocks indefinitely in liquid nitrogen vapor (-150°C to -196°C) where metabolism stops completely.',
    specificWrongFeedback: {
      'ultra-low-freezer': '-80°C is ideal for overnight controlled-rate freezing, but cell viability drops over months compared to -196°C liquid nitrogen banking.',
    },
    xpReward: 45,
  },
  {
    id: 'task-8',
    taskNumber: 8,
    category: 'Sterilization & Waste',
    scenario:
      'A bag of spent cell culture flasks, contaminated pipette tips, and soiled gloves is 3/4 full and must be completely sterilized before leaving the facility.',
    objective: 'Select the pressurized 121°C steam sterilizer used to decontaminate biological waste and glassware.',
    targetEquipmentId: 'autoclave',
    hintZoneId: 'zone-waste',
    successExplanation:
      'Correct! The Autoclave uses saturated pressurized steam at 121°C (15 psi) to destroy bacteria, viruses, and resistant spores prior to disposal.',
    specificWrongFeedback: {
      'biohazard-bin': 'The Biohazard Bin holds infectious waste safely, but the Autoclave is the active machine that sterilizes it at 121°C!',
    },
    xpReward: 45,
  },
];
