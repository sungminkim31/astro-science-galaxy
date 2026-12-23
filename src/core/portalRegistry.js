/**
 * Registry of all Science Portals on the Astro Mothership.
 * New portals plug in cleanly by adding their loader module and setting unlocked: true.
 */
import { mountGravityHopper } from '../portals/gravity-hopper/index.js';
import { PLANETS } from '../portals/gravity-hopper/planets.js';
import { mountSparkCircuit } from '../portals/spark-circuit/index.js';
import { getAllCircuitBots } from '../portals/spark-circuit/rooms.js';
import { mountMatterLab } from '../portals/matter-lab/index.js';
import { getAllMatterBots } from '../portals/matter-lab/labs.js';
import { mountBioDomes } from '../portals/bio-domes/index.js';
import { getAllBioBots } from '../portals/bio-domes/domes.js';
import { mountRocketGarage } from '../portals/rocket-garage/index.js';
import { getAllRocketBots } from '../portals/rocket-garage/missions.js';
import { mountMicroExplorer } from '../portals/micro-explorer/index.js';
import { getAllMicroBots } from '../portals/micro-explorer/missions.js';

export const PORTALS = [
  {
    id: 'gravity-hopper',
    number: 1,
    title: 'Astro Gravity Hopper',
    topic: 'Space & Physics',
    icon: '🚀',
    emblemBg: 'linear-gradient(135deg, #2ea8ff 0%, #0b74e8 100%)',
    description:
      'Hop across Earth, Moon, Mars, Jupiter, and Zero-G! Feel real planetary gravity, aim Launch Cannons, rescue stranded Science Bots, and fuel the rocket.',
    unlocked: true,
    totalBots: PLANETS.reduce((sum, p) => sum + p.bots.length, 0),
    mount: mountGravityHopper,
  },
  {
    id: 'spark-circuit',
    number: 2,
    title: 'Spark-Bot Circuit Rescue',
    topic: 'Electricity & Magnets',
    icon: '⚡',
    emblemBg: 'linear-gradient(135deg, #ffd44d 0%, #f59e0b 100%)',
    description:
      'Wire closed circuits, test metal conductors vs. insulators, flip switches on parallel paths, and use N/S magnets to wake up sleeping Science Bots!',
    unlocked: true,
    totalBots: getAllCircuitBots().length,
    mount: mountSparkCircuit,
  },
  {
    id: 'matter-lab',
    number: 3,
    title: "Astro's Matter Lab",
    topic: 'Chemistry & Matter',
    icon: '🧪',
    emblemBg: 'linear-gradient(135deg, #2be3be 0%, #059669 100%)',
    description:
      'Use a Freeze Ray, Heat Booster, Molecule Vision, saltwater buoyancy, and safe fizzy Acid + Base reactions to rescue 12 Matter Bots!',
    unlocked: true,
    totalBots: getAllMatterBots().length,
    mount: mountMatterLab,
  },
  {
    id: 'bio-domes',
    number: 4,
    title: 'Bio-Bot Animal Suits',
    topic: 'Biology & Ecosystems',
    icon: '🦎',
    emblemBg: 'linear-gradient(135deg, #60d394 0%, #16a34a 100%)',
    description:
      'Equip 8 Animal Bot Suits (Frog, Gecko, Octo, Dolphin, Camel, Bat, Polar & Penguin) and rebuild living Food Chains across 5 Bio-Domes!',
    unlocked: true,
    totalBots: getAllBioBots().length,
    mount: mountBioDomes,
  },
  {
    id: 'rocket-garage',
    number: 5,
    title: 'Rocket Garage & Launch Lab',
    topic: 'Engineering & Flight',
    icon: '🛠️',
    emblemBg: 'linear-gradient(135deg, #ff8566 0%, #e64a2e 100%)',
    description:
      'Snap together nose cones, fins, boosters, and parachutes/satellites—test thrust, drag & stability and blast all the way to Saturn’s Rings!',
    unlocked: true,
    totalBots: getAllRocketBots().length,
    mount: mountRocketGarage,
  },
  {
    id: 'micro-explorer',
    number: 6,
    title: 'Micro-Bot Explorer',
    topic: 'Human Body & Plants',
    icon: '🔬',
    emblemBg: 'linear-gradient(135deg, #38bdf8 0%, #0284c7 100%)',
    description:
      'Steer Astro’s Bot-Submarine inside bloodstreams, immune vessels, brain neurons, giant leaves, and living cells to rescue 12 Micro-Bots!',
    unlocked: true,
    totalBots: getAllMicroBots().length,
    mount: mountMicroExplorer,
  },
];

export function getAllCollectibleBots() {
  const bots = [];
  for (const planet of PLANETS) {
    for (const bot of planet.bots) {
      bots.push({
        ...bot,
        planetId: planet.id,
        planetName: planet.name,
        portalId: 'gravity-hopper',
      });
    }
  }
  return [
    ...bots,
    ...getAllCircuitBots(),
    ...getAllMatterBots(),
    ...getAllBioBots(),
    ...getAllRocketBots(),
    ...getAllMicroBots(),
  ];
}
