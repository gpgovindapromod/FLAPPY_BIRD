export type BirdId = 'classic' | 'bluejay' | 'ember' | 'robo' | 'phoenix';
export type WorldId = 'sky' | 'valley' | 'sunset' | 'frozen';
export type AccessoryId = 'none' | 'crown' | 'goggles' | 'halo' | 'headband';
export type Rarity = 'Common' | 'Rare' | 'Epic' | 'Legendary';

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
  version: 2;
  bestScore: number;
  gamesPlayed: number;
  totalScore: number;
  coins: number;
  equippedBird: BirdId;
  selectedWorld: WorldId;
  custom: BirdCustom;
  birdCustoms: Partial<Record<BirdId, BirdCustom>>;
  birdsPlayed: BirdId[];
  worldsPlayed: WorldId[];
  claimedMissions: string[];
  claimedAchievements: string[];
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
  isUnlocked: (p: PlayerProgress) => boolean;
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
    isUnlocked: p => p.totalScore >= 30,
  },
];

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

export function calculateRunCoins(score: number): number {
  const safeScore = Math.max(0, Math.floor(score));
  return Math.max(1, safeScore * 2 + (safeScore >= 5 ? 5 : 0));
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
    version: 2,
    bestScore: Math.max(0, legacyBest),
    gamesPlayed: 0,
    totalScore: 0,
    coins: 0,
    equippedBird: 'classic',
    selectedWorld: 'sky',
    custom: { ...DEFAULT_CUSTOM },
    birdCustoms: {},
    birdsPlayed: [],
    worldsPlayed: [],
    claimedMissions: [],
    claimedAchievements: [],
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
    const bestScore = Math.max(legacyBest, Math.max(0, Number(parsed.bestScore) || 0));
    const gamesPlayed = Math.max(0, Number(parsed.gamesPlayed) || 0);
    const totalScore = Math.max(0, Number(parsed.totalScore) || 0);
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
      ? parsed.claimedMissions.filter((id): id is string => typeof id === 'string')
      : [];
    const claimedAchievements = Array.isArray(parsed.claimedAchievements)
      ? parsed.claimedAchievements.filter((id): id is string => typeof id === 'string')
      : [];
    const p: PlayerProgress = {
      version: 2,
      bestScore,
      gamesPlayed,
      totalScore,
      coins: Math.max(0, Number(parsed.coins) || 0),
      equippedBird: birdId,
      selectedWorld: worldId,
      custom: birdCustoms[birdId] ?? { ...DEFAULT_CUSTOM },
      birdCustoms,
      birdsPlayed: Array.from(new Set(birdsPlayed)),
      worldsPlayed: Array.from(new Set(worldsPlayed)),
      claimedMissions: Array.from(new Set(claimedMissions)),
      claimedAchievements: Array.from(new Set(claimedAchievements)),
    };
    if (!getBirdDef(p.equippedBird).isUnlocked(p)) p.equippedBird = 'classic';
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
