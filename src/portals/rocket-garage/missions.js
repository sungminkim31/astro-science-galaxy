/**
 * Rocket parts catalog & 5 progressive Engineering Missions for Portal 5: Rocket Garage & Launch Lab.
 * Total collectible Science Bots: 12 (2 + 2 + 2 + 3 + 3).
 */

export const ROCKET_PARTS = {
  nose: [
    { id: 'flat', name: 'Flat Cargo Box', icon: '📦', note: 'High Drag', drag: 70, mass: 12 },
    { id: 'rounded', name: 'Rounded Dome', icon: '🛸', note: 'Medium Drag', drag: 36, mass: 8 },
    { id: 'sleek', name: 'Sleek Pointy Cone', icon: '🔺', note: 'Low Drag!', drag: 12, mass: 6 },
  ],
  fins: [
    { id: 'none', name: 'No Fins', icon: '❌', note: 'Wobbly!', stability: 20, mass: 0 },
    { id: 'delta3', name: '3 Delta Fins', icon: '📐', note: 'Steady', stability: 75, mass: 8 },
    { id: 'aero4', name: '4 Aero Fins', icon: '✈️', note: 'Storm-Proof!', stability: 100, mass: 12 },
  ],
  engine: [
    { id: 'mini', name: 'Mini Spark', icon: '🔥', note: 'Light Thrust', thrust: 46, mass: 22 },
    { id: 'twin', name: 'Twin Turbo', icon: '🚀', note: 'Orbit Thrust', thrust: 76, mass: 38 },
    { id: 'mega', name: 'Saturn Mega-Stage', icon: '⚡', note: 'Deep Space!', thrust: 100, mass: 54 },
  ],
  payload: [
    { id: 'bare', name: 'Light Cap', icon: '⚪', note: 'No Chute', mass: 6, parachute: false, satellite: false },
    { id: 'chute', name: 'Giant Parachute', icon: '🪂', note: 'Soft Landing', mass: 16, parachute: true, satellite: false },
    { id: 'satellite', name: 'Solar Satellite', icon: '🛰️', note: 'Space Probe', mass: 22, parachute: false, satellite: true },
  ],
};

export const ROCKET_MISSIONS = [
  {
    id: 'cloud-hopper',
    index: 0,
    name: 'Cloud Hopper Test',
    subtitle: 'Aerodynamics & Stability Basics',
    icon: '☁️',
    orbGradient: 'radial-gradient(circle at 35% 30%, #93c5fd, #0b74e8 62%, #1e3a8a)',
    conceptTag: 'Drag & Stability',
    targetAltitudeKm: 260,
    minStability: 65,
    windLabel: 'Breezy Sky',
    requiresParachute: false,
    requiresSatellite: false,
    startConfig: { nose: 'flat', fins: 'none', engine: 'mini', payload: 'bare' },
    missionHint: 'Test-launch your starter rocket, watch what goes wrong, then swap parts to cut air drag and stabilize your flight past 260 km!',
    bots: [
      {
        id: 'rocket-aero',
        name: 'Aero-Bot',
        badge: '✈️',
        fact: 'A pointy nose cone slices cleanly through air molecules—reducing aerodynamic DRAG so rockets fly much higher!',
      },
      {
        id: 'rocket-fin',
        name: 'Fin-Bot',
        badge: '📐',
        fact: 'Rocket fins work just like feathers on an arrow—they keep the tail pointing straight instead of tumbling sideways!',
      },
    ],
    quiz: {
      intro: 'Pass the Flight Test Quiz to unlock the Parachute Splashdown Mission!',
      questions: [
        {
          prompt: 'Why did adding FINS to the bottom of Astro’s rocket stop it from wobbling sideways?',
          options: [
            'Fins keep the rocket stable and pointed straight into the air like feathers on an arrow',
            'Fins turn off Earth’s gravity',
            'Fins hold extra snacks',
          ],
          correctIndex: 0,
          hint: 'Think about what happened when you launched with "No Fins" vs. "Delta Fins"!',
          successNote: 'Aerospace pro! Fins stabilize a rocket’s flight path through air!',
        },
        {
          prompt: 'Which nose cone shape creates the LEAST air drag when zooming through the atmosphere?',
          options: ['Flat Cargo Box', 'Sleek Pointy Cone', 'Giant Umbrella'],
          correctIndex: 1,
          hint: 'Pointy shapes push air smoothly out of the way instead of slamming flat into it!',
          successNote: 'Nailed it! Sleek pointed nose cones minimize air resistance (drag)!',
        },
      ],
    },
  },

  {
    id: 'parachute-drop',
    index: 1,
    name: 'Parachute Splashdown',
    subtitle: 'Using Air Drag for Safe Landings',
    icon: '🪂',
    orbGradient: 'radial-gradient(circle at 35% 30%, #ffd44d, #f97316 62%, #c2410c)',
    conceptTag: 'Air Drag & Recovery',
    targetAltitudeKm: 300,
    minStability: 65,
    windLabel: 'Calm Stratosphere',
    requiresParachute: true,
    requiresSatellite: false,
    startConfig: { nose: 'rounded', fins: 'delta3', engine: 'mini', payload: 'bare' },
    missionHint: 'Fly past 300 km AND pack the Giant Parachute so air drag slows Astro’s capsule down for a gentle splashdown!',
    bots: [
      {
        id: 'rocket-chute',
        name: 'Chute-Bot',
        badge: '🪂',
        fact: 'On the way UP we want tiny drag, but on the way DOWN a wide parachute creates huge air drag to land safely!',
      },
      {
        id: 'rocket-drag',
        name: 'Drag-Bot',
        badge: '💨',
        fact: 'NASA Apollo and SpaceX capsules splash down gently in the ocean using giant parachutes!',
      },
    ],
    quiz: {
      intro: 'Pass the Recovery Quiz to unlock the Orbit Satellite Mission!',
      questions: [
        {
          prompt: 'How does a Giant Parachute help a space capsule land safely back on Earth?',
          options: [
            'Its wide canopy catches lots of air (creating drag) to slow the fall gently',
            'It makes the capsule heavier so it falls faster',
            'It uses magnets to stick to clouds',
          ],
          correctIndex: 0,
          hint: 'Drag pushes opposite to motion—so on the way down, drag pushes UP to slow you down!',
          successNote: 'Brilliant engineering! Drag slows rockets on takeoff, and saves them on landing!',
        },
        {
          prompt: 'Why don’t astronauts use parachutes to land on the Moon?',
          options: [
            'The Moon has NO air (atmosphere) to fill a parachute!',
            'Parachutes are too colorful for the Moon',
            'The Moon is made of cheese',
          ],
          correctIndex: 0,
          hint: 'Parachutes need air pushing against them—does the Moon have air?',
          successNote: 'Genius! With no air on the Moon, lunar landers use retro-rockets instead!',
        },
      ],
    },
  },

  {
    id: 'orbit-satellite',
    index: 2,
    name: 'Orbit Satellite Deploy',
    subtitle: 'Thrust vs. Weight to Reach Space',
    icon: '🛰️',
    orbGradient: 'radial-gradient(circle at 35% 30%, #38bdf8, #0284c7 60%, #0f172a)',
    conceptTag: 'Thrust & Orbit',
    targetAltitudeKm: 520,
    minStability: 70,
    windLabel: 'Upper Jetstream',
    requiresParachute: false,
    requiresSatellite: true,
    startConfig: { nose: 'rounded', fins: 'delta3', engine: 'mini', payload: 'bare' },
    missionHint: 'Pack the Solar Satellite payload and upgrade your engine thrust + sleek aerodynamics to carry the extra weight past 520 km into Low Earth Orbit!',
    bots: [
      {
        id: 'rocket-sat',
        name: 'Sat-Bot',
        badge: '🛰️',
        fact: 'Weather and GPS satellites orbit Earth hundreds of kilometers up, using solar panels to make power from sunlight!',
      },
      {
        id: 'rocket-thrust',
        name: 'Thrust-Bot',
        badge: '🔥',
        fact: 'To lift off, a rocket’s upward THRUST must be stronger than gravity pulling its WEIGHT downward!',
      },
    ],
    quiz: {
      intro: 'Pass the Orbit Engineering Quiz to unlock Mars Deep Launch!',
      questions: [
        {
          prompt: 'What must be true for ANY rocket to lift off the launchpad into the sky?',
          options: [
            'Upward THRUST must be greater than downward WEIGHT (gravity)',
            'Weight must be bigger than thrust',
            'The rocket must have zero fuel',
          ],
          correctIndex: 0,
          hint: 'Push harder upward than gravity pulls downward!',
          successNote: 'Liftoff!! Thrust > Weight is the golden rule of rocket launches!',
        },
        {
          prompt: 'Why did carrying the heavier Solar Satellite require upgrading from Mini Spark to a stronger booster?',
          options: [
            'More payload mass needs more engine thrust to reach orbital altitude',
            'Satellites only work with orange paint',
            'Stronger boosters make satellites lighter',
          ],
          correctIndex: 0,
          hint: 'Every extra kilogram of cargo takes extra thrust to lift into space!',
          successNote: 'Rocket scientist! Real engineers carefully balance payload mass and engine thrust!',
        },
      ],
    },
  },

  {
    id: 'mars-launch',
    index: 3,
    name: 'Mars Storm Launch',
    subtitle: 'Storm-Proof Stability & Mega-Stage Power',
    icon: '🔴',
    orbGradient: 'radial-gradient(circle at 35% 30%, #ff9b71, #dc2626 60%, #7f1d1d)',
    conceptTag: 'Multi-Stage Engineering',
    targetAltitudeKm: 760,
    minStability: 95,
    windLabel: 'Stormy Crosswinds!',
    requiresParachute: true,
    requiresSatellite: false,
    startConfig: { nose: 'rounded', fins: 'delta3', engine: 'twin', payload: 'chute' },
    missionHint: 'High winds on the pad! Upgrade to Storm-Proof 4 Aero Fins, Sleek Cone, Saturn Mega-Stage, and Giant Parachute to blast past 760 km and land safely on Mars!',
    bots: [
      {
        id: 'rocket-stage',
        name: 'Stage-Bot',
        badge: '🚀',
        fact: 'Deep-space rockets use multiple stages—dropping empty heavy tanks mid-flight so the upper stage can zoom even faster!',
      },
      {
        id: 'rocket-wind',
        name: 'Wind-Bot',
        badge: '🌬️',
        fact: 'NASA checks upper-atmosphere winds before every launch—strong crosswinds require extra stabilization!',
      },
      {
        id: 'rocket-mars',
        name: 'Mars-Bot',
        badge: '🔴',
        fact: 'Mars has a thin atmosphere—just enough for giant supersonic parachutes to help slow down Mars rovers!',
      },
    ],
    quiz: {
      intro: 'Pass the Mars Flight Check to unlock the ultimate Saturn Ring Expedition!',
      questions: [
        {
          prompt: 'Why do big space rockets drop empty lower fuel stages mid-flight?',
          options: [
            'Dropping empty tanks sheds useless weight so the remaining fuel accelerates the spacecraft much faster!',
            'To make loud noises',
            'Because tanks melt in sunlight',
          ],
          correctIndex: 0,
          hint: 'Would you run faster carrying an empty heavy backpack, or after dropping it?',
          successNote: 'Multi-stage mastery! Less dead weight means way more speed!',
        },
        {
          prompt: 'Why did Stormy Crosswinds require upgrading from 3 Delta Fins to 4 Aero Stabilizer Fins?',
          options: [
            'Extra fin stability keeps the rocket straight even when strong winds push sideways',
            '4 fins make the sky stop raining',
            '3 fins only work in winter',
          ],
          correctIndex: 0,
          hint: 'Stronger side winds need stronger aerodynamic stabilization!',
          successNote: 'Rock-solid engineering! Your Mars capsule landed smoothly!',
        },
      ],
    },
  },

  {
    id: 'saturn-rings',
    index: 4,
    name: 'Saturn Ring Expedition',
    subtitle: 'Ultimate Deep-Space Probe Engineering',
    icon: '🪐',
    orbGradient: 'radial-gradient(circle at 35% 30%, #fde68a, #d97706 58%, #1e3a8a)',
    conceptTag: 'Master Flight Engineer',
    targetAltitudeKm: 850,
    minStability: 95,
    windLabel: 'Max-Q Gale Force',
    requiresParachute: false,
    requiresSatellite: true,
    startConfig: { nose: 'flat', fins: 'none', engine: 'mini', payload: 'bare' },
    missionHint: 'Build the ultimate Saturn Ring Probe! Combine max aerodynamics, max stability, Mega-Stage thrust, and the Solar Satellite to fly past 850 km all the way to Saturn!',
    bots: [
      {
        id: 'rocket-ring',
        name: 'Ring-Bot',
        badge: '🪐',
        fact: 'Saturn’s dazzling rings are made of billions of chunks of sparkling water ice and space rock orbiting the giant planet!',
      },
      {
        id: 'rocket-launch',
        name: 'Launch-Bot',
        badge: '🎛️',
        fact: 'The engineering design process—Build, Test, Observe, and Improve—is how real spacecraft like Cassini reached Saturn!',
      },
      {
        id: 'rocket-captain',
        name: 'Flight-Captain',
        badge: '👑',
        fact: 'You mastered aerodynamics, drag, stability, parachutes, thrust vs. weight, and deep-space engineering!',
      },
    ],
    quiz: {
      intro: 'Final Aerospace Quiz! Claim your Master Flight Engineer wings!',
      questions: [
        {
          prompt: 'Which combination gave Astro’s Saturn Probe the highest altitude AND straightest flight?',
          options: [
            'Sleek Pointy Cone + 4 Aero Fins + Saturn Mega-Stage + Solar Satellite',
            'Flat Cargo Box + No Fins + Mini Spark',
            'Flat Cargo Box + 3 Delta Fins + Giant Parachute',
          ],
          correctIndex: 0,
          hint: 'Lowest drag + highest stability + highest thrust + satellite payload!',
          successNote: 'Mission Control cheers!! Perfect spacecraft design!',
        },
        {
          prompt: 'What do real engineers do when their first rocket test wobbles or falls short?',
          options: [
            'Give up forever',
            'Study what happened, improve one part at a time, and test again!',
            'Paint it a different color and hope',
          ],
          correctIndex: 1,
          hint: 'Think of the Engineering Design Process you used in the Rocket Garage!',
          successNote: 'PORTAL 5 CHAMPION!! Saturn’s Rings reached—100% Mission Success!',
        },
      ],
    },
  },
];

export function getAllRocketBots() {
  const bots = [];
  for (const m of ROCKET_MISSIONS) {
    for (const bot of m.bots) {
      bots.push({
        ...bot,
        planetId: m.id,
        planetName: m.name,
        portalId: 'rocket-garage',
      });
    }
  }
  return bots;
}
