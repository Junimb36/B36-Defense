import {
  EquipmentItem,
  Hero,
  HeroId,
  HeroTemplate,
  RarityDef,
  SkillStatusView,
  SlotDef,
  SlotKey,
  SpeciesDef,
} from './types';

export const RARITIES: RarityDef[] = [
  { id: 'comum', name: 'Comum', weight: 34, mult: 1.0, sell: 14, color: '#cbd5e1' },
  { id: 'incomum', name: 'Incomum', weight: 22, mult: 1.4, sell: 28, color: '#4ade80' },
  { id: 'raro', name: 'Raro', weight: 16, mult: 1.95, sell: 54, color: '#38bdf8' },
  { id: 'epico', name: 'Épico', weight: 12, mult: 2.7, sell: 100, color: '#c084fc' },
  { id: 'lendario', name: 'Lendário', weight: 10, mult: 3.7, sell: 195, color: '#facc15' },
  { id: 'supremo', name: 'Supremo', weight: 5, mult: 5.0, sell: 340, color: '#ef4444' },
  { id: 'deus', name: 'Deus', weight: 1, mult: 7.5, sell: 680, color: '#ffffff' },
];

export const SLOT_DEFS: SlotDef[] = [
  { key: 'weapon', label: 'Arma', icon: '⚔️' },
  { key: 'relic', label: 'Elmo', icon: '🪖' },
  { key: 'armor', label: 'Armadura', icon: '🦺' },
  { key: 'shield', label: 'Escudo / Manopla', icon: '🛡️' },
  { key: 'boots', label: 'Botas', icon: '👢' },
];

export function getSlotDisplayLabel(heroId: HeroId, slot: SlotKey): string {
  if (slot === 'weapon') return heroId === 'helena' ? 'Arco' : heroId === 'clesia' ? 'Cajado' : 'Arma';
  if (slot === 'relic') return heroId === 'clesia' ? 'Tiara' : 'Elmo';
  if (slot === 'armor') return 'Armadura';
  if (slot === 'shield') {
    if (heroId === 'helena') return 'Manopla';
    if (heroId === 'henrique') return 'Escudo';
    if (heroId === 'bruna' || heroId === 'thiago') return 'Manopla';
    return 'Grimório';
  }
  return 'Botas';
}

export function getSlotItemIcon(heroId: HeroId, slot: SlotKey): string {
  if (slot === 'weapon') {
    if (heroId === 'helena') return '🏹';
    if (heroId === 'bruna') return '🗡️';
    if (heroId === 'henrique') return '🔨';
    if (heroId === 'thiago') return '🥊';
    return '🪄';
  }
  if (slot === 'relic') return heroId === 'helena' ? '🪶' : heroId === 'clesia' ? '💎' : '🪖';
  if (slot === 'armor') return '🦺';
  if (slot === 'shield') return heroId === 'helena' ? '🧤' : '🛡️';
  return '👢';
}

export const SPECIES_DEFS: SpeciesDef[] = [
  { id: 'slime', name: 'Slimezinho', bossName: 'Rei Slime Colossal', killsRequired: 100, baseHp: 44, baseAtk: 6, speed: 44, gold: 11, bossMultHp: 12, bossMultAtk: 2.0, color: '#22c55e' },
  { id: 'snowman', name: 'Boneco de Neve', bossName: 'Lorde Nevasca', killsRequired: 100, baseHp: 82, baseAtk: 9, speed: 44, gold: 14, bossMultHp: 13, bossMultAtk: 2.1, color: '#7dd3fc' },
  { id: 'goblin', name: 'Goblin Saqueador', bossName: 'Chefe Goblin Brutamontes', killsRequired: 100, baseHp: 130, baseAtk: 13, speed: 60, gold: 17, bossMultHp: 14, bossMultAtk: 2.2, color: '#84cc16' },
  { id: 'skeleton', name: 'Esqueleto Guerreiro', bossName: 'General Esqueleto', killsRequired: 100, baseHp: 185, baseAtk: 17, speed: 50, gold: 21, bossMultHp: 15, bossMultAtk: 2.3, color: '#e2e8f0' },
  { id: 'orc', name: 'Orc Bárbaro', bossName: 'Senhor da Guerra Orc', killsRequired: 100, baseHp: 255, baseAtk: 22, speed: 44, gold: 25, bossMultHp: 15, bossMultAtk: 2.4, color: '#ea580c' },
  { id: 'bat', name: 'Morcego Sombrio', bossName: 'Conde Morcego Noturno', killsRequired: 100, baseHp: 330, baseAtk: 27, speed: 70, gold: 30, bossMultHp: 16, bossMultAtk: 2.5, color: '#a855f7' },
  { id: 'golem', name: 'Golem de Pedra', bossName: 'Colosso de Granito', killsRequired: 100, baseHp: 430, baseAtk: 33, speed: 36, gold: 35, bossMultHp: 17, bossMultAtk: 2.5, color: '#64748b' },
  { id: 'acolyte', name: 'Acólito Sombrio', bossName: 'Arquimago do Abismo', killsRequired: 100, baseHp: 540, baseAtk: 40, speed: 54, gold: 41, bossMultHp: 17, bossMultAtk: 2.6, color: '#ec4899' },
  { id: 'drake', name: 'Dragãozinho', bossName: 'Dragão Ancestral', killsRequired: 100, baseHp: 680, baseAtk: 48, speed: 60, gold: 48, bossMultHp: 18, bossMultAtk: 2.7, color: '#f97316' },
  { id: 'demon', name: 'Demônio do Abismo', bossName: 'Soberano Infernal', killsRequired: 100, baseHp: 860, baseAtk: 58, speed: 56, gold: 56, bossMultHp: 20, bossMultAtk: 2.8, color: '#ef4444' },
];

// Ordem estratégica de exibição: Tank, Mercenária, Lutador, Arqueira, Sacerdotisa
export const HERO_TEMPLATES: HeroTemplate[] = [
  {
    id: 'henrique',
    name: 'Junim',
    role: 'Tank',
    lane: 1,
    baseX: 255,
    baseHp: 320,
    baseAtk: 32,
    baseArmor: 12,
    baseMr: 10,
    baseSpeed: 56,
    attackRange: 64,
    attackInterval: 1.8,
    manaRegen: 0,
    maxMana: 100,
    recruitCost: 75,
    unlockCastleLevel: 6,
    passiveTitle: 'Regeneração Titânica',
    passiveDesc: 'Recupera 1% do HP máximo por segundo.',
    skill1Title: 'Provocar',
    skill1Desc: 'Atrai os inimigos da arena para focarem no Junim.',
    skill1Cooldown: 10,
    skill2Title: 'Imunidade',
    skill2Desc: 'Fica imune a todo dano por 5 segundos.',
    skill2Cooldown: 16,
    itemNames: {
      weapon: ['Clava Pesada', 'Maça de Ferro', 'Martelo de Guerra', 'Quebra-Ossos', 'Martelo Titânico', 'Martelo Supremo Carmesim', 'Martelo do Deus da Guerra'],
      armor: ['Placas de Ferro', 'Cota de Aço', 'Couraça Bastilha', 'Armadura Colossal', 'Égide do Colosso', 'Couraça Suprema', 'Armadura Divina'],
      shield: ['Escudão de Carvalho', 'Pavês Reforçado', 'Escudo da Torre', 'Baluarte de Aço', 'Escudão Soberano', 'Baluarte Supremo', 'Baluarte dos Deuses'],
      relic: ['Elmo de Guarda', 'Elmo de Ferro', 'Elmo da Muralha', 'Elmo de Pedra', 'Coroa do Titã', 'Elmo Supremo', 'Elmo Celestial'],
      boots: ['Grevas Pesadas', 'Grevas de Marcha', 'Grevas do Guardião', 'Passos de Ferro', 'Grevas do Colosso', 'Grevas Supremas', 'Grevas Divinas'],
    },
  },
  {
    id: 'bruna',
    name: 'Bruna',
    role: 'Mercenária',
    lane: 2,
    baseX: 275,
    baseHp: 240,
    baseAtk: 21,
    baseArmor: 6,
    baseMr: 6,
    baseSpeed: 138,
    attackRange: 66,
    attackInterval: 1.0,
    manaRegen: 0,
    maxMana: 200,
    recruitCost: 55,
    unlockCastleLevel: 9,
    starterOption: true,
    passiveTitle: 'Frenesi',
    passiveDesc: 'Acumula velocidade de ataque a cada golpe até 5.0/s e rouba vida em combate.',
    skill1Title: 'Adaga & Teleporte',
    skill1Desc: 'Lança uma adaga perfurante até o alvo mais distante, atordoa e teleporta até ele.',
    skill1Cooldown: 9,
    skill2Title: 'Giro dos Braços',
    skill2Desc: 'Salta no maior grupo de inimigos girando os braços por 3s (200% dano).',
    skill2Cooldown: 14,
    itemNames: {
      weapon: ['Adagas de Aço', 'Lâminas Sombrias', 'Estiletes da Maré', 'Garras Solares', 'Adagas do Crepúsculo', 'Lâminas Supremas', 'Adagas do Eclipse Divino'],
      armor: ['Peitoral de Couro', 'Couraça Reforçada', 'Armadura de Caça', 'Couraça da Brisa', 'Armadura Solar', 'Couraça Suprema', 'Armadura Divina'],
      shield: ['Manopla de Ferro', 'Manopla Veloz', 'Manopla da Maré', 'Manopla Solar', 'Manopla Sombria', 'Manopla Suprema', 'Manopla dos Deuses'],
      relic: ['Elmo Sombrio', 'Elmo de Caça', 'Elmo de Aço', 'Elmo Veloz', 'Coroa Solar', 'Elmo Supremo', 'Coroa do Eclipse'],
      boots: ['Grevas Ágeis', 'Grevas de Couro', 'Grevas Sombrias', 'Grevas da Maré', 'Grevas do Vento', 'Grevas Supremas', 'Grevas Celestiais'],
    },
  },
  {
    id: 'thiago',
    name: 'Claudim',
    role: 'Lutador',
    lane: 0,
    baseX: 235,
    baseHp: 235,
    baseAtk: 20,
    baseArmor: 7,
    baseMr: 8,
    baseSpeed: 162,
    attackRange: 66,
    attackInterval: 0.95,
    manaRegen: 0,
    maxMana: 100,
    recruitCost: 140,
    unlockCastleLevel: 12,
    passiveTitle: 'Ginga Brutal',
    passiveDesc: '10% de chance em ataques básicos ou habilidades de causar dano dobrado (2x, não crítico) e roubar 35% desse dano em vida.',
    skill1Title: 'Chute Alto',
    skill1Desc: 'Chuta o inimigo bem alto e o arremessa contra o maior grupo, atordoando por 2s.',
    skill1Cooldown: 10,
    skill2Title: 'Salto & Giro',
    skill2Desc: 'Pula pelo escudo do Junim, cai em parkour e gira as pernas atingindo a área.',
    skill2Cooldown: 15,
    itemNames: {
      weapon: ['Soqueira de Ferro', 'Manopla de Aço', 'Punho Reforçado', 'Punho Rúnico', 'Punho do Mestre', 'Punho Supremo', 'Punho Divino'],
      armor: ['Couraça de Treino', 'Peitoral de Aço', 'Armadura de Batalha', 'Couraça do Mestre', 'Armadura de Roda', 'Armadura Suprema', 'Armadura do Deus Lutador'],
      shield: ['Braçadeira de Ferro', 'Manopla Trançada', 'Manopla de Impacto', 'Manopla Dourada', 'Manopla Sagrada', 'Manopla Suprema', 'Manopla Divina'],
      relic: ['Elmo de Treino', 'Elmo da Roda', 'Elmo da Mandinga', 'Elmo de Guerra', 'Coroa do Mestre', 'Elmo Supremo', 'Coroa Divina'],
      boots: ['Grevas de Treino', 'Grevas Leves', 'Grevas de Impacto', 'Grevas Velozes', 'Grevas de Vento', 'Grevas Supremas', 'Grevas Relâmpago'],
    },
  },
  {
    id: 'helena',
    name: 'Helena',
    role: 'Arqueira',
    lane: 0,
    baseX: 142,
    baseHp: 190,
    baseAtk: 19,
    baseArmor: 4,
    baseMr: 5,
    baseSpeed: 114,
    attackRange: 99999,
    attackInterval: 1.0,
    manaRegen: 0,
    maxMana: 70,
    recruitCost: 55,
    unlockCastleLevel: 9,
    starterOption: true,
    passiveTitle: '+ATK por Distância',
    passiveDesc: 'Aumenta o dano linearmente pela distância do inimigo: até +15% (Nv.1), +30% (Nv.2) ou +45% (Nv.3).',
    skill1Title: 'Chuva de Flechas',
    skill1Desc: 'Dispara 20 flechas para o alto que chovem em área sobre os inimigos.',
    skill1Cooldown: 10,
    skill2Title: 'Flecha de Stun',
    skill2Desc: 'Dispara uma flecha pesada que explode em área e atordoa os inimigos por 3s.',
    skill2Cooldown: 15,
    itemNames: {
      weapon: ['Arco Curto', 'Arco de Caça', 'Arco Longo', 'Arco da Tempestade', 'Arco Celeste', 'Arco Supremo Carmesim', 'Arco dos Deuses'],
      armor: ['Couraça Leve', 'Peitoral de Caçadora', 'Couraça de Plumas', 'Armadura do Vento', 'Armadura da Caçadora', 'Couraça Suprema', 'Armadura Astral'],
      shield: ['Manopla Leve', 'Manopla de Couro', 'Manopla de Prata', 'Manopla do Vento', 'Manopla Celestial', 'Manopla Suprema', 'Manopla Divina'],
      relic: ['Elmo de Falcão', 'Visor de Águia', 'Elmo de Cristal', 'Elmo Precisão', 'Elmo da Caçadora', 'Elmo Supremo', 'Coroa da Deusa Arqueira'],
      boots: ['Grevas de Trilha', 'Grevas Leves', 'Grevas de Patrulha', 'Grevas Silenciosas', 'Grevas do Vento', 'Grevas Supremas', 'Grevas Divinas'],
    },
  },
  {
    id: 'clesia',
    name: 'Elisa',
    role: 'Fada Sacerdotisa',
    lane: 2,
    baseX: 118,
    baseHp: 210,
    baseAtk: 14,
    baseArmor: 5,
    baseMr: 12,
    baseSpeed: 108,
    attackRange: 99999,
    attackInterval: 1.8,
    manaRegen: 0,
    maxMana: 40,
    recruitCost: 220,
    unlockCastleLevel: 3,
    passiveTitle: 'Fé',
    passiveDesc: 'Ao curar em área ou ressuscitar aliados, aplica 2% HP máx/s e 20% redução de dano por 5s. Com HP cheio, +5 mana/s e -3s de recarga.',
    skill1Title: 'Nevasca / Gelo',
    skill1Desc: 'Invoca um bloco de gelo com nevasca por 3s que causa dano e lentidão em área.',
    skill1Cooldown: 8,
    skill2Title: 'Cura / Reviver',
    skill2Desc: 'Revive aliado caído ou cura toda a equipe em área, ativando Fé.',
    skill2Cooldown: 12,
    itemNames: {
      weapon: ['Cajado de Luz', 'Báculo de Gelo', 'Cetro da Deusa', 'Cajado de Cristal', 'Cajado da Aurora', 'Cetro Supremo Carmesim', 'Cetro dos Deuses'],
      armor: ['Couraça Rúnica', 'Armadura de Gelo', 'Couraça Sagrada', 'Armadura Celestial', 'Armadura da Deusa', 'Couraça Suprema', 'Armadura Divina'],
      shield: ['Tomo de Luz', 'Orbe de Gelo', 'Cálice Sagrado', 'Grimório da Deusa', 'Relíquia da Aurora', 'Orbe Supremo', 'Orbe Divino'],
      relic: ['Tiara de Gelo', 'Lágrima da Deusa', 'Coroa de Prata', 'Halo Purificador', 'Diadema da Deusa', 'Coroa Suprema', 'Coroa Divina'],
      boots: ['Grevas de Luz', 'Grevas de Geada', 'Grevas Sagradas', 'Grevas da Deusa', 'Grevas da Aurora', 'Grevas Supremas', 'Grevas Divinas'],
    },
  },
];

export const PASSIVE_UNLOCK_LEVEL = 5;
export const SKILL1_UNLOCK_LEVEL = 10;
export const SKILL2_UNLOCK_LEVEL = 15;
export const MAX_SKILL_LEVEL = 3;

export function getHeroSkillUpgradeCost(kind: 'passive' | 'skill1' | 'skill2', skillLevel: number): number {
  const cur = Math.max(1, skillLevel || 1);
  if (cur >= MAX_SKILL_LEVEL) return 0;
  if (kind === 'passive') return cur === 1 ? 90 : 210;
  if (kind === 'skill1') return cur === 1 ? 120 : 260;
  return cur === 1 ? 160 : 340;
}

export function getHeroSkillCooldown(heroId: HeroId, which: 1 | 2, skillLevel = 1): number {
  const tpl = HERO_TEMPLATES.find((t) => t.id === heroId);
  const base = tpl ? (which === 1 ? tpl.skill1Cooldown : tpl.skill2Cooldown) : 10;
  const lvl = Math.max(1, Math.min(MAX_SKILL_LEVEL, skillLevel || 1));
  if (lvl === 1) return base;
  if (lvl === 2) return Number((base * 0.88).toFixed(1));
  return Number((base * 0.75).toFixed(1));
}

export function getHeroLevel(hero: Hero): number {
  return Math.max(1, hero.level || 1);
}

export function getHeroLevelUpCost(level: number): number {
  return Math.round(14 * Math.pow(1.22, Math.max(1, level) - 1));
}

export function isHeroPassiveUnlocked(hero: Hero): boolean {
  return getHeroLevel(hero) >= PASSIVE_UNLOCK_LEVEL;
}

export function isHeroSkillUnlocked(hero: Hero, skillNumber: 1 | 2): boolean {
  const lvl = getHeroLevel(hero);
  if (skillNumber === 1) return lvl >= SKILL1_UNLOCK_LEVEL;
  return lvl >= SKILL2_UNLOCK_LEVEL;
}

export function getSlotUpgradeCost(slotLevel: number): number {
  return Math.round(16 * Math.pow(1.24, Math.max(1, slotLevel) - 1));
}

export function getSlotUpgradeMultiplier(slotLevel: number): number {
  return 1 + (Math.max(1, slotLevel) - 1) * 0.24;
}

export function getCastleUpgradeCost(level: number): number {
  return Math.round(50 * Math.pow(1.22, Math.max(1, level) - 1));
}

export function getCastleTurretUpgradeCost(level: number): number {
  return Math.round(55 * Math.pow(1.3, Math.max(0, level)));
}

export function getCastleRegenUpgradeCost(level: number): number {
  return Math.round(45 * Math.pow(1.28, Math.max(1, level) - 1));
}

export function getCastleGoldUpgradeCost(level: number): number {
  return Math.round(60 * Math.pow(1.32, Math.max(1, level) - 1));
}

export function getCastleAuraUpgradeCost(level: number): number {
  return Math.round(85 * Math.pow(1.34, Math.max(0, level)));
}

export function getCastleRepairCost(castleHp: number, castleMaxHp: number): number {
  const missing = Math.max(0, castleMaxHp - castleHp);
  if (missing <= 0) return 0;
  return Math.max(15, Math.round(missing * 0.08));
}

export function rollRarity(minRank = 0): RarityDef {
  const eligible = RARITIES.slice(Math.max(0, Math.min(RARITIES.length - 1, minRank)));
  const total = eligible.reduce((acc, r) => acc + r.weight, 0);
  let roll = Math.random() * total;
  for (const r of eligible) {
    if (roll < r.weight) return r;
    roll -= r.weight;
  }
  return eligible[0];
}

export function createEquipmentItem(
  heroTemplate: HeroTemplate,
  slotKey: SlotKey,
  rarityObj: RarityDef,
  levelHint = 1,
  nextId: number
): EquipmentItem {
  const names = heroTemplate.itemNames[slotKey] || ['Equipamento'];
  const rIdx = Math.max(0, RARITIES.findIndex((r) => r.id === rarityObj.id));
  const itemName = names[Math.min(names.length - 1, rIdx)];
  const scale = rarityObj.mult * (1 + (levelHint - 1) * 0.12);
  const isTank = heroTemplate.id === 'henrique';
  const isArcher = heroTemplate.id === 'helena';
  const isAssassin = heroTemplate.id === 'bruna';
  const isFighter = heroTemplate.id === 'thiago';

  let atkBonus = 0;
  let hpBonus = 0;
  let armorBonus = 0;
  let speedBonus = 0;
  let atkSpeedBonus = 0;
  let critChanceBonus = 0;
  let critDmgBonus = 0;
  let regenPerSec = 0;
  let regenPctPerSec = 0;

  if (isArcher) {
    // Somente a Arqueira (Helena) recebe Velocidade de Ataque nos itens (Arco, Manopla e Botas)
    const archerWeaponAtkSpd = [0.16, 0.32, 0.52, 0.74, 1.0, 1.32, 1.75];
    const archerGloveAtkSpd = [0.10, 0.22, 0.35, 0.52, 0.72, 0.95, 1.28];
    const archerBootAtkSpd = [0.10, 0.18, 0.30, 0.45, 0.64, 0.85, 1.15];
    const archerCritChance = [0.04, 0.07, 0.12, 0.18, 0.25, 0.33, 0.44];
    const archerCritDmg = [0.18, 0.32, 0.52, 0.78, 1.12, 1.52, 2.15];

    if (slotKey === 'weapon') {
      atkBonus = Math.round(13 * scale);
      hpBonus = Math.round(14 * scale);
      atkSpeedBonus = Number((archerWeaponAtkSpd[rIdx] ?? 0.16).toFixed(2));
      critChanceBonus = Number((archerCritChance[rIdx] ?? 0.04).toFixed(3));
      critDmgBonus = Number((archerCritDmg[rIdx] ?? 0.18).toFixed(2));
    } else if (slotKey === 'armor') {
      hpBonus = Math.round(60 * scale);
      armorBonus = Math.round(6 * scale);
      critDmgBonus = rIdx >= 2 ? Number((0.08 * rarityObj.mult).toFixed(2)) : 0;
    } else if (slotKey === 'relic') {
      hpBonus = Math.round(40 * scale);
      armorBonus = Math.round(4.2 * scale);
      atkBonus = Math.round(5.5 * scale);
      critChanceBonus = Number((0.025 * rarityObj.mult).toFixed(3));
    } else if (slotKey === 'shield') {
      atkBonus = Math.round(6.5 * scale);
      hpBonus = Math.round(30 * scale);
      armorBonus = Math.round(2.5 * scale);
      atkSpeedBonus = Number((archerGloveAtkSpd[rIdx] ?? 0.1).toFixed(2));
      critChanceBonus = rIdx >= 1 ? Number((0.02 * rarityObj.mult).toFixed(3)) : 0;
    } else if (slotKey === 'boots') {
      speedBonus = Math.round(7 * rarityObj.mult);
      atkSpeedBonus = Number((archerBootAtkSpd[rIdx] ?? 0.1).toFixed(2));
      hpBonus = Math.round(26 * scale);
      armorBonus = Math.round(2.5 * scale);
    }
  } else if (isAssassin) {
    // Bruna (Mercenária/Assassina): NUNCA recebe velocidade de ataque; foco em dano bruto, crítico e mobilidade
    const assassinCritChance = [0.05, 0.09, 0.14, 0.20, 0.27, 0.35, 0.48];
    const assassinCritDmg = [0.22, 0.42, 0.68, 0.98, 1.38, 1.88, 2.60];
    if (slotKey === 'weapon') {
      atkBonus = Math.round(14 * scale);
      hpBonus = Math.round(20 * scale);
      critChanceBonus = Number((assassinCritChance[rIdx] ?? 0.05).toFixed(3));
      critDmgBonus = Number((assassinCritDmg[rIdx] ?? 0.22).toFixed(2));
    } else if (slotKey === 'armor') {
      hpBonus = Math.round(74 * scale);
      armorBonus = Math.round(5.5 * scale);
      atkBonus = Math.round(4 * scale);
      critDmgBonus = Number((0.08 * rarityObj.mult).toFixed(2));
    } else if (slotKey === 'shield') {
      atkBonus = Math.round(9 * scale);
      hpBonus = Math.round(44 * scale);
      armorBonus = Math.round(4 * scale);
      critChanceBonus = Number((0.03 * rarityObj.mult).toFixed(3));
      critDmgBonus = Number((0.12 * rarityObj.mult).toFixed(2));
    } else if (slotKey === 'relic') {
      atkBonus = Math.round(9.5 * scale);
      hpBonus = Math.round(42 * scale);
      armorBonus = Math.round(3 * scale);
      critChanceBonus = Number((0.045 * rarityObj.mult).toFixed(3));
      critDmgBonus = Number((0.20 * rarityObj.mult).toFixed(2));
    } else if (slotKey === 'boots') {
      speedBonus = Math.round(10 * rarityObj.mult);
      hpBonus = Math.round(38 * scale);
      armorBonus = Math.round(3.5 * scale);
      critChanceBonus = Number((0.025 * rarityObj.mult).toFixed(3));
      critDmgBonus = Number((0.10 * rarityObj.mult).toFixed(2));
    }
  } else if (isTank) {
    // Junim (Tanque): SEM velocidade de ataque; foco máximo em HP, Defesa, Regeneração e dano de escudo/martelo
    if (slotKey === 'weapon') {
      atkBonus = Math.round(11 * scale);
      hpBonus = Math.round(92 * scale);
      armorBonus = Math.round(4 * scale);
      critDmgBonus = Number((0.10 * rarityObj.mult).toFixed(2));
    } else if (slotKey === 'armor') {
      hpBonus = Math.round(195 * scale);
      armorBonus = Math.round(9 * scale);
    } else if (slotKey === 'shield') {
      hpBonus = Math.round(170 * scale);
      armorBonus = Math.round(10 * scale);
      atkBonus = Math.round(6 * scale);
    } else if (slotKey === 'relic') {
      atkBonus = Math.round(7 * scale);
      hpBonus = Math.round(135 * scale);
      armorBonus = Math.round(7 * scale);
    } else if (slotKey === 'boots') {
      speedBonus = Math.round(6 * rarityObj.mult);
      hpBonus = Math.round(110 * scale);
      armorBonus = Math.round(5 * scale);
    }
    const baseRegenByRarity = [0.08, 0.30, 0.85, 1.85, 3.5, 5.2, 7.8];
    const rawRegen = (baseRegenByRarity[rIdx] ?? 0.08) * (1 + (levelHint - 1) * 0.14);
    regenPerSec = Math.max(0.01, Number(rawRegen.toFixed(2)));
    regenPctPerSec = regenPerSec;
  } else if (isFighter) {
    // Claudim (Lutador): SEM velocidade de ataque; foco em dano físico alto, crítico, HP e mobilidade
    if (slotKey === 'weapon') {
      atkBonus = Math.round(13.5 * scale);
      hpBonus = Math.round(44 * scale);
      critChanceBonus = Number((0.035 * rarityObj.mult).toFixed(3));
      critDmgBonus = Number((0.18 * rarityObj.mult).toFixed(2));
    } else if (slotKey === 'armor') {
      hpBonus = Math.round(96 * scale);
      armorBonus = Math.round(6.5 * scale);
      atkBonus = Math.round(5 * scale);
      critDmgBonus = rIdx >= 1 ? Number((0.08 * rarityObj.mult).toFixed(2)) : 0;
    } else if (slotKey === 'shield') {
      atkBonus = Math.round(8.5 * scale);
      hpBonus = Math.round(68 * scale);
      armorBonus = Math.round(6 * scale);
      critChanceBonus = Number((0.025 * rarityObj.mult).toFixed(3));
    } else if (slotKey === 'relic') {
      atkBonus = Math.round(9 * scale);
      hpBonus = Math.round(58 * scale);
      armorBonus = Math.round(4 * scale);
      critChanceBonus = Number((0.04 * rarityObj.mult).toFixed(3));
      critDmgBonus = Number((0.18 * rarityObj.mult).toFixed(2));
    } else if (slotKey === 'boots') {
      speedBonus = Math.round(9 * rarityObj.mult);
      atkBonus = Math.round(5 * scale);
      hpBonus = Math.round(50 * scale);
      armorBonus = Math.round(3.5 * scale);
    }
  } else {
    // Elisa (Fada Sacerdotisa): SEM velocidade de ataque; foco em poder mágico/cura (atk), HP e resistência
    if (slotKey === 'weapon') {
      atkBonus = Math.round(13 * scale);
      hpBonus = Math.round(45 * scale);
      critChanceBonus = Number((0.03 * rarityObj.mult).toFixed(3));
      critDmgBonus = Number((0.15 * rarityObj.mult).toFixed(2));
    } else if (slotKey === 'armor') {
      hpBonus = Math.round(88 * scale);
      armorBonus = Math.round(6 * scale);
      atkBonus = Math.round(4.5 * scale);
    } else if (slotKey === 'shield') {
      atkBonus = Math.round(8 * scale);
      hpBonus = Math.round(72 * scale);
      armorBonus = Math.round(6 * scale);
      critChanceBonus = Number((0.025 * rarityObj.mult).toFixed(3));
    } else if (slotKey === 'relic') {
      atkBonus = Math.round(9 * scale);
      hpBonus = Math.round(55 * scale);
      armorBonus = Math.round(4 * scale);
      critChanceBonus = Number((0.035 * rarityObj.mult).toFixed(3));
      critDmgBonus = Number((0.16 * rarityObj.mult).toFixed(2));
    } else if (slotKey === 'boots') {
      speedBonus = Math.round(8 * rarityObj.mult);
      atkBonus = Math.round(3.5 * scale);
      hpBonus = Math.round(48 * scale);
      armorBonus = Math.round(3.5 * scale);
    }
  }

  const powerScore =
    atkBonus * 2.4 +
    hpBonus * 0.25 +
    armorBonus * 2.2 +
    speedBonus * 1.2 +
    atkSpeedBonus * 180 +
    critChanceBonus * 260 +
    critDmgBonus * 75 +
    regenPerSec * 30;

  return {
    id: nextId,
    heroId: heroTemplate.id,
    slot: slotKey,
    name: itemName,
    rarityId: rarityObj.id,
    rarityName: rarityObj.name,
    rarityColor: rarityObj.color,
    sellValue: Math.round(rarityObj.sell * (1 + (levelHint - 1) * 0.15)),
    atkBonus,
    hpBonus,
    armorBonus,
    speedBonus,
    atkSpeedBonus,
    critChanceBonus,
    critDmgBonus,
    regenPerSec,
    regenPctPerSec,
    powerScore,
  };
}

function getSkillLevelDescription(heroId: HeroId, kind: 'passive' | 'skill1' | 'skill2', level: number): string {
  const lvl = Math.max(1, Math.min(MAX_SKILL_LEVEL, level));
  if (heroId === 'helena') {
    if (kind === 'passive') {
      return lvl === 1
        ? '+ATK cresce linearmente pela distância até +15%.'
        : lvl === 2
          ? '+ATK cresce linearmente pela distância até +30%.'
          : '+ATK cresce linearmente pela distância até +45%.';
    }
    if (kind === 'skill1') {
      return lvl === 1
        ? '20 flechas caem em área (190% ATK).'
        : lvl === 2
          ? 'Cada flecha duplica em 2 antes de descer e se afasta até o chão (40 flechas · 220% ATK).'
          : 'Atira todas para o céu e voltam 5 flechas por disparo (100 flechas) priorizando inimigos (250% ATK).';
    }
    return lvl === 1
      ? 'Flecha pesada explode em área (165% ATK) e atordoa por 3s.'
      : lvl === 2
        ? 'Explosão ampliada (245% ATK, raio +22%) e atordoa por 4s.'
        : 'Impacto sísmico massivo (340% ATK, raio +48%) e atordoa por 5s.';
  }

  if (heroId === 'clesia') {
    if (kind === 'passive') {
      return lvl === 1
        ? 'Cura em área/reviver aplica 2% HP/s e 20% redução de dano (5s). HP cheio: +5 mana/s e -3s recarga.'
        : lvl === 2
          ? 'Cura em área/reviver aplica 3.2% HP/s e 28% redução de dano (6s). HP cheio: +7.5 mana/s e -4s recarga.'
          : 'Cura em área/reviver aplica 4.5% HP/s e 36% redução de dano (7s). HP cheio: +10 mana/s e -5s recarga.';
    }
    if (kind === 'skill1') {
      return lvl === 1
        ? 'Bloco de gelo + nevasca 3s (140% ATK e 50% lentidão).'
        : lvl === 2
          ? 'Nevasca 4s (215% ATK + 35% ATK/s contínuo e 60% lentidão).'
          : 'Nevasca glacial 5s (310% ATK + 60% ATK/s, 68% lentidão e congela 1.2s).';
    }
    return lvl === 1
      ? 'Revive 1 aliado (50% HP, 8s imune) ou cura aliados (160% ATK), aplicando Fé.'
      : lvl === 2
        ? 'Revive 1 aliado (75% HP, 8s imune) ou cura aliados (240% ATK + bônus em feridos), aplicando Fé.'
        : 'Revive até 2 aliados (100% HP, 9s imune) e cura toda a equipe (340% ATK), aplicando Fé.';
  }

  if (heroId === 'bruna') {
    if (kind === 'passive') {
      return lvl === 1
        ? 'Acumula velocidade até 6.5/s e rouba 12% vida (50% em Frenesi).'
        : lvl === 2
          ? 'Acumula até 7.5/s, rouba 18% vida (60% Frenesi) e aplica sangramento (25% ATK/s).'
          : 'Acumula até 8.5/s, rouba 25% vida (70% Frenesi) e sangramento forte (45% ATK/s).';
    }
    if (kind === 'skill1') {
      return lvl === 1
        ? 'Adaga perfurante (210% ATK), atordoa 2s e teleporta até o alvo.'
        : lvl === 2
          ? 'Adaga (300% ATK), atordoa 2.6s e corta em área ao teleportar (150% ATK).'
          : 'Adaga (420% ATK), atordoa 3.2s, explosão ao teleportar (230% ATK) e ativa Frenesi.';
    }
    return lvl === 1
      ? 'Salta e gira por 3s (200% ATK a cada golpe em área).'
      : lvl === 2
        ? 'Gira por 3.5s (275% ATK, raio maior) e reduz 30% do dano recebido.'
        : 'Ciclone por 4s (360% ATK, raio máximo), puxa inimigos e reduz 50% do dano recebido.';
  }

  if (heroId === 'henrique') {
    if (kind === 'passive') {
      return lvl === 1
        ? 'Recupera 1% do HP máximo por segundo.'
        : lvl === 2
          ? 'Recupera 2% HP máx/s e ganha +20% Armadura/RM.'
          : 'Recupera 3.2% HP máx/s, +40% Armadura/RM e reflete 25% do dano recebido.';
    }
    if (kind === 'skill1') {
      return lvl === 1
        ? 'Atrai todos os inimigos da arena para focarem no Junim.'
        : lvl === 2
          ? 'Provoca todos, causa 150% ATK em área e aplica 35% de lentidão.'
          : 'Provoca todos, causa 260% ATK em área, atordoa 1.8s e cura 15% HP.';
    }
    return lvl === 1
      ? 'Fica imune a todo dano por 5s e recarrega 35% mais rápido.'
      : lvl === 2
        ? 'Imune por 6.5s, cura 15% HP e fortalece aliados próximos (+10% HP).'
        : 'Imune por 8s, cura 25% HP e explode onda de choque (240% ATK + stun 1.5s).';
  }

  // thiago (Claudim)
  if (kind === 'passive') {
    return lvl === 1
      ? '10% de chance de causar 2.0x dano e roubar 35% em vida.'
      : lvl === 2
        ? '16% de chance de causar 2.3x dano e roubar 45% em vida.'
        : '24% de chance de 2.7x dano, rouba 55% vida e gera onda de impacto (60% dano).';
  }
  if (kind === 'skill1') {
    return lvl === 1
      ? 'Chuta o alvo para o alto e arremessa no grupo (300% ATK, stun 2s).'
      : lvl === 2
        ? 'Chute alto aéreo (410% ATK em área maior, stun 2.6s).'
        : 'Impacto meteórico (550% ATK em área ampla, stun 3.4s).';
  }
  return lvl === 1
    ? 'Salta do escudo, cai (200% ATK) e gira 4x atingindo a área (100% ATK).'
    : lvl === 2
      ? 'Queda causa 285% ATK + stun 1.2s e gira 5x em raio maior (145% ATK).'
      : 'Queda causa 380% ATK + stun 2.0s e gira 6x devastando a área (195% ATK).';
}

export function getHeroSkillsStatus(hero: Hero): SkillStatusView[] {
  const tpl = HERO_TEMPLATES.find((t) => t.id === hero.id)!;
  const pUnlocked = isHeroPassiveUnlocked(hero);
  const s1Unlocked = isHeroSkillUnlocked(hero, 1);
  const s2Unlocked = isHeroSkillUnlocked(hero, 2);

  const pLvl = Math.max(1, Math.min(MAX_SKILL_LEVEL, hero.passiveLevel || 1));
  const s1Lvl = Math.max(1, Math.min(MAX_SKILL_LEVEL, hero.skill1Level || 1));
  const s2Lvl = Math.max(1, Math.min(MAX_SKILL_LEVEL, hero.skill2Level || 1));

  const passiveIcon =
    hero.id === 'helena' ? '🏹' :
    hero.id === 'henrique' ? '💚' :
    hero.id === 'bruna' ? '🔥' :
    hero.id === 'thiago' ? '💥' : '✨';

  const s1Icon =
    hero.id === 'helena' ? '🌧️' :
    hero.id === 'henrique' ? '🛡️' :
    hero.id === 'bruna' ? '🗡️' :
    hero.id === 'thiago' ? '🦶' : '❄️';

  const s2Icon =
    hero.id === 'helena' ? '⚡' :
    hero.id === 'henrique' ? '💠' :
    hero.id === 'bruna' ? '🌀' :
    hero.id === 'thiago' ? '🤸' : '💚';

  const s1Cd = Math.max(0, hero.skill1Cd || 0);
  const s2Cd = Math.max(0, hero.skill2Cd || 0);
  const s1Max = getHeroSkillCooldown(hero.id, 1, s1Lvl);
  const s2Max = getHeroSkillCooldown(hero.id, 2, s2Lvl);

  let passiveStatus = pUnlocked ? 'ATIVA' : `Nv.${PASSIVE_UNLOCK_LEVEL}`;
  if (pUnlocked && hero.id === 'bruna') {
    passiveStatus = hero.frenzyActive ? `FRENESI` : `${(hero.attackRate || 1).toFixed(1)}/s`;
  } else if (pUnlocked && hero.id === 'henrique') {
    passiveStatus = pLvl === 1 ? `+1% HP/s` : pLvl === 2 ? `+2% HP/s` : `+3.2% HP/s`;
  } else if (pUnlocked && hero.id === 'helena') {
    passiveStatus = `até +${15 * pLvl}%`;
  } else if (pUnlocked && hero.id === 'thiago') {
    passiveStatus = pLvl === 1 ? `10% 2x` : pLvl === 2 ? `16% 2.3x` : `24% 2.7x`;
  } else if (pUnlocked && hero.id === 'clesia') {
    passiveStatus = pLvl === 1 ? `Fé 2%` : pLvl === 2 ? `Fé 3.2%` : `Fé 4.5%`;
  }

  return [
    {
      kind: 'passive',
      icon: passiveIcon,
      name: tpl.passiveTitle,
      reqLevel: PASSIVE_UNLOCK_LEVEL,
      unlocked: pUnlocked,
      level: pLvl,
      maxLevel: MAX_SKILL_LEVEL,
      upgradeCost: getHeroSkillUpgradeCost('passive', pLvl),
      cooldownRemaining: 0,
      cooldownMax: 0,
      statusText: passiveStatus,
      cooling: false,
      desc: getSkillLevelDescription(hero.id, 'passive', pLvl),
      nextDesc: pLvl < MAX_SKILL_LEVEL ? getSkillLevelDescription(hero.id, 'passive', pLvl + 1) : undefined,
    },
    {
      kind: 'skill1',
      icon: s1Icon,
      name: tpl.skill1Title,
      reqLevel: SKILL1_UNLOCK_LEVEL,
      unlocked: s1Unlocked,
      level: s1Lvl,
      maxLevel: MAX_SKILL_LEVEL,
      upgradeCost: getHeroSkillUpgradeCost('skill1', s1Lvl),
      cooldownRemaining: s1Cd,
      cooldownMax: s1Max,
      statusText: !s1Unlocked
        ? `Nv.${SKILL1_UNLOCK_LEVEL}`
        : s1Cd > 0.05
          ? `${s1Cd.toFixed(1)}s`
          : 'PRONTO',
      cooling: s1Unlocked && s1Cd > 0.05,
      desc: getSkillLevelDescription(hero.id, 'skill1', s1Lvl),
      nextDesc: s1Lvl < MAX_SKILL_LEVEL ? getSkillLevelDescription(hero.id, 'skill1', s1Lvl + 1) : undefined,
    },
    {
      kind: 'skill2',
      icon: s2Icon,
      name: tpl.skill2Title,
      reqLevel: SKILL2_UNLOCK_LEVEL,
      unlocked: s2Unlocked,
      level: s2Lvl,
      maxLevel: MAX_SKILL_LEVEL,
      upgradeCost: getHeroSkillUpgradeCost('skill2', s2Lvl),
      cooldownRemaining: s2Cd,
      cooldownMax: s2Max,
      statusText: !s2Unlocked
        ? `Nv.${SKILL2_UNLOCK_LEVEL}`
        : s2Cd > 0.05
          ? `${s2Cd.toFixed(1)}s`
          : 'PRONTO',
      cooling: s2Unlocked && s2Cd > 0.05,
      desc: getSkillLevelDescription(hero.id, 'skill2', s2Lvl),
      nextDesc: s2Lvl < MAX_SKILL_LEVEL ? getSkillLevelDescription(hero.id, 'skill2', s2Lvl + 1) : undefined,
    },
  ];
}

export function getHeroRecruitCost(heroId: HeroId): number {
  const tpl = HERO_TEMPLATES.find((t) => t.id === heroId);
  return tpl ? tpl.recruitCost : 100;
}

export function getHeroUnlockCastleLevel(heroId: HeroId, starterHeroId: HeroId | null): number {
  if (starterHeroId && heroId === starterHeroId) return 1;
  if (heroId === 'clesia') return 3;
  if (heroId === 'henrique') return 6;
  if (heroId === 'helena' || heroId === 'bruna') return 9;
  if (heroId === 'thiago') return 12;
  const tpl = HERO_TEMPLATES.find((t) => t.id === heroId);
  return tpl ? tpl.unlockCastleLevel : 1;
}

