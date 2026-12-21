/**
 * Five handcrafted Electricity & Magnetism Lab Rooms for Portal 2: Spark-Bot Circuit Rescue.
 * Total collectible Science Bots: 12 (2 + 2 + 3 + 2 + 3).
 */

export const MATERIALS = [
  {
    id: 'copper',
    name: 'Copper Bar',
    icon: '🟧',
    conductor: true,
    color: '#e07a3f',
    fact: 'Copper is a super conductor! Almost every electrical wire in your house is made of copper.',
  },
  {
    id: 'rubber',
    name: 'Rubber Duck',
    icon: '🦆',
    conductor: false,
    color: '#ffd44d',
    fact: 'Rubber is an insulator! It blocks electricity—that is why wires wear rubber jackets to keep you safe.',
  },
  {
    id: 'steel',
    name: 'Steel Wrench',
    icon: '🔧',
    conductor: true,
    color: '#94a3b8',
    fact: 'Steel is a metal conductor! Free electrons can zoom right through metal atoms.',
  },
  {
    id: 'wood',
    name: 'Wood Plank',
    icon: '🪵',
    conductor: false,
    color: '#b07246',
    fact: 'Dry wood is an insulator—electricity cannot flow easily through wood!',
  },
  {
    id: 'gold',
    name: 'Gold Coin',
    icon: '🪙',
    conductor: true,
    color: '#ffbc1f',
    fact: 'Gold is an amazing conductor that never rusts! NASA uses gold wires inside space satellites.',
  },
  {
    id: 'plastic',
    name: 'Plastic Brick',
    icon: '🧱',
    conductor: false,
    color: '#ff6448',
    fact: 'Plastic is an insulator! It traps electrons so electricity cannot pass through.',
  },
];

export const MATERIAL_BY_ID = Object.fromEntries(MATERIALS.map((m) => [m.id, m]));

export const CIRCUIT_ROOMS = [
  {
    id: 'closed-loop',
    index: 0,
    name: 'Closed Loop Lab',
    subtitle: 'Open vs. Closed Circuits',
    icon: '🔄',
    orbGradient: 'radial-gradient(circle at 35% 30%, #ffe066, #f59e0b 62%, #b45309)',
    conceptTag: 'Closed Circuits',
    missionHint: 'Tap the white wire tiles to rotate them! Connect a complete closed loop from Battery + through both bots back to −.',
    cols: 6,
    rows: 4,
    hasMaterialTray: false,
    tiles: [
      { r: 0, c: 0, type: 'source', ports: ['E'] },
      { r: 0, c: 1, type: 'wire', shape: 'straight', rot: 1, locked: false },
      {
        r: 0,
        c: 2,
        type: 'bot',
        ports: ['E', 'W'],
        bot: {
          id: 'circuit-volt',
          name: 'Volt-Bot',
          badge: '⚡',
          fact: 'Electricity only flows when it has a complete unbroken loop—called a closed circuit!',
        },
      },
      { r: 0, c: 3, type: 'wire', shape: 'straight', rot: 0, locked: true },
      { r: 0, c: 4, type: 'wire', shape: 'corner', rot: 0, locked: false },

      { r: 1, c: 4, type: 'wire', shape: 'straight', rot: 0, locked: false },
      { r: 2, c: 4, type: 'wire', shape: 'straight', rot: 1, locked: true },

      { r: 3, c: 4, type: 'wire', shape: 'corner', rot: 3, locked: false },
      { r: 3, c: 3, type: 'wire', shape: 'straight', rot: 1, locked: false },
      {
        r: 3,
        c: 2,
        type: 'bot',
        ports: ['E', 'W'],
        bot: {
          id: 'circuit-loop',
          name: 'Loop-Bot',
          badge: '🔄',
          fact: 'Even one tiny gap turns a closed circuit into an open circuit and stops the flow!',
        },
      },
      { r: 3, c: 1, type: 'wire', shape: 'straight', rot: 0, locked: true },
      { r: 3, c: 0, type: 'sink', ports: ['E'] },
    ],
    magBlocks: [],
    quiz: {
      intro: 'Power up the lab door by answering what you learned about circuits!',
      questions: [
        {
          prompt: 'Why did Volt-Bot and Loop-Bot only wake up after the VERY LAST wire connected?',
          options: [
            'Electricity needs a complete closed loop from + all the way back to −',
            'Batteries only work on Tuesdays',
            'Wires only carry power when they are unplugged',
          ],
          correctIndex: 0,
          hint: 'Think about the difference between an OPEN gap and a CLOSED loop!',
          successNote: 'Brilliant! Current flows around a complete closed loop!',
        },
        {
          prompt: 'What do scientists call a circuit that has a gap or break in the wire?',
          options: [
            'A super circuit',
            'An open circuit',
            'A magnetic circuit',
          ],
          correctIndex: 1,
          hint: 'Like an open drawbridge that cars cannot cross—the circuit is...',
          successNote: 'Spot on! An open circuit stops electricity from flowing!',
        },
      ],
    },
  },

  {
    id: 'conductor-lab',
    index: 1,
    name: 'Conductor Lab',
    subtitle: 'Conductors vs. Insulators',
    icon: '🪙',
    orbGradient: 'radial-gradient(circle at 35% 30%, #ffd44d, #e07a3f 62%, #9a3412)',
    conceptTag: 'Conductors & Insulators',
    missionHint: 'Pick an object from the Material Tray below and tap a glowing Socket to test if electricity passes through it!',
    cols: 6,
    rows: 4,
    hasMaterialTray: true,
    tiles: [
      { r: 0, c: 0, type: 'source', ports: ['E'] },
      { r: 0, c: 1, type: 'wire', shape: 'straight', rot: 0, locked: true },
      { r: 0, c: 2, type: 'socket', ports: ['E', 'W'], material: null },
      {
        r: 0,
        c: 3,
        type: 'bot',
        ports: ['E', 'W'],
        bot: {
          id: 'circuit-copper',
          name: 'Copper-Bot',
          badge: '🪙',
          fact: 'Metals like copper, steel, and gold are conductors—they let electricity zoom right through!',
        },
      },
      { r: 0, c: 4, type: 'wire', shape: 'corner', rot: 1, locked: true },

      { r: 1, c: 4, type: 'wire', shape: 'straight', rot: 0, locked: false },
      { r: 2, c: 4, type: 'wire', shape: 'straight', rot: 1, locked: true },

      { r: 3, c: 4, type: 'wire', shape: 'corner', rot: 2, locked: true },
      {
        r: 3,
        c: 3,
        type: 'bot',
        ports: ['E', 'W'],
        bot: {
          id: 'circuit-rubber',
          name: 'Rubber-Bot',
          badge: '🦆',
          fact: 'Rubber, wood, and plastic are insulators—they block electricity and keep our hands safe!',
        },
      },
      { r: 3, c: 2, type: 'socket', ports: ['E', 'W'], material: null },
      { r: 3, c: 1, type: 'wire', shape: 'straight', rot: 0, locked: true },
      { r: 3, c: 0, type: 'sink', ports: ['E'] },
    ],
    magBlocks: [],
    quiz: {
      intro: 'Pass the Conductor Test to unlock the Parallel Switch Bay!',
      questions: [
        {
          prompt: 'Which of these materials is a CONDUCTOR that lets electricity flow through?',
          options: [
            'A rubber duck',
            'A copper bar',
            'A dry wooden plank',
          ],
          correctIndex: 1,
          hint: 'Which one is a shiny metal that lit up the wires in the lab?',
          successNote: 'Awesome! Copper and other metals are great conductors!',
        },
        {
          prompt: 'Why are electrical cords wrapped in rubber or plastic?',
          options: [
            'Because rubber and plastic are insulators that keep electricity safely inside the wire',
            'Because plastic makes electricity faster',
            'To make the cord heavier',
          ],
          correctIndex: 0,
          hint: 'Remember what happened when you plugged rubber or plastic into the circuit socket!',
          successNote: 'Safety scientist! Insulators block electricity so cords are safe to touch!',
        },
      ],
    },
  },

  {
    id: 'parallel-switches',
    index: 2,
    name: 'Parallel Switch Bay',
    subtitle: 'Switches & Parallel Branches',
    icon: '🎚️',
    orbGradient: 'radial-gradient(circle at 35% 30%, #4cd4ff, #0b74e8 60%, #0a3c85)',
    conceptTag: 'Switches & Parallel Paths',
    missionHint: 'Flip the Toggle Switches ON and rotate the T-splitter & corners so power splits into BOTH parallel bot branches!',
    cols: 7,
    rows: 5,
    hasMaterialTray: false,
    tiles: [
      { r: 0, c: 0, type: 'source', ports: ['E'] },
      { r: 0, c: 1, type: 'wire', shape: 'straight', rot: 0, locked: true },
      { r: 0, c: 2, type: 'switch', ports: ['E', 'W'], closed: false },
      { r: 0, c: 3, type: 'wire', shape: 'tee', rot: 2, locked: false },
      { r: 0, c: 4, type: 'wire', shape: 'straight', rot: 0, locked: true },
      { r: 0, c: 5, type: 'wire', shape: 'corner', rot: 0, locked: false },

      // Inner Parallel Branch (col 3)
      {
        r: 1,
        c: 3,
        type: 'bot',
        ports: ['N', 'S'],
        bot: {
          id: 'circuit-branch',
          name: 'Branch-Bot',
          badge: '🔀',
          fact: 'In a parallel circuit, electricity splits into multiple lanes—just like cars on a two-lane highway!',
        },
      },
      { r: 2, c: 3, type: 'switch', ports: ['N', 'S'], closed: false },
      { r: 3, c: 3, type: 'wire', shape: 'straight', rot: 1, locked: true },

      // Outer Parallel Branch (col 5)
      {
        r: 1,
        c: 5,
        type: 'bot',
        ports: ['N', 'S'],
        bot: {
          id: 'circuit-switch',
          name: 'Switch-Bot',
          badge: '🎚️',
          fact: 'A light switch works like a tiny drawbridge: flipping it ON closes the bridge so electrons can cross!',
        },
      },
      { r: 2, c: 5, type: 'wire', shape: 'straight', rot: 1, locked: true },
      {
        r: 3,
        c: 5,
        type: 'bot',
        ports: ['N', 'S'],
        bot: {
          id: 'circuit-bulb',
          name: 'Bulb-Bot',
          badge: '💡',
          fact: 'Homes use parallel circuits so turning off your bedroom lamp does not turn off the kitchen fridge!',
        },
      },

      // Bottom Return Trunk
      { r: 4, c: 5, type: 'wire', shape: 'corner', rot: 3, locked: false },
      { r: 4, c: 4, type: 'wire', shape: 'straight', rot: 0, locked: true },
      { r: 4, c: 3, type: 'wire', shape: 'tee', rot: 2, locked: true },
      { r: 4, c: 2, type: 'wire', shape: 'straight', rot: 0, locked: true },
      { r: 4, c: 1, type: 'wire', shape: 'straight', rot: 0, locked: true },
      { r: 4, c: 0, type: 'sink', ports: ['E'] },
    ],
    magBlocks: [],
    quiz: {
      intro: 'Answer these switch & parallel circuit questions to unlock the Magnet Lab!',
      questions: [
        {
          prompt: 'How does flipping a switch OFF turn off a light or bot?',
          options: [
            'It opens a gap in the wire so electricity stops flowing',
            'It shrinks the battery',
            'It turns metal wires into wood',
          ],
          correctIndex: 0,
          hint: 'Watch the little bridge inside the switch when you tap it OFF!',
          successNote: 'Nailed it! A switch opens or closes the circuit path on demand!',
        },
        {
          prompt: 'In a PARALLEL circuit with two branches, what happens if one branch’s switch is OFF?',
          options: [
            'The battery explodes',
            'The other branch can STILL stay lit because it has its own closed path!',
            'Electricity flows backwards into space',
          ],
          correctIndex: 1,
          hint: 'Remember how Switch-Bot and Bulb-Bot could still light up even while Branch-Bot’s switch was OFF!',
          successNote: 'Master engineer! Parallel circuits keep other paths working independently!',
        },
      ],
    },
  },

  {
    id: 'magnet-poles',
    index: 3,
    name: 'Magnet Push & Pull',
    subtitle: 'Attract & Repel Magnetic Poles',
    icon: '🧲',
    orbGradient: 'radial-gradient(circle at 35% 30%, #ff7a66, #e63946 52%, #0b74e8 100%)',
    conceptTag: 'Magnetic Poles (N & S)',
    missionHint: 'Tap the Red/Blue Bar Magnets to flip N & S! Same poles REPEL (push) and opposite poles ATTRACT (pull) the sliding iron wire blocks into place!',
    cols: 6,
    rows: 5,
    hasMaterialTray: false,
    tiles: [
      { r: 0, c: 0, type: 'source', ports: ['E'] },
      {
        r: 0,
        c: 1,
        type: 'bot',
        ports: ['E', 'W'],
        bot: {
          id: 'circuit-north',
          name: 'North-Bot',
          badge: '🧲',
          fact: 'Every magnet has a North (N) pole and a South (S) pole—and opposite poles (N & S) ATTRACT each other!',
        },
      },
      { r: 0, c: 2, type: 'wire', shape: 'straight', rot: 1, locked: false },
      // (0,3) and (0,4) are rail cells for MagBlock 1!
      { r: 0, c: 5, type: 'magnet', facing: 'W', pole: 'S', pairId: 'mag-top' },

      { r: 1, c: 3, type: 'wire', shape: 'straight', rot: 1, locked: true },
      { r: 2, c: 3, type: 'wire', shape: 'straight', rot: 1, locked: true },
      { r: 3, c: 3, type: 'wire', shape: 'corner', rot: 2, locked: true },

      // (2,2) and (3,2) are rail cells for MagBlock 2!
      { r: 4, c: 2, type: 'magnet', facing: 'N', pole: 'S', pairId: 'mag-bot' },

      {
        r: 3,
        c: 1,
        type: 'bot',
        ports: ['E', 'W'],
        bot: {
          id: 'circuit-repel',
          name: 'Repel-Bot',
          badge: '🧭',
          fact: 'Matching poles (N↔N or S↔S) REPEL and push apart! Maglev bullet trains float using magnetic repulsion!',
        },
      },
      { r: 3, c: 0, type: 'sink', ports: ['E'] },
    ],
    magBlocks: [
      {
        id: 'block-top',
        pairId: 'mag-top',
        blockPole: 'N',
        ports: ['S', 'W'],
        nearCell: { r: 0, c: 4 },
        farCell: { r: 0, c: 3 },
        magnetCell: { r: 0, c: 5 },
      },
      {
        id: 'block-bot',
        pairId: 'mag-bot',
        blockPole: 'S',
        ports: ['E', 'W'],
        nearCell: { r: 3, c: 2 },
        farCell: { r: 2, c: 2 },
        magnetCell: { r: 4, c: 2 },
      },
    ],
    quiz: {
      intro: 'Pass the Magnet Challenge to unlock the final Mothership Electro-Core!',
      questions: [
        {
          prompt: 'How did you PUSH the top iron wire block (N pole) away from the magnet into the corner gap?',
          options: [
            'By flipping the magnet to N so matching N ↔ N poles REPELLED each other!',
            'By turning off gravity',
            'By putting a wooden plank on it',
          ],
          correctIndex: 0,
          hint: 'Remember: matching poles push apart (repel)!',
          successNote: 'Magnetic genius! Same poles push away with invisible force!',
        },
        {
          prompt: 'What happens when a North (N) pole faces a South (S) pole?',
          options: [
            'They push far away from each other',
            'They ATTRACT and pull together!',
            'Nothing happens at all',
          ],
          correctIndex: 1,
          hint: 'Think about how you pulled the bottom iron block (S) down toward the bottom magnet (N)!',
          successNote: 'Awesome! Opposite magnetic poles always attract!',
        },
      ],
    },
  },

  {
    id: 'electro-core',
    index: 4,
    name: 'Mothership Electro-Core',
    subtitle: 'Master Circuit & Magnet Finale',
    icon: '🌩️',
    orbGradient: 'radial-gradient(circle at 35% 30%, #7ef5ff, #00c2a0 52%, #0b74e8 100%)',
    conceptTag: 'Master Electro-Engineer',
    missionHint: 'Combine EVERYTHING! Plug metal conductors into both sockets, flip the magnet to pull the iron wire into place, align wires, and close the Master Switch!',
    cols: 7,
    rows: 5,
    hasMaterialTray: true,
    tiles: [
      { r: 0, c: 0, type: 'source', ports: ['E'] },
      { r: 0, c: 1, type: 'socket', ports: ['E', 'W'], material: null },
      { r: 0, c: 2, type: 'switch', ports: ['E', 'W'], closed: false },
      { r: 0, c: 3, type: 'wire', shape: 'tee', rot: 2, locked: false },
      { r: 0, c: 4, type: 'wire', shape: 'straight', rot: 0, locked: true },
      { r: 0, c: 5, type: 'wire', shape: 'corner', rot: 0, locked: false },

      // Branch A (col 3)
      {
        r: 1,
        c: 3,
        type: 'bot',
        ports: ['N', 'S'],
        bot: {
          id: 'circuit-tesla',
          name: 'Tesla-Bot',
          badge: '🌩️',
          fact: 'Electricity and magnetism are best friends! Moving electricity creates a magnetic field (an electromagnet)!',
        },
      },
      { r: 2, c: 3, type: 'wire', shape: 'straight', rot: 1, locked: true },
      {
        r: 3,
        c: 3,
        type: 'bot',
        ports: ['N', 'S'],
        bot: {
          id: 'circuit-dynamo',
          name: 'Dynamo-Bot',
          badge: '🔋',
          fact: 'Spinning magnets inside copper wire coils generate electricity in wind turbines and power plants!',
        },
      },

      // Branch B (col 5) + Magnet at (2,4) pulling iron wire block from (2,6) into (2,5)!
      {
        r: 1,
        c: 5,
        type: 'bot',
        ports: ['N', 'S'],
        bot: {
          id: 'circuit-captain',
          name: 'Spark-Captain',
          badge: '👑',
          fact: 'You mastered closed loops, conductors, insulators, switches, parallel paths, AND magnetic poles!',
        },
      },
      { r: 2, c: 4, type: 'magnet', facing: 'E', pole: 'N', pairId: 'mag-core' },
      { r: 3, c: 5, type: 'wire', shape: 'straight', rot: 1, locked: true },

      // Bottom Return Trunk
      { r: 4, c: 5, type: 'wire', shape: 'corner', rot: 0, locked: false },
      { r: 4, c: 4, type: 'wire', shape: 'straight', rot: 0, locked: true },
      { r: 4, c: 3, type: 'wire', shape: 'tee', rot: 2, locked: true },
      { r: 4, c: 2, type: 'socket', ports: ['E', 'W'], material: null },
      { r: 4, c: 1, type: 'wire', shape: 'straight', rot: 0, locked: true },
      { r: 4, c: 0, type: 'sink', ports: ['E'] },
    ],
    magBlocks: [
      {
        id: 'block-core',
        pairId: 'mag-core',
        blockPole: 'N',
        ports: ['N', 'S'],
        nearCell: { r: 2, c: 5 },
        farCell: { r: 2, c: 6 },
        magnetCell: { r: 2, c: 4 },
      },
    ],
    quiz: {
      intro: 'Final Master Electro-Core Quiz! Restore 100% power to the Mothership!',
      questions: [
        {
          prompt: 'Which combination was needed to power Spark-Captain on the right parallel branch?',
          options: [
            'Opposite magnet poles to ATTRACT the iron wire block + metal conductors + closed switch',
            'Two rubber ducks and an open switch',
            'Unplugging the battery',
          ],
          correctIndex: 0,
          hint: 'Think about every piece you connected along the Mothership Electro-Core!',
          successNote: 'Incredible! You put every electricity & magnetism skill together!',
        },
        {
          prompt: 'How do giant wind turbines and generators make electricity for cities?',
          options: [
            'By spinning magnets near coils of copper wire!',
            'By rubbing wooden planks together',
            'By catching falling stars in buckets',
          ],
          correctIndex: 0,
          hint: 'Remember what Dynamo-Bot told you about spinning magnets and copper coils!',
          successNote: 'PORTAL 2 CHAMPION!! You restored full power to the Mothership!',
        },
      ],
    },
  },
];

export function getAllCircuitBots() {
  const bots = [];
  for (const room of CIRCUIT_ROOMS) {
    for (const tile of room.tiles) {
      if (tile.type === 'bot' && tile.bot) {
        bots.push({
          ...tile.bot,
          planetId: room.id,
          planetName: room.name,
          portalId: 'spark-circuit',
        });
      }
    }
  }
  return bots;
}
