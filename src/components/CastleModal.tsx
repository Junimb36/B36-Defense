import React from 'react';
import {
  HERO_TEMPLATES,
  getCastleAuraUpgradeCost,
  getCastleGoldUpgradeCost,
  getCastleRegenUpgradeCost,
  getCastleRepairCost,
  getCastleTurretUpgradeCost,
  getCastleUpgradeCost,
  getHeroUnlockCastleLevel,
} from '../game/constants';
import { HeroPortrait } from '../game/portraits';
import { Hero, HeroId } from '../game/types';

interface CastleModalProps {
  open: boolean;
  gold: number;
  castleHp: number;
  castleMaxHp: number;
  castleLevel: number;
  castleDefense: number;
  castleTurretLevel: number;
  castleRegenLevel: number;
  castleGoldLevel: number;
  castleAuraLevel: number;
  heroes: Hero[];
  starterHeroId: HeroId | null;
  onClose: () => void;
  onUpgradeCastle: () => void;
  onUpgradeTurret: () => void;
  onUpgradeRegen: () => void;
  onUpgradeGold: () => void;
  onUpgradeAura: () => void;
  onRepairCastle: () => void;
}

export const CastleModal: React.FC<CastleModalProps> = ({
  open,
  gold,
  castleHp,
  castleMaxHp,
  castleLevel,
  castleDefense,
  castleTurretLevel,
  castleRegenLevel,
  castleGoldLevel,
  castleAuraLevel,
  heroes,
  starterHeroId,
  onClose,
  onUpgradeCastle,
  onUpgradeTurret,
  onUpgradeRegen,
  onUpgradeGold,
  onUpgradeAura,
  onRepairCastle,
}) => {
  if (!open) return null;

  const castleCost = getCastleUpgradeCost(castleLevel);
  const turretCost = getCastleTurretUpgradeCost(castleTurretLevel);
  const regenCost = getCastleRegenUpgradeCost(castleRegenLevel);
  const goldCost = getCastleGoldUpgradeCost(castleGoldLevel);
  const auraCost = getCastleAuraUpgradeCost(castleAuraLevel);
  const repairCost = getCastleRepairCost(castleHp, castleMaxHp);

  const hpPct = Math.max(0, Math.min(100, (castleHp / Math.max(1, castleMaxHp)) * 100));
  const nextHpGain = Math.round(300 + (castleLevel - 1) * 120);
  const defMitigationPct = Math.min(75, Math.round(castleDefense * 1.5));

  const regenPerSec = 10 + Math.max(0, castleRegenLevel - 1) * 10;
  const turretDmg = castleTurretLevel > 0 ? Math.round(28 * Math.pow(1.25, castleTurretLevel - 1) + castleLevel * 5) : 0;
  const nextTurretDmg = Math.round(28 * Math.pow(1.25, castleTurretLevel) + castleLevel * 5);
  const goldBonusPct = Math.max(0, castleGoldLevel - 1) * 12;
  const auraBonusPct = castleAuraLevel * 7;

  const nextUnlocks = HERO_TEMPLATES.map((tpl) => ({
    tpl,
    reqLvl: getHeroUnlockCastleLevel(tpl.id, starterHeroId),
    unlocked: Boolean(heroes.find((h) => h.id === tpl.id)?.unlocked),
  })).sort((a, b) => a.reqLvl - b.reqLvl);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/85 p-3 sm:p-4 backdrop-blur-sm"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="flex max-h-[90vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-emerald-500/45 bg-slate-900 shadow-2xl">
        {/* Cabeçalho */}
        <div className="flex shrink-0 items-center justify-between gap-3 border-b border-slate-800 bg-slate-950/90 px-4 py-3">
          <div>
            <h3 className="font-display text-base font-extrabold text-white">
              🏰 Castelo do Reino · Nível {castleLevel}
            </h3>
            <p className="font-mono-num text-xs text-slate-400">
              Ouro disponível: <span className="font-bold text-amber-300">{gold}g</span>
              <span aria-hidden="true"> · </span>
              Defesa da Muralha: <span className="font-bold text-sky-300">{defMitigationPct}%</span>
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar painel do castelo"
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-rose-400/75 bg-rose-600 text-sm font-black text-white shadow hover:bg-rose-500"
          >
            ✕
          </button>
        </div>

        {/* Conteúdo */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {/* Vida atual + Evolução principal do Castelo */}
          <div className="rounded-xl border border-slate-700/80 bg-slate-950/85 p-3.5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="min-w-[200px] flex-1">
                <div className="flex items-center justify-between text-xs font-bold">
                  <span className="text-emerald-300">Integridade da Muralha</span>
                  <span className="font-mono-num text-white">
                    {Math.round(castleHp)} / {castleMaxHp} HP
                  </span>
                </div>
                <div className="mt-1.5 h-2.5 w-full overflow-hidden rounded-full bg-slate-800">
                  <div
                    className="h-full bg-gradient-to-r from-emerald-500 to-sky-400 transition-[width] duration-200"
                    style={{ width: `${hpPct}%` }}
                  />
                </div>
                <p className="font-mono-num mt-1.5 text-[11px] text-slate-400">
                  Próximo nível: +{nextHpGain} HP Máx · +6% redução de dano · Libera campeões
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {repairCost > 0 && (
                  <button
                    type="button"
                    onClick={onRepairCastle}
                    disabled={gold < repairCost}
                    className="font-mono-num whitespace-nowrap rounded-lg border border-sky-400/60 bg-sky-600/90 px-3 py-2 text-xs font-extrabold text-white hover:bg-sky-500 disabled:opacity-40"
                  >
                    💚 Reparar ({repairCost}g)
                  </button>
                )}
                <button
                  type="button"
                  onClick={onUpgradeCastle}
                  disabled={gold < castleCost}
                  className="font-mono-num whitespace-nowrap rounded-lg border border-emerald-400/70 bg-emerald-600 px-3.5 py-2 text-xs font-extrabold text-white shadow hover:bg-emerald-500 disabled:opacity-40"
                >
                  ▲ Evoluir Castelo Nv.{castleLevel + 1} ({castleCost}g)
                </button>
              </div>
            </div>
          </div>

          {/* 4 Melhorias do Castelo */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {/* 1. Torre Balista */}
            <div className="flex flex-col justify-between gap-2.5 rounded-xl border border-slate-700/80 bg-slate-950/75 p-3">
              <div>
                <div className="flex items-center justify-between">
                  <span className="text-xs font-extrabold text-sky-300">🏹 Torre Balista</span>
                  <span className="font-mono-num text-[11px] font-bold text-slate-300">
                    Nv.{castleTurretLevel}
                  </span>
                </div>
                <p className="mt-1 text-[11px] text-slate-400">
                  {castleTurretLevel === 0
                    ? 'Ativa uma balista na muralha que atira virotes automáticos nos monstros.'
                    : `Atira virotes automáticos causando ${turretDmg} de dano (próximo: ${nextTurretDmg}).`}
                </p>
              </div>
              <button
                type="button"
                onClick={onUpgradeTurret}
                disabled={gold < turretCost}
                className="font-mono-num w-full rounded-lg bg-sky-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-sky-500 disabled:opacity-40"
              >
                {castleTurretLevel === 0 ? `Construir Torre (${turretCost}g)` : `▲ Melhorar Torre (${turretCost}g)`}
              </button>
            </div>

            {/* 2. Alvenaria & Reparo */}
            <div className="flex flex-col justify-between gap-2.5 rounded-xl border border-slate-700/80 bg-slate-950/75 p-3">
              <div>
                <div className="flex items-center justify-between">
                  <span className="text-xs font-extrabold text-emerald-300">🧱 Alvenaria & Reparo</span>
                  <span className="font-mono-num text-[11px] font-bold text-slate-300">
                    Nv.{castleRegenLevel}
                  </span>
                </div>
                <p className="mt-1 text-[11px] text-slate-400">
                  Regenera <span className="font-bold text-emerald-300">{regenPerSec} HP/s</span> e reforça a defesa (+10 HP/s e +2 DEF por nível).
                </p>
              </div>
              <button
                type="button"
                onClick={onUpgradeRegen}
                disabled={gold < regenCost}
                className="font-mono-num w-full rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-emerald-500 disabled:opacity-40"
              >
                ▲ Reforçar Muralha ({regenCost}g)
              </button>
            </div>

            {/* 3. Tesouro Real */}
            <div className="flex flex-col justify-between gap-2.5 rounded-xl border border-slate-700/80 bg-slate-950/75 p-3">
              <div>
                <div className="flex items-center justify-between">
                  <span className="text-xs font-extrabold text-amber-300">🪙 Tesouro Real</span>
                  <span className="font-mono-num text-[11px] font-bold text-slate-300">
                    Nv.{castleGoldLevel}
                  </span>
                </div>
                <p className="mt-1 text-[11px] text-slate-400">
                  Bônus atual: <span className="font-bold text-amber-300">+{goldBonusPct}% moedas</span> ao derrotar monstros (+12% por nível).
                </p>
              </div>
              <button
                type="button"
                onClick={onUpgradeGold}
                disabled={gold < goldCost}
                className="font-mono-num w-full rounded-lg bg-amber-500 px-3 py-1.5 text-xs font-extrabold text-slate-950 hover:bg-amber-400 disabled:opacity-40"
              >
                ▲ Expandir Tesouro ({goldCost}g)
              </button>
            </div>

            {/* 4. Aura da Guarnição */}
            <div className="flex flex-col justify-between gap-2.5 rounded-xl border border-slate-700/80 bg-slate-950/75 p-3">
              <div>
                <div className="flex items-center justify-between">
                  <span className="text-xs font-extrabold text-rose-300">⚔️ Aura da Guarnição</span>
                  <span className="font-mono-num text-[11px] font-bold text-slate-300">
                    Nv.{castleAuraLevel}
                  </span>
                </div>
                <p className="mt-1 text-[11px] text-slate-400">
                  Concede <span className="font-bold text-rose-300">+{auraBonusPct}% Dano e HP</span> para todos os campeões (+7% por nível).
                </p>
              </div>
              <button
                type="button"
                onClick={onUpgradeAura}
                disabled={gold < auraCost}
                className="font-mono-num w-full rounded-lg bg-rose-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-rose-500 disabled:opacity-40"
              >
                ▲ Fortalecer Equipe ({auraCost}g)
              </button>
            </div>
          </div>

          {/* Desbloqueio de Campeões pelo nível do Castelo */}
          <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-3">
            <div className="mb-2 flex flex-wrap items-center justify-between gap-2 text-xs font-bold text-slate-300">
              <span>Recrutamento por Nível do Castelo</span>
              <span className="text-[11px] font-semibold text-sky-300">
                A cada 3 níveis do castelo desbloqueia um campeão
              </span>
            </div>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
              {nextUnlocks.map(({ tpl, reqLvl, unlocked }) => (
                <div
                  key={tpl.id}
                  className={`flex items-center gap-2 rounded-lg border px-2 py-1.5 ${
                    unlocked
                      ? 'border-emerald-500/45 bg-emerald-950/25'
                      : 'border-slate-800 bg-slate-900/60 opacity-80'
                  }`}
                >
                  <div className="h-8 w-8 shrink-0 overflow-hidden rounded-lg bg-slate-950">
                    <HeroPortrait heroId={tpl.id} className="h-full w-full" />
                  </div>
                  <div className="min-w-0">
                    <div className="truncate text-[11px] font-extrabold text-white">{tpl.name}</div>
                    <div className={`font-mono-num text-[10px] font-bold ${unlocked ? 'text-emerald-400' : 'text-sky-300'}`}>
                      {unlocked ? 'Liberado' : `🔒 Castelo ${reqLvl}`}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
