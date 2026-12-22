/**
 * Five handcrafted Chemistry & States of Matter Labs for Portal 3: Astro's Matter Lab.
 * Total collectible Science Bots: 12 (2 + 3 + 2 + 3 + 2).
 */

export const INGREDIENTS = [
  { id: 'baking-soda', name: 'Baking Soda', icon: '🧂', kind: 'base' },
  { id: 'vinegar', name: 'Vinegar', icon: '🍶', kind: 'acid' },
  { id: 'lemon', name: 'Lemon Juice', icon: '🍋', kind: 'acid' },
  { id: 'water', name: 'Water', icon: '💧', kind: 'neutral' },
  { id: 'oil', name: 'Cooking Oil', icon: '🛢️', kind: 'oil' },
  { id: 'sugar', name: 'Sugar', icon: '🍬', kind: 'solute' },
];

export const INGREDIENT_BY_ID = Object.fromEntries(INGREDIENTS.map((i) => [i.id, i]));

export const MATTER_LABS = [
  {
    id: 'states-of-water',
    index: 0,
    name: 'Ice Bridge & Steam Lift',
    subtitle: 'Solid, Liquid & Gas of Water',
    icon: '🧊',
    orbGradient: 'radial-gradient(circle at 35% 30%, #7ef5ff, #0284c7 62%, #075985)',
    conceptTag: 'States of Matter',
    missionHint: 'Use the ❄️ Freeze Ray (0°C) and 🔥 Heat Booster (100°C) to change water between solid ice, liquid water, and rising steam!',
    chambers: [
      {
        id: 'water-bridge',
        kind: 'thermal',
        title: 'Gap Pool → Ice Bridge',
        goalText: 'Freeze water to 0°C or below to build a solid Ice Bridge!',
        substance: 'water',
        meltPoint: 0,
        boilPoint: 100,
        minTemp: -30,
        maxTemp: 130,
        startTemp: 25,
        stepTemp: 25,
        targetState: 'solid',
        bots: [
          {
            id: 'matter-ice',
            name: 'Ice-Bot',
            badge: '🧊',
            fact: 'Water freezes into solid ice at 0°C (32°F)! In a solid, molecules lock neatly in place and hold their shape.',
          },
        ],
      },
      {
        id: 'water-steam',
        kind: 'thermal',
        title: 'Ice Block → Steam Updraft',
        goalText: 'Heat solid ice to 100°C or higher to create rising steam gas!',
        substance: 'water',
        meltPoint: 0,
        boilPoint: 100,
        minTemp: -30,
        maxTemp: 130,
        startTemp: -15,
        stepTemp: 25,
        targetState: 'gas',
        bots: [
          {
            id: 'matter-steam',
            name: 'Steam-Bot',
            badge: '☁️',
            fact: 'Water boils into steam gas at 100°C (212°F)! Gas molecules zip fast, spread out, and float upward!',
          },
        ],
      },
    ],
    quiz: {
      intro: 'Answer these States of Matter questions to unlock the Density Pool Lab!',
      questions: [
        {
          prompt: 'In Molecule Vision, how did the molecules move inside SOLID ICE compared to STEAM GAS?',
          options: [
            'Locked neatly in place and jiggling gently in ice, but zipping wildly in steam!',
            'Zipping wildly in ice and completely frozen still in steam',
            'Molecules only exist inside liquids',
          ],
          correctIndex: 0,
          hint: 'Think about adding heat energy—more heat makes molecules move faster and spread apart!',
          successNote: 'Spot on! Heat energy speeds molecules up from solid → liquid → gas!',
        },
        {
          prompt: 'At what temperature does liquid water boil into steam gas?',
          options: ['0°C', '50°C', '100°C'],
          correctIndex: 2,
          hint: '0°C is freezing—what number on the thermometer turned the chamber into steam?',
          successNote: 'Awesome! Water freezes at 0°C and boils into steam at 100°C!',
        },
      ],
    },
  },

  {
    id: 'density-buoyancy',
    index: 1,
    name: 'Sink or Float Pool',
    subtitle: 'Density & Buoyancy Lab',
    icon: '⛵',
    orbGradient: 'radial-gradient(circle at 35% 30%, #5eead4, #0d9488 60%, #115e59)',
    conceptTag: 'Density & Buoyancy',
    missionHint: 'Change water density with ❄️ Freeze, 🧂 Salt Scoops, and 🔥 Hot Air to float every stranded Science Bot to the hatch!',
    chambers: [
      {
        id: 'ice-float',
        kind: 'thermal',
        title: 'Iceberg Raft Tank',
        goalText: 'Freeze water to 0°C so a buoyant Ice Raft floats up to the hatch!',
        substance: 'water',
        meltPoint: 0,
        boilPoint: 100,
        minTemp: -25,
        maxTemp: 115,
        startTemp: 25,
        stepTemp: 25,
        targetState: 'solid',
        visualStyle: 'iceberg',
        bots: [
          {
            id: 'matter-float',
            name: 'Float-Bot',
            badge: '⛵',
            fact: 'Ice is LESS dense than liquid water because water expands when it freezes—that is why icebergs float!',
          },
        ],
      },
      {
        id: 'saltwater-lift',
        kind: 'saltwater',
        title: 'Saltwater Density Tank',
        goalText: 'Add 3 scoops of 🧂 Salt to make water denser so the Sub-Bot floats up!',
        startSalt: 0,
        targetSalt: 3,
        maxSalt: 4,
        bots: [
          {
            id: 'matter-buoy',
            name: 'Buoy-Bot',
            badge: '🧂',
            fact: 'Dissolving salt packs extra mass into water, making it denser—just like the Dead Sea where people float effortlessly!',
          },
        ],
      },
      {
        id: 'hot-air-lift',
        kind: 'thermal',
        title: 'Hot Air Balloon Chamber',
        goalText: 'Heat the air inside the balloon to 80°C+ so warm air rises!',
        substance: 'air',
        meltPoint: -100,
        boilPoint: 80,
        minTemp: 10,
        maxTemp: 120,
        startTemp: 20,
        stepTemp: 20,
        targetState: 'gas',
        visualStyle: 'balloon',
        bots: [
          {
            id: 'matter-balloon',
            name: 'Balloon-Bot',
            badge: '🎈',
            fact: 'Warm air expands and becomes lighter (less dense) than cool air around it, lifting hot air balloons into the sky!',
          },
        ],
      },
    ],
    quiz: {
      intro: 'Pass the Density Check to unlock the Melting Point Vaults!',
      questions: [
        {
          prompt: 'Why did adding 🧂 salt to the water tank make the sunken Sub-Bot capsule float upward?',
          options: [
            'Salt made the water denser, giving it stronger upward floating push (buoyancy)',
            'Salt made gravity disappear',
            'Salt turned the capsule into wood',
          ],
          correctIndex: 0,
          hint: 'More salt packed into the water increases the water’s density!',
          successNote: 'Density master! Denser liquid pushes floating objects up much more strongly!',
        },
        {
          prompt: 'Why does a hot air balloon rise when you heat the air inside it?',
          options: [
            'Hot air is heavier than cold air',
            'Warm air expands and becomes less dense than the cooler air outside',
            'Balloons are pulled up by magnets',
          ],
          correctIndex: 1,
          hint: 'When air molecules get warm, they spread apart—making the air lighter!',
          successNote: 'Brilliant! Warm, less-dense air rises above cooler, denser air!',
        },
      ],
    },
  },

  {
    id: 'melting-points',
    index: 2,
    name: 'Melting Point Vaults',
    subtitle: 'Every Material Melts Differently',
    icon: '🍫',
    orbGradient: 'radial-gradient(circle at 35% 30%, #f59e0b, #b45309 62%, #78350f)',
    conceptTag: 'Melting Points',
    missionHint: 'Different materials melt at different temperatures! Dial each vault into its exact melting zone without overheating!',
    chambers: [
      {
        id: 'chocolate-vault',
        kind: 'thermal',
        title: 'Chocolate Vault (Melts at 35°C)',
        goalText: 'Melt the chocolate seal (35°C – 75°C) without burning it!',
        substance: 'chocolate',
        meltPoint: 35,
        boilPoint: 85,
        minTemp: 5,
        maxTemp: 110,
        startTemp: 15,
        stepTemp: 15,
        targetState: 'liquid',
        bots: [
          {
            id: 'matter-melt',
            name: 'Melt-Bot',
            badge: '🍫',
            fact: 'Chocolate melts right around 34–37°C—just below human body temperature—which is why it melts in your mouth!',
          },
        ],
      },
      {
        id: 'wax-vault',
        kind: 'thermal',
        title: 'Candle Wax Vault (Melts at 60°C)',
        goalText: 'Heat the wax seal to 60°C – 115°C to unlock the crystal hatch!',
        substance: 'wax',
        meltPoint: 60,
        boilPoint: 125,
        minTemp: 10,
        maxTemp: 140,
        startTemp: 20,
        stepTemp: 15,
        targetState: 'liquid',
        bots: [
          {
            id: 'matter-crystal',
            name: 'Crystal-Bot',
            badge: '❄️',
            fact: 'Every pure substance has its own melting point: ice melts at 0°C, chocolate near 35°C, and candle wax near 60°C!',
          },
        ],
      },
    ],
    quiz: {
      intro: 'Unlock the Fizz-Rocket Reaction Lab with your melting point discoveries!',
      questions: [
        {
          prompt: 'Which substance needs the HIGHEST temperature to melt from a solid into a liquid?',
          options: ['Ice (0°C)', 'Chocolate (35°C)', 'Candle Wax (60°C)'],
          correctIndex: 2,
          hint: 'Compare the three melting temperatures you just tested in the vaults!',
          successNote: 'Nailed it! Candle wax stays solid until around 60°C!',
        },
        {
          prompt: 'Is melting solid chocolate into warm liquid chocolate a reversible physical change?',
          options: [
            'Yes! If you cool it back down, it hardens back into solid chocolate',
            'No, it turns into metal forever',
            'Only in outer space',
          ],
          correctIndex: 0,
          hint: 'Think about putting melted chocolate back in the fridge!',
          successNote: 'Smart scientist! Melting and freezing are reversible physical changes!',
        },
      ],
    },
  },

  {
    id: 'chemical-reactions',
    index: 3,
    name: 'Fizz-Rocket Reaction Lab',
    subtitle: 'Physical vs. Chemical Changes',
    icon: '🫧',
    orbGradient: 'radial-gradient(circle at 35% 30%, #fde047, #10b981 58%, #047857)',
    conceptTag: 'Chemical Reactions',
    missionHint: 'Pick 2 safe ingredients in each beaker! Create a fizzy Acid + Base chemical reaction in Beaker 1 and a floating Density Layer in Beaker 2!',
    chambers: [
      {
        id: 'fizz-beaker',
        kind: 'beaker',
        title: 'Fizz-Rocket Booster Beaker',
        goalText: 'Mix an Acid (Vinegar or Lemon) + Baking Soda to create CO₂ fizz gas!',
        goalReaction: 'fizz',
        allowedIngredients: ['baking-soda', 'vinegar', 'lemon', 'water', 'sugar'],
        bots: [
          {
            id: 'matter-fizz',
            name: 'Fizz-Bot',
            badge: '🫧',
            fact: 'Mixing Baking Soda (a base) with Vinegar or Lemon Juice (an acid) triggers a chemical reaction that creates brand-new CO₂ gas bubbles!',
          },
          {
            id: 'matter-acid',
            name: 'Acid-Bot',
            badge: '🍋',
            fact: 'In a chemical change, molecules rearrange into brand-new substances—like fizzy carbon dioxide gas!',
          },
        ],
      },
      {
        id: 'layer-beaker',
        kind: 'beaker',
        title: 'Floating Layer Lift Beaker',
        goalText: 'Mix Water + Cooking Oil so the lighter oil layer floats to the top!',
        goalReaction: 'layers',
        allowedIngredients: ['water', 'oil', 'sugar', 'vinegar'],
        bots: [
          {
            id: 'matter-layer',
            name: 'Layer-Bot',
            badge: '🛢️',
            fact: 'Oil and water do not mix! Because oil is less dense than water, it always floats on top in a separate layer.',
          },
        ],
      },
    ],
    quiz: {
      intro: 'Pass the Reaction Check to unlock the final Master Matter Core!',
      questions: [
        {
          prompt: 'How did you know mixing Baking Soda + Vinegar was a CHEMICAL reaction?',
          options: [
            'It produced brand-new fizzy CO₂ gas bubbles that were not there before!',
            'It turned into ice',
            'Nothing happened at all',
          ],
          correctIndex: 0,
          hint: 'Making a brand-new gas with lots of bubbles is a classic clue of a chemical change!',
          successNote: 'Boom!! Gas bubbles are a huge clue that a chemical reaction happened!',
        },
        {
          prompt: 'Why did Cooking Oil float on top of Water in Beaker 2?',
          options: [
            'Oil is heavier than water',
            'Oil is less dense than water and does not mix with it',
            'Oil was frozen solid',
          ],
          correctIndex: 1,
          hint: 'Remember what you learned in the Sink or Float Density Lab!',
          successNote: 'Awesome! Less-dense liquids float right on top of denser liquids!',
        },
      ],
    },
  },

  {
    id: 'matter-core',
    index: 4,
    name: 'Master Matter Core',
    subtitle: 'States, Heat & Reactions Finale',
    icon: '⚛️',
    orbGradient: 'radial-gradient(circle at 35% 30%, #67e8f9, #06b6d4 52%, #0b74e8 100%)',
    conceptTag: 'Master Chemist',
    missionHint: 'Restore the Mothership Matter Core! Freeze the Cryo-Bridge, boil the Steam Turbine, and launch the Fizz Core Booster!',
    chambers: [
      {
        id: 'core-ice',
        kind: 'thermal',
        title: '1. Cryo-Bridge Seal',
        goalText: 'Freeze liquid water to 0°C or below!',
        substance: 'water',
        meltPoint: 0,
        boilPoint: 100,
        minTemp: -30,
        maxTemp: 120,
        startTemp: 25,
        stepTemp: 25,
        targetState: 'solid',
        bots: [
          {
            id: 'matter-molecule',
            name: 'Molecule-Bot',
            badge: '⚛️',
            fact: 'Everything in the universe—ice, water, air, rocks, and even stars—is made of tiny moving particles called atoms and molecules!',
          },
        ],
      },
      {
        id: 'core-steam',
        kind: 'thermal',
        title: '2. Steam Power Turbine',
        goalText: 'Heat solid ice all the way to 100°C+ steam!',
        substance: 'water',
        meltPoint: 0,
        boilPoint: 100,
        minTemp: -25,
        maxTemp: 130,
        startTemp: -15,
        stepTemp: 30,
        targetState: 'gas',
        bots: [],
      },
      {
        id: 'core-fizz',
        kind: 'beaker',
        title: '3. CO₂ Core Reaction Booster',
        goalText: 'Trigger an Acid + Base fizz reaction!',
        goalReaction: 'fizz',
        allowedIngredients: ['baking-soda', 'vinegar', 'lemon', 'water', 'oil'],
        bots: [
          {
            id: 'matter-captain',
            name: 'Chemist-Captain',
            badge: '👑',
            fact: 'You mastered solids, liquids, gases, density, melting points, AND chemical reactions!',
          },
        ],
      },
    ],
    quiz: {
      intro: 'Final Chemistry Core Quiz! Prove you are a Master Matter Scientist!',
      questions: [
        {
          prompt: 'What happens to molecules when you add heat energy with the 🔥 Heat Booster?',
          options: [
            'They move faster and spread farther apart',
            'They stop moving forever',
            'They disappear into nothing',
          ],
          correctIndex: 0,
          hint: 'Think of Molecule Vision when water changed from ice → water → steam!',
          successNote: 'Pure chemistry brilliance! More heat = faster-moving molecules!',
        },
        {
          prompt: 'Which of these is a CHEMICAL change (creating a new substance)?',
          options: [
            'Freezing liquid water into solid ice',
            'Mixing Baking Soda and Vinegar to make CO₂ fizz gas',
            'Melting a chocolate bar',
          ],
          correctIndex: 1,
          hint: 'Freezing and melting are physical changes—which one made brand-new gas bubbles?',
          successNote: 'PORTAL 3 CHAMPION!! Astro’s Matter Lab is 100% restored!',
        },
      ],
    },
  },
];

export function getAllMatterBots() {
  const bots = [];
  for (const lab of MATTER_LABS) {
    for (const ch of lab.chambers) {
      for (const bot of ch.bots || []) {
        bots.push({
          ...bot,
          planetId: lab.id,
          planetName: lab.name,
          portalId: 'matter-lab',
        });
      }
    }
  }
  return bots;
}
