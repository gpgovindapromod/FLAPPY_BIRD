export type BirdId =
  | 'classic'
  | 'bluejay'
  | 'ember'
  | 'robo'
  | 'phoenix'
  | 'parrot'
  | 'owl'
  | 'penguin'
  | 'dragon';
export type WorldId = 'sky' | 'valley' | 'sunset' | 'frozen';
export type AccessoryId = 'none' | 'crown' | 'goggles' | 'halo' | 'headband';
export type Rarity = 'Common' | 'Uncommon' | 'Rare' | 'Epic' | 'Legendary';
export type PowerUpId = 'shield' | 'magnet' | 'slow' | 'boost';
export type BoxId = 'bronze' | 'silver' | 'legendary';

export type BirdCustom = {
  bodyColor: string | null;
  wingColor: string | null;
  scarfColor: string | null;
  accessory: AccessoryId;
};

export type Loadout = {
  birdId: BirdId;
  worldId: WorldId;
  custom: BirdCustom;
};

export type PlayerProgress = {
  version: 3;
  bestScore: number;
  gamesPlayed: number;
  totalScore: number;
  coins: number;
  coinsCollectedTotal: number;
  equippedBird: BirdId;
  selectedWorld: WorldId;
  custom: BirdCustom;
  birdCustoms: Partial<Record<BirdId, BirdCustom>>;
  purchasedBirds: BirdId[];
  birdsPlayed: BirdId[];
  worldsPlayed: WorldId[];
  claimedMissions: string[];
  claimedAchievements: string[];
  claimedMilestones: string[];
  powerUps: Record<PowerUpId, number>;
  equippedPowerUp: PowerUpId | null;
};

export type BirdDef = {
  id: BirdId;
  name: string;
  rarity: Rarity;
  description: string;
  defaultBody: string;
  defaultWing: string;
  defaultScarf: string;
  unlockLabel: string;
  coinPrice?: number;
  isUnlocked: (p: PlayerProgress) => boolean;
};

export type PowerUpDef = {
  id: PowerUpId;
  name: string;
  icon: string;
  description: string;
  price: number;
  duration: number;
};

export type BoxDef = {
  id: BoxId;
  name: string;
  price: number;
  description: string;
  coinChance: number;
  powerUpChance: number;
  birdChance: number;
  coinMin: number;
  coinMax: number;
  dupCompensation: number;
  birdPool: BirdId[];
};

export type BoxReward = {
  boxName: string;
  kind: 'coins' | 'powerup' | 'bird' | 'duplicate';
  label: string;
  detail: string;
};

export type WorldDef = {
  id: WorldId;
  name: string;
  theme: string;
  description: string;
  unlockLabel: string;
  isUnlocked: (p: PlayerProgress) => boolean;
};

export type MissionDef = {
  id: string;
  title: string;
  description: string;
  reward: number;
  progress: (p: PlayerProgress) => { current: number; target: number };
};

export type AchievementDef = {
  id: string;
  title: string;
  description: string;
  reward: number;
  progress: (p: PlayerProgress) => { current: number; target: number };
};

export const DEFAULT_CUSTOM: BirdCustom = {
  bodyColor: null,
  wingColor: null,
  scarfColor: null,
  accessory: 'none',
};

export const BODY_COLORS = [
  { id: 'default', label: 'Default', hex: null },
  { id: 'gold', label: 'Sun Gold', hex: '#ffbe0b' },
  { id: 'sky', label: 'Sky Blue', hex: '#38a3f1' },
  { id: 'coral', label: 'Coral', hex: '#ff5d5d' },
  { id: 'mint', label: 'Mint', hex: '#2ec4b6' },
  { id: 'violet', label: 'Violet', hex: '#9b5de5' },
  { id: 'snow', label: 'Frost', hex: '#e8f4fc' },
];

export const WING_COLORS = [
  { id: 'default', label: 'Default', hex: null },
  { id: 'aqua', label: 'Aqua', hex: '#2ec4b6' },
  { id: 'cobalt', label: 'Cobalt', hex: '#1d6fa5' },
  { id: 'amber', label: 'Amber', hex: '#ff8c00' },
  { id: 'silver', label: 'Silver', hex: '#9fb4c7' },
  { id: 'crimson', label: 'Crimson', hex: '#e63946' },
  { id: 'rose', label: 'Rose', hex: '#ff70a6' },
];

export const SCARF_COLORS = [
  { id: 'default', label: 'Default', hex: null },
  { id: 'coral', label: 'Coral', hex: '#ff4d6d' },
  { id: 'cyan', label: 'Cyan', hex: '#00bbf9' },
  { id: 'gold', label: 'Gold', hex: '#ffd166' },
  { id: 'lime', label: 'Lime', hex: '#80ed99' },
  { id: 'purple', label: 'Royal', hex: '#7209b7' },
  { id: 'white', label: 'Pearl', hex: '#f8f9fa' },
];

export const ACCESSORIES: { id: AccessoryId; label: string }[] = [
  { id: 'none', label: 'None' },
  { id: 'crown', label: 'Crown' },
  { id: 'goggles', label: 'Goggles' },
  { id: 'halo', label: 'Halo' },
  { id: 'headband', label: 'Band' },
];

export const BIRDS: BirdDef[] = [
  {
    id: 'classic',
    name: 'Classic Bird',
    rarity: 'Common',
    description: 'Golden explorer with a crest and flowing scarf.',
    defaultBody: '#ffbe0b',
    defaultWing: '#2ec4b6',
    defaultScarf: '#ff4d6d',
    unlockLabel: 'Unlocked',
    isUnlocked: () => true,
  },
  {
    id: 'bluejay',
    name: 'Blue Jay',
    rarity: 'Rare',
    description: 'Swift sky racer with a sharp crest and barred tail.',
    defaultBody: '#2b82d9',
    defaultWing: '#7cc6fe',
    defaultScarf: '#1b2a41',
    unlockLabel: 'Unlocked',
    isUnlocked: () => true,
  },
  {
    id: 'ember',
    name: 'Ember',
    rarity: 'Epic',
    description: 'Fiery sprinter with flame crest and blazing tail.',
    defaultBody: '#ff5722',
    defaultWing: '#ffb703',
    defaultScarf: '#ffd166',
    unlockLabel: 'Best score 5+',
    coinPrice: 120,
    isUnlocked: p => p.bestScore >= 5,
  },
  {
    id: 'robo',
    name: 'Robo Bird',
    rarity: 'Epic',
    description: 'Armoured flyer with antenna, visor and jet wing.',
    defaultBody: '#8fa3b8',
    defaultWing: '#4cc9f0',
    defaultScarf: '#ff595e',
    unlockLabel: 'Best score 10+',
    coinPrice: 220,
    isUnlocked: p => p.bestScore >= 10,
  },
  {
    id: 'phoenix',
    name: 'Phoenix',
    rarity: 'Legendary',
    description: 'Mythic sky guardian with radiant triple plumes.',
    defaultBody: '#ff7b00',
    defaultWing: '#ffe066',
    defaultScarf: '#ff006e',
    unlockLabel: 'Total score 30+',
    coinPrice: 400,
    isUnlocked: p => p.totalScore >= 30,
  },
  {
    id: 'parrot',
    name: 'Tropical Parrot',
    rarity: 'Uncommon',
    description: 'Colourful island flyer with a hooked beak and long tail.',
    defaultBody: '#2ec44d',
    defaultWing: '#ffbe0b',
    defaultScarf: '#ff3864',
    unlockLabel: 'Play 2 games',
    coinPrice: 80,
    isUnlocked: p => p.gamesPlayed >= 2,
  },
  {
    id: 'owl',
    name: 'Mystic Owl',
    rarity: 'Rare',
    description: 'Wide-eyed twilight glider with tufted ears.',
    defaultBody: '#6d597a',
    defaultWing: '#b56576',
    defaultScarf: '#eaac8b',
    unlockLabel: 'Play 4 games',
    coinPrice: 140,
    isUnlocked: p => p.gamesPlayed >= 4,
  },
  {
    id: 'penguin',
    name: 'Frost Penguin',
    rarity: 'Rare',
    description: 'Chilly flipper-winged racer built for crisp skies.',
    defaultBody: '#264653',
    defaultWing: '#4ea8de',
    defaultScarf: '#e63946',
    unlockLabel: 'Total score 15+',
    coinPrice: 160,
    isUnlocked: p => p.totalScore >= 15,
  },
  {
    id: 'dragon',
    name: 'Dragon Bird',
    rarity: 'Legendary',
    description: 'Horned sky legend with spiked wings and spade tail.',
    defaultBody: '#9d0208',
    defaultWing: '#e85d04',
    defaultScarf: '#faa307',
    unlockLabel: 'Best score 15+',
    coinPrice: 350,
    isUnlocked: p => p.bestScore >= 15,
  },
];

export const POWERUPS: PowerUpDef[] = [
  { id: 'shield', name: 'Shield', icon: '🛡', description: 'Absorbs one collision.', price: 40, duration: 0 },
  { id: 'magnet', name: 'Coin Magnet', icon: '🧲', description: 'Attracts nearby coins for 8s.', price: 35, duration: 8 },
  { id: 'slow', name: 'Slow Motion', icon: '⏱', description: 'Slows the sky for 6s.', price: 45, duration: 6 },
  { id: 'boost', name: 'Score Booster', icon: '✦', description: 'Double score for 8s.', price: 50, duration: 8 },
];

export const MYSTERY_BOXES: BoxDef[] = [
  {
    id: 'bronze',
    name: 'Bronze Box',
    price: 30,
    description: 'Starter crate with coins, power-ups or a bird.',
    coinChance: 65,
    powerUpChance: 25,
    birdChance: 10,
    coinMin: 15,
    coinMax: 45,
    dupCompensation: 35,
    birdPool: ['parrot', 'owl'],
  },
  {
    id: 'silver',
    name: 'Silver Box',
    price: 75,
    description: 'Balanced crate with higher bird & power-up odds.',
    coinChance: 45,
    powerUpChance: 35,
    birdChance: 20,
    coinMin: 40,
    coinMax: 100,
    dupCompensation: 75,
    birdPool: ['owl', 'penguin', 'ember'],
  },
  {
    id: 'legendary',
    name: 'Legendary Box',
    price: 160,
    description: 'Premium crate with the best odds for rare birds.',
    coinChance: 25,
    powerUpChance: 30,
    birdChance: 45,
    coinMin: 90,
    coinMax: 220,
    dupCompensation: 150,
    birdPool: ['ember', 'robo', 'dragon', 'phoenix'],
  },
];

export const MILESTONES: AchievementDef[] = [
  {
    id: 'ms-coins-10',
    title: 'First Collection',
    description: 'Collect 10 coins in gameplay.',
    reward: 15,
    progress: p => ({ current: Math.min(10, p.coinsCollectedTotal), target: 10 }),
  },
  {
    id: 'ms-score-10',
    title: 'Skilled Flyer',
    description: 'Reach score 10 in one run.',
    reward: 25,
    progress: p => ({ current: Math.min(10, p.bestScore), target: 10 }),
  },
  {
    id: 'ms-score-25',
    title: 'Expert Flyer',
    description: 'Reach score 25 in one run.',
    reward: 50,
    progress: p => ({ current: Math.min(25, p.bestScore), target: 25 }),
  },
  {
    id: 'ms-games-10',
    title: 'Regular Player',
    description: 'Complete 10 games.',
    reward: 30,
    progress: p => ({ current: Math.min(10, p.gamesPlayed), target: 10 }),
  },
  {
    id: 'ms-coins-50',
    title: 'Treasure Hunter',
    description: 'Collect 50 coins in gameplay.',
    reward: 60,
    progress: p => ({ current: Math.min(50, p.coinsCollectedTotal), target: 50 }),
  },
  {
    id: 'ms-birds-5',
    title: 'Character Collector',
    description: 'Unlock 5 different birds.',
    reward: 75,
    progress: p => ({ current: Math.min(5, BIRDS.filter(b => isBirdOwned(p, b)).length), target: 5 }),
  },
];

export function isBirdOwned(p: PlayerProgress, b: BirdDef): boolean {
  return p.purchasedBirds.includes(b.id) || b.isUnlocked(p);
}

export const WORLDS: WorldDef[] = [
  {
    id: 'sky',
    name: 'Sky Kingdom',
    theme: 'Daylight',
    description: 'Bright floating islands above sunlit clouds.',
    unlockLabel: 'Unlocked',
    isUnlocked: () => true,
  },
  {
    id: 'valley',
    name: 'Green Valley',
    theme: 'Morning',
    description: 'Crisp morning hills and pine ridges.',
    unlockLabel: 'Unlocked',
    isUnlocked: () => true,
  },
  {
    id: 'sunset',
    name: 'Sunset World',
    theme: 'Dusk',
    description: 'Warm amber dusk over canyon mesas.',
    unlockLabel: 'Best score 5+',
    isUnlocked: p => p.bestScore >= 5,
  },
  {
    id: 'frozen',
    name: 'Frozen Peaks',
    theme: 'Arctic',
    description: 'Arctic twilight glow and snow-capped ridges.',
    unlockLabel: 'Best score 10+',
    isUnlocked: p => p.bestScore >= 10,
  },
];

export const MISSIONS: MissionDef[] = [
  {
    id: 'm-games-3',
    title: 'Warm Up',
    description: 'Play 3 games.',
    reward: 15,
    progress: p => ({ current: Math.min(3, p.gamesPlayed), target: 3 }),
  },
  {
    id: 'm-score-10',
    title: 'Ten Club',
    description: 'Score 10 points in a single run.',
    reward: 30,
    progress: p => ({ current: Math.min(10, p.bestScore), target: 10 }),
  },
  {
    id: 'm-total-25',
    title: 'Steady Climber',
    description: 'Earn 25 total points.',
    reward: 25,
    progress: p => ({ current: Math.min(25, p.totalScore), target: 25 }),
  },
  {
    id: 'm-birds-2',
    title: 'Wing Collector',
    description: 'Complete runs with 2 different birds.',
    reward: 20,
    progress: p => ({ current: Math.min(2, p.birdsPlayed.length), target: 2 }),
  },
  {
    id: 'm-worlds-2',
    title: 'Globe Hopper',
    description: 'Complete runs in 2 different worlds.',
    reward: 20,
    progress: p => ({ current: Math.min(2, p.worldsPlayed.length), target: 2 }),
  },
];

export const ACHIEVEMENTS: AchievementDef[] = [
  {
    id: 'first-flight',
    title: 'First Flight',
    description: 'Complete your first game.',
    reward: 10,
    progress: p => ({ current: Math.min(1, p.gamesPlayed), target: 1 }),
  },
  {
    id: 'score-5',
    title: 'Rising Wing',
    description: 'Reach a best score of 5.',
    reward: 20,
    progress: p => ({ current: Math.min(5, p.bestScore), target: 5 }),
  },
  {
    id: 'score-10',
    title: 'Sky Ace',
    description: 'Reach a best score of 10.',
    reward: 35,
    progress: p => ({ current: Math.min(10, p.bestScore), target: 10 }),
  },
  {
    id: 'score-25',
    title: 'Verse Master',
    description: 'Reach a best score of 25.',
    reward: 60,
    progress: p => ({ current: Math.min(25, p.bestScore), target: 25 }),
  },
  {
    id: 'games-10',
    title: 'Frequent Flyer',
    description: 'Play 10 total games.',
    reward: 40,
    progress: p => ({ current: Math.min(10, p.gamesPlayed), target: 10 }),
  },
  {
    id: 'total-50',
    title: 'Cloud Chaser',
    description: 'Earn 50 cumulative points.',
    reward: 50,
    progress: p => ({ current: Math.min(50, p.totalScore), target: 50 }),
  },
];

function safeInt(value: unknown): number {
  const n = Number(value);
  return Number.isFinite(n) ? Math.max(0, Math.floor(n)) : 0;
}

export function calculateRunCoins(score: number): number {
  const safeScore = safeInt(score);
  return Math.max(1, Math.min(100000, safeScore * 2 + (safeScore >= 5 ? 5 : 0)));
}

const PROGRESS_KEY = 'fv-progress-v1';

export function readStorage(key: string): string | null {
  try { return localStorage.getItem(key); } catch { return null; }
}

export function writeStorage(key: string, value: string): void {
  try { localStorage.setItem(key, value); } catch { /* storage may be unavailable */ }
}

export function getBirdDef(id: BirdId): BirdDef {
  return BIRDS.find(b => b.id === id) ?? BIRDS[0];
}

export function getWorldDef(id: WorldId): WorldDef {
  return WORLDS.find(w => w.id === id) ?? WORLDS[0];
}

export function defaultProgress(legacyBest = 0): PlayerProgress {
  return {
    version: 3,
    bestScore: Math.max(0, legacyBest),
    gamesPlayed: 0,
    totalScore: 0,
    coins: 0,
    coinsCollectedTotal: 0,
    equippedBird: 'classic',
    selectedWorld: 'sky',
    custom: { ...DEFAULT_CUSTOM },
    birdCustoms: {},
    purchasedBirds: [],
    birdsPlayed: [],
    worldsPlayed: [],
    claimedMissions: [],
    claimedAchievements: [],
    claimedMilestones: [],
    powerUps: { shield: 0, magnet: 0, slow: 0, boost: 0 },
    equippedPowerUp: null,
  };
}

function sanitizeCustom(raw: Partial<BirdCustom> | undefined): BirdCustom {
  const accId = ACCESSORIES.some(a => a.id === raw?.accessory)
    ? (raw!.accessory as AccessoryId)
    : 'none';
  return {
    bodyColor: typeof raw?.bodyColor === 'string' ? raw.bodyColor : null,
    wingColor: typeof raw?.wingColor === 'string' ? raw.wingColor : null,
    scarfColor: typeof raw?.scarfColor === 'string' ? raw.scarfColor : null,
    accessory: accId,
  };
}

export function loadProgress(): PlayerProgress {
  const legacyBest = Math.max(0, Number(readStorage('fv-best')) || 0);
  const raw = readStorage(PROGRESS_KEY);
  if (!raw) return defaultProgress(legacyBest);
  try {
    const parsed = JSON.parse(raw) as Partial<PlayerProgress>;
    const bestScore = Math.max(legacyBest, safeInt(parsed.bestScore));
    const gamesPlayed = safeInt(parsed.gamesPlayed);
    const totalScore = safeInt(parsed.totalScore);
    const birdId = BIRDS.some(b => b.id === parsed.equippedBird) ? (parsed.equippedBird as BirdId) : 'classic';
    const worldId = WORLDS.some(w => w.id === parsed.selectedWorld) ? (parsed.selectedWorld as WorldId) : 'sky';
    const legacyCustom = sanitizeCustom(parsed.custom);
    const birdCustoms: Partial<Record<BirdId, BirdCustom>> = {};
    if (parsed.birdCustoms && typeof parsed.birdCustoms === 'object') {
      for (const b of BIRDS) {
        const entry = parsed.birdCustoms[b.id];
        if (entry) birdCustoms[b.id] = sanitizeCustom(entry);
      }
    } else if (parsed.custom) {
      birdCustoms[birdId] = legacyCustom;
    }
    const birdsPlayed = Array.isArray(parsed.birdsPlayed)
      ? parsed.birdsPlayed.filter((id): id is BirdId => BIRDS.some(b => b.id === id))
      : [];
    const worldsPlayed = Array.isArray(parsed.worldsPlayed)
      ? parsed.worldsPlayed.filter((id): id is WorldId => WORLDS.some(w => w.id === id))
      : [];
    const claimedMissions = Array.isArray(parsed.claimedMissions)
      ? parsed.claimedMissions.filter((id): id is string => MISSIONS.some(m => m.id === id))
      : [];
    const claimedAchievements = Array.isArray(parsed.claimedAchievements)
      ? parsed.claimedAchievements.filter((id): id is string => ACHIEVEMENTS.some(a => a.id === id))
      : [];
    const claimedMilestones = Array.isArray(parsed.claimedMilestones)
      ? parsed.claimedMilestones.filter((id): id is string => MILESTONES.some(m => m.id === id))
      : [];
    const purchasedBirds = Array.isArray(parsed.purchasedBirds)
      ? parsed.purchasedBirds.filter((id): id is BirdId => BIRDS.some(b => b.id === id))
      : [];
    const rawPU = (parsed.powerUps && typeof parsed.powerUps === 'object' ? parsed.powerUps : {}) as Partial<Record<PowerUpId, unknown>>;
    const powerUps: Record<PowerUpId, number> = {
      shield: safeInt(rawPU.shield),
      magnet: safeInt(rawPU.magnet),
      slow: safeInt(rawPU.slow),
      boost: safeInt(rawPU.boost),
    };
    const eqPU = POWERUPS.some(pu => pu.id === parsed.equippedPowerUp) && powerUps[parsed.equippedPowerUp as PowerUpId] > 0
      ? (parsed.equippedPowerUp as PowerUpId)
      : null;
    const p: PlayerProgress = {
      version: 3,
      bestScore,
      gamesPlayed,
      totalScore,
      coins: safeInt(parsed.coins),
      coinsCollectedTotal: safeInt(parsed.coinsCollectedTotal),
      equippedBird: birdId,
      selectedWorld: worldId,
      custom: birdCustoms[birdId] ?? { ...DEFAULT_CUSTOM },
      birdCustoms,
      purchasedBirds: Array.from(new Set(purchasedBirds)),
      birdsPlayed: Array.from(new Set(birdsPlayed)),
      worldsPlayed: Array.from(new Set(worldsPlayed)),
      claimedMissions: Array.from(new Set(claimedMissions)),
      claimedAchievements: Array.from(new Set(claimedAchievements)),
      claimedMilestones: Array.from(new Set(claimedMilestones)),
      powerUps,
      equippedPowerUp: eqPU,
    };
    if (!isBirdOwned(p, getBirdDef(p.equippedBird))) p.equippedBird = 'classic';
    if (!getWorldDef(p.selectedWorld).isUnlocked(p)) p.selectedWorld = 'sky';
    p.custom = p.birdCustoms[p.equippedBird] ?? { ...DEFAULT_CUSTOM };
    return p;
  } catch {
    return defaultProgress(legacyBest);
  }
}

export function saveProgress(p: PlayerProgress): void {
  writeStorage(PROGRESS_KEY, JSON.stringify(p));
  writeStorage('fv-best', String(p.bestScore));
}

export function getBirdCustom(p: PlayerProgress, birdId: BirdId = p.equippedBird): BirdCustom {
  return p.birdCustoms[birdId] ?? DEFAULT_CUSTOM;
}

export function setBirdCustom(p: PlayerProgress, birdId: BirdId, custom: BirdCustom): PlayerProgress {
  const nextCustoms: Partial<Record<BirdId, BirdCustom>> = {
    ...p.birdCustoms,
    [birdId]: { ...custom },
  };
  return {
    ...p,
    birdCustoms: nextCustoms,
    custom: birdId === p.equippedBird ? { ...custom } : p.custom,
  };
}

export function getLoadout(p: PlayerProgress): Loadout {
  return {
    birdId: p.equippedBird,
    worldId: p.selectedWorld,
    custom: getBirdCustom(p, p.equippedBird),
  };
}
