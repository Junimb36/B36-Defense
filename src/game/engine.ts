import {
  HERO_TEMPLATES,
  MAX_SKILL_LEVEL,
  PASSIVE_UNLOCK_LEVEL,
  RARITIES,
  SKILL1_UNLOCK_LEVEL,
  SKILL2_UNLOCK_LEVEL,
  SLOT_DEFS,
  SPECIES_DEFS,
  createEquipmentItem,
  getCastleAuraUpgradeCost,
  getCastleGoldUpgradeCost,
  getCastleRegenUpgradeCost,
  getCastleRepairCost,
  getCastleTurretUpgradeCost,
  getCastleUpgradeCost,
  getHeroLevelUpCost,
  getHeroSkillCooldown,
  getHeroSkillUpgradeCost,
  getHeroUnlockCastleLevel,
  getSlotUpgradeCost,
  getSlotUpgradeMultiplier,
  isHeroPassiveUnlocked,
  isHeroSkillUnlocked,
  rollRarity,
} from './constants';
import { SoundEngine } from './sound';
import {
  Enemy,
  EquipmentItem,
  FloatingText,
  GameState,
  GroundDrop,
  Hero,
  HeroId,
  HeroSlot,
  HeroTemplate,
  Projectile,
  RarityId,
  SlotKey,
  VisualEffect,
} from './types';

function getWeaponVisual(hero: Hero): {
  rarityId: RarityId | null;
  color: string;
  isStarter: boolean;
} {
  const item = hero.slots.weapon?.item || null;
  if (!item) {
    return {
      rarityId: null,
      isStarter: true,
      color: hero.id === 'helena' ? '#a8a29e' : hero.id === 'clesia' ? '#cbd5e1' : '#94a3b8',
    };
  }
  const rar = RARITIES.find((r) => r.id === item.rarityId);
  return {
    rarityId: item.rarityId,
    isStarter: false,
    color: rar?.color || item.rarityColor || '#cbd5e1',
  };
}

export interface GameEngineContext {
  state: GameState;
  heroes: Hero[];
  enemies: Enemy[];
  projectiles: Projectile[];
  visualEffects: VisualEffect[];
  floatingTexts: FloatingText[];
  groundDrops: GroundDrop[];
  logs: string[];
  canvasWidth: number;
  canvasHeight: number;
  screenShakeTimer: number;
  screenShakeIntensity: number;
}

export function getLaneY(ctx: GameEngineContext, laneIdx: number): number {
  const h = ctx.canvasHeight || 480;
  const top = h * 0.55;
  const bottom = h - 42;
  const idx = Math.max(0, Math.min(2, laneIdx ?? 1));
  return top + (idx / 2) * Math.max(48, bottom - top);
}

export function pushLog(ctx: GameEngineContext, msg: string) {
  ctx.logs.unshift(`[${new Date().toLocaleTimeString('pt-BR', { hour12: false })}] ${msg}`);
  if (ctx.logs.length > 30) ctx.logs.pop();
}

export function addFloatingText(
  ctx: GameEngineContext,
  x: number,
  y: number,
  text: string,
  color = '#f8fafc',
  opts: Partial<{ fontSize: number; life: number; vy: number; isCrit: boolean; critLabel: string }> = {}
) {
  const desiredSize = opts.fontSize || 22;
  let adjustedY = y;
  const minGap = desiredSize * 1.12;

  for (const other of ctx.floatingTexts) {
    if (other.life > 0.25 && Math.abs(other.x - x) < 76 && Math.abs(other.y - adjustedY) < minGap) {
      adjustedY = other.y - minGap;
    }
  }

  ctx.floatingTexts.push({
    x,
    y: adjustedY,
    text,
    color,
    life: opts.life || 1.2,
    maxLife: opts.life || 1.2,
    fontSize: desiredSize,
    vy: opts.vy || 28,
    isCrit: Boolean(opts.isCrit),
    critLabel: opts.critLabel || 'CRÍTICO!',
  });
}

export function setArenaNotice(ctx: GameEngineContext, msg: string, duration = 3.5) {
  ctx.state.notice = msg;
  ctx.state.noticeTimer = msg ? duration : 0;
}

export function getHeroRegenPerSec(hero: Hero): number {
  if (!hero || hero.id !== 'henrique' || !isHeroPassiveUnlocked(hero)) return 0;
  const pLvl = Math.max(1, Math.min(MAX_SKILL_LEVEL, hero.passiveLevel || 1));
  const pct = pLvl === 1 ? 0.01 : pLvl === 2 ? 0.02 : 0.032;
  const passiveRegen = (hero.maxHp || 320) * pct;
  return Number(Math.max(0.1, passiveRegen).toFixed(2));
}

export function computeHeroStats(hero: Hero, castleAuraLevel = 0) {
  const tpl = HERO_TEMPLATES.find((t) => t.id === hero.id)!;
  const lvl = Math.max(1, hero.level || 1);
  const levelHpMult = 1 + (lvl - 1) * 0.17;
  const levelAtkMult = 1 + (lvl - 1) * 0.19;
  const levelDefBonus = Math.floor((lvl - 1) * 1.3);
  const auraMult = 1 + Math.max(0, castleAuraLevel) * 0.07;

  let bonusAtk = 0;
  let bonusHp = 0;
  let bonusArmor = 0;
  let bonusSpeed = 0;
  let bonusAtkSpeed = 0;
  let bonusCritChance = 0;
  let bonusCritDmg = 0;

  for (const sDef of SLOT_DEFS) {
    const slot = hero.slots[sDef.key];
    const slotMult = getSlotUpgradeMultiplier(slot.level);
    const pctMult = 1 + (slot.level - 1) * 0.05;
    if (slot.item) {
      bonusAtk += slot.item.atkBonus * slotMult;
      bonusHp += slot.item.hpBonus * slotMult;
      bonusArmor += slot.item.armorBonus * slotMult;
      bonusSpeed += slot.item.speedBonus * (1 + (slot.level - 1) * 0.04);
      bonusAtkSpeed += (slot.item.atkSpeedBonus || 0) * pctMult;
      bonusCritChance += (slot.item.critChanceBonus || 0) * pctMult;
      bonusCritDmg += (slot.item.critDmgBonus || 0) * pctMult;
    } else {
      bonusHp += (slot.level - 1) * 12;
      bonusAtk += (slot.level - 1) * 2.5;
    }
  }

  const prevMaxHp = hero.maxHp || tpl.baseHp;
  hero.maxHp = Math.round((tpl.baseHp * levelHpMult + bonusHp) * auraMult);
  if (!hero.dead && hero.maxHp > prevMaxHp) {
    hero.hp = Math.min(hero.maxHp, hero.hp + (hero.maxHp - prevMaxHp));
  } else if (!hero.dead) {
    hero.hp = Math.min(hero.maxHp, hero.hp);
  }

  const henriquePassiveDefMult =
    hero.id === 'henrique' && isHeroPassiveUnlocked(hero)
      ? hero.passiveLevel >= 3
        ? 1.4
        : hero.passiveLevel === 2
          ? 1.2
          : 1.0
      : 1.0;

  hero.armor = Math.round((tpl.baseArmor + levelDefBonus + bonusArmor) * henriquePassiveDefMult);
  hero.mr = Math.round(((tpl.baseMr || 10) + levelDefBonus + bonusArmor * 0.65) * henriquePassiveDefMult);
  hero.moveSpeed = Math.round(tpl.baseSpeed + bonusSpeed);
  hero.atkSpeedMult = Number((1 + bonusAtkSpeed).toFixed(3));
  hero.critChance = Math.min(0.95, Number((0.15 + bonusCritChance).toFixed(3)));
  hero.critDmg = Number((2.0 + bonusCritDmg).toFixed(2));
  hero.skill1MaxCd = getHeroSkillCooldown(hero.id, 1, hero.skill1Level || 1);
  hero.skill2MaxCd = getHeroSkillCooldown(hero.id, 2, hero.skill2Level || 1);

  if (hero.id === 'henrique') {
    const hpScaledAtk = Math.round(hero.maxHp * 0.09);
    hero.atk = Math.max(Math.round((tpl.baseAtk * levelAtkMult + bonusAtk) * auraMult), hpScaledAtk);
    hero.hpRegenPerSec = getHeroRegenPerSec(hero);
    hero.attackInterval = tpl.attackInterval / hero.atkSpeedMult;
    hero.attackRate = 1 / hero.attackInterval;
  } else if (hero.id === 'bruna') {
    hero.atk = Math.round((tpl.baseAtk * levelAtkMult + bonusAtk) * auraMult);
    hero.hpRegenPerSec = 0;
    const pLvl = Math.max(1, Math.min(MAX_SKILL_LEVEL, hero.passiveLevel || 1));
    const maxCap = isHeroPassiveUnlocked(hero) ? (pLvl === 1 ? 6.5 : pLvl === 2 ? 7.5 : 8.5) : 6.5;
    const totalRate = Math.min(maxCap, hero.atkSpeedMult + (hero.bonusAttackSpeed || 0));
    hero.attackRate = totalRate;
    hero.attackInterval = 1 / totalRate;
  } else {
    hero.atk = Math.round((tpl.baseAtk * levelAtkMult + bonusAtk) * auraMult);
    hero.hpRegenPerSec = 0;
    const cappedRate = Math.min(5.0, hero.atkSpeedMult);
    hero.attackInterval = tpl.attackInterval / cappedRate;
    hero.attackRate = 1 / hero.attackInterval;
  }
}

export function createHero(tpl: HeroTemplate): Hero {
  const slots: Record<SlotKey, HeroSlot> = {
    weapon: { level: 1, item: null },
    armor: { level: 1, item: null },
    shield: { level: 1, item: null },
    relic: { level: 1, item: null },
    boots: { level: 1, item: null },
  };

  const h: Hero = {
    id: tpl.id,
    name: tpl.name,
    role: tpl.role,
    lane: tpl.lane,
    unlocked: false,
    level: 1,
    x: tpl.baseX,
    y: 300,
    homeX: tpl.baseX,
    hp: tpl.baseHp,
    maxHp: tpl.baseHp,
    atk: tpl.baseAtk,
    armor: tpl.baseArmor,
    mr: tpl.baseMr,
    moveSpeed: tpl.baseSpeed,
    attackRange: tpl.attackRange,
    attackInterval: tpl.attackInterval,
    attackRate: 1 / tpl.attackInterval,
    atkSpeedMult: 1,
    critChance: 0.15,
    critDmg: 2.0,
    attackTimer: 0.35,
    mana: 0,
    maxMana: tpl.maxMana,
    manaRegen: tpl.manaRegen,
    dead: false,
    hpRegenPerSec: 0,

    passiveLevel: 1,
    skill1Level: 1,
    skill2Level: 1,
    skill1Cd: 0,
    skill1MaxCd: tpl.skill1Cooldown,
    skill2Cd: 0,
    skill2MaxCd: tpl.skill2Cooldown,

    invulnTimer: 0,
    slamTimer: 0,
    basicStrikeTimer: 0,
    nextHenriqueSkill: 'taunt',
    revivePassive: null,

    nextClaudimSkill: 'kick_launch',
    claudimCombo: null,
    claudimAerialKick: null,
    kickStyle: null,
    jumpArc: 0,
    flipAngle: 0,
    invertProgress: 0,
    claudimPose: null,

    spinTimer: 0,
    spinTickTimer: 0,
    nextManaSkill: 'dagger_aoe',
    manaUltimateLocked: false,
    frenzyActive: false,
    frenzyTimer: 0,
    bonusAttackSpeed: 0,
    timeSinceLastHit: 0,
    frenzyDecayDelay: 0,
    lifestealPct: 0.1,
    isMoving: false,
    stabAnimTimer: 0,
    stabAnimDuration: 0.25,
    stabHandIndex: 0,
    brunaReviveRage: null,
    brunaTeleportFocusTimer: 0,
    brunaTeleportAnchorX: null,
    brunaTeleportAnchorY: null,

    channelType: null,
    channelTimer: 0,
    rainArrowsRemaining: 0,
    rainSpawnTimer: 0,
    nextHelenaSkill: 'rain',
    kneeling: false,
    aimAngle: 0,
    currentTargetId: null,
    kiteStepTimer: 0,
    kiteDirY: 1,
    kiteDirX: 1,
    channelStartX: null,
    channelStartY: null,

    blessingTimer: 0,
    staffGestureTimer: 0,
    staffGestureType: 'forward',
    nextCastIsMeteor: true,
    postReviveChainCharges: 0,
    reviveChannelTargetId: null,
    reviveChannelTimer: 0,
    faithTimer: 0,
    faithHotPct: 0,
    faithDrPct: 0,
    faithManaTimer: 0,
    faithManaRate: 0,

    facingSign: 1,
    slots,
    bag: [],
    autoSoldCount: 0,
    hitFlash: 0,
    animPhase: Math.random() * Math.PI * 2,
  };

  computeHeroStats(h);
  h.hp = h.maxHp;
  return h;
}

export function createInitialContext(canvasWidth = 1100, canvasHeight = 540): GameEngineContext {
  const ctx: GameEngineContext = {
    state: {
      phase: 'TITLE_MENU',
      starterHeroId: null,
      wave: 1,
      waveTimer: 0,
      spawnTimer: 0.5,
      kills: 0,
      gold: 100,
      castleHp: 1200,
      castleMaxHp: 1200,
      castleRegenAcc: 0,
      castleHitFlash: 0,
      castleHealFlash: 0,
      castleLevel: 1,
      castleDefense: 0,
      castleTurretLevel: 0,
      castleTurretTimer: 0.8,
      castleRegenLevel: 1,
      castleGoldLevel: 1,
      castleAuraLevel: 0,
      castleModalOpen: false,
      paused: false,
      gameOver: false,
      selectedHeroId: 'helena',
      bagModalOpen: false,
      bagHeroId: null,
      bagFilter: 'all',
      inspectedItemId: null,
      inspectedEquippedSlot: null,
      nextItemId: 1,
      time: 0,
      enemiesSpawnedCount: 0,
      speciesIndex: 0,
      speciesKills: 0,
      bossSpawnedForCurrentSpecies: false,
      bossDefeatedCount: 0,
      notice: 'Escolha sua campeã inicial para iniciar a defesa!',
      noticeTimer: 4.0,
    },
    heroes: HERO_TEMPLATES.map((tpl) => createHero(tpl)),
    enemies: [],
    projectiles: [],
    visualEffects: [],
    floatingTexts: [],
    groundDrops: [],
    logs: [],
    canvasWidth,
    canvasHeight,
    screenShakeTimer: 0,
    screenShakeIntensity: 0,
  };

  for (const h of ctx.heroes) {
    h.y = getLaneY(ctx, h.lane);
  }
  return ctx;
}

export function selectStarterHero(ctx: GameEngineContext, starterId: 'helena' | 'bruna') {
  ctx.state.phase = 'PLAYING';
  ctx.state.starterHeroId = starterId;
  ctx.state.selectedHeroId = starterId;
  ctx.state.gold = 100;
  ctx.state.wave = 1;
  ctx.state.waveTimer = 0;
  ctx.state.spawnTimer = 1.6;
  ctx.state.kills = 0;
  ctx.state.castleMaxHp = 1200;
  ctx.state.castleHp = 1200;
  ctx.state.castleLevel = 1;
  ctx.state.castleDefense = 0;
  ctx.state.castleTurretLevel = 0;
  ctx.state.castleTurretTimer = 0.8;
  ctx.state.castleRegenLevel = 1;
  ctx.state.castleGoldLevel = 1;
  ctx.state.castleAuraLevel = 0;
  ctx.state.castleModalOpen = false;
  ctx.state.gameOver = false;
  ctx.state.paused = false;

  for (const h of ctx.heroes) {
    const tpl = HERO_TEMPLATES.find((t) => t.id === h.id)!;
    h.unlocked = h.id === starterId;
    h.level = 1;
    h.passiveLevel = 1;
    h.skill1Level = 1;
    h.skill2Level = 1;
    h.dead = false;
    h.x = tpl.baseX;
    h.y = getLaneY(ctx, h.lane);
    h.skill1Cd = 0;
    h.skill2Cd = 0;
    h.mana = 0;
    h.faithTimer = 0;
    h.faithHotPct = 0;
    h.faithDrPct = 0;
    h.faithManaTimer = 0;
    h.faithManaRate = 0;
    computeHeroStats(h, ctx.state.castleAuraLevel);
    h.hp = h.maxHp;
  }

  ctx.enemies = [];
  ctx.projectiles = [];
  ctx.visualEffects = [];
  ctx.floatingTexts = [];
  ctx.groundDrops = [];

  spawnWaveEnemy(ctx);
  const chosen = ctx.heroes.find((h) => h.id === starterId)!;
  setArenaNotice(ctx, `${chosen.name} entrou na arena! Evolua até o Nv.5 para liberar a Passiva.`, 4.2);
  pushLog(ctx, `${chosen.name} iniciou a defesa do reino! Nv.5 Passiva • Nv.10 1ª Hab • Nv.15 2ª Hab.`);
}

export function retryKeepProgress(ctx: GameEngineContext) {
  ctx.state.gameOver = false;
  ctx.state.paused = false;
  ctx.state.castleHp = Math.round(ctx.state.castleMaxHp * 0.8);
  ctx.state.spawnTimer = 1.2;
  ctx.state.enemiesSpawnedCount = Math.max(0, Math.floor(ctx.state.enemiesSpawnedCount * 0.35));
  ctx.state.speciesKills = Math.max(0, Math.floor(ctx.state.speciesKills * 0.4));
  ctx.state.bossSpawnedForCurrentSpecies = false;

  for (const h of ctx.heroes) {
    if (!h.unlocked) continue;
    const tpl = HERO_TEMPLATES.find((t) => t.id === h.id)!;
    h.dead = false;
    h.x = tpl.baseX;
    h.y = getLaneY(ctx, h.lane);
    h.channelType = null;
    h.channelTimer = 0;
    h.spinTimer = 0;
    h.invulnTimer = 0;
    h.skill1Cd = 0;
    h.skill2Cd = 0;
    h.frenzyActive = false;
    h.bonusAttackSpeed = 0;
    h.faithTimer = 0;
    h.faithHotPct = 0;
    h.faithDrPct = 0;
    h.faithManaTimer = 0;
    h.faithManaRate = 0;
    h.attackInterval = tpl.attackInterval;
    h.attackRate = 1 / tpl.attackInterval;
    h.mana = 0;
    computeHeroStats(h, ctx.state.castleAuraLevel);
    h.hp = h.maxHp;
  }

  ctx.enemies = [];
  ctx.projectiles = [];
  ctx.visualEffects = [];
  ctx.groundDrops = [];
  spawnWaveEnemy(ctx);
  setArenaNotice(ctx, 'Equipe reerguida! Continue evoluindo os campeões.');
}

export function upgradeHeroLevel(ctx: GameEngineContext, heroId: HeroId): boolean {
  const hero = ctx.heroes.find((h) => h.id === heroId);
  if (!hero || !hero.unlocked) return false;

  const cost = getHeroLevelUpCost(hero.level);
  if (ctx.state.gold < cost) {
    setArenaNotice(ctx, `🪙 Ouro insuficiente para ${hero.name} Nv.${hero.level + 1} (${cost}g).`, 2.6);
    return false;
  }

  ctx.state.gold -= cost;
  hero.level += 1;
  computeHeroStats(hero, ctx.state.castleAuraLevel);
  if (!hero.dead) {
    hero.hp = Math.min(hero.maxHp, hero.hp + Math.round(hero.maxHp * 0.18));
  }
  SoundEngine.upgrade();

  if (hero.level === PASSIVE_UNLOCK_LEVEL) {
    addFloatingText(ctx, hero.x, hero.y - 68, `✨ PASSIVA DESBLOQUEADA! (Nv.5)`, '#4ade80', { life: 1.8, fontSize: 16 });
    setArenaNotice(ctx, `✨ ${hero.name} desbloqueou a PASSIVA (Nv.5)!`);
    pushLog(ctx, `${hero.name} alcançou o Nível 5 e desbloqueou sua Passiva!`);
  } else if (hero.level === SKILL1_UNLOCK_LEVEL) {
    addFloatingText(ctx, hero.x, hero.y - 68, `⚡ 1ª HABILIDADE LIBERADA! (Nv.10)`, '#38bdf8', { life: 1.8, fontSize: 16 });
    setArenaNotice(ctx, `⚡ ${hero.name} desbloqueou a 1ª Habilidade (Nv.10)!`);
    pushLog(ctx, `${hero.name} alcançou o Nível 10 e desbloqueou sua 1ª Habilidade!`);
  } else if (hero.level === SKILL2_UNLOCK_LEVEL) {
    addFloatingText(ctx, hero.x, hero.y - 68, `🔥 2ª HABILIDADE LIBERADA! (Nv.15)`, '#facc15', { life: 1.8, fontSize: 16 });
    setArenaNotice(ctx, `🔥 ${hero.name} desbloqueou a 2ª Habilidade (Nv.15)!`);
    pushLog(ctx, `${hero.name} alcançou o Nível 15 e desbloqueou sua 2ª Habilidade!`);
  } else {
    addFloatingText(ctx, hero.x, hero.y - 54, `▲ Nível ${hero.level}!`, '#fde047', { life: 1.1, fontSize: 15 });
  }
  return true;
}

export function upgradeHeroSkill(
  ctx: GameEngineContext,
  heroId: HeroId,
  kind: 'passive' | 'skill1' | 'skill2'
): boolean {
  const hero = ctx.heroes.find((h) => h.id === heroId);
  const tpl = HERO_TEMPLATES.find((t) => t.id === heroId);
  if (!hero || !tpl || !hero.unlocked) return false;

  const unlocked =
    kind === 'passive'
      ? isHeroPassiveUnlocked(hero)
      : kind === 'skill1'
        ? isHeroSkillUnlocked(hero, 1)
        : isHeroSkillUnlocked(hero, 2);
  if (!unlocked) return false;

  const curLevel =
    kind === 'passive'
      ? hero.passiveLevel || 1
      : kind === 'skill1'
        ? hero.skill1Level || 1
        : hero.skill2Level || 1;
  if (curLevel >= MAX_SKILL_LEVEL) return false;

  const cost = getHeroSkillUpgradeCost(kind, curLevel);
  if (ctx.state.gold < cost) {
    setArenaNotice(ctx, `🪙 Ouro insuficiente para melhorar habilidade (${cost}g).`, 2.5);
    return false;
  }

  ctx.state.gold -= cost;
  const nextLevel = curLevel + 1;
  if (kind === 'passive') hero.passiveLevel = nextLevel;
  else if (kind === 'skill1') hero.skill1Level = nextLevel;
  else hero.skill2Level = nextLevel;

  computeHeroStats(hero, ctx.state.castleAuraLevel);
  hero.skill1Cd = Math.min(hero.skill1Cd || 0, hero.skill1MaxCd);
  hero.skill2Cd = Math.min(hero.skill2Cd || 0, hero.skill2MaxCd);

  const skillName =
    kind === 'passive' ? tpl.passiveTitle : kind === 'skill1' ? tpl.skill1Title : tpl.skill2Title;
  SoundEngine.upgrade();
  addFloatingText(ctx, hero.x, hero.y - 62, `▲ ${skillName} Nv.${nextLevel}!`, '#38bdf8', {
    life: 1.45,
    fontSize: 15,
  });
  setArenaNotice(ctx, `✨ ${hero.name}: ${skillName} agora está no Nv.${nextLevel}!`, 3.0);
  pushLog(ctx, `${hero.name} aprimorou ${skillName} para o Nível ${nextLevel}.`);
  return true;
}

export function recruitHero(ctx: GameEngineContext, heroId: HeroId): boolean {
  const hero = ctx.heroes.find((h) => h.id === heroId);
  const tpl = HERO_TEMPLATES.find((t) => t.id === heroId);
  if (!hero || !tpl || hero.unlocked) return false;

  if (ctx.state.gold < tpl.recruitCost) {
    setArenaNotice(ctx, `🪙 Ouro insuficiente para recrutar ${hero.name} (${tpl.recruitCost}g).`, 2.8);
    return false;
  }

  ctx.state.gold -= tpl.recruitCost;
  hero.unlocked = true;
  hero.level = 1;
  hero.passiveLevel = 1;
  hero.skill1Level = 1;
  hero.skill2Level = 1;
  hero.dead = false;
  hero.x = tpl.baseX;
  hero.y = getLaneY(ctx, hero.lane);
  computeHeroStats(hero, ctx.state.castleAuraLevel);
  hero.hp = hero.maxHp;
  ctx.state.selectedHeroId = hero.id;
  SoundEngine.revive();
  addFloatingText(ctx, hero.x, hero.y - 58, `⚔️ ${hero.name} RECRUTADO!`, '#38bdf8', { life: 1.5, fontSize: 16 });
  setArenaNotice(ctx, `${hero.name} (${hero.role}) juntou-se à defesa!`);
  pushLog(ctx, `${hero.name} recrutado por ${tpl.recruitCost}g.`);
  return true;
}

export function upgradeCastleLevel(ctx: GameEngineContext): boolean {
  const cLvl = ctx.state.castleLevel || 1;
  const cost = getCastleUpgradeCost(cLvl);
  if (ctx.state.gold < cost) {
    setArenaNotice(ctx, `🪙 Ouro insuficiente para o Castelo (${cost}g).`, 2.6);
    return false;
  }
  ctx.state.gold -= cost;
  ctx.state.castleLevel = cLvl + 1;
  ctx.state.castleDefense = (ctx.state.castleDefense || 0) + 4;
  const hpBonus = Math.round(300 + (ctx.state.castleLevel - 2) * 120);
  ctx.state.castleMaxHp += hpBonus;
  ctx.state.castleHp = Math.min(ctx.state.castleMaxHp, ctx.state.castleHp + hpBonus + 160);
  ctx.state.castleHealFlash = 0.45;
  SoundEngine.upgrade();
  addFloatingText(ctx, 88, (ctx.canvasHeight || 480) * 0.34, `🏰 NV.${ctx.state.castleLevel} • +${hpBonus} HP`, '#4ade80', {
    life: 1.45,
    fontSize: 16,
  });

  const newlyUnlocked: string[] = [];
  for (const h of ctx.heroes) {
    if (!h.unlocked && getHeroUnlockCastleLevel(h.id, ctx.state.starterHeroId) <= ctx.state.castleLevel) {
      const tpl = HERO_TEMPLATES.find((t) => t.id === h.id)!;
      h.unlocked = true;
      h.level = 1;
      h.passiveLevel = 1;
      h.skill1Level = 1;
      h.skill2Level = 1;
      h.dead = false;
      h.mana = 0;
      h.skill1Cd = 0;
      h.skill2Cd = 0;
      h.faithTimer = 0;
      h.faithHotPct = 0;
      h.faithDrPct = 0;
      h.faithManaTimer = 0;
      h.faithManaRate = 0;
      h.x = tpl.baseX;
      h.y = getLaneY(ctx, h.lane);
      computeHeroStats(h, ctx.state.castleAuraLevel);
      h.hp = h.maxHp;
      newlyUnlocked.push(h.name);
      SoundEngine.revive();
      addFloatingText(ctx, h.x, h.y - 62, `⚔️ ${h.name} LIBERADO!`, '#38bdf8', {
        life: 1.7,
        fontSize: 16,
      });
      pushLog(ctx, `${h.name} (${h.role}) foi desbloqueado no Castelo Nv.${ctx.state.castleLevel}!`);
    }
  }

  if (newlyUnlocked.length > 0) {
    setArenaNotice(ctx, `🏰 Castelo Nv.${ctx.state.castleLevel}: ${newlyUnlocked.join(', ')} entrou na defesa!`, 4.0);
  } else {
    pushLog(ctx, `Castelo aprimorado para Nível ${ctx.state.castleLevel}!`);
  }
  return true;
}

export function upgradeCastleTurret(ctx: GameEngineContext): boolean {
  const lvl = ctx.state.castleTurretLevel || 0;
  const cost = getCastleTurretUpgradeCost(lvl);
  if (ctx.state.gold < cost) {
    setArenaNotice(ctx, `🪙 Ouro insuficiente para Torre Balista (${cost}g).`, 2.8);
    return false;
  }
  ctx.state.gold -= cost;
  ctx.state.castleTurretLevel = lvl + 1;
  ctx.state.castleTurretTimer = Math.min(ctx.state.castleTurretTimer, 0.25);
  SoundEngine.upgrade();
  addFloatingText(ctx, 88, (ctx.canvasHeight || 480) * 0.28, `🏹 Torre Nv.${ctx.state.castleTurretLevel}!`, '#38bdf8', {
    life: 1.3,
    fontSize: 15,
  });
  setArenaNotice(ctx, `🏹 Torre Balista aprimorada para o Nv.${ctx.state.castleTurretLevel}!`, 3.0);
  return true;
}

export function upgradeCastleRegen(ctx: GameEngineContext): boolean {
  const lvl = ctx.state.castleRegenLevel || 1;
  const cost = getCastleRegenUpgradeCost(lvl);
  if (ctx.state.gold < cost) {
    setArenaNotice(ctx, `🪙 Ouro insuficiente para Alvenaria (${cost}g).`, 2.8);
    return false;
  }
  ctx.state.gold -= cost;
  ctx.state.castleRegenLevel = lvl + 1;
  ctx.state.castleDefense = (ctx.state.castleDefense || 0) + 2;
  ctx.state.castleHp = Math.min(ctx.state.castleMaxHp, ctx.state.castleHp + 140);
  ctx.state.castleHealFlash = 0.4;
  SoundEngine.upgrade();
  addFloatingText(ctx, 88, (ctx.canvasHeight || 480) * 0.34, `🧱 Alvenaria Nv.${ctx.state.castleRegenLevel}!`, '#4ade80', {
    life: 1.3,
    fontSize: 15,
  });
  return true;
}

export function upgradeCastleGold(ctx: GameEngineContext): boolean {
  const lvl = ctx.state.castleGoldLevel || 1;
  const cost = getCastleGoldUpgradeCost(lvl);
  if (ctx.state.gold < cost) {
    setArenaNotice(ctx, `🪙 Ouro insuficiente para Tesouro Real (${cost}g).`, 2.8);
    return false;
  }
  ctx.state.gold -= cost;
  ctx.state.castleGoldLevel = lvl + 1;
  SoundEngine.upgrade();
  const bonusPct = (ctx.state.castleGoldLevel - 1) * 12;
  addFloatingText(ctx, 88, (ctx.canvasHeight || 480) * 0.31, `🪙 Tesouro +${bonusPct}% Ouro!`, '#facc15', {
    life: 1.35,
    fontSize: 15,
  });
  setArenaNotice(ctx, `🪙 Tesouro Real Nv.${ctx.state.castleGoldLevel}: +${bonusPct}% moedas!`, 3.0);
  return true;
}

export function upgradeCastleAura(ctx: GameEngineContext): boolean {
  const lvl = ctx.state.castleAuraLevel || 0;
  const cost = getCastleAuraUpgradeCost(lvl);
  if (ctx.state.gold < cost) {
    setArenaNotice(ctx, `🪙 Ouro insuficiente para Aura da Guarnição (${cost}g).`, 2.8);
    return false;
  }
  ctx.state.gold -= cost;
  ctx.state.castleAuraLevel = lvl + 1;
  for (const h of ctx.heroes) {
    if (h.unlocked) computeHeroStats(h, ctx.state.castleAuraLevel);
  }
  SoundEngine.upgrade();
  const bonusPct = ctx.state.castleAuraLevel * 7;
  addFloatingText(ctx, 110, (ctx.canvasHeight || 480) * 0.36, `⚔️ Aura +${bonusPct}% Dano/HP!`, '#fb7185', {
    life: 1.45,
    fontSize: 15,
  });
  setArenaNotice(ctx, `⚔️ Aura Nv.${ctx.state.castleAuraLevel}: +${bonusPct}% Dano e HP!`, 3.0);
  return true;
}

export function repairCastleNow(ctx: GameEngineContext): boolean {
  const cost = getCastleRepairCost(ctx.state.castleHp, ctx.state.castleMaxHp);
  if (cost <= 0) return false;
  if (ctx.state.gold < cost) {
    setArenaNotice(ctx, `🪙 Ouro insuficiente para reparar o castelo (${cost}g).`, 2.8);
    return false;
  }
  ctx.state.gold -= cost;
  ctx.state.castleHp = ctx.state.castleMaxHp;
  ctx.state.castleHealFlash = 0.5;
  SoundEngine.blessing();
  addFloatingText(ctx, 88, (ctx.canvasHeight || 480) * 0.35, `💚 CASTELO REPARADO!`, '#4ade80', {
    life: 1.4,
    fontSize: 16,
  });
  return true;
}

function getItemQualityRank(item: EquipmentItem): number {
  const rIdx = Math.max(0, RARITIES.findIndex((r) => r.id === item.rarityId));
  return rIdx * 1000000 + item.powerScore;
}

export function findWeakestBagIndex(hero: Hero): number {
  if (!hero.bag.length) return -1;
  let weakIdx = 0;
  for (let i = 1; i < hero.bag.length; i++) {
    if (getItemQualityRank(hero.bag[i]) < getItemQualityRank(hero.bag[weakIdx])) {
      weakIdx = i;
    }
  }
  return weakIdx;
}

export function grantDropToHero(ctx: GameEngineContext, hero: Hero, item: EquipmentItem) {
  const targetHero = ctx.heroes.find((h) => h.id === item.heroId) || hero;
  if (targetHero.bag.length >= 20) {
    const weakIdx = findWeakestBagIndex(targetHero);
    const weakest = targetHero.bag[weakIdx];
    if (weakest && getItemQualityRank(weakest) <= getItemQualityRank(item)) {
      ctx.state.gold += weakest.sellValue;
      targetHero.autoSoldCount += 1;
      targetHero.bag[weakIdx] = item;
      setArenaNotice(ctx, `🎒 Mochila de ${targetHero.name} cheia: pior item vendido (+${weakest.sellValue}g).`, 3.0);
    } else {
      ctx.state.gold += item.sellValue;
      targetHero.autoSoldCount += 1;
      setArenaNotice(ctx, `🎒 Mochila de ${targetHero.name} cheia: "${item.name}" vendido (+${item.sellValue}g).`, 3.0);
    }
  } else {
    targetHero.bag.push(item);
  }
}

export function isItemBetterForSlot(hero: Hero, item: EquipmentItem, slotKey: SlotKey): boolean {
  const slot = hero.slots[slotKey];
  if (!slot) return false;
  if (!slot.item) return true;
  const mult = getSlotUpgradeMultiplier(slot.level);
  return item.powerScore * mult > slot.item.powerScore * mult * 1.02;
}

export function equipItemFromBag(ctx: GameEngineContext, heroId: HeroId, itemId: number) {
  const hero = ctx.heroes.find((h) => h.id === heroId);
  if (!hero || !hero.unlocked) {
    if (hero && !hero.unlocked) {
      setArenaNotice(ctx, `🔒 Desbloqueie ${hero.name} no Castelo para equipar!`, 2.8);
    }
    return;
  }
  const idx = hero.bag.findIndex((it) => it.id === itemId);
  if (idx === -1) return;
  const newItem = hero.bag[idx];
  const slot = hero.slots[newItem.slot];
  if (!slot) return;
  const oldItem = slot.item;
  slot.item = newItem;
  hero.bag.splice(idx, 1);
  if (oldItem) hero.bag.push(oldItem);
  if (ctx.state.inspectedItemId === itemId) {
    ctx.state.inspectedItemId = oldItem ? oldItem.id : null;
  }
  computeHeroStats(hero, ctx.state.castleAuraLevel);
  SoundEngine.upgrade();
  pushLog(ctx, `${hero.name} equipou "${newItem.name}" (${newItem.rarityName}).`);
}

export function unequipHeroSlot(ctx: GameEngineContext, heroId: HeroId, slotKey: SlotKey) {
  const hero = ctx.heroes.find((h) => h.id === heroId);
  if (!hero) return;
  const slot = hero.slots[slotKey];
  if (!slot || !slot.item) return;
  if (hero.bag.length >= 20) {
    setArenaNotice(ctx, `🎒 Mochila de ${hero.name} cheia (20/20)!`, 2.8);
    return;
  }
  const removed = slot.item;
  slot.item = null;
  hero.bag.push(removed);
  computeHeroStats(hero, ctx.state.castleAuraLevel);
  SoundEngine.drop();
}

export function sellEquippedHeroSlotItem(_ctx: GameEngineContext, _heroId: HeroId, _slotKey: SlotKey) {
  // Itens equipados nunca são vendidos diretamente; devem permanecer equipados ou ser guardados na mochila.
}

export function sellBagItem(ctx: GameEngineContext, heroId: HeroId, itemId: number) {
  const hero = ctx.heroes.find((h) => h.id === heroId);
  if (!hero) return;
  const idx = hero.bag.findIndex((it) => it.id === itemId);
  if (idx === -1) return;
  const [sold] = hero.bag.splice(idx, 1);
  ctx.state.gold += sold.sellValue;
  if (ctx.state.inspectedItemId === itemId) {
    ctx.state.inspectedItemId = null;
  }
  SoundEngine.drop();
  addFloatingText(ctx, hero.x, hero.y - 45, `+${sold.sellValue}g`, '#facc15');
}

export function upgradeHeroSlot(ctx: GameEngineContext, heroId: HeroId, slotKey: SlotKey) {
  const hero = ctx.heroes.find((h) => h.id === heroId);
  if (!hero) return;
  const slot = hero.slots[slotKey];
  if (!slot) return;
  const cost = getSlotUpgradeCost(slot.level);
  if (ctx.state.gold < cost) {
    setArenaNotice(ctx, `🪙 Ouro insuficiente para slot (${cost}g).`, 2.6);
    return;
  }
  ctx.state.gold -= cost;
  slot.level += 1;
  computeHeroStats(hero, ctx.state.castleAuraLevel);
  SoundEngine.upgrade();
  addFloatingText(ctx, hero.x, hero.y - 52, `Slot Nv.${slot.level}!`, '#38bdf8');
}

export function equipBestForHero(ctx: GameEngineContext, heroId: HeroId) {
  const hero = ctx.heroes.find((h) => h.id === heroId);
  if (!hero || !hero.unlocked) return;
  let equippedCount = 0;
  for (const sDef of SLOT_DEFS) {
    const slot = hero.slots[sDef.key];
    const mult = getSlotUpgradeMultiplier(slot.level);
    let bestIdx = -1;
    let bestScore = slot.item ? slot.item.powerScore * mult : -1;
    hero.bag.forEach((it, i) => {
      if (it.slot === sDef.key && it.powerScore * mult > bestScore) {
        bestScore = it.powerScore * mult;
        bestIdx = i;
      }
    });
    if (bestIdx !== -1) {
      const chosen = hero.bag[bestIdx];
      const prev = slot.item;
      slot.item = chosen;
      hero.bag.splice(bestIdx, 1);
      if (prev) hero.bag.push(prev);
      equippedCount++;
    }
  }
  if (equippedCount > 0) {
    computeHeroStats(hero, ctx.state.castleAuraLevel);
    SoundEngine.upgrade();
    setArenaNotice(ctx, `${hero.name} equipou ${equippedCount} melhoria(s)!`, 2.8);
  }
}

export function sellWeakestForHero(ctx: GameEngineContext, heroId: HeroId) {
  const hero = ctx.heroes.find((h) => h.id === heroId);
  if (!hero || !hero.bag.length) return;
  const rarityRank = (id: string) => {
    const idx = RARITIES.findIndex((r) => r.id === id);
    return idx === -1 ? 0 : idx;
  };
  const kept: EquipmentItem[] = [];
  const sold: EquipmentItem[] = [];
  for (const item of hero.bag) {
    const equipped = hero.slots[item.slot]?.item;
    if (
      equipped &&
      (rarityRank(item.rarityId) < rarityRank(equipped.rarityId) ||
        (rarityRank(item.rarityId) === rarityRank(equipped.rarityId) &&
          item.powerScore <= equipped.powerScore * 1.01))
    ) {
      sold.push(item);
    } else {
      kept.push(item);
    }
  }
  if (sold.length > 0) {
    const totalGold = sold.reduce((s, it) => s + it.sellValue, 0);
    hero.bag = kept;
    ctx.state.gold += totalGold;
    SoundEngine.drop();
    setArenaNotice(ctx, `🪙 ${sold.length} item(ns) vendido(s): +${totalGold}g.`, 2.8);
    return;
  }
  setArenaNotice(ctx, `Nenhum item inferior aos já equipados em ${hero.name}.`, 2.6);
}

export function getTotalSlotsUpgradeCost(hero: Hero): number {
  return SLOT_DEFS.reduce((sum, s) => sum + getSlotUpgradeCost(hero.slots[s.key]?.level || 1), 0);
}

export function upgradeAllSlotsForHero(ctx: GameEngineContext, heroId: HeroId) {
  const hero = ctx.heroes.find((h) => h.id === heroId);
  if (!hero) return;
  const totalCost = getTotalSlotsUpgradeCost(hero);
  if (ctx.state.gold < totalCost) {
    setArenaNotice(ctx, `🪙 Ouro insuficiente para todos os slots (${totalCost}g).`, 2.8);
    return;
  }
  ctx.state.gold -= totalCost;
  for (const sDef of SLOT_DEFS) {
    hero.slots[sDef.key].level += 1;
  }
  computeHeroStats(hero, ctx.state.castleAuraLevel);
  SoundEngine.upgrade();
  addFloatingText(ctx, hero.x, hero.y - 58, `▲ TODOS SLOTS +1!`, '#fde047');
}

export function spawnWaveEnemy(ctx: GameEngineContext) {
  const w = ctx.canvasWidth || 1100;
  ctx.state.enemiesSpawnedCount += 1;
  const flowIdx = ctx.state.enemiesSpawnedCount;
  const waveScale = Math.pow(1.11, ctx.state.wave - 1);
  const lane = Math.floor(Math.random() * 3);

  const spIdx = Math.max(0, Math.min(SPECIES_DEFS.length - 1, ctx.state.speciesIndex || 0));
  const sp = SPECIES_DEFS[spIdx];
  const reqKills = sp.killsRequired || 100;

  const activeBossExists = ctx.enemies.some((e) => e.hp > 0 && e.isBoss);
  const shouldSpawnBoss = !activeBossExists && !ctx.state.bossSpawnedForCurrentSpecies && ctx.state.speciesKills >= reqKills;

  const waveBonus = Math.max(0, ctx.state.wave - 1);
  const streamScale = 1 + Math.min(3.5, flowIdx * 0.012);
  const entryScale = (1 + waveBonus * 0.12) * streamScale;

  if (shouldSpawnBoss) {
    ctx.state.bossSpawnedForCurrentSpecies = true;
    const bossHp = Math.round(sp.baseHp * sp.bossMultHp * waveScale * entryScale);
    const bossAtk = Math.round(sp.baseAtk * sp.bossMultAtk * waveScale * (1 + Math.min(2.0, flowIdx * 0.008)));
    const bossResistance = Math.min(0.75, 0.12 + waveBonus * 0.025 + spIdx * 0.02);

    SoundEngine.taunt();
    ctx.screenShakeTimer = Math.max(ctx.screenShakeTimer, 0.35);
    ctx.screenShakeIntensity = Math.max(ctx.screenShakeIntensity, 7.5);
    setArenaNotice(ctx, `👑 CHEFÃO: ${sp.bossName} surgiu!`, 4.0);
    addFloatingText(ctx, w * 0.65, getLaneY(ctx, lane) - 70, `👑 ${sp.bossName}!`, '#facc15', { life: 1.8, fontSize: 18 });

    ctx.enemies.push({
      id: Math.random(),
      name: sp.bossName,
      breed: sp.id,
      speciesIndex: spIdx,
      color: sp.color,
      isBoss: true,
      isBrute: true,
      lane,
      x: w + 36,
      y: getLaneY(ctx, lane),
      hp: bossHp,
      maxHp: bossHp,
      atk: bossAtk,
      resistance: bossResistance,
      sizeScale: 1.95,
      speed: Math.max(22, sp.speed * 0.65),
      goldReward: Math.round(sp.gold * 12 * (1 + waveBonus * 0.15)),
      attackTimer: 0.8,
      tauntedBy: null,
      stunTimer: 0,
      chillTimer: 0,
      chillFactor: 0.55,
      hitFlash: 0,
      walkPhase: Math.random() * Math.PI * 2,
      launchStartX: null,
      launchStartY: null,
      launchTargetX: null,
      launchTargetY: null,
      launchTimer: 0,
      launchDuration: 0,
      launchAoeRadius: 110,
      launchDmg: 0,
      launchStunDuration: 2,
      launchSourceHeroId: null,
    });
    return;
  }

  if (activeBossExists && ctx.state.speciesKills >= reqKills) return;

  const isBrute = (ctx.state.wave >= 2 && ctx.state.wave % 3 === 0 && Math.random() < 0.25) || (flowIdx > 8 && flowIdx % 14 === 0);
  const maxHp = Math.round((isBrute ? sp.baseHp * 1.65 : sp.baseHp) * waveScale * entryScale);
  const atk = Math.round((isBrute ? sp.baseAtk * 1.5 : sp.baseAtk) * waveScale * (1 + Math.min(2.0, flowIdx * 0.008)));
  const resistance = Math.min(0.7, waveBonus * 0.025 + spIdx * 0.015 + (isBrute ? 0.08 : 0));
  const sizeScale = Math.min(1.9, (isBrute ? 1.24 : 1.0) * (1 + waveBonus * 0.03));
  const speed = isBrute ? Math.max(26, sp.speed * 0.78) : sp.speed * (0.92 + Math.random() * 0.16);
  const goldReward = Math.round((isBrute ? sp.gold * 2.0 : sp.gold) * (1 + waveBonus * 0.14));

  ctx.enemies.push({
    id: Math.random(),
    name: isBrute ? `${sp.name} Forte` : sp.name,
    breed: sp.id,
    speciesIndex: spIdx,
    color: sp.color,
    isBoss: false,
    isBrute,
    lane,
    x: w + 24,
    y: getLaneY(ctx, lane),
    hp: maxHp,
    maxHp,
    atk,
    resistance,
    sizeScale,
    speed,
    goldReward,
    attackTimer: 0.7 + Math.random() * 0.5,
    tauntedBy: null,
    stunTimer: 0,
    chillTimer: 0,
    chillFactor: 0.52,
    hitFlash: 0,
    walkPhase: Math.random() * Math.PI * 2,
    launchStartX: null,
    launchStartY: null,
    launchTargetX: null,
    launchTargetY: null,
    launchTimer: 0,
    launchDuration: 0,
    launchAoeRadius: 110,
    launchDmg: 0,
    launchStunDuration: 2,
    launchSourceHeroId: null,
  });
}

function handleEnemyDefeated(ctx: GameEngineContext, enemy: Enemy) {
  ctx.state.kills += 1;
  const spIdx = Math.max(0, Math.min(SPECIES_DEFS.length - 1, ctx.state.speciesIndex || 0));
  const sp = SPECIES_DEFS[spIdx];
  const reqKills = sp.killsRequired || 100;

  if (enemy.isBoss) {
    ctx.state.bossDefeatedCount += 1;
    ctx.state.bossSpawnedForCurrentSpecies = false;
    ctx.state.speciesKills = 0;

    if (spIdx < SPECIES_DEFS.length - 1) {
      ctx.state.speciesIndex = spIdx + 1;
      const nextSp = SPECIES_DEFS[ctx.state.speciesIndex];
      ctx.state.notice = `🏆 ${enemy.name} derrotado! Próxima espécie: ${nextSp.name}.`;
    } else {
      ctx.state.wave += 1;
      ctx.state.notice = `🔥 Todos os chefões vencidos! Onda ${ctx.state.wave}.`;
    }
    return;
  }

  if (enemy.speciesIndex === spIdx && !ctx.state.bossSpawnedForCurrentSpecies) {
    ctx.state.speciesKills = Math.min(reqKills, ctx.state.speciesKills + 1);
  }
}

export function healHero(
  ctx: GameEngineContext,
  hero: Hero | null,
  amount: number,
  color = '#4ade80',
  showPlus = false
): number {
  if (!hero || !hero.unlocked || hero.dead) return 0;
  const before = hero.hp;
  hero.hp = Math.min(hero.maxHp, hero.hp + amount);
  const healed = Math.round(hero.hp - before);
  if (showPlus || healed > 0) {
    addFloatingText(ctx, hero.x, hero.y - 46, `+${Math.max(1, healed)} HP`, color, { fontSize: 15, life: 1.0 });
  }
  return healed;
}

export function damageEnemy(
  ctx: GameEngineContext,
  enemy: Enemy,
  rawDmg: number,
  sourceHero: Hero | null = null,
  color = '#fde047',
  isFromAbility = false,
  forcedCrit?: boolean,
  skipBleed = false
) {
  if (!enemy || enemy.hp <= 0) return;
  if (enemy.launchTimer && enemy.launchTimer > 0 && (!sourceHero || sourceHero.id !== 'thiago')) {
    return;
  }

  // Passiva da Helena (Nv.5): +ATK por Distância — cresce linearmente até +15% / +30% / +45%
  let distanceAtkMult = 1.0;
  if (sourceHero && sourceHero.id === 'helena' && isHeroPassiveUnlocked(sourceHero)) {
    const pLvl = Math.max(1, Math.min(MAX_SKILL_LEVEL, sourceHero.passiveLevel || 1));
    const maxBonus = 0.15 * pLvl;
    const maxRefDist = Math.max(520, (ctx.canvasWidth || 1100) * 0.68);
    const dist = Math.hypot(enemy.x - sourceHero.x, enemy.y - sourceHero.y);
    const distRatio = Math.max(0, Math.min(1, dist / maxRefDist));
    distanceAtkMult = 1 + maxBonus * distRatio;
  }

  // Passiva do Claudim (Nv.5): Ginga Brutal (escala por nível)
  let claudimPassiveDouble = false;
  let claudimPassiveMult = 2.0;
  let claudimStealPct = 0.35;
  if (sourceHero && sourceHero.id === 'thiago' && isHeroPassiveUnlocked(sourceHero) && !skipBleed) {
    const pLvl = Math.max(1, Math.min(MAX_SKILL_LEVEL, sourceHero.passiveLevel || 1));
    const chance = pLvl === 1 ? 0.1 : pLvl === 2 ? 0.16 : 0.24;
    claudimPassiveMult = pLvl === 1 ? 2.0 : pLvl === 2 ? 2.3 : 2.7;
    claudimStealPct = pLvl === 1 ? 0.35 : pLvl === 2 ? 0.45 : 0.55;
    if (Math.random() < chance) {
      claudimPassiveDouble = true;
    }
  }

  const resFactor = Math.max(0, Math.min(0.8, 1 - (enemy.resistance || 0)));
  const critChance = sourceHero ? sourceHero.critChance || 0.15 : 0.15;
  const critDmgMult = sourceHero ? sourceHero.critDmg || 2.0 : 2.0;
  const isCrit = typeof forcedCrit === 'boolean' ? forcedCrit : Math.random() < critChance;
  const critMult = isCrit ? critDmgMult : 1.0;
  const passiveDoubleMult = claudimPassiveDouble ? claudimPassiveMult : 1.0;
  const finalDmg = Math.max(
    1,
    Math.round(rawDmg * distanceAtkMult * resFactor * critMult * passiveDoubleMult)
  );

  enemy.hp -= finalDmg;
  enemy.hitFlash = 0.12;

  if (claudimPassiveDouble && sourceHero && !sourceHero.dead) {
    const stolenHp = Math.max(2, Math.round(finalDmg * claudimStealPct));
    healHero(ctx, sourceHero, stolenHp, '#4ade80', true);
    addFloatingText(
      ctx,
      enemy.x,
      enemy.y - 58,
      `💥 ${claudimPassiveMult}x -${finalDmg}`,
      '#fb923c',
      { fontSize: 24, life: 1.35, vy: 22 }
    );
    if ((sourceHero.passiveLevel || 1) >= 3) {
      ctx.visualEffects.push({
        type: 'ring',
        x: enemy.x,
        y: enemy.y,
        radius: 12,
        maxRadius: 115,
        color: '#fb923c',
        life: 0.3,
        maxLife: 0.3,
      });
      for (const other of ctx.enemies) {
        if (other.hp > 0 && other.id !== enemy.id && Math.hypot(other.x - enemy.x, other.y - enemy.y) <= 115) {
          other.hp -= Math.max(1, Math.round(finalDmg * 0.6));
          other.hitFlash = 0.1;
          addFloatingText(ctx, other.x, other.y - 32, `-${Math.round(finalDmg * 0.6)}`, '#fdba74', {
            fontSize: 16,
            life: 0.75,
          });
          if (other.hp <= 0) {
            other.hp = 0;
            handleEnemyDefeated(ctx, other);
          }
        }
      }
    }
  } else if (!skipBleed) {
    const isClesia = sourceHero && sourceHero.id === 'clesia';
    const dmgText = isClesia ? `-${finalDmg} ❄️` : `-${finalDmg}`;
    const dmgColor = isCrit ? '#ff9e1b' : isClesia ? '#67e8f9' : color;
    addFloatingText(ctx, enemy.x, enemy.y - 36, dmgText, dmgColor, {
      fontSize: isCrit ? 34 : 20,
      life: isCrit ? 1.45 : 0.9,
      vy: isCrit ? 20 : 28,
      isCrit,
      critLabel: `CRÍTICO ${finalDmg}`,
    });
  } else {
    addFloatingText(ctx, enemy.x, enemy.y - 28, `-${finalDmg}`, '#fda4af', { fontSize: 15, life: 0.65 });
  }

  // Passiva da Bruna (Nv.5): roubo de vida + sangramento nos Nv.2/Nv.3
  if (sourceHero && !sourceHero.dead && sourceHero.id === 'bruna' && isHeroPassiveUnlocked(sourceHero)) {
    const pLvl = Math.max(1, Math.min(MAX_SKILL_LEVEL, sourceHero.passiveLevel || 1));
    const normLeech = pLvl === 1 ? 0.12 : pLvl === 2 ? 0.18 : 0.25;
    const frenzyLeech = pLvl === 1 ? 0.5 : pLvl === 2 ? 0.6 : 0.7;
    const leePct = sourceHero.frenzyActive ? frenzyLeech : normLeech;
    healHero(ctx, sourceHero, Math.max(1, finalDmg * leePct), '#4ade80');
    if (!skipBleed && pLvl >= 2 && enemy.hp > 0) {
      enemy.brunaBleed = {
        timer: pLvl >= 3 ? 3.0 : 2.0,
        tickTimer: 0.5,
        tickDmg: Math.max(2, Math.round(sourceHero.atk * (pLvl >= 3 ? 0.225 : 0.125))),
        sourceHeroId: sourceHero.id,
      };
    }
  }

  if (enemy.hp <= 0) {
    enemy.hp = 0;
    handleEnemyDefeated(ctx, enemy);

    const goldMult = 1 + Math.max(0, (ctx.state.castleGoldLevel || 1) - 1) * 0.12;
    const goldDropped = Math.max(6, Math.round(((enemy.goldReward || 10) + (enemy.maxHp || 40) * 0.14) * goldMult));
    const cw = ctx.canvasWidth || 1100;
    const ch = ctx.canvasHeight || 480;
    const minGY = ch * 0.56;
    const maxGY = Math.max(minGY + 18, ch - 24);
    const coinLandX = Math.max(105, Math.min(cw - 35, enemy.x + (Math.random() - 0.5) * 44));
    const coinLandY = Math.max(minGY, Math.min(maxGY, enemy.y + (Math.random() - 0.5) * 20));

    ctx.groundDrops.push({
      kind: 'gold',
      amount: goldDropped,
      x: enemy.x,
      y: enemy.y - 12,
      z: 18,
      startX: enemy.x,
      startY: enemy.y - 12,
      landX: coinLandX,
      landY: coinLandY,
      age: 0,
      bounceDuration: 0.42,
      phase: 'bounce',
      groundTimer: 2.2,
      seed: Math.random() * 10,
    });

    if (enemy.isBoss || Math.random() < 0.42) {
      const unlockedAlive = ctx.heroes.filter((h) => h.unlocked && !h.dead);
      const unlockedAll = ctx.heroes.filter((h) => h.unlocked);
      const lockedHeroes = ctx.heroes.filter((h) => !h.unlocked);
      const rarity = rollRarity(enemy.isBoss ? 2 : 0);
      const isGoodItem = rarity.id !== 'comum';

      let recipient: Hero;
      if (isGoodItem && lockedHeroes.length > 0 && Math.random() < 0.35) {
        recipient = lockedHeroes[Math.floor(Math.random() * lockedHeroes.length)];
      } else if (sourceHero && sourceHero.unlocked && Math.random() < 0.72) {
        recipient = sourceHero;
      } else {
        const pool = unlockedAlive.length ? unlockedAlive : unlockedAll;
        recipient = pool[Math.floor(Math.random() * pool.length)] || ctx.heroes[0];
      }

      const tpl = HERO_TEMPLATES.find((t) => t.id === recipient.id)!;
      const chosenSlot = SLOT_DEFS[Math.floor(Math.random() * SLOT_DEFS.length)].key;
      const item = createEquipmentItem(
        tpl,
        chosenSlot,
        rarity,
        Math.max(1, Math.floor((ctx.state.wave + 1) / 2)),
        ctx.state.nextItemId++
      );
      const itemLandX = Math.max(105, Math.min(cw - 35, enemy.x + (Math.random() - 0.5) * 52));
      const itemLandY = Math.max(minGY, Math.min(maxGY, enemy.y + (Math.random() - 0.5) * 22));

      ctx.groundDrops.push({
        kind: 'item',
        item,
        recipientId: recipient.id,
        x: enemy.x,
        y: enemy.y - 16,
        z: 24,
        startX: enemy.x,
        startY: enemy.y - 16,
        landX: itemLandX,
        landY: itemLandY,
        age: 0,
        bounceDuration: 0.48,
        phase: 'bounce',
        groundTimer: 2.2,
        seed: Math.random() * 10,
      });
      SoundEngine.drop();
      if (rarity.id === 'epico' || rarity.id === 'lendario' || rarity.id === 'supremo' || rarity.id === 'deus') {
        setArenaNotice(
          ctx,
          recipient.unlocked
            ? `✨ Drop ${rarity.name} para ${recipient.name}: ${item.name}!`
            : `✨ Drop ${rarity.name} guardado na mochila de ${recipient.name}!`,
          3.4
        );
      }
    }
  }
}

function damageCastle(ctx: GameEngineContext, amount: number) {
  if (ctx.state.gameOver) return;
  const defMitigation = Math.min(0.75, (ctx.state.castleDefense || 0) * 0.015);
  const dmg = Math.max(1, Math.round(amount * (1 - defMitigation)));
  ctx.state.castleHp = Math.max(0, ctx.state.castleHp - dmg);
  ctx.state.castleHitFlash = 0.25;
  SoundEngine.castleHit();
  addFloatingText(ctx, 72, (ctx.canvasHeight || 480) * 0.42, `-${dmg} Castelo`, '#f87171');

  if (ctx.state.castleHp <= 0) {
    ctx.state.gameOver = true;
    pushLog(ctx, 'O castelo caiu! Reorganize os heróis e tente novamente.');
  }
}

function findBestEnemyClusterCenter(ctx: GameEngineContext, excludeEnemyId: number | null = null, radius = 115) {
  const alive = ctx.enemies.filter((e) => e.hp > 0 && e.id !== excludeEnemyId);
  const cw = ctx.canvasWidth || 1100;
  const ch = ctx.canvasHeight || 480;
  const minX = 105;
  const maxX = Math.max(minX + 40, cw - 36);
  const minY = ch * 0.56;
  const maxY = Math.max(minY + 20, ch - 26);

  if (!alive.length) {
    return { x: Math.min(maxX, Math.max(minX, cw * 0.5)), y: getLaneY(ctx, 1), count: 0 };
  }

  let best = { x: alive[0].x, y: alive[0].y, count: 1 };
  let bestScore = -Infinity;
  for (const candidate of alive) {
    const group = alive.filter((o) => Math.hypot(o.x - candidate.x, o.y - candidate.y) <= radius);
    const avgX = group.reduce((a, b) => a + b.x, 0) / group.length;
    const avgY = group.reduce((a, b) => a + b.y, 0) / group.length;
    const score = group.length * 10000 - Math.hypot(avgX - candidate.x, avgY - candidate.y);
    if (score > bestScore) {
      bestScore = score;
      best = { x: avgX, y: avgY, count: group.length };
    }
  }
  return {
    x: Math.max(minX, Math.min(maxX, best.x)),
    y: Math.max(minY, Math.min(maxY, best.y)),
    count: best.count,
  };
}

function triggerHenriqueSkill(ctx: GameEngineContext, hero: Hero, which: 1 | 2) {
  const s1Lvl = Math.max(1, Math.min(MAX_SKILL_LEVEL, hero.skill1Level || 1));
  const s2Lvl = Math.max(1, Math.min(MAX_SKILL_LEVEL, hero.skill2Level || 1));
  if (which === 1) {
    hero.skill1Cd = getHeroSkillCooldown('henrique', 1, s1Lvl);
    hero.slamTimer = 0.45;
    SoundEngine.taunt();
    const tauntRad = s1Lvl === 1 ? 175 : s1Lvl === 2 ? 175 : 220;
    ctx.visualEffects.push({
      type: 'ring',
      x: hero.x,
      y: hero.y,
      radius: 16,
      maxRadius: tauntRad,
      color: '#fbbf24',
      life: 0.45,
      maxLife: 0.45,
    });
    for (const e of ctx.enemies) {
      if (e.hp > 0) {
        e.tauntedBy = hero.id;
        if (s1Lvl >= 2 && Math.hypot(e.x - hero.x, e.y - hero.y) <= tauntRad) {
          damageEnemy(ctx, e, hero.atk * (s1Lvl === 2 ? 1.5 : 2.6), hero, '#fbbf24', true);
          if (e.hp > 0) {
            if (s1Lvl === 2) {
              e.chillTimer = Math.max(e.chillTimer, 3.0);
              e.chillFactor = Math.min(e.chillFactor || 1, 0.65);
            } else {
              e.stunTimer = Math.max(e.stunTimer, 1.8);
            }
          }
        }
      }
    }
    if (s1Lvl >= 3) {
      healHero(ctx, hero, hero.maxHp * 0.15, '#4ade80', true);
    }
  } else {
    hero.skill2Cd = getHeroSkillCooldown('henrique', 2, s2Lvl);
    hero.invulnTimer = s2Lvl === 1 ? 5.0 : s2Lvl === 2 ? 6.5 : 8.0;
    hero.slamTimer = 0.5;
    SoundEngine.bulwark();
    const rad = s2Lvl >= 3 ? 210 : 120;
    ctx.visualEffects.push({ type: 'ring', x: hero.x, y: hero.y, radius: 14, maxRadius: rad, color: '#38bdf8', life: 0.5, maxLife: 0.5 });
    if (s2Lvl >= 2) {
      healHero(ctx, hero, hero.maxHp * (s2Lvl >= 3 ? 0.25 : 0.15), '#4ade80', true);
      for (const ally of ctx.heroes) {
        if (ally.unlocked && !ally.dead && ally.id !== hero.id && Math.hypot(ally.x - hero.x, ally.y - hero.y) <= 230) {
          healHero(ctx, ally, ally.maxHp * 0.1, '#4ade80', true);
        }
      }
    }
    if (s2Lvl >= 3) {
      for (const e of ctx.enemies) {
        if (e.hp > 0 && Math.hypot(e.x - hero.x, e.y - hero.y) <= 210) {
          damageEnemy(ctx, e, hero.atk * 2.4, hero, '#38bdf8', true);
          if (e.hp > 0) e.stunTimer = Math.max(e.stunTimer, 1.5);
        }
      }
    }
  }
}

function triggerBrunaSkill(ctx: GameEngineContext, hero: Hero, which: 1 | 2) {
  const s1Lvl = Math.max(1, Math.min(MAX_SKILL_LEVEL, hero.skill1Level || 1));
  const s2Lvl = Math.max(1, Math.min(MAX_SKILL_LEVEL, hero.skill2Level || 1));
  const alive = ctx.enemies.filter((e) => e.hp > 0);
  if (!alive.length) return;

  if (which === 1) {
    hero.skill1Cd = getHeroSkillCooldown('bruna', 1, s1Lvl);
    const farthest = [...alive].sort(
      (a, b) => Math.hypot(b.x - hero.x, b.y - hero.y) - Math.hypot(a.x - hero.x, a.y - hero.y)
    )[0];
    const cw = ctx.canvasWidth || 1100;
    const ch = ctx.canvasHeight || 480;
    const startX = hero.x + 18;
    const startY = hero.y - 24;
    const endX = Math.max(96, Math.min(cw - 24, farthest.x + 18));
    const endY = Math.max(ch * 0.54, Math.min(ch - 20, farthest.y - 12));
    const angle = Math.atan2(endY - startY, endX - startX);

    const hitEnemies = alive.filter((e) => {
      const vx = endX - startX;
      const vy = endY - startY;
      const segLenSq = Math.max(1, vx * vx + vy * vy);
      const t = Math.max(0, Math.min(1, ((e.x - startX) * vx + (e.y - startY) * vy) / segLenSq));
      const perp = Math.hypot(e.x - (startX + t * vx), e.y - (startY + t * vy));
      return perp <= 56 + 18 * (e.sizeScale || 1);
    });
    if (!hitEnemies.some((e) => e.id === farthest.id)) hitEnemies.push(farthest);
    const ordered = [...hitEnemies].sort((a, b) => Math.hypot(a.x - startX, a.y - startY) - Math.hypot(b.x - startX, b.y - startY));
    const lastHit = ordered[ordered.length - 1] || farthest;

    const wVis = getWeaponVisual(hero);
    const daggerColor =
      wVis.rarityId && wVis.rarityId !== 'comum' ? wVis.color : '#fb7185';
    const dmgMult = s1Lvl === 1 ? 2.1 : s1Lvl === 2 ? 3.0 : 4.2;
    const stunDur = s1Lvl === 1 ? 2.0 : s1Lvl === 2 ? 2.6 : 3.2;
    SoundEngine.stunArrow();
    ctx.projectiles.push({
      x: startX,
      y: startY,
      targetId: null,
      fallbackX: lastHit.x,
      fallbackY: Math.max(ch * 0.54, Math.min(ch - 20, lastHit.y - 12)),
      angle,
      speed: 920,
      dmg: hero.atk * dmgMult,
      sourceHeroId: hero.id,
      color: daggerColor,
      rarityId: wVis.rarityId,
      radius: 14,
      isGiantPiercingDagger: true,
      pierceHits: ordered.map((e) => ({ enemyId: e.id, hitX: e.x, hitY: e.y - 12, dmg: hero.atk * dmgMult, triggered: false })),
      lastHitEnemyId: lastHit.id,
      stunDuration: stunDur,
      teleportTargetId: lastHit.id,
    });
  } else {
    hero.skill2Cd = getHeroSkillCooldown('bruna', 2, s2Lvl);
    const cluster = findBestEnemyClusterCenter(ctx, null, 105);
    const dx = cluster.x - hero.x;
    const dy = cluster.y - hero.y;
    const len = Math.max(1, Math.hypot(dx, dy));
    hero.x += (dx / len) * Math.min(len, 110);
    hero.y += (dy / len) * Math.min(len, 110);
    hero.spinTimer = s2Lvl === 1 ? 3.0 : s2Lvl === 2 ? 3.5 : 4.0;
    hero.spinTickTimer = 0.0;
    SoundEngine.spin();
  }
}

function triggerClaudimSkill(ctx: GameEngineContext, hero: Hero, which: 1 | 2, kickedEnemy: Enemy | null) {
  const s1Lvl = Math.max(1, Math.min(MAX_SKILL_LEVEL, hero.skill1Level || 1));
  const s2Lvl = Math.max(1, Math.min(MAX_SKILL_LEVEL, hero.skill2Level || 1));
  if (which === 2) {
    hero.skill2Cd = getHeroSkillCooldown('thiago', 2, s2Lvl);
    hero.slamTimer = 0;
    hero.kickStyle = null;
    hero.jumpArc = 0;
    hero.flipAngle = 0;
    hero.invertProgress = 0;
    hero.claudimPose = 'run';
    const junin = ctx.heroes.find((h) => h.id === 'henrique' && h.unlocked && !h.dead) || hero;
    const cw = ctx.canvasWidth || 1100;
    const ch = ctx.canvasHeight || 480;
    const cluster = findBestEnemyClusterCenter(ctx, null, 155);
    hero.claudimCombo = {
      phase: 'run_to_shield',
      phaseTimer: 0.55,
      phaseDuration: 0.55,
      startX: hero.x,
      startY: hero.y,
      shieldX: Math.min(cw - 90, junin.x + 22),
      shieldY: junin.y,
      landingX: Math.max(110, Math.min(cw - 45, cluster.x)),
      landingY: Math.max(ch * 0.56, Math.min(ch - 26, cluster.y)),
      aoeRadius: s2Lvl === 1 ? 165 : s2Lvl === 2 ? 190 : 215,
      skillLevel: s2Lvl,
      advanceTickTimer: 0,
    };
    return;
  }

  hero.skill1Cd = getHeroSkillCooldown('thiago', 1, s1Lvl);
  const alive = ctx.enemies.filter((e) => e.hp > 0);
  const target =
    kickedEnemy && kickedEnemy.hp > 0
      ? kickedEnemy
      : [...alive].sort((a, b) => Math.hypot(a.x - hero.x, a.y - hero.y) - Math.hypot(b.x - hero.x, b.y - hero.y))[0];
  if (!target) return;

  SoundEngine.spin();
  const cluster = findBestEnemyClusterCenter(ctx, target.id, 130);
  damageEnemy(ctx, target, hero.atk * (s1Lvl === 1 ? 0.85 : s1Lvl === 2 ? 1.15 : 1.5), hero, '#fde047', true);
  target.hp = Math.max(1, target.hp);

  const highPeak = 285;
  const aoeRad = s1Lvl === 1 ? 145 : s1Lvl === 2 ? 170 : 205;
  const impactDmg = hero.atk * (s1Lvl === 1 ? 3.0 : s1Lvl === 2 ? 4.1 : 5.5);
  const stunDur = s1Lvl === 1 ? 2.0 : s1Lvl === 2 ? 2.6 : 3.4;

  target.launchStartX = target.x;
  target.launchStartY = target.y;
  target.launchTargetX = target.isBrute ? target.x : cluster.x;
  target.launchTargetY = target.isBrute ? target.y : cluster.y;
  target.launchDuration = 2.6;
  target.launchTimer = 2.6;
  target.launchPeakHeight = highPeak;
  target.launchStage = 'up_to_high';
  target.launchAoeRadius = aoeRad;
  target.launchDmg = impactDmg;
  target.launchStunDuration = stunDur;
  target.launchSourceHeroId = hero.id;
  target.stunTimer = Math.max(target.stunTimer || 0, 2.6);

  if (!target.isBrute) {
    ctx.visualEffects.push({
      type: 'corpseImpactZone',
      x: cluster.x,
      y: cluster.y,
      radius: aoeRad * 0.85,
      timer: 1.9,
      life: 2.5,
      maxLife: 2.5,
    });
  }

  hero.claudimAerialKick = {
    targetId: target.id,
    originX: hero.x,
    originY: hero.y,
    peakX: target.x,
    peakY: target.y,
    peakHeight: highPeak - 12,
    groupX: cluster.x,
    groupY: cluster.y,
    timer: 2.6,
    duration: 2.6,
    suspenseAnnounced: false,
    kickedDownDone: false,
    aoeRadius: aoeRad,
    impactDmg,
    stunDuration: stunDur,
  };
}

function triggerHelenaSkill(ctx: GameEngineContext, hero: Hero, which: 1 | 2) {
  const s1Lvl = Math.max(1, Math.min(MAX_SKILL_LEVEL, hero.skill1Level || 1));
  const s2Lvl = Math.max(1, Math.min(MAX_SKILL_LEVEL, hero.skill2Level || 1));
  hero.channelStartX = hero.x;
  hero.channelStartY = hero.y;
  if (which === 1) {
    hero.skill1Cd = getHeroSkillCooldown('helena', 1, s1Lvl);
    hero.channelType = 'rain';
    hero.channelTimer = s1Lvl === 3 ? 2.2 : 2.5;
    hero.rainArrowsRemaining = 20;
    hero.rainSpawnTimer = 0.02;
    hero.kneeling = true;
  } else {
    hero.skill2Cd = getHeroSkillCooldown('helena', 2, s2Lvl);
    hero.channelType = 'stun';
    hero.channelTimer = 2.2;
    hero.kneeling = true;
  }
}

function triggerClesiaSkill(ctx: GameEngineContext, hero: Hero, which: 1 | 2) {
  const s1Lvl = Math.max(1, Math.min(MAX_SKILL_LEVEL, hero.skill1Level || 1));
  const s2Lvl = Math.max(1, Math.min(MAX_SKILL_LEVEL, hero.skill2Level || 1));
  const pUnlocked = isHeroPassiveUnlocked(hero);
  const pLvl = Math.max(1, Math.min(MAX_SKILL_LEVEL, hero.passiveLevel || 1));

  if (which === 1) {
    hero.skill1Cd = getHeroSkillCooldown('clesia', 1, s1Lvl);
    hero.staffGestureTimer = 0.75;
    hero.staffGestureType = 'up';
    SoundEngine.frostWave();
    const alive = ctx.enemies.filter((e) => e.hp > 0);
    const anchor = alive.length
      ? alive.reduce((b, c) => (c.x < b.x ? c : b), alive[0])
      : { x: Math.min((ctx.canvasWidth || 1100) * 0.65, hero.x + 260), y: getLaneY(ctx, 1) };
    const iceRadius = s1Lvl === 1 ? 155 : s1Lvl === 2 ? 180 : 210;
    const blizzardDur = s1Lvl === 1 ? 3.0 : s1Lvl === 2 ? 4.0 : 5.0;
    const slowFactor = s1Lvl === 1 ? 0.5 : s1Lvl === 2 ? 0.4 : 0.32;
    const impactMult = s1Lvl === 1 ? 1.4 : s1Lvl === 2 ? 2.15 : 3.1;
    const dotPerSec = s1Lvl === 1 ? 0 : s1Lvl === 2 ? hero.atk * 0.35 : hero.atk * 0.6;
    const shardAngles = [-2.6, -1.9, -1.2, -0.5, 0.2, 0.9, 1.6, 2.3, 2.95];
    ctx.visualEffects.push({
      type: 'fallingMeteorRock',
      x: anchor.x,
      y: anchor.y,
      startX: Math.max(40, anchor.x - 150),
      startY: -48,
      targetX: anchor.x,
      targetY: anchor.y,
      radius: iceRadius,
      life: 0.42,
      maxLife: 0.42,
    });
    ctx.visualEffects.push({
      type: 'meteorStrike',
      x: anchor.x,
      y: anchor.y,
      radius: iceRadius,
      shards: shardAngles.map((ang, idx) => ({
        dx: Math.cos(ang) * (10 + (idx % 3) * 7),
        dy: Math.sin(ang) * (4 + (idx % 2) * 4),
        rot: ang + (idx % 2 === 0 ? 1 : -1) * 0.45,
        size: idx % 2 === 0 ? 0.85 : 0.65,
      })),
      smokes: Array.from({ length: 14 }, (_, idx) => ({
        angle: (idx / 14) * Math.PI * 2 + (idx % 2) * 0.18,
        distRatio: 0.25 + (idx % 4) * 0.2,
        radius: 13 + (idx % 3) * 5,
        speed: (idx % 2 === 0 ? 1 : -1) * (0.45 + (idx % 3) * 0.12),
        phase: idx * 0.7,
      })),
      delay: 0.42,
      blizzardDuration: blizzardDur,
      dotPerSec,
      dotTickTimer: 0.5,
      sourceHeroId: hero.id,
      slowFactor,
      shakeOnImpact: true,
      life: 0.42 + blizzardDur,
      maxLife: 0.42 + blizzardDur,
    });
    for (const e of alive) {
      if (Math.hypot((e.x - anchor.x) / (iceRadius * 0.88), (e.y - anchor.y) / (iceRadius * 0.42)) <= 1.12) {
        damageEnemy(ctx, e, hero.atk * impactMult, hero, '#67e8f9', true);
        if (e.hp > 0) {
          e.chillTimer = Math.max(e.chillTimer, 2.5);
          e.chillFactor = Math.min(e.chillFactor || 1, slowFactor);
          if (s1Lvl >= 3) {
            e.stunTimer = Math.max(e.stunTimer, 1.2);
          }
        }
      }
    }
  } else {
    const elisaWasFullHp = hero.hp >= hero.maxHp - 0.5;
    hero.skill2Cd = getHeroSkillCooldown('clesia', 2, s2Lvl);
    hero.staffGestureTimer = 0.85;
    hero.staffGestureType = 'up';

    const applyFaithBuff = (target: Hero) => {
      if (!pUnlocked || target.dead) return;
      target.faithTimer = pLvl === 1 ? 5.0 : pLvl === 2 ? 6.0 : 7.0;
      target.faithHotPct = pLvl === 1 ? 0.02 : pLvl === 2 ? 0.032 : 0.045;
      target.faithDrPct = pLvl === 1 ? 0.2 : pLvl === 2 ? 0.28 : 0.36;
    };

    const fallenList = ctx.heroes.filter((h) => h.unlocked && h.dead);
    const maxRevives = s2Lvl >= 3 ? 2 : 1;
    let didRevive = false;
    for (let r = 0; r < Math.min(maxRevives, fallenList.length); r++) {
      const fallen = fallenList[r];
      fallen.dead = false;
      computeHeroStats(fallen, ctx.state.castleAuraLevel);
      const reviveHpPct = s2Lvl === 1 ? 0.5 : s2Lvl === 2 ? 0.75 : 1.0;
      fallen.hp = Math.max(1, Math.round(fallen.maxHp * reviveHpPct));
      fallen.invulnTimer = s2Lvl >= 3 ? 9.0 : 8.0;
      fallen.x = Math.max(130, hero.x + 45 + r * 26);
      fallen.y = getLaneY(ctx, fallen.lane);
      applyFaithBuff(fallen);
      SoundEngine.revive();
      ctx.visualEffects.push({ type: 'ring', x: fallen.x, y: fallen.y, radius: 10, maxRadius: 85, color: '#4ade80', life: 0.55, maxLife: 0.55 });
      ctx.visualEffects.push({ type: 'healPlusAura', x: fallen.x, y: fallen.y - 16, life: 0.9, maxLife: 0.9 });
      didRevive = true;
    }

    if (!didRevive || s2Lvl >= 3) {
      SoundEngine.blessing();
      const baseHealMult = s2Lvl === 1 ? 1.6 : s2Lvl === 2 ? 2.4 : 3.4;
      const baseHeal = Math.max(15, Math.round(hero.atk * baseHealMult));
      for (const ally of ctx.heroes) {
        if (ally.unlocked && !ally.dead) {
          const injuredBonus = s2Lvl === 2 && ally.hp < ally.maxHp * 0.6 ? 1.25 : 1.0;
          healHero(ctx, ally, Math.round(baseHeal * injuredBonus), '#4ade80', true);
          applyFaithBuff(ally);
          ctx.visualEffects.push({ type: 'blessingBeam', x: ally.x, y: ally.y, color: '#4ade80', life: 1.35, maxLife: 1.35 });
          ctx.visualEffects.push({ type: 'healPlusAura', x: ally.x, y: ally.y - 14, life: 0.85, maxLife: 0.85 });
        }
      }
    }

    // Passiva Fé: Se Elisa estiver com HP cheio ao curar/ressuscitar, ganha +5/+7.5/+10 mana/s e reduz recargas em 3/4/5s
    if (pUnlocked && elisaWasFullHp) {
      hero.faithManaTimer = 5.0;
      hero.faithManaRate = pLvl === 1 ? 5.0 : pLvl === 2 ? 7.5 : 10.0;
      const cdReduce = pLvl === 1 ? 3.0 : pLvl === 2 ? 4.0 : 5.0;
      hero.skill1Cd = Math.max(0, (hero.skill1Cd || 0) - cdReduce);
      hero.skill2Cd = Math.max(0, (hero.skill2Cd || 0) - cdReduce);
      addFloatingText(ctx, hero.x, hero.y - 62, `✨ FÉ! +Mana & -${cdReduce}s`, '#a7f3d0', {
        fontSize: 13,
        life: 1.4,
      });
    }
  }
}

function fireBasicAttack(ctx: GameEngineContext, hero: Hero, targetEnemy: Enemy) {
  if (!targetEnemy || targetEnemy.hp <= 0) return;
  const distToTarget = Math.hypot(targetEnemy.x - hero.x, targetEnemy.y - hero.y);
  if (hero.attackRange <= 85 && distToTarget > hero.attackRange * 0.95) return;

  if (hero.id === 'bruna') {
    if (hero.spinTimer <= 0) {
      hero.mana = Math.min(hero.maxMana, hero.mana + 18);
    }
    hero.timeSinceLastHit = 0;
    hero.frenzyDecayDelay = 0;
    const pLvl = Math.max(1, Math.min(MAX_SKILL_LEVEL, hero.passiveLevel || 1));
    const maxBonusSpd = pLvl === 1 ? 4.0 : pLvl === 2 ? 5.0 : 6.0;
    const gainSpd = pLvl === 1 ? 0.2 : pLvl === 2 ? 0.32 : 0.45;
    const maxCap = pLvl === 1 ? 6.5 : pLvl === 2 ? 7.5 : 8.5;
    if (isHeroPassiveUnlocked(hero)) {
      hero.bonusAttackSpeed = Math.min(maxBonusSpd, (hero.bonusAttackSpeed || 0) + gainSpd);
    } else {
      hero.bonusAttackSpeed = 0;
    }
    const baseRate = hero.atkSpeedMult || 1.0;
    hero.attackRate = Math.min(maxCap, baseRate + hero.bonusAttackSpeed);
    hero.attackInterval = 1 / hero.attackRate;
    hero.stabAnimDuration = Math.max(0.055, Math.min(0.28, (hero.attackInterval * 0.78) / Math.pow(hero.attackRate, 0.25)));
    hero.stabAnimTimer = hero.stabAnimDuration;
    hero.stabHandIndex = hero.stabHandIndex === 0 ? 1 : 0;

    if (isHeroPassiveUnlocked(hero) && hero.bonusAttackSpeed >= maxBonusSpd && !hero.frenzyActive) {
      hero.frenzyActive = true;
      hero.frenzyTimer = 5.0;
      SoundEngine.taunt();
    }
  }

  if (hero.id === 'clesia') {
    hero.mana = Math.min(hero.maxMana, hero.mana + 10);
    hero.staffGestureTimer = 0.35;
    hero.staffGestureType = 'forward';
  }

  if (hero.id === 'helena' && !hero.channelType) {
    // Helena tem 70 de mana e ganha +10 por ataque básico (nunca durante habilidade ou chuva de flechas)
    hero.mana = Math.min(hero.maxMana, hero.mana + 10);
  }

  const wVis = getWeaponVisual(hero);

  if (hero.attackRange <= 85) {
    SoundEngine.hit();
    if (hero.id === 'henrique') {
      hero.slamTimer = 0.24;
      hero.basicStrikeTimer = 0.22;
      hero.mana = Math.min(hero.maxMana, hero.mana + 20);
    }
    if (hero.id === 'thiago') {
      hero.slamTimer = 0.42;
      hero.kickStyle = hero.kickStyle === 'back_right' ? 'front_left' : 'back_right';
      if (!hero.claudimCombo && !hero.claudimAerialKick) {
        hero.mana = Math.min(hero.maxMana, hero.mana + 20);
      }
    }
    const slashColor =
      wVis.rarityId && wVis.rarityId !== 'comum'
        ? wVis.color
        : hero.id === 'bruna'
          ? '#fb7185'
          : hero.id === 'thiago'
            ? '#fde047'
            : '#fbbf24';
    damageEnemy(ctx, targetEnemy, hero.atk, hero, '#f8fafc', false);
    ctx.visualEffects.push({
      type: 'slash',
      x: targetEnemy.x,
      y: targetEnemy.y,
      color: slashColor,
      life: 0.2,
      maxLife: 0.2,
    });
  } else if (hero.id === 'helena') {
    SoundEngine.arrow();
    const bowWorldX = hero.x + 20;
    const bowWorldY = hero.y - 40;
    const angle = Math.atan2(targetEnemy.y - 14 - bowWorldY, targetEnemy.x - bowWorldX);
    hero.aimAngle = angle;

    // A cor da flecha NÃO muda com a raridade do arco; somente flechas críticas saem vermelhas
    const isCrit = Math.random() < (hero.critChance || 0.15);
    const arrowColor = isCrit ? '#ef4444' : '#bef264';

    ctx.projectiles.push({
      x: bowWorldX + Math.cos(angle) * 20,
      y: bowWorldY + Math.sin(angle) * 20,
      targetId: targetEnemy.id,
      fallbackX: targetEnemy.x,
      fallbackY: targetEnemy.y - 14,
      angle,
      speed: 640,
      dmg: hero.atk,
      sourceHeroId: hero.id,
      color: arrowColor,
      radius: 5,
      isCritArrow: isCrit,
      predeterminedCrit: isCrit,
    });
  } else {
    SoundEngine.arrow();
    const boltColor =
      wVis.isStarter
        ? '#e2e8f0'
        : wVis.rarityId === 'comum'
          ? '#6ee7b7'
          : wVis.color;
    ctx.projectiles.push({
      x: hero.x + 14,
      y: hero.y - 24,
      targetId: targetEnemy.id,
      fallbackX: targetEnemy.x,
      fallbackY: targetEnemy.y - 12,
      speed: 520,
      dmg: hero.atk,
      sourceHeroId: hero.id,
      color: boltColor,
      rarityId: wVis.rarityId,
      radius: wVis.rarityId === 'deus' ? 5.2 : wVis.rarityId === 'supremo' ? 4.8 : 4,
    });
  }
}

function updateClaudimCombo(ctx: GameEngineContext, hero: Hero, dt: number): boolean {
  const combo = hero.claudimCombo;
  if (!combo) return false;
  hero.slamTimer = 0;
  combo.phaseTimer = Math.max(0, combo.phaseTimer - dt);
  const dur = Math.max(0.04, combo.phaseDuration || 0.3);
  const prog = 1 - combo.phaseTimer / dur;

  if (combo.phase === 'run_to_shield') {
    const junin = ctx.heroes.find((h) => h.id === 'henrique' && h.unlocked && !h.dead);
    const destX = junin ? Math.min((ctx.canvasWidth || 1100) - 90, junin.x + 12) : combo.shieldX;
    const destY = junin ? junin.y : combo.shieldY;
    hero.x = combo.startX + (destX - combo.startX) * prog;
    hero.y = combo.startY + (destY - combo.startY) * prog;
    hero.jumpArc = Math.abs(Math.sin(prog * Math.PI * 2.5)) * 7;
    hero.flipAngle = 0;
    hero.invertProgress = 0;
    hero.claudimPose = 'run';
    if (combo.phaseTimer <= 0) {
      if (junin) {
        const bobJ = Math.sin(junin.animPhase) * 2.5;
        combo.shieldX = junin.x + 28;
        combo.shieldY = junin.y - 48 + bobJ;
        hero.x = combo.shieldX;
        hero.y = combo.shieldY;
        hero.jumpArc = 0;
        hero.flipAngle = 0;
        hero.claudimPose = 'shield';
        combo.phase = 'stand_on_shield';
        combo.phaseDuration = 0.65;
        combo.phaseTimer = 0.65;
        SoundEngine.spin();
        ctx.visualEffects.push({ type: 'ring', x: hero.x, y: hero.y, radius: 8, maxRadius: 46, color: '#38bdf8', life: 0.35, maxLife: 0.35 });
      } else {
        combo.phase = 'parkour_flip';
        combo.phaseDuration = 0.82;
        combo.phaseTimer = 0.82;
        combo.startX = hero.x;
        combo.startY = hero.y;
        hero.claudimPose = 'flip';
      }
    }
    return true;
  }

  if (combo.phase === 'stand_on_shield') {
    const junin = ctx.heroes.find((h) => h.id === 'henrique' && h.unlocked);
    if (junin) {
      const bobJ = Math.sin(junin.animPhase) * 2.5;
      hero.x = junin.x + 28;
      hero.y = junin.y - 48 + bobJ;
    }
    hero.jumpArc = 0;
    hero.flipAngle = 0;
    hero.claudimPose = 'shield';
    if (combo.phaseTimer <= 0) {
      combo.phase = 'parkour_flip';
      combo.phaseDuration = 0.84;
      combo.phaseTimer = 0.84;
      combo.startX = hero.x;
      combo.startY = hero.y;
      hero.claudimPose = 'flip';
      SoundEngine.spin();
    }
    return true;
  }

  if (combo.phase === 'parkour_flip') {
    hero.x = combo.startX + (combo.landingX - combo.startX) * prog;
    hero.y = combo.startY + (combo.landingY - combo.startY) * prog;
    const startLift = Math.max(0, combo.startY - hero.y);
    const slowDropProg = prog < 0.55 ? prog / 0.55 : 0.55 + Math.pow((prog - 0.55) / 0.45, 1.55) * 0.45;
    hero.jumpArc = startLift * (1 - slowDropProg * 0.85) + Math.sin(slowDropProg * Math.PI) * 90;
    hero.flipAngle = slowDropProg * Math.PI * 2;
    hero.claudimPose = 'flip';
    if (combo.phaseTimer <= 0) {
      const s2Lvl = combo.skillLevel || 1;
      hero.x = combo.landingX;
      hero.y = combo.landingY;
      hero.jumpArc = 0;
      hero.flipAngle = 0;
      hero.invertProgress = 0;
      hero.claudimPose = 'parkour_land';
      SoundEngine.hit();
      ctx.screenShakeTimer = Math.max(ctx.screenShakeTimer, 0.34);
      ctx.screenShakeIntensity = Math.max(ctx.screenShakeIntensity, 7.5);
      ctx.visualEffects.push({ type: 'ring', x: hero.x, y: hero.y, radius: 14, maxRadius: combo.aoeRadius * 1.1, color: '#fde047', life: 0.5, maxLife: 0.5 });
      const landMult = s2Lvl === 1 ? 2.0 : s2Lvl === 2 ? 2.85 : 3.8;
      const landStun = s2Lvl === 1 ? 0 : s2Lvl === 2 ? 1.2 : 2.0;
      for (const e of ctx.enemies) {
        if (e.hp > 0 && Math.hypot(e.x - hero.x, e.y - hero.y) <= combo.aoeRadius + 24) {
          damageEnemy(ctx, e, hero.atk * landMult, hero, '#fde047', true);
          if (landStun > 0 && e.hp > 0) e.stunTimer = Math.max(e.stunTimer, landStun);
        }
      }
      combo.phase = 'impact_pause';
      combo.phaseDuration = 0.55;
      combo.phaseTimer = 0.55;
    }
    return true;
  }

  if (combo.phase === 'impact_pause') {
    hero.x = combo.landingX;
    hero.y = combo.landingY;
    hero.jumpArc = 0;
    hero.flipAngle = 0;
    hero.invertProgress = 0;
    hero.claudimPose = 'parkour_land';
    if (combo.phaseTimer <= 0) {
      combo.phase = 'handstand_open_spin';
      combo.phaseDuration = 1.15;
      combo.phaseTimer = 1.15;
      hero.invertProgress = 0;
      hero.claudimPose = 'handstand_spin';
      SoundEngine.spin();
      ctx.visualEffects.push({ type: 'ring', x: hero.x, y: hero.y, radius: 16, maxRadius: combo.aoeRadius * 1.12, color: '#fb923c', life: 0.4, maxLife: 0.4 });
    }
    return true;
  }

  if (combo.phase === 'handstand_open_spin') {
    hero.jumpArc = 0;
    hero.flipAngle = 0;
    const liftProgRaw = Math.min(1, prog / 0.65);
    hero.invertProgress = liftProgRaw * liftProgRaw * (3 - 2 * liftProgRaw);
    hero.claudimPose = 'handstand_spin';
    if (combo.phaseTimer <= 0) {
      const s2Lvl = combo.skillLevel || 1;
      hero.invertProgress = 1;
      hero.claudimPose = 'leg_sweep_advance';
      combo.phase = 'leg_sweep_advance';
      const spinTotalDur = s2Lvl === 1 ? 2.0 : s2Lvl === 2 ? 2.25 : 2.5;
      combo.phaseDuration = spinTotalDur;
      combo.phaseTimer = spinTotalDur;
      combo.advanceTickTimer = 0;
      combo.spinHitsDone = 0;
      combo.maxSpinHits = s2Lvl === 1 ? 4 : s2Lvl === 2 ? 5 : 6;
    }
    return true;
  }

  if (combo.phase === 'leg_sweep_advance') {
    const s2Lvl = combo.skillLevel || 1;
    const cw = ctx.canvasWidth || 1100;
    const ch = ctx.canvasHeight || 480;
    const cluster = findBestEnemyClusterCenter(ctx, null, 155);
    const goalX = Math.max(96, Math.min(cw - 45, cluster.x));
    const goalY = Math.max(ch * 0.56, Math.min(ch - 26, cluster.y));
    const dx = goalX - hero.x;
    const dy = goalY - hero.y;
    const dist = Math.hypot(dx, dy);
    if (dist > 1.5) {
      const step = Math.min(dist, 92 * dt);
      hero.x = Math.max(96, Math.min(cw - 45, hero.x + (dx / dist) * step));
      hero.y = Math.max(ch * 0.56, Math.min(ch - 26, hero.y + (dy / dist) * step));
    }
    hero.jumpArc = 0;
    hero.flipAngle = 0;
    hero.invertProgress = 1;
    hero.claudimPose = 'leg_sweep_advance';
    combo.advanceTickTimer -= dt;
    const maxHits = combo.maxSpinHits || 4;
    const hitInterval = (combo.phaseDuration || 2.0) / maxHits;
    const spinRadius = s2Lvl === 1 ? 152 : s2Lvl === 2 ? 180 : 210;
    const spinDmgMult = s2Lvl === 1 ? 1.0 : s2Lvl === 2 ? 1.45 : 1.95;
    if (combo.advanceTickTimer <= 0 && (combo.spinHitsDone || 0) < maxHits) {
      combo.advanceTickTimer = hitInterval;
      combo.spinHitsDone = (combo.spinHitsDone || 0) + 1;
      SoundEngine.spin();
      ctx.visualEffects.push({ type: 'ring', x: hero.x, y: hero.y, radius: 16, maxRadius: spinRadius, color: '#fde047', life: 0.28, maxLife: 0.28 });
      for (const e of ctx.enemies) {
        if (e.hp > 0 && Math.hypot(e.x - hero.x, e.y - hero.y) <= spinRadius) {
          damageEnemy(ctx, e, hero.atk * spinDmgMult, hero, '#fde047', true);
        }
      }
    }
    if ((combo.spinHitsDone || 0) >= maxHits || combo.phaseTimer <= 0) {
      hero.jumpArc = 0;
      hero.flipAngle = 0;
      hero.invertProgress = 0;
      hero.claudimPose = null;
      hero.claudimCombo = null;
    }
    return true;
  }

  hero.jumpArc = 0;
  hero.flipAngle = 0;
  hero.claudimCombo = null;
  hero.claudimPose = null;
  return false;
}

function updateClaudimAerialKick(ctx: GameEngineContext, hero: Hero, dt: number): boolean {
  const act = hero.claudimAerialKick;
  if (!act) return false;
  act.timer = Math.max(0, act.timer - dt);
  const prog = 1 - act.timer / Math.max(0.1, act.duration || 2.4);
  const target = ctx.enemies.find((e) => e.id === act.targetId && e.hp > 0);
  if (target) {
    act.peakX = target.x;
    act.peakY = target.y;
  }

  if (prog < 0.4) {
    const p = prog / 0.4;
    hero.x = act.originX + (act.peakX - 18 - act.originX) * p;
    hero.y = act.originY + (act.peakY - act.originY) * p;
    hero.jumpArc = act.peakHeight * p;
    hero.claudimPose = 'flying_kick';
  } else if (prog < 0.65) {
    hero.x = act.peakX - 14;
    hero.y = act.peakY;
    hero.jumpArc = act.peakHeight;
    hero.claudimPose = 'flying_kick';
  } else {
    const flipProg = Math.min(1, (prog - 0.65) / 0.35);
    if (!act.kickedDownDone) {
      act.kickedDownDone = true;
      SoundEngine.spin();
      SoundEngine.hit();
      if (target) {
        target.hp = Math.max(1, target.hp);
        target.corpseFlyingToGroup = true;
        target.launchStartX = target.x;
        target.launchStartY = target.y;
        target.launchTargetX = act.groupX;
        target.launchTargetY = act.groupY;
        target.launchDuration = 0.28;
        target.launchTimer = 0.28;
        target.launchPeakHeight = Math.max(hero.jumpArc || 120, 95);
        target.launchStage = 'dive_to_group';
        target.launchDmg = act.impactDmg || hero.atk * 2.8;
        target.launchAoeRadius = act.aoeRadius || 115;
        target.launchStunDuration = act.stunDuration || 2.0;
        target.launchSourceHeroId = hero.id;
      }
    }
    hero.x = hero.x + (act.originX - hero.x) * Math.min(1, dt * 12);
    hero.y = hero.y + (act.originY - hero.y) * Math.min(1, dt * 12);
    hero.jumpArc = act.peakHeight * (1 - flipProg);
    hero.flipAngle = flipProg * Math.PI * 2;
    hero.claudimPose = 'flip';
  }

  if (act.timer <= 0) {
    hero.x = act.originX;
    hero.y = act.originY;
    hero.jumpArc = 0;
    hero.flipAngle = 0;
    hero.claudimPose = null;
    hero.claudimAerialKick = null;
  }
  return true;
}

export function updateSimulation(ctx: GameEngineContext, dt: number) {
  if (ctx.state.notice) {
    if ((ctx.state.noticeTimer || 0) > 0) {
      ctx.state.noticeTimer = Math.max(0, ctx.state.noticeTimer - dt);
      if (ctx.state.noticeTimer <= 0) ctx.state.notice = '';
    }
  }
  if (ctx.state.phase !== 'PLAYING' || ctx.state.paused || ctx.state.gameOver) return;

  ctx.state.time += dt;
  ctx.state.waveTimer += dt;
  if (ctx.state.waveTimer >= 12) {
    ctx.state.waveTimer -= 12;
    ctx.state.wave += 1;
    pushLog(ctx, `Onda ${ctx.state.wave} começou!`);
  }

  const regenPerSec = 10 + Math.max(0, (ctx.state.castleRegenLevel || 1) - 1) * 10;
  if (ctx.state.castleHp < ctx.state.castleMaxHp) {
    ctx.state.castleRegenAcc += regenPerSec * dt;
    if (ctx.state.castleRegenAcc >= 1) {
      const gain = Math.floor(ctx.state.castleRegenAcc);
      ctx.state.castleRegenAcc -= gain;
      ctx.state.castleHp = Math.min(ctx.state.castleMaxHp, ctx.state.castleHp + gain);
      ctx.state.castleHealFlash = 0.2;
    }
  }

  ctx.state.castleHitFlash = Math.max(0, ctx.state.castleHitFlash - dt);
  ctx.state.castleHealFlash = Math.max(0, ctx.state.castleHealFlash - dt);

  // Torre Balista do Castelo (dispara automaticamente contra inimigos próximos)
  if ((ctx.state.castleTurretLevel || 0) >= 1) {
    ctx.state.castleTurretTimer -= dt;
    const tLvl = ctx.state.castleTurretLevel;
    const maxRange = 520 + tLvl * 35;
    if (ctx.state.castleTurretTimer <= 0) {
      const turretTarget = ctx.enemies
        .filter((e) => e.hp > 0 && (!e.launchTimer || e.launchTimer <= 0) && e.x <= maxRange)
        .sort((a, b) => a.x - b.x)[0];
      if (turretTarget) {
        ctx.state.castleTurretTimer = Math.max(0.55, 1.85 - (tLvl - 1) * 0.14);
        const startX = 94;
        const startY = Math.max(58, (ctx.canvasHeight || 480) * 0.3);
        const boltAngle = Math.atan2(turretTarget.y - 14 - startY, turretTarget.x - startX);
        const boltDmg = Math.round(28 * Math.pow(1.25, tLvl - 1) + (ctx.state.castleLevel || 1) * 5);
        SoundEngine.arrow();
        ctx.projectiles.push({
          x: startX,
          y: startY,
          targetId: turretTarget.id,
          fallbackX: turretTarget.x,
          fallbackY: turretTarget.y - 14,
          angle: boltAngle,
          speed: 740,
          dmg: boltDmg,
          sourceHeroId: null,
          color: '#38bdf8',
          radius: 6,
          isCastleBolt: true,
        });
      }
    }
  }

  ctx.state.spawnTimer -= dt;
  const spawnInterval = Math.max(1.15, 2.6 - (ctx.state.wave - 1) * 0.08);
  if (ctx.state.spawnTimer <= 0 && ctx.enemies.filter((e) => e.hp > 0).length < 6 + Math.min(4, Math.floor(ctx.state.wave / 2))) {
    ctx.state.spawnTimer = spawnInterval;
    spawnWaveEnemy(ctx);
  }

  const cw = ctx.canvasWidth || 1100;
  const ch = ctx.canvasHeight || 480;

  for (const hero of ctx.heroes) {
    if (!hero.unlocked) continue;
    hero.animPhase += dt * 7;
    hero.hitFlash = Math.max(0, hero.hitFlash - dt);
    hero.invulnTimer = Math.max(0, (hero.invulnTimer || 0) - dt);
    hero.slamTimer = Math.max(0, hero.slamTimer - dt);
    hero.basicStrikeTimer = Math.max(0, (hero.basicStrikeTimer || 0) - dt);
    hero.staffGestureTimer = Math.max(0, hero.staffGestureTimer - dt);
    hero.stabAnimTimer = Math.max(0, (hero.stabAnimTimer || 0) - dt);

    const cdMult = hero.invulnTimer > 0 ? 1.35 : 1.0;
    hero.skill1Cd = Math.max(0, (hero.skill1Cd || 0) - dt * cdMult);
    hero.skill2Cd = Math.max(0, (hero.skill2Cd || 0) - dt * cdMult);

    if (hero.dead) continue;

    // Passiva do Junim (Nv.5): recupera 1% / 2% / 3.2% do HP máximo por segundo
    if (hero.id === 'henrique' && isHeroPassiveUnlocked(hero)) {
      const pLvl = Math.max(1, Math.min(MAX_SKILL_LEVEL, hero.passiveLevel || 1));
      const regenPct = pLvl === 1 ? 0.01 : pLvl === 2 ? 0.02 : 0.032;
      const regenPerSec = getHeroRegenPerSec(hero);
      hero.hpRegenPerSec = regenPerSec;
      if (hero.hp < hero.maxHp) {
        hero.hp = Math.min(hero.maxHp, hero.hp + hero.maxHp * regenPct * dt);
      }
    } else {
      hero.hpRegenPerSec = 0;
    }

    // Passiva Fé (Elisa): cura contínua de 2% / 3.2% / 4.5% HP máx por segundo nos aliados
    if (hero.faithTimer > 0) {
      hero.faithTimer = Math.max(0, hero.faithTimer - dt);
      if (hero.faithHotPct > 0 && hero.hp < hero.maxHp) {
        hero.hp = Math.min(hero.maxHp, hero.hp + hero.maxHp * hero.faithHotPct * dt);
      }
      if (hero.faithTimer <= 0) {
        hero.faithHotPct = 0;
        hero.faithDrPct = 0;
      }
    }

    if (hero.id === 'thiago' && hero.claudimAerialKick) {
      updateClaudimAerialKick(ctx, hero, dt);
      continue;
    }
    if (hero.id === 'thiago' && hero.claudimCombo) {
      updateClaudimCombo(ctx, hero, dt);
      continue;
    }

    // Mana ganha ao atacar; Elisa possui fluxo base (2.5/s) + bônus de Fé quando cura com HP cheio
    if (hero.id === 'clesia') {
      if (hero.faithManaTimer > 0) {
        hero.faithManaTimer = Math.max(0, hero.faithManaTimer - dt);
      }
      const faithMana = hero.faithManaTimer > 0 ? hero.faithManaRate || 5.0 : 0;
      hero.mana = Math.min(hero.maxMana, hero.mana + (2.5 + faithMana) * dt);
    }

    // Passiva da Bruna (Nv.5)
    if (hero.id === 'bruna') {
      const baseRate = hero.atkSpeedMult || 1.0;
      const pLvl = Math.max(1, Math.min(MAX_SKILL_LEVEL, hero.passiveLevel || 1));
      const maxBonusSpd = pLvl === 1 ? 4.0 : pLvl === 2 ? 5.0 : 6.0;
      const maxCap = pLvl === 1 ? 6.5 : pLvl === 2 ? 7.5 : 8.5;
      if (!isHeroPassiveUnlocked(hero)) {
        hero.bonusAttackSpeed = 0;
        hero.frenzyActive = false;
        hero.attackRate = baseRate;
        hero.attackInterval = 1 / baseRate;
      } else {
        hero.timeSinceLastHit += dt;
        if (hero.timeSinceLastHit >= 3.0) {
          hero.bonusAttackSpeed = Math.max(0, hero.bonusAttackSpeed - 0.85 * dt);
          hero.attackRate = Math.min(maxCap, baseRate + hero.bonusAttackSpeed);
          hero.attackInterval = 1 / hero.attackRate;
          if (hero.bonusAttackSpeed < maxBonusSpd) hero.frenzyActive = false;
        }
        if (hero.frenzyActive) {
          hero.frenzyTimer = Math.max(0, hero.frenzyTimer - dt);
        }
      }

      if (hero.spinTimer > 0) {
        const s2Lvl = Math.max(1, Math.min(MAX_SKILL_LEVEL, hero.skill2Level || 1));
        hero.spinTimer = Math.max(0, hero.spinTimer - dt);
        hero.spinTickTimer -= dt;
        const tickGap = s2Lvl === 1 ? 0.5 : s2Lvl === 2 ? 0.45 : 0.4;
        const spinRadius = s2Lvl === 1 ? 104 : s2Lvl === 2 ? 128 : 150;
        const spinDmgMult = s2Lvl === 1 ? 2.0 : s2Lvl === 2 ? 2.75 : 3.6;
        if (hero.spinTickTimer <= 0) {
          hero.spinTickTimer = tickGap;
          SoundEngine.spin();
          ctx.visualEffects.push({ type: 'ring', x: hero.x, y: hero.y, radius: 14, maxRadius: spinRadius - 8, color: '#fb7185', life: 0.25, maxLife: 0.25 });
          for (const e of ctx.enemies) {
            if (e.hp > 0) {
              const d = Math.hypot(e.x - hero.x, e.y - hero.y);
              if (s2Lvl >= 3 && d > 36 && d <= 200) {
                e.x += ((hero.x - e.x) / d) * 32;
                e.y += ((hero.y - e.y) / d) * 18;
              }
              if (d <= spinRadius) {
                damageEnemy(ctx, e, hero.atk * spinDmgMult, hero, '#fb7185', true);
              }
            }
          }
        }
      }
    }

    // Canalização da Helena (não ganha mana enquanto conjura habilidade ou chuva de flechas)
    if (hero.id === 'helena' && hero.channelType) {
      hero.mana = 0;
      hero.kneeling = true;
      hero.channelTimer -= dt;
      if (hero.channelType === 'rain') {
        const s1Lvl = Math.max(1, Math.min(MAX_SKILL_LEVEL, hero.skill1Level || 1));
        hero.rainSpawnTimer -= dt;
        if (hero.rainSpawnTimer <= 0 && hero.rainArrowsRemaining > 0) {
          hero.rainArrowsRemaining -= 1;
          hero.rainSpawnTimer = Math.max(0.04, Math.min(0.11, hero.channelTimer / Math.max(1, hero.rainArrowsRemaining + 1)));
          const alive = ctx.enemies.filter((e) => e.hp > 0);
          if (alive.length > 0 || s1Lvl === 3) {
            const target = alive.length > 0 ? alive[hero.rainArrowsRemaining % alive.length] : null;
            const landX = target
              ? target.x + (Math.random() - 0.5) * 20
              : Math.min(cw - 45, hero.x + 220 + Math.random() * 260);
            const landY = target ? target.y + (Math.random() - 0.5) * 10 : getLaneY(ctx, 1);
            const rainDmg = hero.atk * (s1Lvl === 1 ? 1.9 : s1Lvl === 2 ? 2.2 : 2.5);
            const rainRad = s1Lvl === 1 ? 68 : s1Lvl === 2 ? 76 : 82;
            const isCrit = Math.random() < (hero.critChance || 0.15);
            const rainColor = isCrit ? '#ef4444' : '#a3e635';
            SoundEngine.arrow();
            ctx.projectiles.push({
              x: hero.x + 12,
              y: hero.y - 54,
              targetId: null,
              fallbackX: landX,
              fallbackY: landY,
              speed: s1Lvl === 3 ? 920 : 780,
              dmg: rainDmg,
              sourceHeroId: hero.id,
              color: rainColor,
              radius: 5,
              isRainArrow: true,
              rainLevel: s1Lvl,
              isCritArrow: isCrit,
              predeterminedCrit: isCrit,
              aoeRadius: rainRad,
              phase: 'ascend',
              angle: -Math.PI * 0.45,
            });
          }
        }
        if (hero.channelTimer <= 0 || hero.rainArrowsRemaining <= 0) {
          hero.channelType = null;
          hero.kneeling = false;
        }
      } else if (hero.channelType === 'stun') {
        if (hero.channelTimer <= 0) {
          hero.channelType = null;
          hero.kneeling = false;
          SoundEngine.stunArrow();
          const s2Lvl = Math.max(1, Math.min(MAX_SKILL_LEVEL, hero.skill2Level || 1));
          const stunRad = s2Lvl === 1 ? 135 : s2Lvl === 2 ? 165 : 200;
          const stunMult = s2Lvl === 1 ? 1.65 : s2Lvl === 2 ? 2.45 : 3.4;
          const stunDur = s2Lvl === 1 ? 3.0 : s2Lvl === 2 ? 4.0 : 5.0;
          const cluster = findBestEnemyClusterCenter(ctx, null, stunRad);
          const isCrit = Math.random() < (hero.critChance || 0.15);
          ctx.projectiles.push({
            x: hero.x + 12,
            y: hero.y - 54,
            targetId: null,
            fallbackX: cluster.x,
            fallbackY: cluster.y,
            speed: 780,
            dmg: hero.atk * stunMult,
            sourceHeroId: hero.id,
            color: isCrit ? '#ef4444' : '#facc15',
            radius: 12,
            isGiantStunArrow: true,
            isCritArrow: isCrit,
            predeterminedCrit: isCrit,
            aoeRadius: stunRad,
            stunDuration: stunDur,
            phase: 'ascend',
            giantScale: 1.8,
          });
        }
      }
      continue;
    } else if (hero.id === 'helena') {
      hero.kneeling = false;
    }

    // Disparo automático das habilidades quando a mana está cheia, desbloqueadas e fora de recarga
    const hasAliveEnemies = ctx.enemies.some((e) => e.hp > 0);
    const hasFullMana = hero.mana >= hero.maxMana;
    const s1Ready = hasFullMana && isHeroSkillUnlocked(hero, 1) && hero.skill1Cd <= 0 && hasAliveEnemies;
    const s2Ready =
      hasFullMana &&
      isHeroSkillUnlocked(hero, 2) &&
      hero.skill2Cd <= 0 &&
      (hasAliveEnemies || (hero.id === 'clesia' && ctx.heroes.some((a) => a.unlocked && (a.dead || a.hp < a.maxHp))));

    if (s1Ready || s2Ready) {
      let chosenSkill: 1 | 2 | null = null;
      if (s1Ready && s2Ready) {
        if (hero.id === 'helena') {
          chosenSkill = hero.nextHelenaSkill === 'stun' ? 2 : 1;
          hero.nextHelenaSkill = chosenSkill === 1 ? 'stun' : 'rain';
        } else if (hero.id === 'henrique') {
          chosenSkill = hero.nextHenriqueSkill === 'bulwark' ? 2 : 1;
          hero.nextHenriqueSkill = chosenSkill === 1 ? 'bulwark' : 'taunt';
        } else if (hero.id === 'bruna') {
          chosenSkill = hero.nextManaSkill === 'arm_spin' ? 2 : 1;
          hero.nextManaSkill = chosenSkill === 1 ? 'arm_spin' : 'dagger_aoe';
        } else if (hero.id === 'thiago') {
          chosenSkill = hero.nextClaudimSkill === 'shield_parkour_spin' ? 2 : 1;
          hero.nextClaudimSkill = chosenSkill === 1 ? 'shield_parkour_spin' : 'kick_launch';
        } else {
          chosenSkill = hero.nextCastIsMeteor ? 1 : 2;
          hero.nextCastIsMeteor = !hero.nextCastIsMeteor;
        }
      } else {
        chosenSkill = s1Ready ? 1 : 2;
      }

      if (chosenSkill === 1) {
        if (hero.id === 'henrique') {
          hero.mana = 0;
          triggerHenriqueSkill(ctx, hero, 1);
        } else if (hero.id === 'bruna' && hero.spinTimer <= 0) {
          hero.mana = 0;
          triggerBrunaSkill(ctx, hero, 1);
        } else if (hero.id === 'thiago') {
          hero.mana = 0;
          triggerClaudimSkill(ctx, hero, 1, null);
        } else if (hero.id === 'helena') {
          hero.mana = 0;
          triggerHelenaSkill(ctx, hero, 1);
        } else if (hero.id === 'clesia') {
          hero.mana = 0;
          triggerClesiaSkill(ctx, hero, 1);
        }
      } else if (chosenSkill === 2) {
        if (hero.id === 'henrique') {
          hero.mana = 0;
          triggerHenriqueSkill(ctx, hero, 2);
        } else if (hero.id === 'bruna' && hero.spinTimer <= 0) {
          hero.mana = 0;
          triggerBrunaSkill(ctx, hero, 2);
        } else if (hero.id === 'thiago') {
          hero.mana = 0;
          triggerClaudimSkill(ctx, hero, 2, null);
        } else if (hero.id === 'helena') {
          hero.mana = 0;
          triggerHelenaSkill(ctx, hero, 2);
        } else if (hero.id === 'clesia') {
          hero.mana = 0;
          triggerClesiaSkill(ctx, hero, 2);
        }
      }
    }

    const isRanged = hero.id === 'helena' || hero.id === 'clesia';
    const aliveEnemies = ctx.enemies.filter((e) => e.hp > 0 && (!e.launchTimer || e.launchTimer <= 0));
    let nearest: Enemy | null = null;
    let bestDist = Infinity;
    for (const e of aliveEnemies) {
      const d = Math.hypot(e.x - hero.x, e.y - hero.y);
      if (d < bestDist) {
        bestDist = d;
        nearest = e;
      }
    }

    if (hero.id === 'helena') {
      hero.currentTargetId = nearest ? nearest.id : null;
      if (nearest) {
        hero.aimAngle = Math.atan2(targetY(nearest) - (hero.y - 36), nearest.x - (hero.x + 18));
      }
    }

    const speedMult = hero.id === 'bruna' && hero.frenzyActive ? 1.45 : 1.0;
    const effSpeed = hero.moveSpeed * speedMult;
    const prevX = hero.x;
    const prevY = hero.y;
    const minY = ch * 0.54;
    const maxY = ch - 34;

    if (isRanged) {
      if (nearest) {
        const dx = nearest.x - hero.x;
        const dy = nearest.y - hero.y;
        const dist = Math.max(1, Math.hypot(dx, dy));
        if (dist < 155) {
          hero.x -= (dx / dist) * effSpeed * 1.1 * dt;
          hero.y -= (dy / dist) * effSpeed * 0.8 * dt;
        } else if (dist > (hero.id === 'helena' ? 430 : 340)) {
          hero.x += (dx / dist) * effSpeed * dt;
          hero.y += (dy / dist) * effSpeed * dt;
        }
      } else {
        const homeY = getLaneY(ctx, hero.lane);
        hero.x += (hero.homeX - hero.x) * Math.min(1, dt * 2);
        hero.y += (homeY - hero.y) * Math.min(1, dt * 2);
      }
    } else if (nearest) {
      const desiredRange = hero.id === 'bruna' && hero.spinTimer > 0 ? 22 : Math.min(48, hero.attackRange * 0.78);
      if (bestDist > desiredRange) {
        const dx = nearest.x - hero.x;
        const dy = nearest.y - hero.y;
        const len = Math.max(1, Math.hypot(dx, dy));
        hero.x += (dx / len) * effSpeed * 1.12 * dt;
        hero.y += (dy / len) * effSpeed * 1.12 * dt;
      }
    } else {
      const homeY = getLaneY(ctx, hero.lane);
      hero.x += (hero.homeX - hero.x) * Math.min(1, dt * 2);
      hero.y += (homeY - hero.y) * Math.min(1, dt * 2);
    }

    hero.x = Math.max(96, Math.min(cw - 36, hero.x));
    hero.y = Math.max(minY, Math.min(maxY, hero.y));
    hero.isMoving = Math.hypot(hero.x - prevX, hero.y - prevY) > 0.12;

    hero.attackTimer -= dt;
    if (nearest && bestDist <= hero.attackRange && hero.attackTimer <= 0) {
      hero.attackTimer = hero.attackInterval;
      fireBasicAttack(ctx, hero, nearest);
    }
  }

  // Atualiza inimigos
  for (const e of ctx.enemies) {
    if (e.hp <= 0) continue;
    e.walkPhase += dt * 8;
    e.hitFlash = Math.max(0, e.hitFlash - dt);

    if (e.launchTimer && e.launchTimer > 0) {
      e.launchTimer = Math.max(0, e.launchTimer - dt);
      const dur = Math.max(0.05, e.launchDuration || 0.4);
      const prog = 1 - e.launchTimer / dur;
      const peakH = e.launchPeakHeight || 56;
      if (e.launchStage === 'up_to_high') {
        const climb = 1 - Math.pow(1 - Math.min(1, prog / 0.36), 1.8);
        e.launchArcHeight = peakH * climb;
      } else if (e.launchStage === 'dive_to_group') {
        e.x = (e.launchStartX ?? e.x) + ((e.launchTargetX ?? e.x) - (e.launchStartX ?? e.x)) * prog;
        e.y = (e.launchStartY ?? e.y) + ((e.launchTargetY ?? e.y) - (e.launchStartY ?? e.y)) * prog;
        e.launchArcHeight = peakH * (1 - prog);
      }
      if (e.launchTimer <= 0) {
        const impactX = e.launchTargetX ?? e.x;
        const impactY = e.launchTargetY ?? e.y;
        const srcHero = ctx.heroes.find((h) => h.id === e.launchSourceHeroId) || null;
        const wasDive = e.launchStage === 'dive_to_group';
        e.x = impactX;
        e.y = impactY;
        e.launchArcHeight = 0;
        e.launchStage = null;
        if (wasDive && !e.isBrute) {
          SoundEngine.stunArrow();
          ctx.visualEffects.push({ type: 'ring', x: impactX, y: impactY, radius: 12, maxRadius: e.launchAoeRadius, color: '#ef4444', life: 0.45, maxLife: 0.45 });
          for (const other of ctx.enemies) {
            if (other.hp > 0 && other.id !== e.id && Math.hypot(other.x - impactX, other.y - impactY) <= e.launchAoeRadius + 24) {
              damageEnemy(ctx, other, e.launchDmg, srcHero, '#fde047', true);
              if (other.hp > 0) other.stunTimer = Math.max(other.stunTimer, e.launchStunDuration || 2.0);
            }
          }
          if (e.corpseFlyingToGroup) {
            e.hp = 0;
            handleEnemyDefeated(ctx, e);
          }
        }
      }
      continue;
    }

    if (e.brunaBleed) {
      e.brunaBleed.timer -= dt;
      e.brunaBleed.tickTimer -= dt;
      if (e.brunaBleed.tickTimer <= 0) {
        e.brunaBleed.tickTimer = 0.5;
        const brunaHero = ctx.heroes.find((h) => h.id === e.brunaBleed?.sourceHeroId) || null;
        damageEnemy(ctx, e, e.brunaBleed.tickDmg, brunaHero, '#fda4af', true, false, true);
        if (e.hp <= 0) continue;
      }
      if (e.brunaBleed && e.brunaBleed.timer <= 0) e.brunaBleed = null;
    }

    if (e.chillTimer > 0) e.chillTimer = Math.max(0, e.chillTimer - dt);
    const activeSnow = ctx.visualEffects.find((v) => {
      if (v.type !== 'meteorStrike' || v.color === '#facc15') return false;
      const elapsed = v.maxLife - v.life;
      if (elapsed < (v.delay || 0) || v.life <= 0) return false;
      const nx = (e.x - v.x) / ((v.radius || 150) * 0.88);
      const ny = (e.y - v.y) / ((v.radius || 150) * 0.42);
      return Math.hypot(nx, ny) <= 1.08;
    });
    if (activeSnow) {
      e.chillTimer = Math.max(e.chillTimer, 0.2);
      e.chillFactor = Math.min(e.chillFactor || 1, activeSnow.slowFactor || 0.5);
    }
    if (e.stunTimer > 0) {
      e.stunTimer = Math.max(0, e.stunTimer - dt);
      continue;
    }

    const slowMult = e.chillTimer > 0 ? e.chillFactor : 1.0;
    const curSpeed = e.speed * slowMult;

    const taunter = e.tauntedBy ? ctx.heroes.find((h) => h.id === e.tauntedBy && h.unlocked && !h.dead) : null;
    const targetHero =
      taunter ||
      ctx.heroes.find((h) => h.unlocked && !h.dead && Math.abs(h.x - e.x) < 42 && Math.abs(h.y - e.y) < 34);

    if (taunter && Math.hypot(taunter.x - e.x, taunter.y - e.y) > 44) {
      const dist = Math.hypot(taunter.x - e.x, taunter.y - e.y);
      e.x += ((taunter.x - e.x) / dist) * curSpeed * dt;
      e.y += ((taunter.y - e.y) / dist) * curSpeed * dt;
    } else if (targetHero) {
      e.attackTimer -= dt * slowMult;
      if (e.attackTimer <= 0) {
        e.attackTimer = 1.15;
        if (targetHero.invulnTimer > 0) {
          addFloatingText(ctx, targetHero.x, targetHero.y - 46, 'IMUNE', '#38bdf8');
        } else {
          const faithDr = targetHero.faithTimer > 0 ? Math.max(0.1, 1 - (targetHero.faithDrPct || 0)) : 1.0;
          const spinDr =
            targetHero.id === 'bruna' && targetHero.spinTimer > 0
              ? targetHero.skill2Level >= 3
                ? 0.5
                : targetHero.skill2Level === 2
                  ? 0.7
                  : 1.0
              : 1.0;
          const taken = Math.max(1, (e.atk - targetHero.armor * 0.35) * faithDr * spinDr);
          targetHero.hp -= taken;
          targetHero.hitFlash = 0.14;
          if (targetHero.id === 'henrique') {
            targetHero.mana = Math.min(targetHero.maxMana, targetHero.mana + 16);
            if (isHeroPassiveUnlocked(targetHero) && (targetHero.passiveLevel || 1) >= 3) {
              damageEnemy(ctx, e, taken * 0.25, targetHero, '#fbbf24', true);
            }
          }
          addFloatingText(ctx, targetHero.x, targetHero.y - 42, `-${Math.round(taken)}`, '#f87171', { fontSize: 20 });
          if (targetHero.hp <= 0) {
            targetHero.hp = 0;
            targetHero.dead = true;
            pushLog(ctx, `${targetHero.name} caiu em batalha!`);
          }
        }
      }
    } else if (e.x > 84) {
      e.x -= curSpeed * dt;
      e.y += (getLaneY(ctx, e.lane) - e.y) * Math.min(1, dt * 3);
    } else {
      e.attackTimer -= dt * slowMult;
      if (e.attackTimer <= 0) {
        e.attackTimer = 1.25;
        damageCastle(ctx, e.atk);
      }
    }
  }

  ctx.enemies = ctx.enemies.filter((e) => e.hp > 0 || (e.launchTimer && e.launchTimer > 0));

  // Drops no chão
  const castleTargetX = 48;
  const castleTargetY = Math.max(48, ch * 0.36);
  for (let i = ctx.groundDrops.length - 1; i >= 0; i--) {
    const d = ctx.groundDrops[i];
    d.age += dt;
    if (d.phase === 'bounce') {
      const bProg = Math.min(1, d.age / d.bounceDuration);
      d.x = d.startX + (d.landX - d.startX) * bProg;
      d.y = d.startY + (d.landY - d.startY) * bProg;
      d.z = Math.abs(Math.sin(bProg * Math.PI * 2.2)) * (1 - bProg * 0.55) * 24;
      if (bProg >= 1) {
        d.phase = 'ground';
        d.z = 0;
      }
    } else if (d.phase === 'ground') {
      d.groundTimer -= dt;
      if (d.groundTimer <= 0) {
        d.phase = 'fly_castle';
        d.flyFromX = d.x;
        d.flyFromY = d.y;
        d.flyTimer = 0;
        d.flyDuration = 0.52;
      }
    } else if (d.phase === 'fly_castle') {
      d.flyTimer = (d.flyTimer || 0) + dt;
      const fProg = Math.min(1, d.flyTimer / (d.flyDuration || 0.52));
      const ease = fProg * fProg * (3 - 2 * fProg);
      d.x = (d.flyFromX || d.x) + (castleTargetX - (d.flyFromX || d.x)) * ease;
      d.y = (d.flyFromY || d.y) + (castleTargetY - (d.flyFromY || d.y)) * ease - Math.sin(fProg * Math.PI) * 32;
      if (fProg >= 1) {
        if (d.kind === 'gold' && d.amount) {
          ctx.state.gold += d.amount;
          addFloatingText(ctx, castleTargetX + 26, castleTargetY - 12, `+${d.amount}g`, '#facc15', { life: 0.9, fontSize: 15 });
        } else if (d.kind === 'item' && d.item) {
          const rec = ctx.heroes.find((h) => h.id === d.recipientId) || ctx.heroes.find((h) => h.unlocked) || ctx.heroes[0];
          grantDropToHero(ctx, rec, d.item);
          addFloatingText(ctx, castleTargetX + 34, castleTargetY - 26, `🎒 ${d.item.name}`, d.item.rarityColor, { life: 1.15, fontSize: 13 });
        }
        ctx.groundDrops.splice(i, 1);
      }
    }
  }

  // Projéteis
  for (let i = ctx.projectiles.length - 1; i >= 0; i--) {
    const p = ctx.projectiles[i];
    if (p.isGiantPiercingDagger) {
      const srcHero = ctx.heroes.find((h) => h.id === p.sourceHeroId) || null;
      const tEnemy = ctx.enemies.find((e) => e.id === p.teleportTargetId && e.hp > 0);
      if (tEnemy) {
        p.fallbackX = tEnemy.x;
        p.fallbackY = tEnemy.y - 12;
      }
      const dx = p.fallbackX - p.x;
      const dy = p.fallbackY - p.y;
      const dist = Math.hypot(dx, dy);
      if (dist > 0.001) p.angle = Math.atan2(dy, dx);

      for (const ph of p.pierceHits || []) {
        if (ph.triggered) continue;
        const targetNow = ctx.enemies.find((e) => e.id === ph.enemyId && e.hp > 0);
        const tx = targetNow ? targetNow.x : ph.hitX;
        const ty = targetNow ? targetNow.y - 12 : ph.hitY;
        if (Math.hypot(tx - p.x, ty - p.y) <= 44 || dist <= p.speed * dt + 14) {
          ph.triggered = true;
          if (targetNow) {
            damageEnemy(ctx, targetNow, ph.dmg, srcHero, '#fb7185', true);
            ctx.visualEffects.push({ type: 'slash', x: targetNow.x, y: targetNow.y, color: '#fb7185', life: 0.24, maxLife: 0.24 });
          }
        }
      }

      if (dist <= p.speed * dt + 12) {
        const finalTarget = ctx.enemies.find((e) => e.id === p.teleportTargetId && e.hp > 0);
        if (finalTarget) {
          finalTarget.stunTimer = Math.max(finalTarget.stunTimer, p.stunDuration || 2.0);
          addFloatingText(ctx, finalTarget.x, finalTarget.y - 52, `💫 STUN ${(p.stunDuration || 2.0).toFixed(1)}s!`, '#facc15');
        }
        if (srcHero && !srcHero.dead && finalTarget) {
          srcHero.x = Math.max(96, Math.min(cw - 36, finalTarget.x + (finalTarget.x >= srcHero.x ? -28 : 28)));
          srcHero.y = Math.max(ch * 0.54, Math.min(ch - 26, finalTarget.y));
          srcHero.brunaTeleportFocusTimer = 2.6;
          srcHero.brunaTeleportAnchorX = srcHero.x;
          srcHero.brunaTeleportAnchorY = srcHero.y;
          const s1Lvl = Math.max(1, Math.min(MAX_SKILL_LEVEL, srcHero.skill1Level || 1));
          const burstRad = s1Lvl === 2 ? 110 : s1Lvl >= 3 ? 140 : 70;
          ctx.visualEffects.push({ type: 'ring', x: srcHero.x, y: srcHero.y, radius: 10, maxRadius: burstRad, color: '#fb7185', life: 0.35, maxLife: 0.35 });
          if (s1Lvl >= 2) {
            const burstDmg = srcHero.atk * (s1Lvl >= 3 ? 2.3 : 1.5);
            for (const e of ctx.enemies) {
              if (e.hp > 0 && Math.hypot(e.x - srcHero.x, e.y - srcHero.y) <= burstRad) {
                damageEnemy(ctx, e, burstDmg, srcHero, '#fb7185', true);
              }
            }
          }
          if (s1Lvl >= 3) {
            const pLvl = Math.max(1, Math.min(MAX_SKILL_LEVEL, srcHero.passiveLevel || 1));
            const maxBonusSpd = pLvl === 1 ? 4.0 : pLvl === 2 ? 5.0 : 6.0;
            srcHero.bonusAttackSpeed = maxBonusSpd;
            srcHero.frenzyActive = true;
            srcHero.frenzyTimer = 5.0;
            computeHeroStats(srcHero, ctx.state.castleAuraLevel);
          }
        }
        ctx.projectiles.splice(i, 1);
      } else {
        p.x += (dx / dist) * p.speed * dt;
        p.y += (dy / dist) * p.speed * dt;
      }
      continue;
    }

    if ((p.isRainArrow || p.isGiantStunArrow) && p.phase === 'ascend') {
      const rLvl = p.rainLevel || 1;
      const topExitY = p.isGiantStunArrow ? -65 : rLvl === 2 ? 24 : rLvl === 3 ? -44 : -28;
      const ascendX = p.isGiantStunArrow
        ? p.x + (p.fallbackX - p.x) * 0.15
        : rLvl === 2
          ? p.fallbackX
          : rLvl === 3
            ? p.x + 28
            : p.x + (p.fallbackX - p.x) * 0.25;
      const dx = ascendX - p.x;
      const dy = topExitY - p.y;
      const dist = Math.hypot(dx, dy);
      p.angle = Math.atan2(dy, dx);
      if (p.isGiantStunArrow) {
        const startY = ch * 0.45;
        const ascProg = Math.max(0, Math.min(1, (startY - p.y) / Math.max(1, startY - topExitY)));
        p.giantScale = 1.65 + ascProg * 0.65;
      }
      if (dist <= p.speed * dt + 12 || p.y <= topExitY) {
        if (p.isRainArrow && rLvl === 2 && !p.hasSplit) {
          // Chuva de Flechas Nv.2: duplica cada flecha pouco antes de iniciar a descida, se afastando até o chão
          p.hasSplit = true;
          p.phase = 'descend';
          const baseLandX = p.fallbackX;
          const baseLandY = p.fallbackY;
          const spread = 38 + Math.random() * 16;
          p.x = ascendX;
          p.y = topExitY;
          p.fallbackX = Math.max(110, Math.min(cw - 32, baseLandX - spread));
          p.fallbackY = baseLandY;
          p.angle = Math.atan2(p.fallbackY - p.y, p.fallbackX - p.x);

          const srcHero = ctx.heroes.find((h) => h.id === p.sourceHeroId) || null;
          const critChance = srcHero ? srcHero.critChance || 0.15 : 0.15;
          const twinCrit = Math.random() < critChance;
          ctx.projectiles.push({
            x: ascendX,
            y: topExitY,
            targetId: null,
            fallbackX: Math.max(110, Math.min(cw - 32, baseLandX + spread)),
            fallbackY: Math.max(ch * 0.56, Math.min(ch - 22, baseLandY + (Math.random() - 0.5) * 10)),
            speed: p.speed,
            dmg: p.dmg,
            sourceHeroId: p.sourceHeroId,
            color: twinCrit ? '#ef4444' : '#a3e635',
            radius: p.radius,
            isRainArrow: true,
            rainLevel: 2,
            hasSplit: true,
            isCritArrow: twinCrit,
            predeterminedCrit: twinCrit,
            aoeRadius: p.aoeRadius,
            phase: 'descend',
          });
        } else if (p.isRainArrow && rLvl === 3 && !p.spawnedSkyVolley) {
          // Chuva de Flechas Nv.3: sai da tela pelo céu e retorna 5 flechas por disparo priorizando direções de inimigos
          p.spawnedSkyVolley = true;
          const srcHero = ctx.heroes.find((h) => h.id === p.sourceHeroId) || null;
          const critChance = srcHero ? srcHero.critChance || 0.15 : 0.15;
          const aliveEnemies = ctx.enemies.filter((e) => e.hp > 0);
          for (let k = 0; k < 5; k++) {
            let tX: number;
            let tY: number;
            if (aliveEnemies.length > 0 && Math.random() < 0.82) {
              const chosen = aliveEnemies[Math.floor(Math.random() * aliveEnemies.length)];
              tX = Math.max(110, Math.min(cw - 28, chosen.x + (Math.random() - 0.5) * 84));
              tY = Math.max(ch * 0.55, Math.min(ch - 22, chosen.y + (Math.random() - 0.5) * 32));
            } else {
              tX = 120 + Math.random() * Math.max(200, cw - 160);
              tY = ch * 0.56 + Math.random() * Math.max(40, ch * 0.36);
            }
            const startX = Math.max(60, Math.min(cw - 24, tX + (Math.random() - 0.5) * 130));
            const startY = -28 - k * 24 - Math.random() * 28;
            const childCrit = Math.random() < critChance;
            ctx.projectiles.push({
              x: startX,
              y: startY,
              targetId: null,
              fallbackX: tX,
              fallbackY: tY,
              angle: Math.atan2(tY - startY, tX - startX),
              speed: 850 + Math.random() * 130,
              dmg: p.dmg,
              sourceHeroId: p.sourceHeroId,
              color: childCrit ? '#ef4444' : '#a3e635',
              radius: 5,
              isRainArrow: true,
              rainLevel: 3,
              spawnedSkyVolley: true,
              isCritArrow: childCrit,
              predeterminedCrit: childCrit,
              aoeRadius: p.aoeRadius,
              phase: 'descend',
            });
          }
          ctx.projectiles.splice(i, 1);
        } else {
          p.phase = 'descend';
          p.x = p.fallbackX;
          p.y = topExitY;
          p.angle = Math.PI * 0.46;
          if (p.isGiantStunArrow) p.giantScale = 2.3;
        }
      } else {
        p.x += (dx / dist) * p.speed * dt;
        p.y += (dy / dist) * p.speed * dt;
      }
      continue;
    }

    const target = !p.isRainArrow && !p.isGiantStunArrow && p.targetId
      ? ctx.enemies.find((e) => e.id === p.targetId && e.hp > 0)
      : null;
    if (target) {
      p.fallbackX = target.x;
      p.fallbackY = target.y - 12;
    }
    const dx = p.fallbackX - p.x;
    const dy = p.fallbackY - p.y;
    const dist = Math.hypot(dx, dy);
    if (p.isRainArrow && p.phase === 'descend' && dist > 0.001) {
      p.angle = Math.atan2(dy, dx);
    }
    if (p.isGiantStunArrow) {
      const topY = -65;
      const fallProg = Math.max(0, Math.min(1, (p.y - topY) / Math.max(1, p.fallbackY - topY)));
      p.giantScale = 2.3 + fallProg * 1.6;
    }
    if (dist <= p.speed * dt + 10) {
      const srcHero = ctx.heroes.find((h) => h.id === p.sourceHeroId) || null;
      if (p.isGiantStunArrow) {
        const rad = p.aoeRadius || 135;
        const tipOffsetX = Math.cos(Math.PI * 0.44) * 8 * 3.9;
        const tipOffsetY = Math.sin(Math.PI * 0.44) * 8 * 3.9;
        const impactCenterX = p.fallbackX + tipOffsetX;
        const impactCenterY = p.fallbackY + tipOffsetY;
        ctx.screenShakeTimer = 0.28;
        ctx.screenShakeIntensity = 7;
        for (const e of ctx.enemies) {
          if (e.hp > 0 && Math.hypot(e.x - impactCenterX, e.y - impactCenterY) <= rad + 20) {
            e.stunTimer = Math.max(e.stunTimer, p.stunDuration || 3.0);
            damageEnemy(ctx, e, p.dmg, srcHero, p.isCritArrow ? '#ef4444' : '#facc15', true, p.predeterminedCrit);
            addFloatingText(ctx, e.x, e.y - 54, `STUN ${(p.stunDuration || 3.0).toFixed(0)}s!`, '#facc15', { fontSize: 15 });
          }
        }
        ctx.visualEffects.push({ type: 'ring', x: impactCenterX, y: impactCenterY, radius: 14, maxRadius: rad, color: '#ef4444', life: 0.45, maxLife: 0.45 });
        ctx.visualEffects.push({ type: 'stunImpactMark', x: impactCenterX, y: impactCenterY, radius: rad, life: 0.9, maxLife: 0.9 });
        ctx.visualEffects.push({ type: 'meteorStrike', x: impactCenterX, y: impactCenterY, radius: rad, color: '#facc15', life: 0.5, maxLife: 0.5 });
        ctx.visualEffects.push({
          type: 'stuckArrow',
          x: p.fallbackX,
          y: p.fallbackY,
          angle: Math.PI * 0.44,
          color: p.isCritArrow ? '#ef4444' : '#facc15',
          isCritArrow: Boolean(p.isCritArrow),
          giant: true,
          personScale: 3.9,
          stuckDuration: 3.0,
          fadeDuration: 0.8,
          life: 3.8,
          maxLife: 3.8,
        });
      } else if (p.isRainArrow) {
        const rad = p.aoeRadius || 68;
        const rainColor = p.isCritArrow ? '#ef4444' : '#a3e635';
        for (const e of ctx.enemies) {
          if (e.hp > 0 && Math.hypot(e.x - p.fallbackX, e.y - p.fallbackY) <= rad + 16) {
            damageEnemy(ctx, e, p.dmg, srcHero, rainColor, true, p.predeterminedCrit);
          }
        }
        ctx.visualEffects.push({ type: 'ring', x: p.fallbackX, y: p.fallbackY, radius: 6, maxRadius: rad * 0.65, color: rainColor, life: 0.25, maxLife: 0.25 });
        const stuckCount = ctx.visualEffects.reduce((acc, v) => acc + (v.type === 'stuckArrow' ? 1 : 0), 0);
        if (stuckCount < 60) {
          const stuckDur = (p.rainLevel || 1) >= 3 ? 1.4 : 2.6;
          ctx.visualEffects.push({
            type: 'stuckArrow',
            x: p.fallbackX,
            y: p.fallbackY,
            angle: typeof p.angle === 'number' ? p.angle : Math.PI * 0.45 + (Math.random() - 0.5) * 0.14,
            color: rainColor,
            isCritArrow: Boolean(p.isCritArrow),
            giant: false,
            stuckDuration: stuckDur,
            fadeDuration: 0.65,
            life: stuckDur + 0.65,
            maxLife: stuckDur + 0.65,
          });
        }
      } else if (target) {
        damageEnemy(ctx, target, p.dmg, srcHero, p.color, false, p.predeterminedCrit);
      }
      ctx.projectiles.splice(i, 1);
    } else if (dist > 0.001) {
      p.x += (dx / dist) * p.speed * dt;
      p.y += (dy / dist) * p.speed * dt;
    }
  }

  for (let i = ctx.visualEffects.length - 1; i >= 0; i--) {
    const v = ctx.visualEffects[i];
    const prevLife = v.life;
    v.life -= dt;
    if (v.type === 'meteorStrike' && v.shakeOnImpact && !v.didShake) {
      const hitTime = v.maxLife - (v.delay || 0);
      const elapsedNow = v.maxLife - v.life;
      if (elapsedNow >= hitTime && prevLife > 0) {
        v.didShake = true;
        ctx.screenShakeTimer = Math.max(ctx.screenShakeTimer, 0.24);
        ctx.screenShakeIntensity = Math.max(ctx.screenShakeIntensity, 5.5);
      }
    }
    if (v.type === 'meteorStrike' && v.dotPerSec > 0) {
      const elapsedNow = v.maxLife - v.life;
      if (elapsedNow >= (v.delay || 0) && v.life > 0) {
        v.dotTickTimer = (v.dotTickTimer ?? 0.5) - dt;
        if (v.dotTickTimer <= 0) {
          v.dotTickTimer = 0.5;
          const srcHero = ctx.heroes.find((h) => h.id === v.sourceHeroId) || null;
          for (const e of ctx.enemies) {
            if (e.hp > 0) {
              const nx = (e.x - v.x) / ((v.radius || 150) * 0.88);
              const ny = (e.y - v.y) / ((v.radius || 150) * 0.42);
              if (Math.hypot(nx, ny) <= 1.08) {
                damageEnemy(ctx, e, v.dotPerSec * 0.5, srcHero, '#7dd3fc', true);
              }
            }
          }
        }
      }
    }
    if (v.type === 'ring' && v.maxRadius) {
      const prog = 1 - Math.max(0, v.life / v.maxLife);
      v.radius = 12 + (v.maxRadius - 12) * prog;
    }
    if (v.life <= 0) ctx.visualEffects.splice(i, 1);
  }

  ctx.screenShakeTimer = Math.max(0, ctx.screenShakeTimer - dt);
  if (ctx.screenShakeTimer <= 0) ctx.screenShakeIntensity = 0;

  for (let i = ctx.floatingTexts.length - 1; i >= 0; i--) {
    const ft = ctx.floatingTexts[i];
    ft.life -= dt;
    ft.y -= ft.vy * dt;
    if (ft.life <= 0) ctx.floatingTexts.splice(i, 1);
  }
}

function targetY(enemy: Enemy): number {
  return enemy.y - 14;
}
