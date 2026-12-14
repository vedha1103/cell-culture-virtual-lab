import { SafetyScenario } from '@/types/lab';

export const SAFETY_SCENARIOS: SafetyScenario[] = [
  {
    id: 'safety-chemical-spill',
    title: '70% Ethanol & Reagent Spill Near BSC',
    category: 'Chemical Spill',
    severity: 'High',
    zoneId: 'zone-chemical',
    focusEquipmentId: 'fire-extinguisher',
    situation:
      'While wiping down bottles outside the Biosafety Cabinet, a 500 mL bottle of 70% ethanol tips over onto the benchtop near an active power strip.',
    visualCue: 'Flammable vapor cloud accumulating near electrical outlets.',
    xpReward: 50,
    options: [
      {
        id: 'opt-1',
        label: 'Immediately switch off nearby electrical power/ignition sources, alert lab mates, absorb with spill pads wearing nitrile gloves, and ventilate.',
        isCorrect: true,
        explanation:
          'Correct! 70% ethanol is highly flammable (flash point ~21°C). Eliminating ignition sources first prevents flash fires, and absorbent pads contain vapor spread safely.',
      },
      {
        id: 'opt-2',
        label: 'Ignite a Bunsen burner nearby to burn off residual ethanol vapors quickly.',
        isCorrect: false,
        explanation:
          'Dangerous! Open flames near ethanol vapors cause an immediate flash fire or explosion and are banned in modern cell culture facilities.',
      },
      {
        id: 'opt-3',
        label: 'Leave it to evaporate on its own without notifying anyone.',
        isCorrect: false,
        explanation:
          'Incorrect. Uncontained flammable vapors can ignite from equipment relays and pose inhalation and slip hazards.',
      },
    ],
  },
  {
    id: 'safety-broken-glass',
    title: 'Shattered Borosilicate Media Bottle',
    category: 'Broken Glass',
    severity: 'High',
    zoneId: 'zone-waste',
    focusEquipmentId: 'biohazard-bin',
    situation:
      'A glass bottle containing spent DMEM cell culture supernatant slips from a rack and shatters across the laboratory floor.',
    visualCue: 'Bio-contaminated glass shards mixed with liquid growth media.',
    xpReward: 50,
    options: [
      {
        id: 'opt-1',
        label: 'Pick up the large glass pieces carefully with gloved hands and drop them into a regular red biohazard bag.',
        isCorrect: false,
        explanation:
          'Never pick up broken glass with your hands—even through double gloves, shards puncture nitrile easily. Also, glass rips soft biohazard bags and injures waste handlers.',
      },
      {
        id: 'opt-2',
        label: 'Cover the spill with absorbent towels soaked in 10% fresh bleach for 15–20 minutes, collect shards using forceps and a dustpan/brush, and place into a rigid sharps/broken-glass container.',
        isCorrect: true,
        explanation:
          'Spot on! Disinfecting biological media first neutralizes infectious agents, mechanical tools prevent hand lacerations, and rigid puncture-proof containers protect downstream personnel.',
      },
      {
        id: 'opt-3',
        label: 'Sweep the dry glass into the general non-hazardous paper bin.',
        isCorrect: false,
        explanation:
          'Incorrect. Because the bottle held biological cell culture media, it must be decontaminated and segregated into regulated biohazard/sharps disposal.',
      },
    ],
  },
  {
    id: 'safety-improper-ppe',
    title: 'Improper PPE & Exposed Wrists in BSC',
    category: 'Improper PPE',
    severity: 'Moderate',
    zoneId: 'zone-ppe',
    focusEquipmentId: 'ppe-set',
    situation:
      'A trainee enters the facility wearing open-toed sandals, short sleeves without a lab coat, and removes their safety goggles while handling cryogenic LN₂ vials.',
    visualCue: 'High risk of cryo-burn, ocular splash, and culture contamination.',
    xpReward: 45,
    options: [
      {
        id: 'opt-1',
        label: 'Allow them to finish thawing the vial quickly since it only takes 60 seconds.',
        isCorrect: false,
        explanation:
          'Incorrect! Cryovials removed from liquid nitrogen can violently rupture/explode if LN₂ seeped inside, showering plastic shards and -196°C liquid at eye level.',
      },
      {
        id: 'opt-2',
        label: 'Pause work immediately; require closed-toe shoes, cuffed lab coat, safety glasses/face shield, and insulated cryo-gloves before touching the LN₂ tank.',
        isCorrect: true,
        explanation:
          'Correct! Cryogenic handling demands full-face shield + cryo-gloves + closed footwear, while routine culture requires cuffed lab coat and nitrile gloves.',
      },
      {
        id: 'opt-3',
        label: 'Provide only nitrile gloves; lab coats and goggles are optional for mammalian cells.',
        isCorrect: false,
        explanation:
          'Incorrect. Nitrile gloves alone freeze brittle within seconds in liquid nitrogen and offer zero skin or ocular splash protection.',
      },
    ],
  },
  {
    id: 'safety-contamination',
    title: 'Turbid Yellow Culture Media (Bacterial Bloom)',
    category: 'Contamination',
    severity: 'Critical',
    zoneId: 'zone-incubator',
    focusEquipmentId: 'co2-incubator',
    situation:
      'Upon checking the CO₂ incubator, one T-75 flask appears cloudy/turbid and bright yellow. Under the microscope, thousands of rapidly vibrating rods are visible between dead cells.',
    visualCue: 'Confirmed acute bacterial contamination inside shared incubator.',
    xpReward: 55,
    options: [
      {
        id: 'opt-1',
        label: 'Add 5× concentrated Penicillin-Streptomycin to the flask and put it back in the incubator to rescue the cells.',
        isCorrect: false,
        explanation:
          'Dangerous practice! High antibiotic doses mask cryptic contamination, select resistant strains, alter cellular gene expression, and risk spreading bacteria to every other user’s flasks.',
      },
      {
        id: 'opt-2',
        label: 'Keep the flask sealed, neutralize liquid with 10% bleach (or autoclave), discard in biohazard waste, disinfect the incubator shelf with 70% ethanol, and inspect neighboring flasks.',
        isCorrect: true,
        explanation:
          'Exactly right! Prompt containment, bleach/autoclave inactivation, and shelf decontamination protect the entire laboratory’s cell stocks.',
      },
      {
        id: 'opt-3',
        label: 'Pour the contaminated media straight down the hand-washing sink.',
        isCorrect: false,
        explanation:
          'Incorrect. Untreated biological cultures must never be poured down hand-washing sinks—aerosols contaminate the sink and plumbing.',
      },
    ],
  },
  {
    id: 'safety-fire',
    title: 'Electrical Spark & Flame Inside Laminar Hood',
    category: 'Fire',
    severity: 'Critical',
    zoneId: 'zone-bsc',
    focusEquipmentId: 'fire-extinguisher',
    situation:
      'Residual ethanol vapors inside a Biosafety Cabinet ignite from a faulty pipette-aid charger, causing flames along the stainless work deck.',
    visualCue: 'Active ethanol flame under vertical airflow.',
    xpReward: 60,
    options: [
      {
        id: 'opt-1',
        label: 'Leave the BSC blower running at max speed to blow out the fire.',
        isCorrect: false,
        explanation:
          'Critical mistake! Continuous airflow feeds oxygen to the fire and can spread burning droplets through the HEPA filter.',
      },
      {
        id: 'opt-2',
        label: 'Turn off BSC power/blower, close the sash if safe, pull the fire alarm if needed, and use a CO₂/ABC extinguisher via the PASS method (Pull, Aim, Squeeze, Sweep).',
        isCorrect: true,
        explanation:
          'Correct! Cutting blower power stops forced oxygen feeding, and a CO₂/ABC extinguisher suppresses Class B solvent and Class C electrical fires safely.',
      },
      {
        id: 'opt-3',
        label: 'Throw a beaker of water from the water bath onto the burning ethanol.',
        isCorrect: false,
        explanation:
          'Hazardous! Water spreads burning ethanol across the bench and risks electrocution near energized cabinet electronics.',
      },
    ],
  },
  {
    id: 'safety-needle-injury',
    title: 'Accidental Puncture / Splash Exposure',
    category: 'Needle Injury',
    severity: 'Critical',
    zoneId: 'zone-eyewash',
    focusEquipmentId: 'eye-wash-station',
    situation:
      'While aspirating BSL-2 transfected cells, a sharp glass Pasteur pipette snaps and punctures a researcher’s gloved finger; simultaneously, a droplet splashes near the eye.',
    visualCue: 'Dual percutaneous puncture and potential mucosal splash.',
    xpReward: 60,
    options: [
      {
        id: 'opt-1',
        label: 'Flush eyes immediately at the Eye Wash Station for 15 minutes (holding eyelids open), wash the puncture wound with soap and running water, apply sterile dressing from First Aid, and report immediately to Occupational Health.',
        isCorrect: true,
        explanation:
          'Textbook emergency response! Rapid 15-minute irrigation minimizes pathogen uptake, soap-and-water washing cleans the puncture without harsh caustic bleach on tissue, and medical reporting ensures timely post-exposure care.',
      },
      {
        id: 'opt-2',
        label: 'Soak the bleeding finger in undiluted household bleach to sterilize the wound.',
        isCorrect: false,
        explanation:
          'Never apply bleach or harsh caustics to open wounds—it destroys healthy tissue and drives inflammation without improving safety over soap and water.',
      },
      {
        id: 'opt-3',
        label: 'Put on a fresh glove over the bleeding finger and finish the experiment before reporting.',
        isCorrect: false,
        explanation:
          'Incorrect. Immediate washing/irrigation and prompt reporting are time-critical for biological exposure management.',
      },
    ],
  },
];
