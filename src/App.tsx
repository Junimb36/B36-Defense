import React, { useEffect, useRef, useState } from 'react';
import { BagModal } from './components/BagModal';
import { CastleModal } from './components/CastleModal';
import { CornerHeroHud } from './components/CornerHeroHud';
import { StarterSelectModal } from './components/StarterSelectModal';
import { TitleScreen } from './components/TitleScreen';
import { drawArenaScene } from './game/canvasRenderer';
import {
  HERO_TEMPLATES,
  SPECIES_DEFS,
  getCastleAuraUpgradeCost,
  getCastleGoldUpgradeCost,
  getCastleRegenUpgradeCost,
  getCastleTurretUpgradeCost,
  getCastleUpgradeCost,
  getHeroUnlockCastleLevel,
} from './game/constants';
import {
  GameEngineContext,
  createInitialContext,
  damageEnemy,
  equipBestForHero,
  equipItemFromBag,
  getLaneY,
  repairCastleNow,
  retryKeepProgress,
  selectStarterHero,
  sellBagItem,
  sellWeakestForHero,
  unequipHeroSlot,
  updateSimulation,
  upgradeAllSlotsForHero,
  upgradeCastleAura,
  upgradeCastleGold,
  upgradeCastleLevel,
  upgradeCastleRegen,
  upgradeCastleTurret,
  upgradeHeroLevel,
  upgradeHeroSlot,
} from './game/engine';
import { HeroPortrait } from './game/portraits';
import { SoundEngine } from './game/sound';
import { HeroId, SlotKey } from './game/types';

export default function App() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const shellRef = useRef<HTMLDivElement | null>(null);
  const engineRef = useRef<GameEngineContext>(createInitialContext(1200, 620));
  const [, setTick] = useState(0);
  const [muted, setMuted] = useState(false);

  const forceRender = () => setTick((t) => (t + 1) % 1000000);

  useEffect(() => {
    const syncSize = () => {
      const shell = shellRef.current;
      const canvas = canvasRef.current;
      if (!shell || !canvas) return;
      const rect = shell.getBoundingClientRect();
      const targetW = Math.max(640, Math.floor(rect.width || 1100));
      const targetH = Math.max(380, Math.floor(rect.height || 540));
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      const pixelW = Math.floor(targetW * dpr);
      const pixelH = Math.floor(targetH * dpr);

      if (
        canvas.width !== pixelW ||
        canvas.height !== pixelH ||
        engineRef.current.canvasWidth !== targetW ||
        engineRef.current.canvasHeight !== targetH
      ) {
        canvas.width = pixelW;
        canvas.height = pixelH;
        engineRef.current.canvasWidth = targetW;
        engineRef.current.canvasHeight = targetH;
        for (const h of engineRef.current.heroes) {
          if (!h.dead) h.y = getLaneY(engineRef.current, h.lane);
        }
      }
    };

    syncSize();
    window.addEventListener('resize', syncSize);

    let animId = 0;
    let lastTime = performance.now();
    let uiAcc = 0;

    const loop = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;
      syncSize();
      updateSimulation(engineRef.current, dt);
      if (canvasRef.current) {
        const dpr = Math.min(2, window.devicePixelRatio || 1);
        drawArenaScene(canvasRef.current, engineRef.current, dpr);
      }
      uiAcc += dt;
      if (uiAcc >= 0.08) {
        uiAcc = 0;
        forceRender();
      }
      animId = requestAnimationFrame(loop);
    };

    animId = requestAnimationFrame(loop);

    const onKeyDown = (ev: KeyboardEvent) => {
      const st = engineRef.current.state;
      if (ev.key === 'Escape' && (st.bagModalOpen || st.castleModalOpen)) {
        st.bagModalOpen = false;
        st.castleModalOpen = false;
        forceRender();
      } else if (ev.key === ' ' && st.phase === 'PLAYING' && !st.bagModalOpen && !st.castleModalOpen) {
        ev.preventDefault();
        st.paused = !st.paused;
        forceRender();
      }
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', syncSize);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, []);

  const engine = engineRef.current;
  const { state, heroes } = engine;
  const selectedHero =
    heroes.find((h) => h.id === state.selectedHeroId && h.unlocked) ||
    heroes.find((h) => h.unlocked) ||
    heroes[0];
  const bagHero = heroes.find((h) => h.id === (state.bagHeroId || selectedHero.id)) || selectedHero;

  const spIdx = Math.max(0, Math.min(SPECIES_DEFS.length - 1, state.speciesIndex || 0));
  const curSp = SPECIES_DEFS[spIdx];
  const castleUpgradeCost = getCastleUpgradeCost(state.castleLevel || 1);
  const anyCastleUpgradeAffordable =
    state.gold >= castleUpgradeCost ||
    state.gold >= getCastleTurretUpgradeCost(state.castleTurretLevel || 0) ||
    state.gold >= getCastleRegenUpgradeCost(state.castleRegenLevel || 1) ||
    state.gold >= getCastleGoldUpgradeCost(state.castleGoldLevel || 1) ||
    state.gold >= getCastleAuraUpgradeCost(state.castleAuraLevel || 0);
  const lockedHeroesSorted = HERO_TEMPLATES.map((tpl) => ({
    tpl,
    hero: heroes.find((h) => h.id === tpl.id),
    reqLvl: getHeroUnlockCastleLevel(tpl.id, state.starterHeroId),
  }))
    .filter((entry) => entry.hero && !entry.hero.unlocked)
    .sort((a, b) => a.reqLvl - b.reqLvl);
  const nextLockedEntry = lockedHeroesSorted[0] || null;
  const anySubUpgradeAffordable =
    state.gold >= getCastleTurretUpgradeCost(state.castleTurretLevel || 0) ||
    state.gold >= getCastleRegenUpgradeCost(state.castleRegenLevel || 1) ||
    state.gold >= getCastleGoldUpgradeCost(state.castleGoldLevel || 1) ||
    state.gold >= getCastleAuraUpgradeCost(state.castleAuraLevel || 0);

  const handleCanvasClick = (ev: React.MouseEvent<HTMLCanvasElement>) => {
    SoundEngine.unlock();
    if (state.phase !== 'PLAYING' || state.gameOver) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const cx = (ev.clientX - rect.left) * (engineRef.current.canvasWidth / Math.max(1, rect.width));
    const cy = (ev.clientY - rect.top) * (engineRef.current.canvasHeight / Math.max(1, rect.height));

    for (const h of heroes) {
      if (h.unlocked && Math.hypot(h.x - cx, h.y - cy) < 48) {
        state.selectedHeroId = h.id;
        forceRender();
        return;
      }
    }

    for (const e of engine.enemies) {
      if (e.hp > 0 && Math.hypot(e.x - cx, e.y - cy) < 44) {
        const activeHero = heroes.find((h) => h.unlocked && !h.dead && h.id === state.selectedHeroId) || heroes.find((h) => h.unlocked && !h.dead);
        if (activeHero) {
          SoundEngine.hit();
          damageEnemy(engine, e, activeHero.atk * 0.65, activeHero, '#fde047', false);
          forceRender();
        }
        return;
      }
    }
  };

  return (
    <div className="flex h-screen w-screen flex-col overflow-hidden bg-[#070b14] text-slate-100">
      {/* Barra superior única da Arena com Moedas, Ondas, Monstros Mortos e Castelo */}
      <header className="flex h-11 shrink-0 items-center justify-between gap-4 border-b border-slate-800 bg-slate-950/90 px-4">
        <div className="flex items-center gap-3">
          <span className="font-display text-base font-extrabold tracking-tight text-white whitespace-nowrap">
            B36 Defense
          </span>
        </div>

        <div className="font-mono-num flex items-center gap-5 text-xs sm:text-sm">
          <div className="flex items-center gap-1.5">
            <span className="text-slate-400">Onda</span>
            <span className="font-extrabold text-sky-300">{state.wave}</span>
            <span className="hidden text-xs text-slate-500 md:inline">
              · {curSp.name} ({state.speciesKills}/{curSp.killsRequired})
            </span>
          </div>
          <span className="text-slate-700" aria-hidden="true">/</span>
          <div className="flex items-center gap-1.5">
            <span className="text-slate-400">Monstros Mortos</span>
            <span className="font-extrabold text-rose-300">{state.kills}</span>
          </div>
          <span className="text-slate-700" aria-hidden="true">/</span>
          <div className="flex items-center gap-1.5">
            <span className="text-slate-400">Moedas</span>
            <span className="font-extrabold text-amber-300">{state.gold}</span>
          </div>
          <span className="hidden text-slate-700 lg:inline" aria-hidden="true">/</span>
          <div className="hidden items-center gap-1.5 lg:flex">
            <span className="text-slate-400">Castelo</span>
            <span className="font-extrabold text-emerald-300">
              {Math.round(state.castleHp)}/{state.castleMaxHp}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => {
              SoundEngine.unlock();
              if (!state.gameOver && state.phase === 'PLAYING') {
                state.paused = !state.paused;
                forceRender();
              }
            }}
            className="rounded-lg border border-slate-700 bg-slate-800 px-3 py-1.5 text-xs font-bold text-slate-200 hover:bg-slate-700 whitespace-nowrap"
          >
            {state.paused ? 'Retomar' : 'Pausar'}
          </button>
          <button
            type="button"
            onClick={() => {
              const m = SoundEngine.toggleMute();
              setMuted(m);
            }}
            className="rounded-lg border border-slate-700 bg-slate-800 px-3 py-1.5 text-xs font-bold text-slate-200 hover:bg-slate-700 whitespace-nowrap"
          >
            {muted ? 'Som Mudo' : 'Som Ligado'}
          </button>
          <button
            type="button"
            onClick={() => {
              SoundEngine.unlock();
              engineRef.current = createInitialContext(
                engineRef.current.canvasWidth,
                engineRef.current.canvasHeight
              );
              forceRender();
            }}
            className="rounded-lg border border-rose-500/40 bg-rose-950/60 px-3 py-1.5 text-xs font-bold text-rose-200 hover:bg-rose-900/70 whitespace-nowrap"
          >
            Reiniciar
          </button>
        </div>
      </header>

      {/* Única Tela da Arena ocupando o restante do viewport */}
      <main ref={shellRef} className="relative flex-1 min-h-0 overflow-hidden bg-[#081020]">
        <canvas
          ref={canvasRef}
          onClick={handleCanvasClick}
          className="block h-full w-full cursor-crosshair"
        />

        {/* Botões do Castelo ancorados acima do castelo na arena */}
        {state.phase === 'PLAYING' && (
          <div className="absolute left-3 top-3 z-10 flex flex-col items-start gap-1.5">
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => {
                  SoundEngine.unlock();
                  upgradeCastleLevel(engine);
                  forceRender();
                }}
                disabled={state.gold < castleUpgradeCost}
                className="font-mono-num flex items-center gap-1.5 rounded-lg border border-amber-400/80 bg-amber-500 px-3 py-1.5 text-xs font-black text-slate-950 shadow-lg transition-colors hover:bg-amber-400 disabled:cursor-not-allowed disabled:border-slate-700 disabled:bg-slate-900/90 disabled:text-slate-400"
                title={`Upar Castelo para Nv.${(state.castleLevel || 1) + 1} (${castleUpgradeCost}g) — A cada 3 níveis desbloqueia um campeão`}
              >
                <span>▲ Upar Castelo Nv.{state.castleLevel}</span>
                <span className="rounded bg-slate-950/20 px-1.5 py-0.5 text-[11px] font-extrabold">
                  {castleUpgradeCost}g
                </span>
              </button>

              <button
                type="button"
                onClick={() => {
                  SoundEngine.unlock();
                  state.castleModalOpen = true;
                  forceRender();
                }}
                className={`flex items-center gap-1.5 rounded-lg border bg-slate-950/90 px-2.5 py-1.5 text-xs font-extrabold text-emerald-300 shadow-lg backdrop-blur-sm transition-colors hover:border-emerald-300 hover:bg-slate-900 ${
                  anyCastleUpgradeAffordable || anySubUpgradeAffordable
                    ? 'border-emerald-400/85'
                    : 'border-slate-700/80'
                }`}
                title="Abrir melhorias do Castelo (Torre Balista, Alvenaria, Tesouro e Aura)"
              >
                <span>🏰 Melhorias</span>
              </button>
            </div>

            {nextLockedEntry ? (
              <button
                type="button"
                onClick={() => {
                  SoundEngine.unlock();
                  state.notice = `🏰 Castelo Nv.${nextLockedEntry.reqLvl} libera ${nextLockedEntry.tpl.name} (${nextLockedEntry.tpl.role})! A cada 3 níveis desbloqueia um campeão.`;
                  forceRender();
                }}
                className="flex items-center gap-2 rounded-lg border border-sky-400/45 bg-slate-950/88 px-2 py-1 text-left shadow-lg backdrop-blur-sm transition-colors hover:border-sky-300"
                title={`Próximo desbloqueio: ${nextLockedEntry.tpl.name} no Castelo Nv.${nextLockedEntry.reqLvl}`}
              >
                <div className="relative h-7 w-7 shrink-0 overflow-hidden rounded-md border border-slate-600 bg-slate-900">
                  <HeroPortrait
                    heroId={nextLockedEntry.tpl.id}
                    className="h-full w-full opacity-75 grayscale"
                  />
                  <span className="absolute bottom-0 right-0 rounded-tl bg-slate-950/90 px-0.5 text-[7px] leading-none">
                    🔒
                  </span>
                </div>
                <div className="leading-tight">
                  <div className="text-[11px] font-extrabold text-white">
                    Próximo: <span className="text-sky-300">{nextLockedEntry.tpl.name}</span>{' '}
                    <span className="font-mono-num text-amber-300">· Castelo Nv.{nextLockedEntry.reqLvl}</span>
                  </div>
                  <div className="text-[9.5px] font-semibold text-slate-400">
                    A cada 3 níveis do castelo desbloqueia um campeão
                  </div>
                </div>
              </button>
            ) : (
              <div className="rounded-lg border border-emerald-500/35 bg-slate-950/80 px-2.5 py-1 text-[10px] font-bold text-emerald-300 backdrop-blur-sm">
                ✓ Todos os campeões liberados
              </div>
            )}
          </div>
        )}

        {/* Aviso discreto no canto superior direito da arena */}
        {state.notice && (
          <div className="pointer-events-none absolute right-3 top-3 z-10 max-w-sm rounded-lg border border-sky-400/35 bg-slate-950/85 px-3 py-2 text-xs text-slate-200 shadow-lg backdrop-blur-sm">
            {state.notice}
          </div>
        )}

        {/* HUD no canto inferior da tela: rosto do personagem + habilidades com tempo de recarga abaixo */}
        {state.phase === 'PLAYING' && selectedHero && (
          <CornerHeroHud
            heroes={heroes}
            selectedHero={selectedHero}
            gold={state.gold}
            starterHeroId={state.starterHeroId}
            onSelectHero={(id: HeroId) => {
              state.selectedHeroId = id;
              forceRender();
            }}
            onLevelUpHero={(id: HeroId) => {
              SoundEngine.unlock();
              upgradeHeroLevel(engine, id);
              forceRender();
            }}
            onLockedHeroClick={(heroName: string, reqCastleLevel: number) => {
              state.notice = `🏰 Melhore o Castelo para o Nv.${reqCastleLevel} para desbloquear ${heroName}!`;
              forceRender();
            }}
            onOpenHeroBag={(id: HeroId) => {
              state.bagHeroId = id;
              state.inspectedItemId = null;
              state.bagModalOpen = true;
              forceRender();
            }}
          />
        )}

        {/* Tela inicial com castelo à noite e botão Jogar */}
        {state.phase === 'TITLE_MENU' && (
          <div className="fixed inset-0 z-50">
            <TitleScreen
              onPlay={() => {
                SoundEngine.unlock();
                state.phase = 'STARTER_SELECT';
                forceRender();
              }}
            />
          </div>
        )}

        {/* Seleção inicial (Arqueira ou Mercenária) */}
        {state.phase === 'STARTER_SELECT' && (
          <StarterSelectModal
            onSelectStarter={(starterId) => {
              SoundEngine.unlock();
              selectStarterHero(engine, starterId);
              forceRender();
            }}
          />
        )}

        {/* Modal de Derrota */}
        {state.gameOver && (
          <div className="absolute inset-0 z-40 flex flex-col items-center justify-center bg-slate-950/85 p-6 text-center backdrop-blur-sm">
            <h2 className="font-display text-3xl font-extrabold text-rose-400">
              O Castelo Caiu
            </h2>
            <p className="mt-2 max-w-md text-sm text-slate-300">
              Você alcançou a Onda {state.wave} com {state.kills} monstros mortos e {state.gold} moedas.
            </p>
            <div className="mt-5 flex flex-wrap justify-center gap-3">
              <button
                type="button"
                onClick={() => {
                  SoundEngine.unlock();
                  retryKeepProgress(engine);
                  forceRender();
                }}
                className="rounded-lg bg-amber-500 px-4 py-2 text-xs font-extrabold text-slate-950 hover:bg-amber-400"
              >
                Tentar Novamente (Manter Progresso)
              </button>
              <button
                type="button"
                onClick={() => {
                  SoundEngine.unlock();
                  engineRef.current = createInitialContext(
                    engineRef.current.canvasWidth,
                    engineRef.current.canvasHeight
                  );
                  forceRender();
                }}
                className="rounded-lg border border-slate-600 bg-slate-800 px-4 py-2 text-xs font-bold text-white hover:bg-slate-700"
              >
                Novo Jogo do Zero
              </button>
            </div>
          </div>
        )}
      </main>

      {/* Modal de Equipamentos e Mochila (20 slots) sem sair da única tela da arena */}
      {bagHero && (
        <BagModal
          open={state.bagModalOpen}
          heroes={heroes}
          selectedHero={bagHero}
          starterHeroId={state.starterHeroId}
          gold={state.gold}
          bagFilter={state.bagFilter}
          inspectedItemId={state.inspectedItemId}
          onClose={() => {
            state.bagModalOpen = false;
            forceRender();
          }}
          onSelectHero={(id: HeroId) => {
            state.bagHeroId = id;
            const target = heroes.find((h) => h.id === id);
            if (target?.unlocked) state.selectedHeroId = id;
            state.inspectedItemId = null;
            forceRender();
          }}
          onSetFilter={(f: 'all' | SlotKey) => {
            state.bagFilter = f;
            state.inspectedItemId = null;
            forceRender();
          }}
          onSetInspectedItem={(id: number | null) => {
            state.inspectedItemId = id;
            forceRender();
          }}
          onEquipItem={(hId, iId) => {
            equipItemFromBag(engine, hId, iId);
            forceRender();
          }}
          onSellItem={(hId, iId) => {
            sellBagItem(engine, hId, iId);
            forceRender();
          }}
          onUnequipSlot={(hId, sKey) => {
            unequipHeroSlot(engine, hId, sKey);
            forceRender();
          }}
          onUpgradeSlot={(hId, sKey) => {
            upgradeHeroSlot(engine, hId, sKey);
            forceRender();
          }}
          onEquipBest={(hId) => {
            equipBestForHero(engine, hId);
            forceRender();
          }}
          onSellWeak={(hId) => {
            sellWeakestForHero(engine, hId);
            forceRender();
          }}
          onUpgradeAllSlots={(hId) => {
            upgradeAllSlotsForHero(engine, hId);
            forceRender();
          }}
        />
      )}

      <CastleModal
        open={state.castleModalOpen}
        gold={state.gold}
        castleHp={state.castleHp}
        castleMaxHp={state.castleMaxHp}
        castleLevel={state.castleLevel}
        castleDefense={state.castleDefense}
        castleTurretLevel={state.castleTurretLevel}
        castleRegenLevel={state.castleRegenLevel}
        castleGoldLevel={state.castleGoldLevel}
        castleAuraLevel={state.castleAuraLevel}
        heroes={heroes}
        starterHeroId={state.starterHeroId}
        onClose={() => {
          state.castleModalOpen = false;
          forceRender();
        }}
        onUpgradeCastle={() => {
          SoundEngine.unlock();
          upgradeCastleLevel(engine);
          forceRender();
        }}
        onUpgradeTurret={() => {
          SoundEngine.unlock();
          upgradeCastleTurret(engine);
          forceRender();
        }}
        onUpgradeRegen={() => {
          SoundEngine.unlock();
          upgradeCastleRegen(engine);
          forceRender();
        }}
        onUpgradeGold={() => {
          SoundEngine.unlock();
          upgradeCastleGold(engine);
          forceRender();
        }}
        onUpgradeAura={() => {
          SoundEngine.unlock();
          upgradeCastleAura(engine);
          forceRender();
        }}
        onRepairCastle={() => {
          SoundEngine.unlock();
          repairCastleNow(engine);
          forceRender();
        }}
      />
    </div>
  );
}
