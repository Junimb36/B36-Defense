export type HeroId = 'henrique' | 'bruna' | 'thiago' | 'helena' | 'clesia';

export type SlotKey = 'weapon' | 'armor' | 'shield' | 'relic' | 'boots';

export type RarityId = 'comum' | 'incomum' | 'raro' | 'epico' | 'lendario' | 'supremo' | 'deus';

export interface RarityDef {
  id: RarityId;
  name: string;
  weight: number;
  mult: number;
  sell: number;
  color: string;
}

export interface SlotDef {
  key: SlotKey;
  label: string;
  icon: string;
}

export interface SpeciesDef {
  id: string;
  name: string;
  bossName: string;
  killsRequired: number;
  baseHp: number;
  baseAtk: number;
  speed: number;
  gold: number;
  bossMultHp: number;
  bossMultAtk: number;
  color: string;
}

export interface EquipmentItem {
  id: number;
  heroId: HeroId;
  slot: SlotKey;
  name: string;
  rarityId: RarityId;
  rarityName: string;
  rarityColor: string;
  sellValue: number;
  atkBonus: number;
  hpBonus: number;
  armorBonus: number;
  speedBonus: number;
  atkSpeedBonus: number;
  critChanceBonus: number;
  critDmgBonus: number;
  regenPerSec: number;
  regenPctPerSec: number;
  powerScore: number;
}

export interface HeroSlot {
  level: number;
  item: EquipmentItem | null;
}

export interface HeroTemplate {
  id: HeroId;
  name: string;
  role: string;
  lane: number;
  baseX: number;
  baseHp: number;
  baseAtk: number;
  baseArmor: number;
  baseMr: number;
  baseSpeed: number;
  attackRange: number;
  attackInterval: number;
  manaRegen: number;
  maxMana: number;
  recruitCost: number;
  unlockCastleLevel: number;
  starterOption?: boolean;
  passiveTitle: string;
  passiveDesc: string;
  skill1Title: string;
  skill1Desc: string;
  skill1Cooldown: number;
  skill2Title: string;
  skill2Desc: string;
  skill2Cooldown: number;
  itemNames: Record<SlotKey, string[]>;
}

export interface Hero {
  id: HeroId;
  name: string;
  role: string;
  lane: number;
  unlocked: boolean;
  level: number;
  x: number;
  y: number;
  homeX: number;
  hp: number;
  maxHp: number;
  atk: number;
  armor: number;
  mr: number;
  moveSpeed: number;
  attackRange: number;
  attackInterval: number;
  attackRate: number;
  atkSpeedMult: number;
  critChance: number;
  critDmg: number;
  attackTimer: number;
  mana: number;
  maxMana: number;
  manaRegen: number;
  dead: boolean;
  hpRegenPerSec: number;

  // Niveis e cooldowns das habilidades
  passiveLevel: number;
  skill1Level: number;
  skill2Level: number;
  skill1Cd: number;
  skill1MaxCd: number;
  skill2Cd: number;
  skill2MaxCd: number;

  // Henrique (Junim)
  invulnTimer: number;
  slamTimer: number;
  basicStrikeTimer: number;
  nextHenriqueSkill: 'taunt' | 'bulwark';
  revivePassive: any;

  // Claudim
  nextClaudimSkill: 'kick_launch' | 'shield_parkour_spin';
  claudimCombo: any;
  claudimAerialKick: any;
  kickStyle: 'back_right' | 'front_left' | null;
  jumpArc: number;
  flipAngle: number;
  invertProgress: number;
  claudimPose: string | null;

  // Bruna
  spinTimer: number;
  spinTickTimer: number;
  nextManaSkill: 'dagger_aoe' | 'arm_spin';
  manaUltimateLocked: boolean;
  frenzyActive: boolean;
  frenzyTimer: number;
  bonusAttackSpeed: number;
  timeSinceLastHit: number;
  frenzyDecayDelay: number;
  lifestealPct: number;
  isMoving: boolean;
  stabAnimTimer: number;
  stabAnimDuration: number;
  stabHandIndex: number;
  brunaReviveRage: any;
  brunaTeleportFocusTimer: number;
  brunaTeleportAnchorX: number | null;
  brunaTeleportAnchorY: number | null;

  // Helena
  channelType: 'rain' | 'stun' | null;
  channelTimer: number;
  rainArrowsRemaining: number;
  rainSpawnTimer: number;
  nextHelenaSkill: 'rain' | 'stun';
  kneeling: boolean;
  aimAngle: number;
  currentTargetId: number | null;
  kiteStepTimer: number;
  kiteDirY: number;
  kiteDirX: number;
  channelStartX: number | null;
  channelStartY: number | null;

  // Elisa (e buff da passiva Fé)
  blessingTimer: number;
  staffGestureTimer: number;
  staffGestureType: 'forward' | 'up';
  nextCastIsMeteor: boolean;
  postReviveChainCharges: number;
  reviveChannelTargetId: number | null;
  reviveChannelTimer: number;
  faithTimer: number;
  faithHotPct: number;
  faithDrPct: number;
  faithManaTimer: number;
  faithManaRate: number;

  facingSign: number;
  slots: Record<SlotKey, HeroSlot>;
  bag: EquipmentItem[];
  autoSoldCount: number;
  hitFlash: number;
  animPhase: number;
}

export interface Enemy {
  id: number;
  name: string;
  breed: string;
  speciesIndex: number;
  color: string;
  isBoss: boolean;
  isBrute: boolean;
  lane: number;
  x: number;
  y: number;
  hp: number;
  maxHp: number;
  atk: number;
  resistance: number;
  sizeScale: number;
  speed: number;
  goldReward: number;
  attackTimer: number;
  tauntedBy: HeroId | null;
  stunTimer: number;
  chillTimer: number;
  chillFactor: number;
  hitFlash: number;
  walkPhase: number;
  launchStartX: number | null;
  launchStartY: number | null;
  launchTargetX: number | null;
  launchTargetY: number | null;
  launchTimer: number;
  launchDuration: number;
  launchPeakHeight?: number;
  launchArcHeight?: number;
  launchStage?: string | null;
  launchAoeRadius: number;
  launchDmg: number;
  launchStunDuration: number;
  launchSourceHeroId: HeroId | null;
  corpseFlyingToGroup?: boolean;
  countedKillFromDive?: boolean;
  brunaBleed?: {
    timer: number;
    tickTimer: number;
    tickDmg: number;
    sourceHeroId: HeroId;
  } | null;
}

export interface Projectile {
  x: number;
  y: number;
  targetId: number | null;
  fallbackX: number;
  fallbackY: number;
  angle?: number;
  speed: number;
  dmg: number;
  sourceHeroId: HeroId | null;
  color: string;
  rarityId?: RarityId | null;
  radius: number;
  isCastleBolt?: boolean;
  isCritArrow?: boolean;
  predeterminedCrit?: boolean;
  isGiantPiercingDagger?: boolean;
  pierceHits?: Array<{
    enemyId: number;
    hitX: number;
    hitY: number;
    dmg: number;
    triggered: boolean;
  }>;
  lastHitEnemyId?: number;
  stunDuration?: number;
  teleportTargetId?: number;
  isRainArrow?: boolean;
  rainLevel?: number;
  hasSplit?: boolean;
  spawnedSkyVolley?: boolean;
  isGiantStunArrow?: boolean;
  aoeRadius?: number;
  phase?: 'ascend' | 'descend';
  giantScale?: number;
}

export interface GroundDrop {
  kind: 'gold' | 'item';
  amount?: number;
  item?: EquipmentItem;
  recipientId?: HeroId;
  x: number;
  y: number;
  z: number;
  startX: number;
  startY: number;
  landX: number;
  landY: number;
  flyFromX?: number;
  flyFromY?: number;
  flyTimer?: number;
  flyDuration?: number;
  age: number;
  bounceDuration: number;
  phase: 'bounce' | 'ground' | 'fly_castle';
  groundTimer: number;
  seed: number;
}

export interface FloatingText {
  x: number;
  y: number;
  text: string;
  color: string;
  life: number;
  maxLife: number;
  fontSize: number;
  vy: number;
  isCrit: boolean;
  critLabel: string;
}

export interface VisualEffect {
  type: string;
  x: number;
  y: number;
  radius?: number;
  maxRadius?: number;
  width?: number;
  maxWidth?: number;
  color?: string;
  life: number;
  maxLife: number;
  [key: string]: any;
}

export interface SkillStatusView {
  kind: 'passive' | 'skill1' | 'skill2';
  icon: string;
  name: string;
  reqLevel: number;
  unlocked: boolean;
  level: number;
  maxLevel: number;
  upgradeCost: number;
  cooldownRemaining: number;
  cooldownMax: number;
  statusText: string;
  cooling: boolean;
  desc: string;
  nextDesc?: string;
}

export interface GameState {
  phase: 'TITLE_MENU' | 'STARTER_SELECT' | 'PLAYING';
  starterHeroId: HeroId | null;
  wave: number;
  waveTimer: number;
  spawnTimer: number;
  kills: number;
  gold: number;
  castleHp: number;
  castleMaxHp: number;
  castleRegenAcc: number;
  castleHitFlash: number;
  castleHealFlash: number;
  castleLevel: number;
  castleDefense: number;
  castleTurretLevel: number;
  castleTurretTimer: number;
  castleRegenLevel: number;
  castleGoldLevel: number;
  castleAuraLevel: number;
  castleModalOpen: boolean;
  paused: boolean;
  gameOver: boolean;
  selectedHeroId: HeroId;
  bagModalOpen: boolean;
  bagHeroId: HeroId | null;
  bagFilter: 'all' | SlotKey;
  inspectedItemId: number | null;
  inspectedEquippedSlot: SlotKey | null;
  nextItemId: number;
  time: number;
  enemiesSpawnedCount: number;
  speciesIndex: number;
  speciesKills: number;
  bossSpawnedForCurrentSpecies: boolean;
  bossDefeatedCount: number;
  notice: string;
  noticeTimer: number;
}
