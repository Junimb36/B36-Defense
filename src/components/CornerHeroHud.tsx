import React, { useState } from 'react';
import {
  getHeroLevelUpCost,
  getHeroSkillsStatus,
  getHeroUnlockCastleLevel,
} from '../game/constants';
import { isItemBetterForSlot } from '../game/engine';
import { HeroPortrait } from '../game/portraits';
import { Hero, HeroId, SkillStatusView } from '../game/types';

interface CornerHeroHudProps {
  heroes: Hero[];
  selectedHero: Hero;
  gold: number;
  starterHeroId: HeroId | null;
  onSelectHero: (id: HeroId) => void;
  onLevelUpHero: (id: HeroId) => void;
  onLockedHeroClick: (heroName: string, reqCastleLevel: number) => void;
  onOpenHeroBag: (id: HeroId) => void;
}

const SkillArtwork: React.FC<{ heroId: HeroId; kind: 'passive' | 'skill1' | 'skill2' }> = ({
  heroId,
  kind,
}) => {
  if (heroId === 'helena') {
    if (kind === 'passive') {
      return (
        <svg viewBox="0 0 36 36" className="h-full w-full" aria-hidden="true">
          <rect width="36" height="36" fill="#172554" />
          <path d="M5 24 L25 9" stroke="#fde047" strokeWidth="2.4" strokeLinecap="round" />
          <polygon points="28,7 21,8 25,13" fill="#fef08a" />
          <path d="M9 29 L29 14" stroke="#a3e635" strokeWidth="2.4" strokeLinecap="round" />
          <polygon points="32,12 25,13 29,18" fill="#bef264" />
        </svg>
      );
    }
    if (kind === 'skill1') {
      return (
        <svg viewBox="0 0 36 36" className="h-full w-full" aria-hidden="true">
          <rect width="36" height="36" fill="#14332a" />
          {[
            [9, 6, 13, 25],
            [17, 4, 21, 28],
            [25, 7, 28, 25],
          ].map(([x1, y1, x2, y2], idx) => (
            <g key={idx}>
              <line x1={x1} y1={y1} x2={x2} y2={y2} stroke="#bef264" strokeWidth="2.2" strokeLinecap="round" />
              <polygon points={`${x2 + 1},${y2 + 3} ${x2 - 3},${y2 - 2} ${x2 + 3},${y2 - 3}`} fill="#a3e635" />
            </g>
          ))}
        </svg>
      );
    }
    return (
      <svg viewBox="0 0 36 36" className="h-full w-full" aria-hidden="true">
        <rect width="36" height="36" fill="#3b1d0a" />
        <ellipse cx="18" cy="27" rx="11" ry="4" fill="rgba(239,68,68,0.45)" stroke="#ef4444" strokeWidth="1.4" />
        <line x1="18" y1="5" x2="18" y2="25" stroke="#fde047" strokeWidth="3.2" strokeLinecap="round" />
        <polygon points="18,30 13,22 23,22" fill="#facc15" stroke="#ffffff" strokeWidth="0.9" />
      </svg>
    );
  }

  if (heroId === 'bruna') {
    if (kind === 'passive') {
      return (
        <svg viewBox="0 0 36 36" className="h-full w-full" aria-hidden="true">
          <rect width="36" height="36" fill="#3b0724" />
          <path
            d="M18 5 C24 13, 28 18, 25 26 C23 30, 19 31, 18 31 C15 31, 11 29, 10 24 C9 19, 13 15, 14 12 C15 15, 17 15, 18 5 Z"
            fill="#fb7185"
            stroke="#fde047"
            strokeWidth="1.4"
          />
          <circle cx="18" cy="23" r="4" fill="#fde047" />
        </svg>
      );
    }
    if (kind === 'skill1') {
      return (
        <svg viewBox="0 0 36 36" className="h-full w-full" aria-hidden="true">
          <rect width="36" height="36" fill="#2e1065" />
          <line x1="6" y1="28" x2="27" y2="9" stroke="#fda4af" strokeWidth="3.4" strokeLinecap="round" />
          <polygon points="30,6 22,9 27,14" fill="#ffffff" />
          <line x1="11" y1="19" x2="17" y2="25" stroke="#facc15" strokeWidth="2.4" strokeLinecap="round" />
          <circle cx="8" cy="28" r="2.2" fill="#fb7185" />
        </svg>
      );
    }
    return (
      <svg viewBox="0 0 36 36" className="h-full w-full" aria-hidden="true">
        <rect width="36" height="36" fill="#4c0519" />
        <ellipse cx="18" cy="18" rx="12" ry="7" fill="none" stroke="#fb7185" strokeWidth="2.2" />
        <ellipse cx="18" cy="18" rx="7" ry="12" fill="none" stroke="#fda4af" strokeWidth="1.8" strokeDasharray="5 3" />
        <circle cx="18" cy="18" r="3.8" fill="#fde047" />
      </svg>
    );
  }

  if (heroId === 'henrique') {
    if (kind === 'passive') {
      return (
        <svg viewBox="0 0 36 36" className="h-full w-full" aria-hidden="true">
          <rect width="36" height="36" fill="#052e16" />
          <rect x="15" y="7" width="6" height="22" rx="2" fill="#4ade80" />
          <rect x="7" y="15" width="22" height="6" rx="2" fill="#4ade80" />
          <circle cx="18" cy="18" r="3" fill="#bbf7d0" />
        </svg>
      );
    }
    if (kind === 'skill1') {
      return (
        <svg viewBox="0 0 36 36" className="h-full w-full" aria-hidden="true">
          <rect width="36" height="36" fill="#1e1b4b" />
          <path d="M10 9 H26 V19 C26 25, 18 29, 18 29 C18 29, 10 25, 10 19 Z" fill="#1d4ed8" stroke="#fbbf24" strokeWidth="2.2" />
          <circle cx="18" cy="18" r="4" fill="#fbbf24" />
        </svg>
      );
    }
    return (
      <svg viewBox="0 0 36 36" className="h-full w-full" aria-hidden="true">
        <rect width="36" height="36" fill="#082f49" />
        <circle cx="18" cy="18" r="11" fill="rgba(56,189,248,0.28)" stroke="#38bdf8" strokeWidth="2.4" />
        <path d="M12 18 L17 23 L25 13" fill="none" stroke="#e0f2fe" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    );
  }

  if (heroId === 'thiago') {
    if (kind === 'passive') {
      return (
        <svg viewBox="0 0 36 36" className="h-full w-full" aria-hidden="true">
          <rect width="36" height="36" fill="#422006" />
          <polygon points="18,4 22,13 31,12 24,19 29,28 19,24 12,30 14,20 6,15 15,13" fill="#fb923c" stroke="#fde047" strokeWidth="1.2" />
          <text x="18" y="21" textAnchor="middle" fontSize="9.5" fontWeight="900" fill="#ffffff">
            2x
          </text>
        </svg>
      );
    }
    if (kind === 'skill1') {
      return (
        <svg viewBox="0 0 36 36" className="h-full w-full" aria-hidden="true">
          <rect width="36" height="36" fill="#052e16" />
          <path d="M9 28 Q14 14 27 8" fill="none" stroke="#fde047" strokeWidth="3.2" strokeLinecap="round" />
          <circle cx="27" cy="9" r="4" fill="#facc15" />
          <path d="M12 11 A12 12 0 0 1 28 22" fill="none" stroke="#fb923c" strokeWidth="1.8" strokeDasharray="3 2" />
        </svg>
      );
    }
    return (
      <svg viewBox="0 0 36 36" className="h-full w-full" aria-hidden="true">
        <rect width="36" height="36" fill="#14532d" />
        <path d="M8 22 A11 11 0 1 1 28 22" fill="none" stroke="#fde047" strokeWidth="2.8" strokeLinecap="round" />
        <polygon points="29,24 24,18 31,17" fill="#fde047" />
        <circle cx="18" cy="18" r="4.5" fill="#4ade80" />
      </svg>
    );
  }

  if (kind === 'passive') {
    return (
      <svg viewBox="0 0 36 36" className="h-full w-full" aria-hidden="true">
        <rect width="36" height="36" fill="#064e3b" />
        <polygon points="18,5 21,14 31,14 23,20 26,30 18,24 10,30 13,20 5,14 15,14" fill="#f472b6" stroke="#a7f3d0" strokeWidth="1.4" />
      </svg>
    );
  }
  if (kind === 'skill1') {
    return (
      <svg viewBox="0 0 36 36" className="h-full w-full" aria-hidden="true">
        <rect width="36" height="36" fill="#0c4a6e" />
        <polygon points="18,6 28,15 24,28 12,28 8,15" fill="#7dd3fc" stroke="#f0f9ff" strokeWidth="1.8" />
        <line x1="18" y1="8" x2="18" y2="26" stroke="#ffffff" strokeWidth="1.4" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 36 36" className="h-full w-full" aria-hidden="true">
      <rect width="36" height="36" fill="#064e3b" />
      <path d="M18 29 C10 23, 7 18, 7 13 A6 6 0 0 1 18 11 A6 6 0 0 1 29 13 C29 18, 26 23, 18 29 Z" fill="#4ade80" stroke="#dcfce7" strokeWidth="1.5" />
    </svg>
  );
};

export const CornerHeroHud: React.FC<CornerHeroHudProps> = ({
  heroes,
  selectedHero,
  gold,
  starterHeroId,
  onSelectHero,
  onLevelUpHero,
  onLockedHeroClick,
  onOpenHeroBag,
}) => {
  const [hoveredSkill, setHoveredSkill] = useState<SkillStatusView | null>(null);

  const skills = getHeroSkillsStatus(selectedHero);
  const lvlUpCost = getHeroLevelUpCost(selectedHero.level);
  const canLevelUp = gold >= lvlUpCost;
  const hpPct = Math.max(0, Math.min(100, (selectedHero.hp / Math.max(1, selectedHero.maxHp)) * 100));
  const manaPct = Math.max(0, Math.min(100, (selectedHero.mana / Math.max(1, selectedHero.maxMana)) * 100));
  const hasBagUpgrade = selectedHero.bag.some((it) => isItemBetterForSlot(selectedHero, it, it.slot));

  return (
    <div className="pointer-events-none absolute inset-x-2.5 bottom-2.5 z-20 flex items-end justify-between gap-2">
      {/* Canto esquerdo inferior COMPACTO: Rosto do personagem + subir nível + habilidades + mochilinha do campeão */}
      <div className="pointer-events-auto relative rounded-xl border border-slate-700/85 bg-slate-950/90 p-2 shadow-2xl backdrop-blur-md">
        {hoveredSkill && (
          <div className="absolute -top-2 left-0 w-60 -translate-y-full rounded-lg border border-sky-400/70 bg-slate-950/95 p-2 text-[11px] shadow-xl">
            <div className="flex items-center justify-between gap-2 font-bold text-white">
              <span className="truncate">{hoveredSkill.name}</span>
              <span className="font-mono-num shrink-0 text-[10px] text-sky-300">
                {hoveredSkill.unlocked
                  ? hoveredSkill.kind === 'passive'
                    ? 'Passiva'
                    : hoveredSkill.cooldownRemaining > 0.05
                      ? `${hoveredSkill.cooldownRemaining.toFixed(1)}s`
                      : 'Pronta'
                  : `Nv.${hoveredSkill.reqLevel}`}
              </span>
            </div>
            <p className="mt-0.5 leading-snug text-slate-300">{hoveredSkill.desc}</p>
          </div>
        )}

        {/* Linha 1: Rosto + Nome/HP/Mana + Botão visível de Subir de Nível */}
        <div className="flex items-center gap-2">
          <div className="relative h-10 w-10 shrink-0 overflow-hidden rounded-lg border border-amber-400/80 bg-slate-900">
            <HeroPortrait heroId={selectedHero.id} className="h-full w-full" />
            <span className="font-mono-num absolute bottom-0 right-0 rounded-tl bg-slate-950/90 px-1 text-[9px] font-extrabold text-amber-300">
              {selectedHero.level}
            </span>
          </div>

          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <span className="font-display max-w-[78px] truncate text-xs font-extrabold text-white">
                {selectedHero.name}
              </span>
              <button
                type="button"
                onClick={() => onLevelUpHero(selectedHero.id)}
                disabled={!canLevelUp}
                className="font-mono-num shrink-0 whitespace-nowrap rounded-md border border-emerald-400/70 bg-emerald-600 px-2 py-0.5 text-[10px] font-extrabold text-white transition-colors hover:bg-emerald-500 disabled:cursor-not-allowed disabled:border-slate-700 disabled:bg-slate-800 disabled:text-slate-500"
                title={`Subir ${selectedHero.name} para Nível ${selectedHero.level + 1} (${lvlUpCost} moedas)`}
              >
                ▲ Nv · {lvlUpCost}g
              </button>
            </div>

            <div className="mt-1 flex items-center gap-1.5">
              <div className="h-1.5 w-24 overflow-hidden rounded-full bg-slate-800">
                <div
                  className="h-full bg-emerald-400 transition-[width] duration-150"
                  style={{ width: `${hpPct}%` }}
                />
              </div>
              <span className="font-mono-num text-[9px] font-bold text-slate-300">
                {Math.round(selectedHero.hp)}
              </span>
            </div>

            <div className="mt-0.5 flex items-center gap-1.5">
              <div className="h-1 w-24 overflow-hidden rounded-full bg-slate-800">
                <div
                  className="h-full bg-sky-400 transition-[width] duration-100"
                  style={{ width: `${manaPct}%` }}
                />
              </div>
              <span className="font-mono-num text-[8px] font-bold text-sky-300">
                {Math.floor(selectedHero.mana)}/{selectedHero.maxMana}
              </span>
            </div>
          </div>
        </div>

        {/* Linha 2: Habilidades embaixo + Mochila do campeão */}
        <div className="mt-1.5 flex items-center gap-1.5">
          {skills.map((sk) => {
            const isCooling = sk.unlocked && sk.cooldownMax > 0 && sk.cooldownRemaining > 0.05;
            const remainingPct = isCooling
              ? Math.max(0, Math.min(1, sk.cooldownRemaining / sk.cooldownMax))
              : 0;
            const clearedDeg = (1 - remainingPct) * 360;

            return (
              <button
                key={sk.kind}
                type="button"
                onMouseEnter={() => setHoveredSkill(sk)}
                onMouseLeave={() => setHoveredSkill(null)}
                onFocus={() => setHoveredSkill(sk)}
                onBlur={() => setHoveredSkill(null)}
                aria-label={sk.name}
                className={`relative h-9 w-9 overflow-hidden rounded-lg border transition-all duration-150 ${
                  !sk.unlocked
                    ? 'border-slate-800 bg-slate-900'
                    : isCooling
                      ? 'border-slate-600 bg-slate-950'
                      : 'border-amber-400/80 shadow-[0_0_10px_rgba(251,191,36,0.35)]'
                }`}
              >
                <div
                  className={`h-full w-full transition-[filter] duration-150 ${
                    !sk.unlocked
                      ? 'brightness-[0.28] grayscale'
                      : isCooling
                        ? 'brightness-100'
                        : 'brightness-110'
                  }`}
                >
                  <SkillArtwork heroId={selectedHero.id} kind={sk.kind} />
                </div>

                {isCooling && (
                  <div
                    className="pointer-events-none absolute inset-0"
                    style={{
                      background: `conic-gradient(from 0deg, transparent ${clearedDeg}deg, rgba(2, 6, 23, 0.86) ${clearedDeg}deg)`,
                    }}
                  />
                )}

                {isCooling && (
                  <span className="font-mono-num pointer-events-none absolute inset-0 flex items-center justify-center text-[10px] font-extrabold text-white drop-shadow-[0_1px_2px_rgba(0,0,0,0.95)]">
                    {sk.cooldownRemaining >= 10
                      ? Math.ceil(sk.cooldownRemaining)
                      : sk.cooldownRemaining.toFixed(1)}
                  </span>
                )}

                {sk.kind === 'passive' && (
                  <span className="pointer-events-none absolute inset-x-0 top-0 bg-slate-950/80 text-center text-[6.5px] font-extrabold tracking-wider text-emerald-300/95 uppercase">
                    Passiva
                  </span>
                )}

                {!sk.unlocked && (
                  <span className="font-mono-num pointer-events-none absolute inset-x-0 bottom-0 bg-slate-950/90 text-center text-[8px] font-extrabold text-amber-300">
                    Nv.{sk.reqLevel}
                  </span>
                )}
              </button>
            );
          })}

          <div className="mx-0.5 h-7 w-px bg-slate-800" />

          <button
            type="button"
            onClick={() => onOpenHeroBag(selectedHero.id)}
            title={`Abrir mochila e armaduras de ${selectedHero.name} (${selectedHero.bag.length}/20)`}
            className="relative flex h-9 items-center gap-1 rounded-lg border border-amber-500/55 bg-amber-500/15 px-2 text-[11px] font-extrabold text-amber-200 transition-colors hover:bg-amber-500/25"
          >
            <span className="text-sm leading-none">🎒</span>
            <span className="font-mono-num whitespace-nowrap">{selectedHero.bag.length}/20</span>
            {hasBagUpgrade && (
              <span
                className="absolute -right-1 -top-1 flex h-3.5 w-3.5 items-center justify-center rounded-full bg-emerald-500 text-[8px] font-black text-slate-950 shadow"
                title="Há item melhor na mochila"
              >
                ▲
              </span>
            )}
          </button>
        </div>
      </div>

      {/* Canto direito inferior COMPACTO: Seleção de campeões (desbloqueio via Castelo) */}
      <div className="pointer-events-auto flex items-center gap-1 rounded-xl border border-slate-700/85 bg-slate-950/90 p-1.5 shadow-2xl backdrop-blur-md">
        {heroes.map((h) => {
          const isSel = h.id === selectedHero.id;
          if (!h.unlocked) {
            const reqCastleLevel = getHeroUnlockCastleLevel(h.id, starterHeroId);
            return (
              <div key={h.id} className="relative">
                <button
                  type="button"
                  onClick={() => onLockedHeroClick(h.name, reqCastleLevel)}
                  title={`${h.name} (${h.role}) — Desbloqueia no Castelo Nv.${reqCastleLevel}`}
                  className="relative h-9 w-9 overflow-hidden rounded-lg border border-dashed border-slate-600/90 bg-slate-900/90 transition-transform hover:scale-105 hover:border-sky-400/80"
                >
                  <HeroPortrait
                    heroId={h.id}
                    className="h-full w-full opacity-55 grayscale contrast-110"
                  />
                  <span className="font-mono-num pointer-events-none absolute inset-x-0 bottom-0 bg-slate-950/90 py-0.5 text-center text-[7.5px] font-extrabold leading-none text-sky-300">
                    🔒Nv.{reqCastleLevel}
                  </span>
                </button>
                {h.bag.length > 0 && (
                  <button
                    type="button"
                    onClick={(ev) => {
                      ev.stopPropagation();
                      onOpenHeroBag(h.id);
                    }}
                    title={`Ver ${h.bag.length} item(ns) guardados na mochila de ${h.name}`}
                    className="font-mono-num absolute -right-1 -top-1.5 rounded bg-amber-500 px-1 text-[8px] font-black text-slate-950 shadow hover:bg-amber-400"
                  >
                    🎒{h.bag.length}
                  </button>
                )}
              </div>
            );
          }

          const hasUpgrade = h.bag.some((it) => isItemBetterForSlot(h, it, it.slot));
          return (
            <button
              key={h.id}
              type="button"
              onClick={() => onSelectHero(h.id)}
              title={`${h.name} · Nv.${h.level} · Mochila ${h.bag.length}/20`}
              className={`relative h-9 w-9 overflow-hidden rounded-lg border-2 transition-transform ${
                isSel
                  ? 'scale-105 border-sky-400 shadow-[0_0_10px_rgba(56,189,248,0.45)]'
                  : 'border-slate-700 opacity-85 hover:opacity-100'
              }`}
            >
              <HeroPortrait heroId={h.id} className="h-full w-full" />
              <span className="font-mono-num absolute bottom-0 right-0 rounded-tl bg-slate-950/90 px-1 text-[8px] font-bold text-amber-300">
                {h.level}
              </span>
              {hasUpgrade && (
                <span className="absolute left-0.5 top-0.5 h-2 w-2 rounded-full bg-emerald-400 shadow" />
              )}
              {h.dead && (
                <span className="absolute inset-0 flex items-center justify-center bg-slate-950/70 text-[10px]">
                  💀
                </span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
};
