/**
 * Five Microscopic Adventures (Human Body & Plant Science) for Portal 6: Micro-Bot Explorer.
 * Total collectible Science Bots: 12 (2 + 2 + 2 + 3 + 3).
 */

export const MICRO_MISSIONS = [
  {
    id: 'bloodstream-express',
    index: 0,
    name: 'Bloodstream Express',
    subtitle: 'Heart, Lungs & Oxygen Delivery',
    icon: '🫀',
    orbGradient: 'radial-gradient(circle at 35% 30%, #ff8599, #dc2626 62%, #7f1d1d)',
    conceptTag: 'Circulatory System',
    zone: 'blood',
    missionHint: 'Steer Micro-Astro’s Submarine (drag/tap or Arrow keys)! Scoop up 5 Oxygen Bubbles (🫧 O₂) and swim to the Muscle Station on the right to deliver them!',
    deliveryZone: { x: 0.86, y: 0.5, r: 0.11, label: '💪 MUSCLE CELL', icon: '💪' },
    objectives: [
      { kind: 'oxygen', label: 'Oxygen Delivered', icon: '🫧', target: 5, needsDelivery: true },
    ],
    spawnSpec: [
      { kind: 'oxygen', icon: '🫧', label: 'O₂', count: 5, color: '#38e8ff' },
    ],
    bots: [
      {
        id: 'micro-heart',
        name: 'Heart-Bot',
        badge: '❤️',
        fact: 'Your heart is a tireless muscle that beats around 100,000 times EVERY single day, pumping blood everywhere in your body!',
      },
      {
        id: 'micro-oxy',
        name: 'Oxy-Bot',
        badge: '🫧',
        fact: 'Red blood cells pick up fresh oxygen in your lungs and deliver it to muscles so you can run, jump, and play!',
      },
    ],
    quiz: {
      intro: 'Pass the Circulatory Check to unlock Germ Busters!',
      questions: [
        {
          prompt: 'Which organ acts like a super pump pushing oxygen-rich blood through your entire body?',
          options: ['Your heart', 'Your fingernails', 'Your kneecap'],
          correctIndex: 0,
          hint: 'Place your hand on your chest after running—feel it thumping!',
          successNote: 'Awesome! Your heart pumps blood nonstop through miles of blood vessels!',
        },
        {
          prompt: 'Where do red blood cells pick up fresh oxygen (O₂) before delivering it to your muscles?',
          options: ['In your shoes', 'In your lungs when you breathe in!', 'In your elbows'],
          correctIndex: 1,
          hint: 'Take a deep breath—which organs fill up with fresh air?',
          successNote: 'Spot on! Lungs pass oxygen straight into your bloodstream!',
        },
      ],
    },
  },

  {
    id: 'germ-busters',
    index: 1,
    name: 'Germ Busters!',
    subtitle: 'White Blood Cells & Immune Defense',
    icon: '🛡️',
    orbGradient: 'radial-gradient(circle at 35% 30%, #67e8f9, #0284c7 60%, #075985)',
    conceptTag: 'Immune System',
    zone: 'immune',
    missionHint: 'Silly green Cold Germs (🦠) sneaked in! Steer Micro-Astro right through all 6 Germs to zap them with your White Blood Cell Shield!',
    deliveryZone: null,
    objectives: [
      { kind: 'germ', label: 'Germs Zapped', icon: '🦠', target: 6, needsDelivery: false },
    ],
    spawnSpec: [
      { kind: 'germ', icon: '🦠', label: 'Germ', count: 6, color: '#4ade80', speed: 0.08 },
    ],
    bots: [
      {
        id: 'micro-immune',
        name: 'Immune-Bot',
        badge: '🛡️',
        fact: 'White blood cells are your body’s microscopic superheroes—they hunt down and gobble up invading germs!',
      },
      {
        id: 'micro-cell',
        name: 'Cell-Bot',
        badge: '🩸',
        fact: 'Washing your hands with soap washes germs away before your immune system even has to fight them!',
      },
    ],
    quiz: {
      intro: 'Pass the Immune Defense Check to unlock Brain Spark Highway!',
      questions: [
        {
          prompt: 'Which tiny cells in your blood act like bodyguards fighting off germs and viruses?',
          options: ['White blood cells', 'Hair strands', 'Bone dust'],
          correctIndex: 0,
          hint: 'Think of the superhero shield Micro-Astro just used to zap the cartoon germs!',
          successNote: 'Immune hero! White blood cells patrol your bloodstream 24/7!',
        },
        {
          prompt: 'What is one of the best everyday ways to help your immune system stay strong?',
          options: [
            'Washing hands with soap, eating healthy food, and getting good sleep',
            'Never drinking water',
            'Staying awake all night',
          ],
          correctIndex: 0,
          hint: 'Clean hands + good food + good sleep keep white blood cells charged up!',
          successNote: 'Healthy scientist! Good habits give your immune system superpowers!',
        },
      ],
    },
  },

  {
    id: 'brain-highway',
    index: 2,
    name: 'Brain Spark Highway',
    subtitle: 'Neurons, Signals & The 5 Senses',
    icon: '🧠',
    orbGradient: 'radial-gradient(circle at 35% 30%, #93c5fd, #0b74e8 58%, #1e3a8a)',
    conceptTag: 'Nervous System',
    zone: 'brain',
    missionHint: 'Collect all 5 Electric Nerve Signals (⚡) and carry them to the Brain Command Core to light up all 5 Senses!',
    deliveryZone: { x: 0.5, y: 0.5, r: 0.11, label: '🧠 BRAIN CORE', icon: '🧠' },
    objectives: [
      { kind: 'spark', label: 'Nerve Sparks Delivered', icon: '⚡', target: 5, needsDelivery: true },
    ],
    spawnSpec: [
      { kind: 'spark', icon: '⚡', label: 'Signal', count: 5, color: '#ffbc1f', speed: 0.04 },
    ],
    bots: [
      {
        id: 'micro-neuron',
        name: 'Neuron-Bot',
        badge: '🧠',
        fact: 'Your brain has about 86 BILLION tiny nerve cells called neurons that zip electrical messages faster than a race car!',
      },
      {
        id: 'micro-sense',
        name: 'Sense-Bot',
        badge: '👀',
        fact: 'Your 5 senses (sight, hearing, touch, taste, and smell) send nonstop signals along nerves straight to your brain!',
      },
    ],
    quiz: {
      intro: 'Pass the Brain Check to shrink inside a Giant Leaf for Photosynthesis!',
      questions: [
        {
          prompt: 'What are the tiny branching messenger cells in your brain that send speedy electrical signals?',
          options: ['Neurons', 'Pebbles', 'Feathers'],
          correctIndex: 0,
          hint: 'Remember Neuron-Bot’s discovery—your brain has 86 billion of them!',
          successNote: 'Lightning-fast thinking! Neurons wire your entire nervous system!',
        },
        {
          prompt: 'When you touch something cold like an ice cube, how does your brain know instantly?',
          options: [
            'Nerves carry an electrical signal from your fingers straight up to your brain!',
            'Your fingers send a paper letter',
            'Your ears tell your feet',
          ],
          correctIndex: 0,
          hint: 'Signals zip along your nerve highway in fractions of a second!',
          successNote: 'Brilliant! Your nervous system is the fastest telegraph on Earth!',
        },
      ],
    },
  },

  {
    id: 'giant-leaf',
    index: 3,
    name: 'Inside a Giant Leaf!',
    subtitle: 'Chloroplasts & Photosynthesis Factory',
    icon: '🌿',
    orbGradient: 'radial-gradient(circle at 35% 30%, #86efac, #16a34a 60%, #14532d)',
    conceptTag: 'Photosynthesis',
    zone: 'leaf',
    missionHint: 'Power Photosynthesis! Scoop up Sunlight (☀️), Water (💧), and CO₂ (💨) and bring them to the green Chloroplast Factory in the center!',
    deliveryZone: { x: 0.5, y: 0.5, r: 0.12, label: '🌿 CHLOROPLAST', icon: '🌿' },
    objectives: [
      { kind: 'sun', label: 'Sunlight', icon: '☀️', target: 2, needsDelivery: true },
      { kind: 'water', label: 'Water', icon: '💧', target: 2, needsDelivery: true },
      { kind: 'co2', label: 'CO₂ Gas', icon: '💨', target: 2, needsDelivery: true },
    ],
    spawnSpec: [
      { kind: 'sun', icon: '☀️', label: 'Sun', count: 2, color: '#fde047', speed: 0.03 },
      { kind: 'water', icon: '💧', label: 'H₂O', count: 2, color: '#38bdf8', speed: 0.03 },
      { kind: 'co2', icon: '💨', label: 'CO₂', count: 2, color: '#e2e8f0', speed: 0.03 },
    ],
    bots: [
      {
        id: 'micro-leaf',
        name: 'Leaf-Bot',
        badge: '🌿',
        fact: 'Plants make their own food using PHOTOSYNTHESIS: Sunlight + Water + Carbon Dioxide → Sugar Energy + Oxygen!',
      },
      {
        id: 'micro-sun',
        name: 'Sun-Bot',
        badge: '☀️',
        fact: 'Chlorophyll is the green pigment inside leaves that captures sunlight energy—that is why leaves look green!',
      },
      {
        id: 'micro-chloro',
        name: 'Chloro-Bot',
        badge: '🍃',
        fact: 'Trees and ocean algae release fresh oxygen into the air during photosynthesis so humans and animals can breathe!',
      },
    ],
    quiz: {
      intro: 'Pass the Photosynthesis Quiz to unlock the final Master Cell Command!',
      questions: [
        {
          prompt: 'Which THREE ingredients do plants combine inside their leaves for photosynthesis?',
          options: [
            'Sunlight + Water + Carbon Dioxide (CO₂)',
            'Rocks + Sand + Salt',
            'Milk + Ice Cream + Cheese',
          ],
          correctIndex: 0,
          hint: 'Look back at the 3 items you delivered to the Chloroplast Factory!',
          successNote: 'Botany superstar!! Sunlight + Water + CO₂ powers every green plant on Earth!',
        },
        {
          prompt: 'What life-saving gas do plants release into the air during photosynthesis?',
          options: ['Oxygen (O₂)', 'Helium', 'Smoke'],
          correctIndex: 0,
          hint: 'It is the exact gas our lungs breathe in every second!',
          successNote: 'Green thumbs up!! Plants make fresh oxygen for the whole planet!',
        },
      ],
    },
  },

  {
    id: 'master-cell',
    index: 4,
    name: 'Master Cell Command',
    subtitle: 'Mitochondria, DNA & Living Systems Finale',
    icon: '🧬',
    orbGradient: 'radial-gradient(circle at 35% 30%, #7ef5ff, #06b6d4 52%, #0b74e8 100%)',
    conceptTag: 'Cell Biology Finale',
    zone: 'cell',
    missionHint: 'Final Micro-Mission! Zap 4 invading Germs (🦠), collect 3 DNA Code Pairs (🧬), and bring 3 ATP Energy Sparks (⚡) to the Cell Nucleus!',
    deliveryZone: { x: 0.5, y: 0.5, r: 0.12, label: '🧬 NUCLEUS', icon: '🧬' },
    objectives: [
      { kind: 'germ', label: 'Germs Zapped', icon: '🦠', target: 4, needsDelivery: false },
      { kind: 'dna', label: 'DNA Collected', icon: '🧬', target: 3, needsDelivery: true },
      { kind: 'atp', label: 'ATP Energy', icon: '⚡', target: 3, needsDelivery: true },
    ],
    spawnSpec: [
      { kind: 'germ', icon: '🦠', label: 'Germ', count: 4, color: '#4ade80', speed: 0.08 },
      { kind: 'dna', icon: '🧬', label: 'DNA', count: 3, color: '#38e8ff', speed: 0.03 },
      { kind: 'atp', icon: '⚡', label: 'ATP', count: 3, color: '#ffbc1f', speed: 0.04 },
    ],
    bots: [
      {
        id: 'micro-mito',
        name: 'Mito-Bot',
        badge: '⚡',
        fact: 'Mitochondria are called the "powerhouses of the cell" because they turn food into ATP energy for every cell!',
      },
      {
        id: 'micro-dna',
        name: 'DNA-Bot',
        badge: '🧬',
        fact: 'Inside the cell Nucleus sits DNA—an amazing twisted-ladder instruction book that tells every living thing how to grow!',
      },
      {
        id: 'micro-captain',
        name: 'Micro-Captain',
        badge: '👑',
        fact: 'YOU DID IT!! You explored bloodstreams, white blood cells, brain neurons, giant leaves, AND living cells!',
      },
    ],
    quiz: {
      intro: 'Final Grand Biology Quiz! Complete Portal 6 and Master the Entire Astro Science Galaxy!',
      questions: [
        {
          prompt: 'Which cell organelle is famous as the "powerhouse of the cell" because it makes energy?',
          options: ['Mitochondria', 'Eyebrow', 'Shoelace'],
          correctIndex: 0,
          hint: 'Remember Mito-Bot’s discovery about making ATP energy!',
          successNote: 'Cell scientist!! Mitochondria power every living cell in your body!',
        },
        {
          prompt: 'What is stored safely inside a cell’s Nucleus like a master instruction book for life?',
          options: ['DNA', 'Sandwiches', 'Batteries'],
          correctIndex: 0,
          hint: 'Look at the twisted ladder symbol 🧬 you delivered to the Nucleus!',
          successNote: 'GALAXY GRAND CHAMPION!! All 6 Science Portals of Astro Science Galaxy are conquered!',
        },
      ],
    },
  },
];

export function getAllMicroBots() {
  const bots = [];
  for (const m of MICRO_MISSIONS) {
    for (const bot of m.bots) {
      bots.push({
        ...bot,
        planetId: m.id,
        planetName: m.name,
        portalId: 'micro-explorer',
      });
    }
  }
  return bots;
}
