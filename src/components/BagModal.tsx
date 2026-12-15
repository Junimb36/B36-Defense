import React, { useMemo, useRef, useState } from 'react';
import {
  RARITIES,
  SLOT_DEFS,
  getHeroUnlockCastleLevel,
  getSlotDisplayLabel,
  getSlotUpgradeCost,
  getSlotUpgradeMultiplier,
} from '../game/constants';
import { getTotalSlotsUpgradeCost, isItemBetterForSlot } from '../game/engine';
import { HeroPortrait } from '../game/portraits';
import { EquipmentItem, Hero, HeroId, SlotKey } from '../game/types';
import { EquipmentItemIcon } from './EquipmentItemIcon';
import { StarterCharacterShowcase } from './StarterCharacterShowcase';

interface BagModalProps {
  open: boolean;
  heroes: Hero[];
  selectedHero: Hero;
  starterHeroId: HeroId | null;
  gold: number;
  bagFilter: 'all' | SlotKey;
  inspectedItemId: number | null;
  onClose: () => void;
  onSelectHero: (id: HeroId) => void;
  onSetFilter: (filter: 'all' | SlotKey) => void;
  onSetInspectedItem: (id: number | null) => void;
  onEquipItem: (heroId: HeroId, itemId: number) => void;
  onSellItem: (heroId: HeroId, itemId: number) => void;
  onUnequipSlot: (heroId: HeroId, slotKey: SlotKey) => void;
  onUpgradeSlot: (heroId: HeroId, slotKey: SlotKey) => void;
  onEquipBest: (heroId: HeroId) => void;
  onSellWeak: (heroId: HeroId) => void;
  onUpgradeAllSlots: (heroId: HeroId) => void;
}

interface PopoverAnchor {
  left: number;
  top: number;
}

function formatItemStatParts(item: EquipmentItem, mult = 1, pctMult = 1): string[] {
  const parts: string[] = [];
  if (item.atkBonus > 0) parts.push(`Dano +${Math.round(item.atkBonus * mult)}`);
  if (item.atkSpeedBonus > 0) {
    parts.push(`Vel.Atq +${(item.atkSpeedBonus * pctMult).toFixed(2)}/s`);
  }
  if (item.critChanceBonus > 0) {
    parts.push(`Crít. +${Math.round(item.critChanceBonus * pctMult * 100)}%`);
  }
  if (item.critDmgBonus > 0) {
    parts.push(`Dano Crít. +${Math.round(item.critDmgBonus * pctMult * 100)}%`);
  }
  if (item.armorBonus > 0) parts.push(`DEF +${Math.round(item.armorBonus * mult)}`);
  if (item.hpBonus > 0) parts.push(`HP +${Math.round(item.hpBonus * mult)}`);
  if (item.speedBonus > 0) {
    parts.push(`Mov +${Math.round(item.speedBonus * (1 + (pctMult - 1) * 0.8))}`);
  }
  if (item.regenPctPerSec > 0) parts.push(`Regen +${item.regenPctPerSec.toFixed(1)}%/s`);
  return parts;
}

export const BagModal: React.FC<BagModalProps> = ({
  open,
  heroes,
  selectedHero,
  starterHeroId,
  gold,
  bagFilter,
  inspectedItemId,
  onClose,
  onSelectHero,
  onSetFilter,
  onSetInspectedItem,
  onEquipItem,
  onSellItem,
  onUnequipSlot,
  onUpgradeSlot,
  onEquipBest,
  onSellWeak,
  onUpgradeAllSlots,
}) => {
  const modalCardRef = useRef<HTMLDivElement | null>(null);
  const [selectedEquippedSlot, setSelectedEquippedSlot] = useState<SlotKey | null>(null);
  const [popoverAnchor, setPopoverAnchor] = useState<PopoverAnchor | null>(null);

  React.useEffect(() => {
    if (!open) {
      setSelectedEquippedSlot(null);
      setPopoverAnchor(null);
    }
  }, [open]);

  const weakBagSummary = useMemo(() => {
    const rank = (id: string) => {
      const i = RARITIES.findIndex((r) => r.id === id);
      return i === -1 ? 0 : i;
    };
    let count = 0;
    let totalGold = 0;
    for (const item of selectedHero.bag) {
      const eq = selectedHero.slots[item.slot]?.item;
      if (
        eq &&
        (rank(item.rarityId) < rank(eq.rarityId) ||
          (rank(item.rarityId) === rank(eq.rarityId) && item.powerScore <= eq.powerScore * 1.01))
      ) {
        count += 1;
        totalGold += item.sellValue;
      }
    }
    return { count, totalGold };
  }, [selectedHero.bag, selectedHero.slots]);

  if (!open) return null;

  const filteredItems = selectedHero.bag.filter((it) =>
    bagFilter === 'all' ? true : it.slot === bagFilter
  );
  const inspectedBagItem = selectedHero.bag.find((it) => it.id === inspectedItemId) || null;
  const inspectedSlotObj = selectedEquippedSlot ? selectedHero.slots[selectedEquippedSlot] : null;
  const inspectedSlotItem = inspectedSlotObj?.item || null;

  const totalUpgradeAllCost = getTotalSlotsUpgradeCost(selectedHero);
  const reqCastleLevel = getHeroUnlockCastleLevel(selectedHero.id, starterHeroId);
  const isLocked = !selectedHero.unlocked;
  const bagFull = selectedHero.bag.length >= 20;

  const critChancePct = Math.round((selectedHero.critChance || 0.15) * 100);
  const critDmgPct = Math.round((selectedHero.critDmg || 2.0) * 100);
  const effectiveAtkRate =
    selectedHero.attackRate || 1 / Math.max(0.1, selectedHero.attackInterval || 1);

  const computeAnchorFromButton = (el: HTMLElement) => {
    const card = modalCardRef.current;
    if (!card) return;
    const cardRect = card.getBoundingClientRect();
    const btnRect = el.getBoundingClientRect();
    const popW = 264;
    const popH = 215;

    const spaceRight = cardRect.right - btnRect.right;
    const left =
      spaceRight >= popW + 14
        ? btnRect.right - cardRect.left + 8
        : Math.max(10, btnRect.left - cardRect.left - popW - 8);

    const maxTop = Math.max(58, cardRect.height - popH - 10);
    const top = Math.max(58, Math.min(maxTop, btnRect.top - cardRect.top - 12));
    setPopoverAnchor({ left, top });
  };

  const closePopover = () => {
    onSetInspectedItem(null);
    setSelectedEquippedSlot(null);
    setPopoverAnchor(null);
  };

  const renderPaperDollSlot = (slotKey: SlotKey) => {
    const slot = selectedHero.slots[slotKey];
    const label = getSlotDisplayLabel(selectedHero.id, slotKey);
    const item = slot.item;
    const isSel = selectedEquippedSlot === slotKey && !inspectedBagItem;
    const isDeus = item?.rarityId === 'deus';
    const isSupremo = item?.rarityId === 'supremo';

    const slotBody = (
      <button
        type="button"
        onClick={(e) => {
          onSetInspectedItem(null);
          if (isSel) {
            setSelectedEquippedSlot(null);
            setPopoverAnchor(null);
          } else {
            computeAnchorFromButton(e.currentTarget);
            setSelectedEquippedSlot(slotKey);
          }
        }}
        style={{
          borderColor: isSel ? '#facc15' : !isDeus && item ? item.rarityColor : undefined,
        }}
        className={`flex w-full flex-col items-center gap-0.5 rounded-[10px] border bg-slate-900/95 px-1.5 py-1.5 text-center transition-transform hover:scale-[1.03] ${
          isSel ? 'ring-2 ring-amber-400/65' : isDeus ? 'border-transparent' : isSupremo ? 'supremo-border' : 'border-slate-700/80'
        }`}
      >
        <div className="flex w-full items-center justify-between text-[9px] font-bold text-slate-400">
          <span className="truncate">{label}</span>
          <span className="font-mono-num text-sky-300">Nv.{slot.level}</span>
        </div>

        {item ? (
          <>
            <EquipmentItemIcon
              heroId={selectedHero.id}
              slot={slotKey}
              rarityColor={item.rarityColor}
              rarityId={item.rarityId}
              className="h-7 w-7"
            />
            <span
              className={`w-full truncate text-[9px] font-bold leading-tight ${
                isDeus ? 'deus-text' : ''
              }`}
              style={isDeus ? undefined : { color: item.rarityColor }}
            >
              {item.name}
            </span>
          </>
        ) : (
          <div className="flex h-7 w-7 items-center justify-center rounded-md border border-dashed border-slate-700 bg-slate-950/70 text-[9px] text-slate-600">
            •
          </div>
        )}
      </button>
    );

    if (isDeus) {
      return (
        <div key={slotKey} className="deus-border rounded-xl p-[1.5px]">
          {slotBody}
        </div>
      );
    }

    return <React.Fragment key={slotKey}>{slotBody}</React.Fragment>;
  };

  const renderFloatingItemPopup = () => {
    if (!popoverAnchor) return null;

    if (inspectedBagItem) {
      const isDeus = inspectedBagItem.rarityId === 'deus';
      const equippedSameSlot = selectedHero.slots[inspectedBagItem.slot]?.item || null;
      const isBetter = isItemBetterForSlot(selectedHero, inspectedBagItem, inspectedBagItem.slot);

      return (
        <div
          style={{ left: popoverAnchor.left, top: popoverAnchor.top }}
          className="absolute z-40 w-[264px] rounded-xl border border-slate-600/90 bg-slate-950/95 p-3 shadow-[0_16px_40px_rgba(0,0,0,0.8)] backdrop-blur-md"
        >
          <div className="flex items-start justify-between gap-2">
            <div className="flex min-w-0 items-center gap-2">
              <EquipmentItemIcon
                heroId={inspectedBagItem.heroId}
                slot={inspectedBagItem.slot}
                rarityColor={inspectedBagItem.rarityColor}
                rarityId={inspectedBagItem.rarityId}
                className="h-8 w-8 shrink-0"
              />
              <div className="min-w-0">
                <div
                  className={`truncate text-xs font-extrabold ${isDeus ? 'deus-text' : ''}`}
                  style={isDeus ? undefined : { color: inspectedBagItem.rarityColor }}
                >
                  {inspectedBagItem.name}
                </div>
                <div className="text-[10px] font-bold text-slate-400">
                  {inspectedBagItem.rarityName} · {getSlotDisplayLabel(inspectedBagItem.heroId, inspectedBagItem.slot)}
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={closePopover}
              aria-label="Fechar detalhes"
              className="rounded px-1.5 py-0.5 text-xs font-bold text-slate-400 hover:bg-slate-800 hover:text-white"
            >
              ✕
            </button>
          </div>

          <div className="font-mono-num mt-2 flex flex-wrap gap-1.5 text-[11px] text-slate-200">
            {formatItemStatParts(inspectedBagItem).map((stat, idx) => (
              <span key={idx} className="rounded bg-slate-900 px-1.5 py-0.5 border border-slate-800">
                {stat}
              </span>
            ))}
          </div>

          {equippedSameSlot && (
            <div className="mt-2 text-[10px] font-bold">
              {isBetter ? (
                <span className="text-emerald-400">▲ Melhor que {equippedSameSlot.name}</span>
              ) : (
                <span className="text-slate-400">▼ Equipado: {equippedSameSlot.name}</span>
              )}
            </div>
          )}

          <div className="mt-2.5 flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => {
                onEquipItem(selectedHero.id, inspectedBagItem.id);
              }}
              disabled={isLocked}
              className="flex-1 whitespace-nowrap rounded-lg bg-sky-600 px-2.5 py-1.5 text-xs font-bold text-white hover:bg-sky-500 disabled:cursor-not-allowed disabled:opacity-45"
            >
              ⚡ Equipar
            </button>
            <button
              type="button"
              onClick={() => {
                onSellItem(selectedHero.id, inspectedBagItem.id);
                setPopoverAnchor(null);
              }}
              className="whitespace-nowrap rounded-lg bg-amber-500 px-2.5 py-1.5 text-xs font-bold text-slate-950 hover:bg-amber-400"
            >
              🪙 Vender +{inspectedBagItem.sellValue}g
            </button>
          </div>
        </div>
      );
    }

    if (selectedEquippedSlot && inspectedSlotObj) {
      const isDeus = inspectedSlotItem?.rarityId === 'deus';
      const slotUpgradeCost = getSlotUpgradeCost(inspectedSlotObj.level);

      return (
        <div
          style={{ left: popoverAnchor.left, top: popoverAnchor.top }}
          className="absolute z-40 w-[264px] rounded-xl border border-slate-600/90 bg-slate-950/95 p-3 shadow-[0_16px_40px_rgba(0,0,0,0.8)] backdrop-blur-md"
        >
          <div className="flex items-start justify-between gap-2">
            <div className="flex min-w-0 items-center gap-2">
              {inspectedSlotItem ? (
                <EquipmentItemIcon
                  heroId={selectedHero.id}
                  slot={selectedEquippedSlot}
                  rarityColor={inspectedSlotItem.rarityColor}
                  rarityId={inspectedSlotItem.rarityId}
                  className="h-8 w-8 shrink-0"
                />
              ) : (
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md border border-dashed border-slate-700 text-[10px] text-slate-500">
                  •
                </div>
              )}
              <div className="min-w-0">
                <div
                  className={`truncate text-xs font-extrabold ${isDeus ? 'deus-text' : 'text-white'}`}
                  style={inspectedSlotItem && !isDeus ? { color: inspectedSlotItem.rarityColor } : undefined}
                >
                  {inspectedSlotItem
                    ? inspectedSlotItem.name
                    : `${getSlotDisplayLabel(selectedHero.id, selectedEquippedSlot)} vazio`}
                </div>
                <div className="font-mono-num text-[10px] font-bold text-slate-400">
                  Slot Nv.{inspectedSlotObj.level} (x{getSlotUpgradeMultiplier(inspectedSlotObj.level).toFixed(1)})
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={closePopover}
              aria-label="Fechar detalhes"
              className="rounded px-1.5 py-0.5 text-xs font-bold text-slate-400 hover:bg-slate-800 hover:text-white"
            >
              ✕
            </button>
          </div>

          {inspectedSlotItem && (
            <div className="font-mono-num mt-2 flex flex-wrap gap-1.5 text-[11px] text-slate-200">
              {formatItemStatParts(
                inspectedSlotItem,
                getSlotUpgradeMultiplier(inspectedSlotObj.level),
                1 + (inspectedSlotObj.level - 1) * 0.05
              ).map((stat, idx) => (
                <span key={idx} className="rounded bg-slate-900 px-1.5 py-0.5 border border-slate-800">
                  {stat}
                </span>
              ))}
            </div>
          )}

          <div className="mt-2.5 flex items-center gap-1.5">
            {inspectedSlotItem && !isLocked && (
              <button
                type="button"
                onClick={() => {
                  onUnequipSlot(selectedHero.id, selectedEquippedSlot);
                  closePopover();
                }}
                disabled={bagFull}
                className="whitespace-nowrap rounded-lg bg-slate-700 px-2.5 py-1.5 text-xs font-bold text-white hover:bg-slate-600 disabled:opacity-40"
              >
                Guardar
              </button>
            )}
            <button
              type="button"
              onClick={() => onUpgradeSlot(selectedHero.id, selectedEquippedSlot)}
              disabled={gold < slotUpgradeCost}
              className="font-mono-num flex-1 whitespace-nowrap rounded-lg bg-emerald-600 px-2.5 py-1.5 text-xs font-bold text-white hover:bg-emerald-500 disabled:opacity-40"
            >
              ▲ Slot ({slotUpgradeCost}g)
            </button>
          </div>
        </div>
      );
    }

    return null;
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/85 p-2.5 sm:p-4 backdrop-blur-sm"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        ref={modalCardRef}
        className="relative flex max-h-[92vh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl border border-amber-600/50 bg-slate-900 shadow-2xl"
      >
        {/* Cabeçalho fixo com rostinho+nome dos campeões e botão Fechar */}
        <div className="flex shrink-0 flex-wrap items-center justify-between gap-2.5 border-b border-slate-800 bg-slate-950/90 px-3.5 py-2.5">
          <div className="flex flex-wrap items-center gap-2.5">
            <div className="flex items-center gap-1.5">
              {heroes.map((h) => {
                const isSel = h.id === selectedHero.id;
                const hasBetter = h.bag.some((it) => isItemBetterForSlot(h, it, it.slot));
                return (
                  <button
                    key={h.id}
                    type="button"
                    onClick={() => {
                      closePopover();
                      onSelectHero(h.id);
                    }}
                    title={h.name}
                    className={`relative h-11 w-11 shrink-0 overflow-hidden rounded-xl border-2 bg-slate-900 transition-transform ${
                      isSel
                        ? 'scale-105 border-amber-400 shadow-[0_0_12px_rgba(251,191,36,0.45)]'
                        : 'border-slate-700/90 opacity-80 hover:opacity-100'
                    }`}
                  >
                    <HeroPortrait heroId={h.id} className="h-full w-full" />
                    <span className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-950 via-slate-950/85 to-transparent px-0.5 pb-0.5 pt-2 text-center text-[8.5px] font-extrabold leading-none text-white">
                      <span className="block truncate">{h.name}</span>
                    </span>
                    {!h.unlocked && (
                      <span className="pointer-events-none absolute right-0.5 top-0.5 text-[9px] leading-none drop-shadow">
                        🔒
                      </span>
                    )}
                    {h.unlocked && hasBetter && (
                      <span className="pointer-events-none absolute left-1 top-1 h-2 w-2 rounded-full bg-emerald-400 shadow" />
                    )}
                  </button>
                );
              })}
            </div>

            <div className="hidden h-8 w-px bg-slate-800 sm:block" />

            <div>
              <h3 className="font-display text-sm font-extrabold text-white">
                {selectedHero.name} · Mochila ({selectedHero.bag.length}/20)
              </h3>
              <p className="font-mono-num text-[11px] text-slate-400">
                Ouro: <span className="font-bold text-amber-300">{gold}g</span>
                <span aria-hidden="true"> · </span>
                {isLocked ? (
                  <span className="text-sky-300">🔒 Castelo Nv.{reqCastleLevel}</span>
                ) : (
                  <span>Nível {selectedHero.level}</span>
                )}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar mochila"
            title="Fechar mochila"
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-rose-400/75 bg-rose-600 text-sm font-black text-white shadow hover:bg-rose-500"
          >
            ✕
          </button>
        </div>

        {/* Conteúdo com rolagem interna */}
        <div
          className="flex-1 overflow-y-auto p-3 sm:p-4"
          onClick={(e) => {
            if (e.target === e.currentTarget) closePopover();
          }}
        >
          <div className="grid grid-cols-1 gap-3 lg:grid-cols-12">
            {/* Esquerda: Personagem animado + Slots de armadura + Dock de Venda/Equipar ligado ao corpo */}
            <div className="flex flex-col gap-3 lg:col-span-5">
              <div className="overflow-hidden rounded-xl border border-slate-700/80 bg-slate-950/85">
                <div className="p-3">
                  <div className="mb-2 flex items-center justify-between text-xs">
                    <span className="font-bold text-slate-200">Equipamentos de {selectedHero.name}</span>
                    <span className="text-[10px] text-slate-400">Clique para detalhes</span>
                  </div>

                  <div className="grid grid-cols-[minmax(82px,1fr)_minmax(136px,1.45fr)_minmax(82px,1fr)] items-center gap-2">
                    {/* Elmo / Tiara no topo central */}
                    <div className="col-start-2">{renderPaperDollSlot('relic')}</div>

                    {/* Coluna esquerda: Arma + Armadura */}
                    <div className="col-start-1 flex flex-col gap-2">
                      {renderPaperDollSlot('weapon')}
                      {renderPaperDollSlot('armor')}
                    </div>

                    {/* Centro: Personagem animado conectado aos slots */}
                    <div className="col-start-2 flex items-center justify-center">
                      <div className="relative flex h-48 w-full items-center justify-center overflow-hidden rounded-xl border border-slate-800/90 bg-[radial-gradient(circle_at_50%_40%,rgba(56,189,248,0.12),rgba(2,6,23,0.92))]">
                        <StarterCharacterShowcase
                          heroId={selectedHero.id}
                          className="h-48 w-36"
                        />
                      </div>
                    </div>

                    {/* Coluna direita: Manopla/Escudo + Botas */}
                    <div className="col-start-3 flex flex-col gap-2">
                      {renderPaperDollSlot('shield')}
                      {renderPaperDollSlot('boots')}
                    </div>
                  </div>
                </div>

                {/* Dock de venda e equipamento ligado diretamente à estrutura do corpo do campeão */}
                <div className="flex flex-wrap items-center gap-1.5 border-t border-slate-800 bg-slate-900/90 px-3 py-2.5">
                  <button
                    type="button"
                    onClick={() => onSellWeak(selectedHero.id)}
                    className="flex-1 whitespace-nowrap rounded-lg bg-amber-500 px-2.5 py-1.5 text-xs font-extrabold text-slate-950 transition-colors hover:bg-amber-400"
                    title="Vende itens da mochila inferiores aos já equipados no campeão"
                  >
                    🪙 Vender Inferiores
                    {weakBagSummary.count > 0
                      ? ` (${weakBagSummary.count} · +${weakBagSummary.totalGold}g)`
                      : ''}
                  </button>
                  <button
                    type="button"
                    onClick={() => onEquipBest(selectedHero.id)}
                    disabled={isLocked}
                    className="whitespace-nowrap rounded-lg bg-sky-600 px-2.5 py-1.5 text-xs font-bold text-white transition-colors hover:bg-sky-500 disabled:cursor-not-allowed disabled:opacity-45"
                  >
                    ⚡ Equipar Melhores
                  </button>
                  <button
                    type="button"
                    onClick={() => onUpgradeAllSlots(selectedHero.id)}
                    disabled={gold < totalUpgradeAllCost}
                    className="font-mono-num whitespace-nowrap rounded-lg bg-emerald-600 px-2.5 py-1.5 text-xs font-bold text-white transition-colors hover:bg-emerald-500 disabled:opacity-45"
                  >
                    ▲ Slots ({totalUpgradeAllCost}g)
                  </button>
                </div>
              </div>

              {/* Atributos finais do campeão */}
              <div className="rounded-xl border border-slate-700/80 bg-slate-950/75 p-3">
                <div className="mb-2 flex items-center justify-between text-xs">
                  <span className="font-bold text-white">Status de {selectedHero.name}</span>
                  <span className="text-[10px] text-emerald-400">Com equipamentos</span>
                </div>
                <div className="font-mono-num grid grid-cols-2 gap-x-4 gap-y-1.5 text-xs">
                  <div className="flex justify-between">
                    <span className="text-slate-400">HP Máx</span>
                    <span className="font-bold text-emerald-300">{Math.round(selectedHero.maxHp)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Dano Físico</span>
                    <span className="font-bold text-amber-300">{Math.round(selectedHero.atk)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Defesa</span>
                    <span className="font-bold text-sky-300">{Math.round(selectedHero.armor)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Vel. Ataque</span>
                    <span className="font-bold text-cyan-300">{effectiveAtkRate.toFixed(2)}/s</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Chance Crít.</span>
                    <span className="font-bold text-orange-300">{critChancePct}%</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Dano Crít.</span>
                    <span className="font-bold text-rose-300">{critDmgPct}%</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Direita: Filtros + Mochila (20 slots) — toque em qualquer item abre pop-up ao lado */}
            <div className="flex flex-col gap-3 lg:col-span-7">
              <div className="flex flex-wrap gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    closePopover();
                    onSetFilter('all');
                  }}
                  className={`rounded-lg px-2.5 py-1 text-xs font-bold ${
                    bagFilter === 'all'
                      ? 'bg-amber-500 text-slate-950'
                      : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                  }`}
                >
                  Todos ({selectedHero.bag.length})
                </button>
                {SLOT_DEFS.map((s) => (
                  <button
                    key={s.key}
                    type="button"
                    onClick={() => {
                      closePopover();
                      onSetFilter(s.key);
                    }}
                    className={`rounded-lg px-2.5 py-1 text-xs font-bold ${
                      bagFilter === s.key
                        ? 'bg-amber-500 text-slate-950'
                        : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                    }`}
                  >
                    {getSlotDisplayLabel(selectedHero.id, s.key)}
                  </button>
                ))}
              </div>

              <div className="grid grid-cols-5 gap-2 rounded-xl border border-slate-800 bg-slate-950/85 p-3">
                {Array.from({ length: 20 }, (_, i) => {
                  const item = filteredItems[i] || null;
                  if (!item) {
                    return (
                      <div
                        key={`empty-${i}`}
                        className="flex aspect-square items-center justify-center rounded-lg border border-dashed border-slate-800 bg-slate-900/40 text-xs text-slate-700"
                      >
                        •
                      </div>
                    );
                  }
                  const better = isItemBetterForSlot(selectedHero, item, item.slot);
                  const isSel = inspectedItemId === item.id;
                  const isDeus = item.rarityId === 'deus';
                  const isSupremo = item.rarityId === 'supremo';

                  const bagTileButton = (
                    <button
                      type="button"
                      onClick={(e) => {
                        setSelectedEquippedSlot(null);
                        if (isSel) {
                          onSetInspectedItem(null);
                          setPopoverAnchor(null);
                        } else {
                          computeAnchorFromButton(e.currentTarget);
                          onSetInspectedItem(item.id);
                        }
                      }}
                      style={isDeus ? undefined : { borderColor: isSel ? '#facc15' : item.rarityColor }}
                      className={`relative flex h-full w-full aspect-square flex-col items-center justify-center gap-0.5 rounded-[9px] border-2 bg-slate-900 p-1 transition-transform hover:scale-105 ${
                        isSel ? 'ring-2 ring-amber-400/70' : isDeus ? 'border-transparent' : isSupremo ? 'supremo-border' : ''
                      }`}
                      title={`${item.name} (${item.rarityName})`}
                    >
                      <EquipmentItemIcon
                        heroId={item.heroId}
                        slot={item.slot}
                        rarityColor={item.rarityColor}
                        rarityId={item.rarityId}
                        className="h-7 w-7 sm:h-8 sm:w-8"
                      />
                      <span
                        className={`w-full truncate text-center text-[8.5px] font-bold leading-none ${
                          isDeus ? 'deus-text' : ''
                        }`}
                        style={isDeus ? undefined : { color: item.rarityColor }}
                      >
                        {item.rarityName}
                      </span>
                      {better && (
                        <span className="absolute right-1 top-0.5 text-[9px] font-black text-emerald-400">
                          ▲
                        </span>
                      )}
                    </button>
                  );

                  if (isDeus) {
                    return (
                      <div
                        key={item.id}
                        className={`deus-border aspect-square rounded-[10px] p-[2px] ${
                          isSel ? 'ring-2 ring-amber-400/80' : ''
                        }`}
                      >
                        {bagTileButton}
                      </div>
                    );
                  }

                  return <React.Fragment key={item.id}>{bagTileButton}</React.Fragment>;
                })}
              </div>

              <p className="text-[11px] text-slate-400">
                {isLocked
                  ? `🔒 Campeão bloqueado (Castelo Nv.${reqCastleLevel}). Itens ganhos ficam guardados aqui até o desbloqueio.`
                  : 'Clique em qualquer item da mochila ou slot equipado para abrir o pop-up de atributos ao lado.'}
              </p>
            </div>
          </div>
        </div>

        {/* Pop-up flutuante posicionado ao lado do item selecionado */}
        {renderFloatingItemPopup()}
      </div>
    </div>
  );
};
