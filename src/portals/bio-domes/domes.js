/**
 * Five handcrafted Living Bio-Domes for Portal 4: Bio-Bot Animal Suits.
 * Total collectible Science Bots: 12 (2 + 2 + 2 + 3 + 3).
 */

export const ANIMAL_SUITS = {
  frog: {
    id: 'frog',
    name: 'Frog-Bot Suit',
    icon: '🐸',
    trait: 'Super Spring Leap',
    color: '#22c55e',
    fact: 'Tree frogs have super-strong hind legs that can leap over 20 times their own body length!',
  },
  gecko: {
    id: 'gecko',
    name: 'Gecko-Bot Suit',
    icon: '🦎',
    trait: 'Sticky Wall Pads',
    color: '#10b981',
    fact: 'Geckos have millions of microscopic hairs on their toes that stick even to wet glass and smooth cliffs!',
  },
  octo: {
    id: 'octo',
    name: 'Octo-Bot Suit',
    icon: '🐙',
    trait: 'Camouflage Cloak',
    color: '#f97316',
    fact: 'Octopuses can change both their skin color AND texture in less than a second to hide from hungry sharks!',
  },
  dolphin: {
    id: 'dolphin',
    name: 'Dolphin-Bot Suit',
    icon: '🐬',
    trait: 'Ocean Sonar',
    color: '#0ea5e9',
    fact: 'Dolphins click underwater and listen to the echoes (echolocation) to map dark ocean trenches!',
  },
  camel: {
    id: 'camel',
    name: 'Camel-Bot Suit',
    icon: '🐪',
    trait: 'Desert Endurance',
    color: '#d97706',
    fact: 'Camels store fat in their humps for energy, have wide sand-shoe feet, and can walk miles across hot deserts!',
  },
  bat: {
    id: 'bat',
    name: 'Bat-Bot Suit',
    icon: '🦇',
    trait: 'Cave Echolocation',
    color: '#475569',
    fact: 'Bats navigate pitch-black caves using ultrasonic sound waves that bounce off rock walls and insects!',
  },
  polar: {
    id: 'polar',
    name: 'Polar-Bot Suit',
    icon: '🐻‍❄️',
    trait: 'Warm Blubber Coat',
    color: '#38bdf8',
    fact: 'Polar bears stay toasty in freezing Arctic water thanks to thick blubber fat and hollow heat-trapping fur!',
  },
  penguin: {
    id: 'penguin',
    name: 'Penguin-Bot Suit',
    icon: '🐧',
    trait: 'Ice Belly-Slide',
    color: '#0b74e8',
    fact: 'Penguins toboggan across slippery snow and ice on their smooth waterproof bellies to save energy!',
  },
};

export const BIO_DOMES = [
  {
    id: 'rainforest',
    index: 0,
    name: 'Rainforest Canopy',
    subtitle: 'Adaptations & Jungle Food Chains',
    icon: '🌴',
    orbGradient: 'radial-gradient(circle at 35% 30%, #4ade80, #16a34a 62%, #14532d)',
    conceptTag: 'Rainforest Biome',
    biomeType: 'rainforest',
    missionHint: 'Equip the right Animal Bot Suit to clear each rainforest obstacle, then rebuild the 3-step Rainforest Food Chain!',
    availableSuits: ['frog', 'gecko', 'polar', 'camel'],
    obstacles: [
      {
        id: 'rf-canopy',
        title: 'Giant Canopy Gap',
        clue: 'Too high to walk! Which suit has super springy hind legs?',
        requiredSuit: 'frog',
        bot: {
          id: 'bio-frog',
          name: 'Frog-Bot',
          badge: '🐸',
          fact: 'Rainforest tree frogs use springy legs and toe discs to leap safely between high jungle branches!',
        },
      },
      {
        id: 'rf-waterfall',
        title: 'Slippery Glass Waterfall Cliff',
        clue: 'Wet and smooth! Which suit has microscopic sticky climbing toes?',
        requiredSuit: 'gecko',
        bot: null,
      },
    ],
    foodChain: {
      roles: ['1. Producer (Plant)', '2. Herbivore', '3. Predator'],
      organisms: [
        { id: 'rf-leaf', name: 'Jungle Leaf', icon: '🌿', roleIndex: 0 },
        { id: 'rf-caterpillar', name: 'Caterpillar', icon: '🐛', roleIndex: 1 },
        { id: 'rf-toucan', name: 'Toucan', icon: '🦜', roleIndex: 2 },
      ],
      bot: {
        id: 'bio-canopy',
        name: 'Canopy-Bot',
        badge: '🦜',
        fact: 'Every food chain starts with sunlight and a PRODUCER (like a green plant) that makes food through photosynthesis!',
      },
    },
    quiz: {
      intro: 'Pass the Rainforest Bio-Check to unlock the Deep Ocean Reef Dome!',
      questions: [
        {
          prompt: 'Why did the Gecko-Bot Suit let Astro climb straight up the slippery waterfall wall?',
          options: [
            'Geckos have millions of tiny microscopic toe hairs that grip smooth surfaces',
            'Geckos have jet engines on their backs',
            'Geckos freeze the waterfall into ice',
          ],
          correctIndex: 0,
          hint: 'Remember the special adaptation on gecko toes!',
          successNote: 'Amazing! Scientists even invented super-grippy gecko tape inspired by real geckos!',
        },
        {
          prompt: 'In the Rainforest Food Chain (Leaf → Caterpillar → Toucan), which living thing is the PRODUCER?',
          options: ['Toucan', 'Jungle Leaf (Plant)', 'Caterpillar'],
          correctIndex: 1,
          hint: 'Producers make their own food directly from sunlight!',
          successNote: 'Spot on! Green plants are the producers at the start of food chains!',
        },
      ],
    },
  },

  {
    id: 'ocean',
    index: 1,
    name: 'Deep Ocean Reef',
    subtitle: 'Camouflage, Sonar & Marine Webs',
    icon: '🌊',
    orbGradient: 'radial-gradient(circle at 35% 30%, #38bdf8, #0284c7 62%, #0c4a6e)',
    conceptTag: 'Ocean Ecosystem',
    biomeType: 'ocean',
    missionHint: 'Use Ocean Animal Suits to sneak past predators and navigate the dark trench, then build the Ocean Reef Food Chain!',
    availableSuits: ['octo', 'dolphin', 'frog', 'camel'],
    obstacles: [
      {
        id: 'oc-shark',
        title: 'Hungry Shark Patrol Zone',
        clue: 'Need to blend into the coral rocks invisibly! Which suit changes color?',
        requiredSuit: 'octo',
        bot: {
          id: 'bio-octo',
          name: 'Octo-Bot',
          badge: '🐙',
          fact: 'Camouflage helps ocean creatures like octopuses hide from predators by matching the coral reef around them!',
        },
      },
      {
        id: 'oc-trench',
        title: 'Pitch-Black Ocean Trench',
        clue: 'No sunlight reaches down here! Which marine suit uses underwater sonar clicks?',
        requiredSuit: 'dolphin',
        bot: null,
      },
    ],
    foodChain: {
      roles: ['1. Producer (Algae)', '2. Small Fish', '3. Apex Predator'],
      organisms: [
        { id: 'oc-kelp', name: 'Ocean Kelp', icon: '🪸', roleIndex: 0 },
        { id: 'oc-fish', name: 'Clownfish', icon: '🐠', roleIndex: 1 },
        { id: 'oc-shark-org', name: 'Reef Shark', icon: '🦈', roleIndex: 2 },
      ],
      bot: {
        id: 'bio-reef',
        name: 'Reef-Bot',
        badge: '🐠',
        fact: 'Coral reefs cover less than 1% of the ocean floor, yet they provide homes for 25% of all ocean fish!',
      },
    },
    quiz: {
      intro: 'Pass the Ocean Check to unlock the Sunny Desert Dunes Dome!',
      questions: [
        {
          prompt: 'How do dolphins find fish and navigate through dark underwater trenches?',
          options: [
            'By using echolocation (sending sound clicks and listening to echoes)',
            'By turning on flashlights',
            'By climbing out onto trees',
          ],
          correctIndex: 0,
          hint: 'Think about the sonar waves Dolphin-Bot sent through the dark trench!',
          successNote: 'Ocean explorer! Sound travels super fast and far underwater!',
        },
        {
          prompt: 'How does CAMOUFLAGE help an octopus survive on a coral reef?',
          options: [
            'It makes the octopus glow neon pink so sharks can spot it',
            'It lets the octopus blend into rocks and coral so predators swim right past',
            'It turns salt water into fresh water',
          ],
          correctIndex: 1,
          hint: 'Blending in keeps animals hidden from hungry predators!',
          successNote: 'Nailed it! Camouflage is one of nature’s coolest survival superpowers!',
        },
      ],
    },
  },

  {
    id: 'desert',
    index: 2,
    name: 'Sunny Desert Dunes',
    subtitle: 'Desert Survival & Night Hunters',
    icon: '🌵',
    orbGradient: 'radial-gradient(circle at 35% 30%, #fde047, #ea580c 62%, #9a3412)',
    conceptTag: 'Desert Habitat',
    biomeType: 'desert',
    missionHint: 'Survive the scorching dunes and dark desert canyon caves with desert adaptations, then connect the Desert Food Chain!',
    availableSuits: ['camel', 'bat', 'polar', 'octo'],
    obstacles: [
      {
        id: 'ds-dunes',
        title: 'Scorching Sand Dune Crossing',
        clue: 'Hot, dry, and miles from water! Which suit is built for long desert journeys?',
        requiredSuit: 'camel',
        bot: {
          id: 'bio-camel',
          name: 'Camel-Bot',
          badge: '🐪',
          fact: 'Camels have double eyelashes to block blowing sand and store energy in their humps for long dry trips!',
        },
      },
      {
        id: 'ds-cave',
        title: 'Dark Nocturnal Canyon Cave',
        clue: 'Pitch black inside! Which nocturnal flying animal uses sound echoes to steer?',
        requiredSuit: 'bat',
        bot: {
          id: 'bio-sonar',
          name: 'Sonar-Bot',
          badge: '🦇',
          fact: 'Many desert animals are NOCTURNAL—they sleep during the blistering day and wake up at cool night!',
        },
      },
    ],
    foodChain: {
      roles: ['1. Producer (Cactus)', '2. Herbivore', '3. Predator'],
      organisms: [
        { id: 'ds-cactus', name: 'Desert Cactus', icon: '🌵', roleIndex: 0 },
        { id: 'ds-rabbit', name: 'Jackrabbit', icon: '🐇', roleIndex: 1 },
        { id: 'ds-fox', name: 'Fennec Fox', icon: '🦊', roleIndex: 2 },
      ],
      bot: null,
    },
    quiz: {
      intro: 'Pass the Desert Check to unlock the Arctic Ice Tundra Dome!',
      questions: [
        {
          prompt: 'Why are many desert animals (like bats and fennec foxes) NOCTURNAL?',
          options: [
            'To stay cool at night and avoid the scorching daytime desert sun',
            'Because desert plants only exist at noon',
            'Because sand turns into water at night',
          ],
          correctIndex: 0,
          hint: 'Think about how blazing hot the desert is during the sunny afternoon!',
          successNote: 'Desert pro! Being active at night saves precious body water!',
        },
        {
          prompt: 'How do desert cacti survive with very little rain?',
          options: [
            'They store water inside thick waxy stems and use sharp spines to protect it',
            'They walk to the ocean every weekend',
            'They grow underwater',
          ],
          correctIndex: 0,
          hint: 'Cacti act like giant spiky water bottles!',
          successNote: 'Brilliant! Thick stems store water and spines keep thirsty animals away!',
        },
      ],
    },
  },

  {
    id: 'arctic',
    index: 3,
    name: 'Arctic Ice Tundra',
    subtitle: 'Insulation & Polar Food Webs',
    icon: '❄️',
    orbGradient: 'radial-gradient(circle at 35% 30%, #e0f2fe, #38bdf8 58%, #1d4ed8)',
    conceptTag: 'Arctic Tundra',
    biomeType: 'arctic',
    missionHint: 'Brave freezing polar seas and icy cliffs with cold-weather Animal Suits, then rebuild the Arctic Food Chain!',
    availableSuits: ['polar', 'penguin', 'camel', 'gecko'],
    obstacles: [
      {
        id: 'ar-sea',
        title: 'Freezing Ice-Water Channel',
        clue: 'Brrr! Which suit has thick blubber and warm hollow fur to swim in icy seas?',
        requiredSuit: 'polar',
        bot: {
          id: 'bio-polar',
          name: 'Polar-Bot',
          badge: '🐻‍❄️',
          fact: 'A thick layer of fat called BLUBBER insulates Arctic animals like polar bears and seals from icy water!',
        },
      },
      {
        id: 'ar-slope',
        title: 'Slippery Glacier Ice Slope',
        clue: 'Too slick to walk! Which suit slides smoothly across snow on its waterproof belly?',
        requiredSuit: 'penguin',
        bot: {
          id: 'bio-penguin',
          name: 'Penguin-Bot',
          badge: '🐧',
          fact: 'Penguins have sleek waterproof feathers and slide on their bellies—called tobogganing—to zoom across ice!',
        },
      },
    ],
    foodChain: {
      roles: ['1. Producer (Algae)', '2. Tiny Krill', '3. Polar Hunter'],
      organisms: [
        { id: 'ar-algae', name: 'Ice Algae', icon: '🟢', roleIndex: 0 },
        { id: 'ar-krill', name: 'Arctic Krill', icon: '🦐', roleIndex: 1 },
        { id: 'ar-bear', name: 'Polar Bear', icon: '🐻‍❄️', roleIndex: 2 },
      ],
      bot: {
        id: 'bio-aurora',
        name: 'Aurora-Bot',
        badge: '🌌',
        fact: 'Even in the icy Arctic ocean, microscopic algae producers feed millions of krill, fish, seals, and polar bears!',
      },
    },
    quiz: {
      intro: 'Pass the Arctic Check to unlock the final Master Gaia Bio-Sanctuary!',
      questions: [
        {
          prompt: 'What adaptation keeps polar bears and seals warm in freezing icy water?',
          options: [
            'A thick insulating layer of blubber fat (plus warm fur)',
            'Thin summer leaves',
            'Giant desert humps',
          ],
          correctIndex: 0,
          hint: 'Blubber works like a built-in winter puffer jacket!',
          successNote: 'Cool answer!! Blubber traps body heat even in icy Arctic seas!',
        },
        {
          prompt: 'In the Arctic Ocean food web, what tiny creatures eat algae and feed fish, penguins, and whales?',
          options: ['Cacti', 'Krill', 'Toucans'],
          correctIndex: 1,
          hint: 'Look at Step 2 of the Arctic Food Chain you just rebuilt!',
          successNote: 'Awesome! Tiny shrimp-like krill are a powerhouse food source for polar oceans!',
        },
      ],
    },
  },

  {
    id: 'gaia-sanctuary',
    index: 4,
    name: 'Master Gaia Sanctuary',
    subtitle: 'All Biomes & The Decomposer Cycle',
    icon: '🌍',
    orbGradient: 'radial-gradient(circle at 35% 30%, #86efac, #10b981 52%, #0b74e8 100%)',
    conceptTag: 'Complete Ecosystem',
    biomeType: 'gaia',
    missionHint: 'Restore the Master Sanctuary! Clear 3 multi-biome obstacles and complete the full 4-step Ecosystem Cycle including Decomposers!',
    availableSuits: ['frog', 'octo', 'polar', 'gecko', 'bat'],
    obstacles: [
      {
        id: 'ga-cliff',
        title: 'Wet Glass Sanctuary Wall',
        clue: 'Smooth vertical glass! Which sticky-toed climber can scale it?',
        requiredSuit: 'gecko',
        bot: {
          id: 'bio-biome',
          name: 'Biome-Bot',
          badge: '🌍',
          fact: 'Earth has many biomes—rainforests, oceans, deserts, and tundra—each with animals uniquely adapted to thrive there!',
        },
      },
      {
        id: 'ga-cave',
        title: 'Dark Sanctuary Tunnel',
        clue: 'Total darkness inside! Which flying echo-navigator can guide Astro through?',
        requiredSuit: 'bat',
        bot: null,
      },
      {
        id: 'ga-ice',
        title: 'Frozen Mountain Stream',
        clue: 'Ice-cold glacier stream! Which furry insulated swimmer can cross safely?',
        requiredSuit: 'polar',
        bot: {
          id: 'bio-captain',
          name: 'Gaia-Captain',
          badge: '👑',
          fact: 'Every living thing—plants, herbivores, predators, AND decomposers—works together to keep ecosystems healthy!',
        },
      },
    ],
    foodChain: {
      roles: ['1. Producer', '2. Herbivore', '3. Predator', '4. Decomposer'],
      organisms: [
        { id: 'ga-grass', name: 'Forest Plants', icon: '🌿', roleIndex: 0 },
        { id: 'ga-deer', name: 'Deer', icon: '🦌', roleIndex: 1 },
        { id: 'ga-wolf', name: 'Wolf', icon: '🐺', roleIndex: 2 },
        { id: 'ga-mushroom', name: 'Mushroom', icon: '🍄', roleIndex: 3 },
      ],
      bot: {
        id: 'bio-mushroom',
        name: 'Mushroom-Bot',
        badge: '🍄',
        fact: 'Decomposers like mushrooms, worms, and bacteria recycle dead leaves and wood back into rich soil for new plants!',
      },
    },
    quiz: {
      intro: 'Final Master Biology Quiz! Complete the Gaia Sanctuary!',
      questions: [
        {
          prompt: 'What vital job do DECOMPOSERS (like mushrooms and earthworms) do in an ecosystem?',
          options: [
            'They recycle dead plants and waste back into rich nutrients for the soil!',
            'They block sunlight from reaching trees',
            'They freeze rivers into glaciers',
          ],
          correctIndex: 0,
          hint: 'Decomposers are nature’s master recyclers!',
          successNote: 'Eco-Hero!! Without decomposers, nutrients wouldn’t return to the soil for new plants!',
        },
        {
          prompt: 'Why does a Polar Bear have thick blubber while a Camel has wide sand feet and a hump?',
          options: [
            'Each animal developed special adaptations suited to survive in its own habitat!',
            'All animals have identical bodies in every climate',
            'Camels secretly live in the Arctic',
          ],
          correctIndex: 0,
          hint: 'Think about how every suit you wore matched a specific biome challenge!',
          successNote: 'PORTAL 4 CHAMPION!! All 5 Bio-Domes are thriving and balanced!',
        },
      ],
    },
  },
];

export function getAllBioBots() {
  const bots = [];
  for (const dome of BIO_DOMES) {
    for (const obs of dome.obstacles) {
      if (obs.bot) {
        bots.push({
          ...obs.bot,
          planetId: dome.id,
          planetName: dome.name,
          portalId: 'bio-domes',
        });
      }
    }
    if (dome.foodChain.bot) {
      bots.push({
        ...dome.foodChain.bot,
        planetId: dome.id,
        planetName: dome.name,
        portalId: 'bio-domes',
      });
    }
  }
  return bots;
}
