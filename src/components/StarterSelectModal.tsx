import React from 'react';
import { HERO_TEMPLATES } from '../game/constants';
import { StarterCharacterShowcase } from './StarterCharacterShowcase';

interface StarterSelectModalProps {
  onSelectStarter: (heroId: 'helena' | 'bruna') => void;
}

export const StarterSelectModal: React.FC<StarterSelectModalProps> = ({ onSelectStarter }) => {
  const starters = HERO_TEMPLATES.filter((t) => t.id === 'helena' || t.id === 'bruna');

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/82 p-3 backdrop-blur-sm">
      <div className="w-full max-w-4xl rounded-2xl border border-slate-700/70 bg-slate-900 p-4 shadow-2xl sm:p-5">
        <div className="text-center">
          <h2 className="font-display text-balance text-xl font-extrabold tracking-tight text-white sm:text-2xl">
            Com quem você quer começar sua aventura?
          </h2>
          <p className="mt-1 text-xs text-slate-300 sm:text-sm">
            Comece com 100 moedas · Passiva no Nv.5 · Habilidades no Nv.10/15 · Novo campeão a cada 3 níveis do Castelo (Elisa Nv.3, Junim Nv.6...)
          </p>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-3 sm:gap-4">
          {starters.map((tpl) => {
            const isArcher = tpl.id === 'helena';
            return (
              <button
                key={tpl.id}
                type="button"
                onClick={() => onSelectStarter(tpl.id as 'helena' | 'bruna')}
                className="group flex flex-col justify-between rounded-xl border border-slate-700/80 bg-slate-800/70 p-3.5 text-left transition-all duration-150 hover:-translate-y-0.5 hover:border-sky-400 hover:bg-slate-800 focus-visible:outline-2 focus-visible:outline-sky-400"
              >
                <div className="flex flex-col gap-3 sm:flex-row sm:items-stretch">
                  {/* Showcase animado de corpo inteiro do campeão */}
                  <div className="flex shrink-0 items-center justify-center overflow-hidden rounded-xl border border-slate-700/90 bg-slate-950">
                    <StarterCharacterShowcase
                      heroId={tpl.id}
                      className="h-44 w-36 sm:h-52 sm:w-44"
                    />
                  </div>

                  <div className="flex min-w-0 flex-1 flex-col justify-between">
                    <div>
                      <div className="font-display text-lg font-extrabold text-white group-hover:text-sky-300">
                        {tpl.name}
                      </div>
                      <div className="text-xs font-semibold text-amber-300">
                        {tpl.role} · {isArcher ? 'Ataque à distância' : 'Corpo a corpo ágil'}
                      </div>

                      <div className="font-mono-num mt-2 flex items-center gap-2 text-xs text-slate-300 tabular-nums">
                        <span>HP {tpl.baseHp}</span>
                        <span aria-hidden="true">·</span>
                        <span>ATK {tpl.baseAtk}</span>
                        <span aria-hidden="true">·</span>
                        <span>DEF {tpl.baseArmor}</span>
                      </div>

                      <div className="mt-2.5 space-y-1.5 text-[11.5px] leading-snug text-slate-300">
                        <p>
                          <strong className="text-emerald-400">Passiva (Nv.5):</strong> {tpl.passiveTitle} — {tpl.passiveDesc}
                        </p>
                        <p>
                          <strong className="text-sky-400">1ª Hab (Nv.10):</strong> {tpl.skill1Title}
                        </p>
                        <p>
                          <strong className="text-amber-300">2ª Hab (Nv.15):</strong> {tpl.skill2Title}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="mt-3 flex items-center justify-center rounded-lg bg-sky-600 px-4 py-2 text-xs font-bold text-white transition-colors group-hover:bg-sky-500">
                  Começar com {tpl.name}
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
