import type { GameRegistryEntry, SortOption } from './types';
import { meta as progressBarsMeta } from '../games/progress-bars/meta';
import progressBarsBanner from '../games/progress-bars/banner.svg';
import { meta as lifeChecklistMeta } from '../games/life-checklist/meta';
import lifeChecklistBanner from '../games/life-checklist/banner.svg';
import { meta as blindTenMeta } from '../games/blind-ten-seconds/meta';
import blindTenBanner from '../games/blind-ten-seconds/banner.svg';
import { meta as reflexMeta } from '../games/millisecond-reflex/meta';
import reflexBanner from '../games/millisecond-reflex/banner.svg';
import { meta as paperFoldMeta } from '../games/paper-fold-to-moon/meta';
import paperFoldBanner from '../games/paper-fold-to-moon/banner.svg';
import { meta as earthSpeedMeta } from '../games/earth-speed/meta';
import earthSpeedBanner from '../games/earth-speed/banner.svg';
import { meta as dayGoMeta } from '../games/where-does-the-day-go/meta';
import dayGoBanner from '../games/where-does-the-day-go/banner.svg';
import { meta as lifeStatsMeta } from '../games/life-stats/meta';
import lifeStatsBanner from '../games/life-stats/banner.svg';
import { meta as oddHueMeta } from '../games/odd-hue-spotter/meta';
import oddHueBanner from '../games/odd-hue-spotter/banner.svg';
import { meta as stroopMeta } from '../games/stroop-color-clash/meta';
import stroopBanner from '../games/stroop-color-clash/banner.svg';
import { meta as chimpMeta } from '../games/chimp-memory-grid/meta';
import chimpBanner from '../games/chimp-memory-grid/banner.svg';
import { meta as echoMeta } from '../games/sequence-echo/meta';
import echoBanner from '../games/sequence-echo/banner.svg';
import { meta as mathMeta } from '../games/mental-math-blitz/meta';
import mathBanner from '../games/mental-math-blitz/banner.svg';
import { meta as radarMeta } from '../games/peripheral-vision-radar/meta';
import radarBanner from '../games/peripheral-vision-radar/banner.svg';
import { meta as lightsOutMeta } from '../games/lights-out-grid/meta';
import lightsOutBanner from '../games/lights-out-grid/banner.svg';
import { meta as mastermindMeta } from '../games/mastermind-codebreaker/meta';
import mastermindBanner from '../games/mastermind-codebreaker/banner.svg';
import { meta as hanoiMeta } from '../games/tower-of-hanoi-speedrun/meta';
import hanoiBanner from '../games/tower-of-hanoi-speedrun/banner.svg';
import { meta as weeksMeta } from '../games/life-in-weeks/meta';
import weeksBanner from '../games/life-in-weeks/banner.svg';
import { meta as printMoneyMeta } from '../games/printing-money/meta';
import printMoneyBanner from '../games/printing-money/banner.svg';
import { meta as darkPatternsMeta } from '../games/dark-patterns-museum/meta';
import darkPatternsBanner from '../games/dark-patterns-museum/banner.svg';
import { meta as speedTypingMeta } from '../games/speed-typing-terminal/meta';
import speedTypingBanner from '../games/speed-typing-terminal/banner.svg';
import { meta as aimMeta } from '../games/aim-trainer-micro/meta';
import aimBanner from '../games/aim-trainer-micro/banner.svg';
import { meta as s2048Meta } from '../games/sliding-2048-plus/meta';
import s2048Banner from '../games/sliding-2048-plus/banner.svg';
import { meta as minesweeperMeta } from '../games/minesweeper-tactical/meta';
import minesweeperBanner from '../games/minesweeper-tactical/banner.svg';
import { meta as kataLimaMeta } from '../games/kata-lima-huruf/meta';
import kataLimaBanner from '../games/kata-lima-huruf/banner.svg';
import { meta as trolleyMeta } from '../games/absurd-trolley-problems/meta';
import trolleyBanner from '../games/absurd-trolley-problems/banner.svg';
import { meta as spendMeta } from '../games/spend-one-trillion/meta';
import spendBanner from '../games/spend-one-trillion/banner.svg';
import { meta as phoneMeta } from '../games/design-next-phone/meta';
import phoneBanner from '../games/design-next-phone/banner.svg';
import { meta as stimMeta } from '../games/stimulation-clicker/meta';
import stimBanner from '../games/stimulation-clicker/banner.svg';
import { meta as auctionMeta } from '../games/auction-bluff-duel/meta';
import auctionBanner from '../games/auction-bluff-duel/banner.svg';
import { meta as marketMeta } from '../games/mini-market-panic/meta';
import marketBanner from '../games/mini-market-panic/banner.svg';
import { meta as circleMeta } from '../games/draw-a-perfect-circle/meta';
import circleBanner from '../games/draw-a-perfect-circle/banner.svg';
import { meta as stackerMeta } from '../games/pendulum-stacker/meta';
import stackerBanner from '../games/pendulum-stacker/banner.svg';
import { meta as brickMeta } from '../games/brick-breaker-overdrive/meta';
import brickBanner from '../games/brick-breaker-overdrive/banner.svg';
import { meta as slingMeta } from '../games/gravity-slingshot/meta';
import slingBanner from '../games/gravity-slingshot/banner.svg';
import { meta as landerMeta } from '../games/zero-g-lander/meta';
import landerBanner from '../games/zero-g-lander/banner.svg';
import { meta as laserMeta } from '../games/laser-mirror-labyrinth/meta';
import laserBanner from '../games/laser-mirror-labyrinth/banner.svg';
import { meta as nonoMeta } from '../games/nonogram-matrix/meta';
import nonoBanner from '../games/nonogram-matrix/banner.svg';
import { meta as flowMeta } from '../games/circuit-flow-connect/meta';
import flowBanner from '../games/circuit-flow-connect/banner.svg';
import { meta as sokoMeta } from '../games/sokoban-warehouse/meta';
import sokoBanner from '../games/sokoban-warehouse/banner.svg';
import { meta as hexMeta } from '../games/hex-territory-capture/meta';
import hexBanner from '../games/hex-territory-capture/banner.svg';
import { meta as asteroidMeta } from '../games/asteroid-impact-lab/meta';
import asteroidBanner from '../games/asteroid-impact-lab/banner.svg';
import { meta as ambientMeta } from '../games/ambient-chaos/meta';
import ambientBanner from '../games/ambient-chaos/banner.svg';
import { meta as synthMeta } from '../games/sound-wave-lab/meta';
import synthBanner from '../games/sound-wave-lab/banner.svg';
import { meta as pixelMeta } from '../games/pixel-canvas-animator/meta';
import pixelBanner from '../games/pixel-canvas-animator/banner.svg';
import { meta as lifeMeta } from '../games/game-of-life-studio/meta';
import lifeBanner from '../games/game-of-life-studio/banner.svg';
import { meta as boidsMeta } from '../games/boids-flock-simulator/meta';
import boidsBanner from '../games/boids-flock-simulator/banner.svg';
import { meta as deepSeaMeta } from '../games/the-deep-sea/meta';
import deepSeaBanner from '../games/the-deep-sea/banner.svg';
import { meta as elevatorMeta } from '../games/space-elevator/meta';
import elevatorBanner from '../games/space-elevator/banner.svg';
import { meta as universeMeta } from '../games/universe-forecast/meta';
import universeBanner from '../games/universe-forecast/banner.svg';
import { meta as pendulumMeta } from '../games/double-pendulum-chaos/meta';
import pendulumBanner from '../games/double-pendulum-chaos/banner.svg';
import { meta as sandMeta } from '../games/kinetic-sand-sandbox/meta';
import sandBanner from '../games/kinetic-sand-sandbox/banner.svg';
import { meta as driftMeta } from '../games/micro-drift-circuit/meta';
import driftBanner from '../games/micro-drift-circuit/banner.svg';
import { meta as rhythmMeta } from '../games/rhythm-pulse-tapper/meta';
import rhythmBanner from '../games/rhythm-pulse-tapper/banner.svg';
import { meta as lofiMeta } from '../games/lofi-beat-sequencer/meta';
import lofiBanner from '../games/lofi-beat-sequencer/banner.svg';
import { meta as sudokuMeta } from '../games/sudoku-smart-grid/meta';
import sudokuBanner from '../games/sudoku-smart-grid/banner.svg';
import { meta as alchemyMeta } from '../games/static-alchemy-lab/meta';
import alchemyBanner from '../games/static-alchemy-lab/banner.svg';
import { meta as captchaMeta } from '../games/im-not-a-robot/meta';
import captchaBanner from '../games/im-not-a-robot/banner.svg';
import { meta as passwordMeta } from '../games/the-password-game/meta';
import passwordBanner from '../games/the-password-game/banner.svg';
import { meta as sizeOfSpaceMeta } from '../games/size-of-space/meta';
import sizeOfSpaceBanner from '../games/size-of-space/banner.svg';
import { meta as orbitalFactoryMeta } from '../games/orbital-factory-idle/meta';
import orbitalFactoryBanner from '../games/orbital-factory-idle/banner.svg';
import { meta as abyssalMeta } from '../games/abyssal-rogue-crawler/meta';
import abyssalBanner from '../games/abyssal-rogue-crawler/banner.svg';
import { meta as microCivMeta } from '../games/micro-civilization-era/meta';
import microCivBanner from '../games/micro-civilization-era/banner.svg';
import { meta as bastionMeta } from '../games/bastion-tower-defense/meta';
import bastionBanner from '../games/bastion-tower-defense/banner.svg';
import { meta as spireMeta } from '../games/arcane-deckbuilder-spire/meta';
import spireBanner from '../games/arcane-deckbuilder-spire/banner.svg';
import { meta as merchantMeta } from '../games/galactic-merchant-odyssey/meta';
import merchantBanner from '../games/galactic-merchant-odyssey/banner.svg';
import { meta as pixelValleyMeta } from '../games/pixel-valley-sim/meta';
import pixelValleyBanner from '../games/pixel-valley-sim/banner.svg';
import { meta as netRunnerMeta } from '../games/netrunner-cyber-campaign/meta';
import netRunnerBanner from '../games/netrunner-cyber-campaign/banner.svg';
import { meta as synthMonMeta } from '../games/synthmon-league/meta';
import synthMonBanner from '../games/synthmon-league/banner.svg';
import { meta as kingdomMeta } from '../games/kingdom-chronicles-rpg/meta';
import kingdomBanner from '../games/kingdom-chronicles-rpg/banner.svg';

// Each completed game (#01..#70) is appended here with a lazy component import.
export const GAMES_REGISTRY: readonly GameRegistryEntry[] = [
  {
    meta: progressBarsMeta,
    bannerUrl: progressBarsBanner,
    load: () => import('../games/progress-bars/index'),
  },
  {
    meta: lifeChecklistMeta,
    bannerUrl: lifeChecklistBanner,
    load: () => import('../games/life-checklist/index'),
  },
  {
    meta: blindTenMeta,
    bannerUrl: blindTenBanner,
    load: () => import('../games/blind-ten-seconds/index'),
  },
  {
    meta: reflexMeta,
    bannerUrl: reflexBanner,
    load: () => import('../games/millisecond-reflex/index'),
  },
  {
    meta: paperFoldMeta,
    bannerUrl: paperFoldBanner,
    load: () => import('../games/paper-fold-to-moon/index'),
  },
  {
    meta: earthSpeedMeta,
    bannerUrl: earthSpeedBanner,
    load: () => import('../games/earth-speed/index'),
  },
  {
    meta: dayGoMeta,
    bannerUrl: dayGoBanner,
    load: () => import('../games/where-does-the-day-go/index'),
  },
  {
    meta: lifeStatsMeta,
    bannerUrl: lifeStatsBanner,
    load: () => import('../games/life-stats/index'),
  },
  {
    meta: oddHueMeta,
    bannerUrl: oddHueBanner,
    load: () => import('../games/odd-hue-spotter/index'),
  },
  {
    meta: stroopMeta,
    bannerUrl: stroopBanner,
    load: () => import('../games/stroop-color-clash/index'),
  },
  {
    meta: chimpMeta,
    bannerUrl: chimpBanner,
    load: () => import('../games/chimp-memory-grid/index'),
  },
  {
    meta: echoMeta,
    bannerUrl: echoBanner,
    load: () => import('../games/sequence-echo/index'),
  },
  {
    meta: mathMeta,
    bannerUrl: mathBanner,
    load: () => import('../games/mental-math-blitz/index'),
  },
  {
    meta: radarMeta,
    bannerUrl: radarBanner,
    load: () => import('../games/peripheral-vision-radar/index'),
  },
  {
    meta: lightsOutMeta,
    bannerUrl: lightsOutBanner,
    load: () => import('../games/lights-out-grid/index'),
  },
  {
    meta: mastermindMeta,
    bannerUrl: mastermindBanner,
    load: () => import('../games/mastermind-codebreaker/index'),
  },
  {
    meta: hanoiMeta,
    bannerUrl: hanoiBanner,
    load: () => import('../games/tower-of-hanoi-speedrun/index'),
  },
  {
    meta: weeksMeta,
    bannerUrl: weeksBanner,
    load: () => import('../games/life-in-weeks/index'),
  },
  {
    meta: printMoneyMeta,
    bannerUrl: printMoneyBanner,
    load: () => import('../games/printing-money/index'),
  },
  {
    meta: darkPatternsMeta,
    bannerUrl: darkPatternsBanner,
    load: () => import('../games/dark-patterns-museum/index'),
  },
  {
    meta: speedTypingMeta,
    bannerUrl: speedTypingBanner,
    load: () => import('../games/speed-typing-terminal/index'),
  },
  {
    meta: aimMeta,
    bannerUrl: aimBanner,
    load: () => import('../games/aim-trainer-micro/index'),
  },
  {
    meta: s2048Meta,
    bannerUrl: s2048Banner,
    load: () => import('../games/sliding-2048-plus/index'),
  },
  {
    meta: minesweeperMeta,
    bannerUrl: minesweeperBanner,
    load: () => import('../games/minesweeper-tactical/index'),
  },
  {
    meta: kataLimaMeta,
    bannerUrl: kataLimaBanner,
    load: () => import('../games/kata-lima-huruf/index'),
  },
  {
    meta: trolleyMeta,
    bannerUrl: trolleyBanner,
    load: () => import('../games/absurd-trolley-problems/index'),
  },
  {
    meta: spendMeta,
    bannerUrl: spendBanner,
    load: () => import('../games/spend-one-trillion/index'),
  },
  {
    meta: phoneMeta,
    bannerUrl: phoneBanner,
    load: () => import('../games/design-next-phone/index'),
  },
  {
    meta: stimMeta,
    bannerUrl: stimBanner,
    load: () => import('../games/stimulation-clicker/index'),
  },
  {
    meta: auctionMeta,
    bannerUrl: auctionBanner,
    load: () => import('../games/auction-bluff-duel/index'),
  },
  {
    meta: marketMeta,
    bannerUrl: marketBanner,
    load: () => import('../games/mini-market-panic/index'),
  },
  {
    meta: circleMeta,
    bannerUrl: circleBanner,
    load: () => import('../games/draw-a-perfect-circle/index'),
  },
  {
    meta: stackerMeta,
    bannerUrl: stackerBanner,
    load: () => import('../games/pendulum-stacker/index'),
  },
  {
    meta: brickMeta,
    bannerUrl: brickBanner,
    load: () => import('../games/brick-breaker-overdrive/index'),
  },
  {
    meta: slingMeta,
    bannerUrl: slingBanner,
    load: () => import('../games/gravity-slingshot/index'),
  },
  {
    meta: landerMeta,
    bannerUrl: landerBanner,
    load: () => import('../games/zero-g-lander/index'),
  },
  {
    meta: laserMeta,
    bannerUrl: laserBanner,
    load: () => import('../games/laser-mirror-labyrinth/index'),
  },
  {
    meta: nonoMeta,
    bannerUrl: nonoBanner,
    load: () => import('../games/nonogram-matrix/index'),
  },
  {
    meta: flowMeta,
    bannerUrl: flowBanner,
    load: () => import('../games/circuit-flow-connect/index'),
  },
  {
    meta: sokoMeta,
    bannerUrl: sokoBanner,
    load: () => import('../games/sokoban-warehouse/index'),
  },
  {
    meta: hexMeta,
    bannerUrl: hexBanner,
    load: () => import('../games/hex-territory-capture/index'),
  },
  {
    meta: asteroidMeta,
    bannerUrl: asteroidBanner,
    load: () => import('../games/asteroid-impact-lab/index'),
  },
  {
    meta: ambientMeta,
    bannerUrl: ambientBanner,
    load: () => import('../games/ambient-chaos/index'),
  },
  {
    meta: synthMeta,
    bannerUrl: synthBanner,
    load: () => import('../games/sound-wave-lab/index'),
  },
  {
    meta: pixelMeta,
    bannerUrl: pixelBanner,
    load: () => import('../games/pixel-canvas-animator/index'),
  },
  {
    meta: lifeMeta,
    bannerUrl: lifeBanner,
    load: () => import('../games/game-of-life-studio/index'),
  },
  {
    meta: boidsMeta,
    bannerUrl: boidsBanner,
    load: () => import('../games/boids-flock-simulator/index'),
  },
  {
    meta: deepSeaMeta,
    bannerUrl: deepSeaBanner,
    load: () => import('../games/the-deep-sea/index'),
  },
  {
    meta: elevatorMeta,
    bannerUrl: elevatorBanner,
    load: () => import('../games/space-elevator/index'),
  },
  {
    meta: universeMeta,
    bannerUrl: universeBanner,
    load: () => import('../games/universe-forecast/index'),
  },
  {
    meta: pendulumMeta,
    bannerUrl: pendulumBanner,
    load: () => import('../games/double-pendulum-chaos/index'),
  },
  {
    meta: sandMeta,
    bannerUrl: sandBanner,
    load: () => import('../games/kinetic-sand-sandbox/index'),
  },
  {
    meta: driftMeta,
    bannerUrl: driftBanner,
    load: () => import('../games/micro-drift-circuit/index'),
  },
  {
    meta: rhythmMeta,
    bannerUrl: rhythmBanner,
    load: () => import('../games/rhythm-pulse-tapper/index'),
  },
  {
    meta: lofiMeta,
    bannerUrl: lofiBanner,
    load: () => import('../games/lofi-beat-sequencer/index'),
  },
  {
    meta: sudokuMeta,
    bannerUrl: sudokuBanner,
    load: () => import('../games/sudoku-smart-grid/index'),
  },
  {
    meta: alchemyMeta,
    bannerUrl: alchemyBanner,
    load: () => import('../games/static-alchemy-lab/index'),
  },
  {
    meta: captchaMeta,
    bannerUrl: captchaBanner,
    load: () => import('../games/im-not-a-robot/index'),
  },
  {
    meta: passwordMeta,
    bannerUrl: passwordBanner,
    load: () => import('../games/the-password-game/index'),
  },
  {
    meta: sizeOfSpaceMeta,
    bannerUrl: sizeOfSpaceBanner,
    load: () => import('../games/size-of-space/index'),
  },
  {
    meta: orbitalFactoryMeta,
    bannerUrl: orbitalFactoryBanner,
    load: () => import('../games/orbital-factory-idle/index'),
  },
  {
    meta: abyssalMeta,
    bannerUrl: abyssalBanner,
    load: () => import('../games/abyssal-rogue-crawler/index'),
  },
  {
    meta: microCivMeta,
    bannerUrl: microCivBanner,
    load: () => import('../games/micro-civilization-era/index'),
  },
  {
    meta: bastionMeta,
    bannerUrl: bastionBanner,
    load: () => import('../games/bastion-tower-defense/index'),
  },
  {
    meta: spireMeta,
    bannerUrl: spireBanner,
    load: () => import('../games/arcane-deckbuilder-spire/index'),
  },
  {
    meta: merchantMeta,
    bannerUrl: merchantBanner,
    load: () => import('../games/galactic-merchant-odyssey/index'),
  },
  {
    meta: pixelValleyMeta,
    bannerUrl: pixelValleyBanner,
    load: () => import('../games/pixel-valley-sim/index'),
  },
  {
    meta: netRunnerMeta,
    bannerUrl: netRunnerBanner,
    load: () => import('../games/netrunner-cyber-campaign/index'),
  },
  {
    meta: synthMonMeta,
    bannerUrl: synthMonBanner,
    load: () => import('../games/synthmon-league/index'),
  },
  {
    meta: kingdomMeta,
    bannerUrl: kingdomBanner,
    load: () => import('../games/kingdom-chronicles-rpg/index'),
  },
];

export function getGameBySlug(slug: string): GameRegistryEntry | undefined {
  return GAMES_REGISTRY.find((entry) => entry.meta.slug === slug);
}

export function sortGames(
  games: readonly GameRegistryEntry[],
  sort: SortOption,
): GameRegistryEntry[] {
  const copy = [...games];
  switch (sort) {
    case 'id-asc':
      return copy.sort((a, b) => a.meta.id - b.meta.id);
    case 'id-desc':
      return copy.sort((a, b) => b.meta.id - a.meta.id);
    case 'title-asc':
      return copy.sort((a, b) => a.meta.title.localeCompare(b.meta.title, 'id'));
    case 'featured':
    default:
      return copy.sort((a, b) => {
        const orderA = a.meta.featuredOrder ?? Number.MAX_SAFE_INTEGER;
        const orderB = b.meta.featuredOrder ?? Number.MAX_SAFE_INTEGER;
        if (orderA !== orderB) return orderA - orderB;
        return a.meta.id - b.meta.id;
      });
  }
}
