import { RARITIES } from './constants';
import { GameEngineContext, getLaneY } from './engine';
import { Enemy, Hero, RarityId } from './types';

function applyRarityGlow(
  ctx: CanvasRenderingContext2D,
  rarityId: RarityId | null | undefined,
  color: string,
  intensity = 1
) {
  if (!rarityId || rarityId === 'comum') {
    ctx.shadowBlur = 0;
    return;
  }
  const blurMap: Record<RarityId, number> = {
    comum: 0,
    incomum: 8,
    raro: 11,
    epico: 14,
    lendario: 17,
    supremo: 21,
    deus: 28,
  };
  ctx.shadowColor = rarityId === 'deus' ? '#ffffff' : color;
  ctx.shadowBlur = (blurMap[rarityId] || 0) * intensity;
}

function drawCastle(ctx: CanvasRenderingContext2D, engine: GameEngineContext, w: number, h: number) {
  const { state } = engine;
  const groundY = h * 0.54;
  const castleLeft = 8;
  const cLvl = state.castleLevel || 1;
  const tier = cLvl >= 8 ? 4 : cLvl >= 5 ? 3 : cLvl >= 3 ? 2 : 1;
  const tierScale = Math.min(1.75, 1 + (cLvl - 1) * 0.11);
  const keepW = Math.min(w * 0.24, Math.max(76, Math.min(112, w * 0.095)) * tierScale);
  const wallW = Math.min(w * 0.14, Math.max(46, Math.min(68, w * 0.055)) * tierScale);

  ctx.save();
  if (state.castleHitFlash > 0) {
    ctx.shadowColor = '#ef4444';
    ctx.shadowBlur = 24;
  } else if (state.castleHealFlash > 0) {
    ctx.shadowColor = '#4ade80';
    ctx.shadowBlur = 20;
  } else if (tier >= 3) {
    ctx.shadowColor = tier === 4 ? 'rgba(250, 204, 21, 0.35)' : 'rgba(56, 189, 248, 0.25)';
    ctx.shadowBlur = 16;
  }

  const wallTop = groundY - Math.min(h * 0.46, Math.min(125, h * 0.27) * tierScale);
  ctx.fillStyle = state.castleHitFlash > 0 ? '#7f1d1d' : tier >= 3 ? '#3b4254' : '#334155';
  ctx.fillRect(castleLeft + keepW - 8, wallTop, wallW, groundY - wallTop + 10);

  ctx.fillStyle = state.castleHitFlash > 0 ? '#991b1b' : tier >= 4 ? '#eab308' : '#475569';
  for (let mx = castleLeft + keepW - 6; mx < castleLeft + keepW + wallW - 10; mx += 12) {
    ctx.fillRect(mx, wallTop - 9, 7, 9);
  }

  const gateW = 24 * Math.min(1.35, 1 + (tier - 1) * 0.1);
  const gateH = 34 * Math.min(1.35, 1 + (tier - 1) * 0.1);
  const gateX = castleLeft + keepW + wallW - gateW - 14;
  const gateY = groundY - gateH + 4;
  ctx.fillStyle = tier >= 3 ? '#78350f' : '#451a03';
  ctx.beginPath();
  ctx.roundRect(gateX, gateY, gateW, gateH, [12, 12, 0, 0]);
  ctx.fill();
  ctx.strokeStyle = tier >= 4 ? '#facc15' : '#94a3b8';
  ctx.lineWidth = 2;
  ctx.stroke();

  const keepTop = Math.max(16, Math.min(h * 0.44, h * 0.14 - (tierScale - 1) * 44));
  const keepH = groundY - keepTop + 12;

  if (tier >= 3) {
    const sideTowerW = Math.max(22, keepW * 0.28);
    const sideTowerTop = Math.max(24, keepTop - 16);
    ctx.fillStyle = '#334155';
    ctx.fillRect(castleLeft + keepW + wallW - 4, sideTowerTop, sideTowerW, groundY - sideTowerTop + 10);
    ctx.fillStyle = tier === 4 ? '#dc2626' : '#2563eb';
    ctx.beginPath();
    ctx.moveTo(castleLeft + keepW + wallW - 7, sideTowerTop);
    ctx.lineTo(castleLeft + keepW + wallW - 4 + sideTowerW * 0.5, sideTowerTop - 20);
    ctx.lineTo(castleLeft + keepW + wallW + sideTowerW - 1, sideTowerTop);
    ctx.closePath();
    ctx.fill();
  }

  const keepGrad = ctx.createLinearGradient(castleLeft, 0, castleLeft + keepW, 0);
  keepGrad.addColorStop(0, state.castleHitFlash > 0 ? '#7f1d1d' : tier >= 4 ? '#27272a' : '#1e293b');
  keepGrad.addColorStop(1, state.castleHitFlash > 0 ? '#991b1b' : tier >= 4 ? '#52525b' : '#3b4c66');
  ctx.fillStyle = keepGrad;
  ctx.fillRect(castleLeft, keepTop, keepW, keepH);

  ctx.strokeStyle = tier >= 4 ? 'rgba(250, 204, 21, 0.65)' : 'rgba(148, 163, 184, 0.35)';
  ctx.lineWidth = 2;
  ctx.strokeRect(castleLeft, keepTop, keepW, keepH);

  ctx.fillStyle = tier >= 4 ? '#facc15' : '#475569';
  for (let tx = castleLeft + 4; tx < castleLeft + keepW - 8; tx += 15) {
    ctx.fillRect(tx, keepTop - 10, 9, 10);
  }

  const roofBaseY = keepTop - 10;
  const roofPeakY = Math.max(8, roofBaseY - 28 * Math.min(1.4, tierScale));
  const roofCenterX = castleLeft + keepW * 0.5;
  ctx.fillStyle = tier >= 4 ? '#b91c1c' : tier >= 2 ? '#4f46e5' : '#1d4ed8';
  ctx.beginPath();
  ctx.moveTo(castleLeft - 4, roofBaseY);
  ctx.lineTo(roofCenterX, roofPeakY);
  ctx.lineTo(castleLeft + keepW + 4, roofBaseY);
  ctx.closePath();
  ctx.fill();

  const waveOffset = Math.sin(state.time * 6) * 4;
  ctx.strokeStyle = '#e2e8f0';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(roofCenterX, roofPeakY);
  ctx.lineTo(roofCenterX, roofPeakY - 16);
  ctx.stroke();

  ctx.fillStyle = '#facc15';
  ctx.beginPath();
  ctx.moveTo(roofCenterX, roofPeakY - 16);
  ctx.lineTo(roofCenterX + 14, roofPeakY - 11 + waveOffset);
  ctx.lineTo(roofCenterX, roofPeakY - 6);
  ctx.closePath();
  ctx.fill();

  for (let r = 0; r < 3; r++) {
    for (let c = 0; c < 2; c++) {
      const wx = castleLeft + 16 + c * Math.max(22, keepW - 44);
      const wy = keepTop + 18 + r * 28;
      if (wy + 12 < groundY - 8) {
        ctx.fillStyle = '#fef08a';
        ctx.beginPath();
        ctx.roundRect(wx, wy, 10, 14, [5, 5, 1, 1]);
        ctx.fill();
      }
    }
  }

  if ((state.castleTurretLevel || 0) >= 1) {
    const turretX = castleLeft + keepW + wallW * 0.5;
    const turretY = wallTop - 10;
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(turretX - 8, turretY - 6, 16, 8);
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.arc(turretX + 2, turretY - 6, 8, -Math.PI * 0.45, Math.PI * 0.45);
    ctx.stroke();
    ctx.strokeStyle = '#fde047';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(turretX - 3, turretY - 6);
    ctx.lineTo(turretX + 14, turretY - 7);
    ctx.stroke();
  }

  const barX = castleLeft + keepW + wallW + 6;
  const barTop = wallTop;
  const barH = Math.max(40, groundY - wallTop);
  const ratio = Math.max(0, Math.min(1, state.castleHp / state.castleMaxHp));
  ctx.fillStyle = 'rgba(2, 6, 23, 0.88)';
  ctx.fillRect(barX, barTop, 9, barH);
  ctx.fillStyle = ratio > 0.35 ? '#38bdf8' : '#f87171';
  const fillH = barH * ratio;
  ctx.fillRect(barX, barTop + (barH - fillH), 9, fillH);

  ctx.restore();
}

function drawHero(ctx: CanvasRenderingContext2D, engine: GameEngineContext, hero: Hero) {
  if (!hero.unlocked) return;
  const { state } = engine;
  ctx.save();
  ctx.translate(hero.x, hero.y);

  const heroVisualScale =
    hero.id === 'clesia'
      ? 1.15
      : hero.id === 'henrique'
        ? 1.36
        : hero.id === 'helena'
          ? 1.24
          : hero.id === 'thiago'
            ? 0.96
            : 1.12;
  ctx.scale(heroVisualScale, heroVisualScale);

  if (hero.dead) {
    ctx.globalAlpha = 0.45;
    ctx.fillStyle = '#64748b';
    ctx.beginPath();
    ctx.ellipse(0, 4, 18, 8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.font = '900 12px "Outfit", system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.lineWidth = 3.5;
    ctx.strokeStyle = '#020617';
    ctx.strokeText(`💀 ${hero.name}`, 0, -14);
    ctx.fillStyle = '#fca5a5';
    ctx.fillText(`💀 ${hero.name}`, 0, -14);
    ctx.restore();
    return;
  }

  const bob = Math.sin(hero.animPhase) * 2.5;
  const reviveLift = hero.id === 'henrique' && hero.revivePassive ? hero.jumpArc || 0 : 0;
  if (reviveLift > 0) ctx.translate(0, -reviveLift);
  const weaponItem = hero.slots.weapon?.item || null;
  const shieldItem = hero.slots.shield?.item || null;
  const weaponRarity = weaponItem
    ? RARITIES.find((r) => r.id === weaponItem.rarityId) || RARITIES[0]
    : null;
  const shieldRarity = shieldItem
    ? RARITIES.find((r) => r.id === shieldItem.rarityId) || RARITIES[0]
    : null;

  ctx.fillStyle = 'rgba(0, 0, 0, 0.35)';
  ctx.beginPath();
  ctx.ellipse(0, 8, 18, 6, 0, 0, Math.PI * 2);
  ctx.fill();

  if (hero.id === 'henrique') {
    ctx.save();
    ctx.scale(1.24, 1.0);

    const isWalkingTank = Boolean(hero.isMoving);
    const tankStepPhase = isWalkingTank ? hero.animPhase * 1.35 : 0;
    const leftLegSwing = isWalkingTank ? Math.sin(tankStepPhase) * 6.5 : 0;
    const rightLegSwing = isWalkingTank ? Math.sin(tankStepPhase + Math.PI) * 6.5 : 0;
    const leftLegLift = isWalkingTank ? Math.max(0, -Math.cos(tankStepPhase)) * 3.2 : 0;
    const rightLegLift = isWalkingTank ? Math.max(0, -Math.cos(tankStepPhase + Math.PI)) * 3.2 : 0;
    const basicPulse = hero.basicStrikeTimer > 0 ? Math.sin((1 - hero.basicStrikeTimer / 0.22) * Math.PI) : 0;
    const bashThrust = basicPulse * 7.5;

    const skinTank = hero.hitFlash > 0 ? '#fecaca' : '#b47449';
    const skinTankDark = '#8d5530';
    const skinTankLight = hero.hitFlash > 0 ? '#fff1f2' : '#c88659';

    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    ctx.strokeStyle = skinTankDark;
    ctx.lineWidth = 7.2;
    ctx.beginPath();
    ctx.moveTo(-7.5, -7 + bob);
    ctx.lineTo(-8.5 + leftLegSwing * 0.55, -1 + bob - leftLegLift * 0.5);
    ctx.lineTo(-8.5 + leftLegSwing, 5.5 - leftLegLift);
    ctx.stroke();

    ctx.fillStyle = '#334155';
    ctx.beginPath();
    ctx.roundRect(-12.5 + leftLegSwing, 2.5 - leftLegLift, 9.5, 4.2, 1.5);
    ctx.fill();

    ctx.strokeStyle = skinTank;
    ctx.lineWidth = 7.6;
    ctx.beginPath();
    ctx.moveTo(6.5, -7 + bob);
    ctx.lineTo(7.5 + rightLegSwing * 0.55, -1 + bob - rightLegLift * 0.5);
    ctx.lineTo(7.5 + rightLegSwing, 5.5 - rightLegLift);
    ctx.stroke();

    ctx.fillStyle = '#475569';
    ctx.beginPath();
    ctx.roundRect(2.5 + rightLegSwing, 2.5 - rightLegLift, 9.5, 4.2, 1.5);
    ctx.fill();

    ctx.fillStyle = hero.hitFlash > 0 ? '#fca5a5' : '#475569';
    ctx.beginPath();
    ctx.roundRect(-20, -34 + bob, 40, 28, 7);
    ctx.fill();
    ctx.strokeStyle = '#94a3b8';
    ctx.lineWidth = 1.6;
    ctx.stroke();

    ctx.fillStyle = '#b45309';
    ctx.fillRect(-20, -14 + bob, 40, 4);

    ctx.fillStyle = skinTank;
    ctx.beginPath();
    ctx.arc(0, -43 + bob, 11, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#94a3b8';
    ctx.beginPath();
    ctx.arc(0, -45 + bob, 11.5, Math.PI, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.arc(-3, -43 + bob, 1.5, 0, Math.PI * 2);
    ctx.arc(4, -43 + bob, 1.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#78350f';
    ctx.beginPath();
    ctx.moveTo(-12, -41 + bob);
    ctx.quadraticCurveTo(-15, -24 + bob, 0, -21 + bob);
    ctx.quadraticCurveTo(15, -24 + bob, 12, -41 + bob);
    ctx.quadraticCurveTo(5, -36 + bob, 0, -37 + bob);
    ctx.quadraticCurveTo(-5, -36 + bob, -12, -41 + bob);
    ctx.closePath();
    ctx.fill();

    const shieldX = 16 + bashThrust;
    const shieldY = -21 + bob;
    const bracePulse = hero.invulnTimer > 0 ? 2.5 : 0;

    ctx.strokeStyle = skinTankDark;
    ctx.lineWidth = 8.4;
    ctx.beginPath();
    ctx.moveTo(-8, -28 + bob);
    ctx.lineTo(4 + bashThrust * 0.45, -27 + bob);
    ctx.lineTo(shieldX - 2, shieldY + 3);
    ctx.stroke();

    ctx.save();
    if (!shieldItem) {
      // Escudo nível zero (tábua rústica de madeira simples)
      ctx.fillStyle = hero.invulnTimer > 0 ? '#38bdf8' : '#78350f';
      ctx.beginPath();
      ctx.roundRect(shieldX - 3, -36 + bob, 16, 30, 5);
      ctx.fill();
      ctx.strokeStyle = '#94a3b8';
      ctx.lineWidth = 1.8;
      ctx.stroke();
      ctx.strokeStyle = '#451a03';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(shieldX - 1, -26 + bob);
      ctx.lineTo(shieldX + 11, -26 + bob);
      ctx.moveTo(shieldX - 1, -16 + bob);
      ctx.lineTo(shieldX + 11, -16 + bob);
      ctx.stroke();
    } else {
      const sRId = shieldRarity?.id || 'comum';
      const shieldFillMap: Record<RarityId, string> = {
        comum: '#1d4ed8',
        incomum: '#15803d',
        raro: '#0369a1',
        epico: '#6b21a8',
        lendario: '#a16207',
        supremo: '#991b1b',
        deus: '#e2e8f0',
      };
      const shieldBorder = shieldRarity?.color || '#bfdbfe';
      applyRarityGlow(ctx, sRId, shieldBorder, 1.05);
      ctx.fillStyle = hero.invulnTimer > 0 ? '#38bdf8' : shieldFillMap[sRId];
      ctx.beginPath();
      ctx.roundRect(shieldX - 5, -44 + bob, 23, 46, 8);
      ctx.fill();
      ctx.strokeStyle = sRId === 'comum' ? '#bfdbfe' : shieldBorder;
      ctx.lineWidth = sRId === 'deus' ? 3.2 : 2.6;
      ctx.stroke();

      ctx.strokeStyle = sRId === 'deus' ? '#ffffff' : sRId === 'comum' ? '#facc15' : shieldBorder;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(shieldX + 6.5, -21 + bob, 6.5, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();

    if (basicPulse > 0.05) {
      ctx.save();
      ctx.globalAlpha = basicPulse * 0.85;
      const strikeCol = weaponRarity && weaponRarity.id !== 'comum' ? weaponRarity.color : '#fde047';
      applyRarityGlow(ctx, weaponRarity?.id || null, strikeCol, 0.9);
      ctx.strokeStyle = strikeCol;
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.arc(shieldX + 19, shieldY, 7 + basicPulse * 6, -0.7, 0.7);
      ctx.stroke();
      ctx.restore();
    }

    const isOpenArmsRevive = Boolean(hero.revivePassive && hero.revivePassive.phase === 'high_jump_slam');
    ctx.strokeStyle = skinTank;
    ctx.lineWidth = 8.8;
    ctx.beginPath();
    ctx.moveTo(4, -29 + bob);
    if (isOpenArmsRevive) {
      ctx.lineTo(18, -36 + bob);
      ctx.lineTo(28, -42 + bob);
    } else {
      ctx.lineTo(12.5 + bashThrust * 0.65, -25.5 + bob - bracePulse * 0.4);
      ctx.lineTo(shieldX + 3, shieldY - 1 + bracePulse * 0.3);
    }
    ctx.stroke();

    ctx.fillStyle = skinTankLight;
    ctx.beginPath();
    ctx.arc(11.5 + bashThrust * 0.65, -25.5 + bob, 5.2, 0, Math.PI * 2);
    ctx.arc(isOpenArmsRevive ? 28 : shieldX + 3.5, isOpenArmsRevive ? -42 + bob : shieldY - 1 + bob, 4.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    if (hero.invulnTimer > 0) {
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.75)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(2, -19 + bob, 33, 0, Math.PI * 2);
      ctx.stroke();
    }
  } else if (hero.id === 'bruna') {
    const isSpinning = hero.spinTimer > 0;
    const spinAngle = isSpinning ? state.time * 18 : 0;
    const spinScaleX = isSpinning ? Math.max(0.28, Math.abs(Math.cos(spinAngle))) : 1;
    const hairSway = Math.sin(hero.animPhase * 1.1) * 2.8;
    const isWalking = Boolean(hero.isMoving);
    const stepPhase = isWalking ? hero.animPhase * 1.45 : 0;
    const legLeftSwing = isWalking ? Math.sin(stepPhase) * 6.5 : 0;
    const legRightSwing = isWalking ? Math.sin(stepPhase + Math.PI) * 6.5 : 0;
    const legLeftLift = isWalking ? Math.max(0, -Math.cos(stepPhase)) * 3.5 : 0;
    const legRightLift = isWalking ? Math.max(0, -Math.cos(stepPhase + Math.PI)) * 3.5 : 0;

    const stabDur = hero.stabAnimDuration || 0.25;
    const stabRem = !isSpinning ? hero.stabAnimTimer || 0 : 0;
    const rawStabProg = stabRem > 0 ? 1 - Math.max(0, Math.min(1, stabRem / stabDur)) : 0;
    const atkRateForAnim = Math.max(0.5, hero.attackRate || 1 / Math.max(0.08, hero.attackInterval || 1));
    const speedAmp = Math.min(1.65, 0.85 + atkRateForAnim * 0.16);
    const forwardThrust = !isSpinning && stabRem > 0 ? Math.pow(Math.sin(rawStabProg * Math.PI), 0.78) * (15.5 * speedAmp) : 0;

    const skinMain = hero.hitFlash > 0 ? '#fca5a5' : '#b47449';
    const skinLight = hero.hitFlash > 0 ? '#fecaca' : '#c88659';
    const skinDark = '#8d5530';
    const braidColor = '#eab308';
    const braidHighlight = '#fde047';

    ctx.save();
    ctx.scale(1.32 * spinScaleX, 1.26);

    if (isSpinning) {
      ctx.save();
      ctx.scale(1 / Math.max(0.28, spinScaleX), 1);
      const centerY = -20 + bob;
      const orbitRx = 26;
      const orbitRy = 8.5;

      ctx.strokeStyle = 'rgba(226, 232, 240, 0.34)';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.ellipse(0, centerY - 6, orbitRx * 0.72, orbitRy * 0.65, 0.08, 0.2, Math.PI * 1.6);
      ctx.stroke();

      ctx.strokeStyle = 'rgba(251, 113, 133, 0.32)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.ellipse(0, centerY + 6, orbitRx * 1.05, orbitRy * 0.95, -0.06, 0.1, Math.PI * 1.75);
      ctx.stroke();

      for (let k = 0; k < 6; k++) {
        const ang = state.time * 11.5 + (k * Math.PI * 2) / 6;
        const yWave = Math.sin(k * 1.7 + state.time * 5) * 8;
        const dx = Math.cos(ang) * orbitRx;
        const dy = centerY + yWave + Math.sin(ang) * orbitRy;
        const dScale = 0.68 + 0.25 * ((Math.sin(ang) + 1) * 0.5);

        ctx.save();
        ctx.translate(dx, dy);
        ctx.rotate(ang + Math.PI * 0.5);
        ctx.scale(dScale, dScale);
        const orbitColor = weaponRarity && weaponRarity.id !== 'comum' ? weaponRarity.color : weaponItem ? '#fda4af' : '#94a3b8';
        applyRarityGlow(ctx, weaponRarity?.id || null, orbitColor, 0.9);
        ctx.fillStyle = '#451a03';
        ctx.fillRect(-6, -1.2, 4.5, 2.4);
        ctx.fillStyle = '#facc15';
        ctx.fillRect(-2, -3.2, 1.8, 6.4);
        ctx.fillStyle = orbitColor;
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 0.9;
        ctx.beginPath();
        ctx.moveTo(-0.5, -2.6);
        ctx.lineTo(11, 0);
        ctx.lineTo(-0.5, 2.6);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      }
      ctx.restore();
    }

    if (hero.frenzyActive) {
      const flameFlicker = Math.sin(state.time * 24) * 3;
      ctx.fillStyle = '#f97316';
      ctx.beginPath();
      ctx.moveTo(0, -64 + bob + flameFlicker);
      ctx.quadraticCurveTo(9, -53 + bob, 0, -48 + bob);
      ctx.quadraticCurveTo(-9, -53 + bob, 0, -64 + bob);
      ctx.fill();
      ctx.fillStyle = '#fde047';
      ctx.beginPath();
      ctx.arc(0, -52 + bob, 3.5, 0, Math.PI * 2);
      ctx.fill();
    }

    const drawBraidedStrand = (sx: number, sy: number, ex: number, ey: number, segs: number, thick: number) => {
      ctx.save();
      ctx.lineCap = 'round';
      for (let s = 0; s < segs; s++) {
        const t0 = s / segs;
        const t1 = (s + 1) / segs;
        const x0 = sx + (ex - sx) * t0 + Math.sin(t0 * Math.PI) * hairSway * 0.4;
        const y0 = sy + (ey - sy) * t0;
        const x1 = sx + (ex - sx) * t1 + Math.sin(t1 * Math.PI) * hairSway * 0.4;
        const y1 = sy + (ey - sy) * t1;
        ctx.strokeStyle = s % 2 === 0 ? braidColor : braidHighlight;
        ctx.lineWidth = thick * (1 - t0 * 0.18);
        ctx.beginPath();
        ctx.moveTo(x0, y0);
        ctx.lineTo(x1, y1);
        ctx.stroke();
        ctx.fillStyle = s % 2 === 0 ? braidHighlight : braidColor;
        ctx.beginPath();
        ctx.arc((x0 + x1) * 0.5, (y0 + y1) * 0.5, thick * 0.36, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    };

    // Tranças douradas de fundo (iguais à pré-seleção)
    drawBraidedStrand(-8.5, -40 + bob, -13.5, -14 + bob, 6, 4.1);
    drawBraidedStrand(-4.5, -42 + bob, -9.5, -16 + bob, 5, 3.8);

    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    // Pernas + faixa de coxa + botas altas de couro marrom com fivelas douradas
    ctx.strokeStyle = skinDark;
    ctx.lineWidth = 6.2;
    ctx.beginPath();
    ctx.moveTo(-4.0, -6 + bob);
    ctx.lineTo(-4.8 + legLeftSwing * 0.55, -0.5 + bob - legLeftLift * 0.5);
    ctx.lineTo(-4.8 + legLeftSwing, 4.8 - legLeftLift);
    ctx.stroke();

    ctx.strokeStyle = skinMain;
    ctx.lineWidth = 6.4;
    ctx.beginPath();
    ctx.moveTo(4.2, -6 + bob);
    ctx.lineTo(5.0 + legRightSwing * 0.55, -0.5 + bob - legRightLift * 0.5);
    ctx.lineTo(5.0 + legRightSwing, 4.8 - legRightLift);
    ctx.stroke();

    // Faixa de couro na coxa dianteira com tacha dourada
    ctx.strokeStyle = '#431d0a';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(1.5 + legRightSwing * 0.35, -3.5 + bob);
    ctx.lineTo(8.0 + legRightSwing * 0.35, -3.0 + bob);
    ctx.stroke();
    ctx.fillStyle = '#facc15';
    ctx.beginPath();
    ctx.arc(6.6 + legRightSwing * 0.35, -3.1 + bob, 1.1, 0, Math.PI * 2);
    ctx.fill();

    // Botas marrons com 2 fivelas douradas
    const drawBrunaBoot = (fx: number, fy: number) => {
      ctx.fillStyle = '#5c280f';
      ctx.strokeStyle = '#2d1206';
      ctx.lineWidth = 0.9;
      ctx.beginPath();
      ctx.roundRect(fx - 3.6, fy - 7.5, 7.2, 8.2, 1.5);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#431d0a';
      ctx.beginPath();
      ctx.roundRect(fx - 3.6, fy - 0.5, 9.2, 3.0, 1.2);
      ctx.fill();
      ctx.strokeStyle = '#facc15';
      ctx.lineWidth = 1.0;
      ctx.strokeRect(fx - 1.2, fy - 6.2, 3.4, 2.0);
      ctx.strokeRect(fx - 1.2, fy - 3.2, 3.4, 2.0);
    };
    drawBrunaBoot(-4.8 + legLeftSwing, 4.8 - legLeftLift);
    drawBrunaBoot(5.0 + legRightSwing, 4.8 - legRightLift);

    // Saia de couro marrom com tachas douradas
    ctx.fillStyle = '#632e13';
    ctx.strokeStyle = '#2d1206';
    ctx.lineWidth = 1.0;
    ctx.beginPath();
    ctx.moveTo(-10.5, -12.5 + bob);
    ctx.lineTo(10.5, -12.5 + bob);
    ctx.lineTo(12.2, -4.2 + bob);
    ctx.lineTo(-12.2, -4.2 + bob);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    for (let st = -8; st <= 8; st += 4) {
      ctx.fillStyle = '#eab308';
      ctx.beginPath();
      ctx.arc(st, -5.6 + bob, 1.0, 0, Math.PI * 2);
      ctx.fill();
    }

    // Barriga bronzeada + piercing azul brilhante no umbigo
    ctx.fillStyle = skinMain;
    ctx.beginPath();
    ctx.roundRect(-8.8, -27.5 + bob, 17.6, 16, 5.5);
    ctx.fill();
    ctx.fillStyle = '#38bdf8';
    ctx.strokeStyle = '#f8fafc';
    ctx.lineWidth = 0.7;
    ctx.beginPath();
    ctx.arc(1.2, -15.6 + bob, 1.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Top halter de couro marrom com ombreiras e tachas douradas
    ctx.fillStyle = '#632e13';
    ctx.strokeStyle = '#2d1206';
    ctx.lineWidth = 1.0;
    ctx.beginPath();
    ctx.roundRect(-9.6, -27.5 + bob, 19.2, 8.8, 3.2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#431d0a';
    ctx.fillRect(-2.0, -25.8 + bob, 4.0, 6.8);
    ctx.fillStyle = '#facc15';
    ctx.beginPath();
    ctx.arc(0, -24.2 + bob, 1.0, 0, Math.PI * 2);
    ctx.arc(0, -21.2 + bob, 1.0, 0, Math.PI * 2);
    ctx.fill();

    const breathCycle = hero.animPhase * 0.72;
    const breathSwayX = Math.sin(breathCycle) * 1.4;
    const breathSwayY = Math.cos(breathCycle) * 1.8;
    const stabSwingAngle =
      !isSpinning && stabRem > 0
        ? Math.sin(rawStabProg * Math.PI) * (hero.stabHandIndex === 0 ? -0.28 : 0.28) * Math.min(1.4, 0.9 + atkRateForAnim * 0.1)
        : 0;
    const rightDaggerOsc = Math.sin(breathCycle + 0.35) * 0.14 + (hero.stabHandIndex === 0 ? stabSwingAngle : stabSwingAngle * 0.35);
    const leftDaggerOsc = Math.cos(breathCycle + 1.15) * 0.14 + (hero.stabHandIndex === 1 ? stabSwingAngle : -stabSwingAngle * 0.35);

    let rightHandX: number;
    let rightHandY: number;
    let rightElbowX: number;
    let rightElbowY: number;
    let leftHandX: number;
    let leftHandY: number;
    let leftElbowX: number;
    let leftElbowY: number;

    if (isSpinning) {
      rightHandX = 24;
      rightHandY = -22.5 + bob + breathSwayY * 0.5;
      rightElbowX = 14.5;
      rightElbowY = -23 + bob;
      leftHandX = -24;
      leftHandY = -22.5 + bob - breathSwayY * 0.5;
      leftElbowX = -14.5;
      leftElbowY = -23 + bob;
    } else {
      const isRightHandStab = hero.stabHandIndex === 0;
      const rightThrust = isRightHandStab ? forwardThrust : forwardThrust * 0.25;
      const leftThrust = !isRightHandStab ? forwardThrust : forwardThrust * 0.25;
      const rightBaseX = 8.2 + rightThrust;
      const rightBaseY = -19.8 + bob - (rightThrust > 0 ? 1.1 : 0);
      const leftBaseX = 8.2 + leftThrust;
      const leftBaseY = -19.8 + bob - (leftThrust > 0 ? 1.1 : 0);

      rightHandX = rightBaseX + 1.4 + breathSwayX * 0.65;
      rightHandY = rightBaseY - 2.2 + breathSwayY * 0.85;
      rightElbowX = 11.4 + rightThrust * 0.48 + breathSwayX * 0.4;
      rightElbowY = -16.8 + bob + breathSwayY * 0.5;

      leftHandX = leftBaseX - 2.6 - breathSwayX * 0.55;
      leftHandY = leftBaseY + 3.2 - breathSwayY * 0.75;
      leftElbowX = 3.8 + leftThrust * 0.48 - breathSwayX * 0.4;
      leftElbowY = -15.4 + bob - breathSwayY * 0.5;
    }

    ctx.strokeStyle = skinMain;
    ctx.lineWidth = 5.0;
    ctx.beginPath();
    ctx.moveTo(9.2, -23.5 + bob);
    ctx.lineTo(rightElbowX, rightElbowY);
    ctx.lineTo(rightHandX, rightHandY);
    ctx.moveTo(-9.2, -23.5 + bob);
    ctx.lineTo(leftElbowX, leftElbowY);
    ctx.lineTo(leftHandX, leftHandY);
    ctx.stroke();

    ctx.fillStyle = skinLight;
    ctx.beginPath();
    ctx.arc(rightHandX, rightHandY, 3.5, 0, Math.PI * 2);
    ctx.arc(leftHandX, leftHandY, 3.5, 0, Math.PI * 2);
    ctx.fill();

    // Cabeça + cabelo loiro dourado + trança frontal
    ctx.fillStyle = skinMain;
    ctx.beginPath();
    ctx.ellipse(0, -37 + bob, 11.0, 10.6, 0, 0, Math.PI * 2);
    ctx.fill();

    drawBraidedStrand(-9.5, -38 + bob, -10.5, -22 + bob, 4, 3.4);
    drawBraidedStrand(8.8, -37 + bob, 9.5, -24 + bob, 3, 3.0);

    // Olhos escuros expressivos (sem óculos!) + cílios + brilho
    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.arc(3.0, -37 + bob, 1.8, 0, Math.PI * 2);
    ctx.arc(7.9, -37 + bob, 1.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(3.5, -37.6 + bob, 0.7, 0, Math.PI * 2);
    ctx.arc(8.4, -37.6 + bob, 0.7, 0, Math.PI * 2);
    ctx.fill();

    // Piercing na sobrancelha direita (dois pontinhos brancos)
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(8.6, -40.3 + bob, 0.75, 0, Math.PI * 2);
    ctx.arc(9.7, -38.9 + bob, 0.75, 0, Math.PI * 2);
    ctx.fill();

    // Blush rosado + boca berry com piercingzinho prateado
    ctx.fillStyle = 'rgba(244, 114, 182, 0.5)';
    ctx.beginPath();
    ctx.ellipse(1.5, -34.2 + bob, 2.1, 1.2, 0, 0, Math.PI * 2);
    ctx.ellipse(9.1, -34.2 + bob, 2.1, 1.2, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#9d174d';
    ctx.beginPath();
    ctx.ellipse(5.5, -32.2 + bob, 2.8, 1.4, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(7.6, -32.0 + bob, 0.7, 0, Math.PI * 2);
    ctx.arc(8.5, -31.1 + bob, 0.7, 0, Math.PI * 2);
    ctx.fill();

    // Franja dourada igual à foto
    ctx.fillStyle = braidHighlight;
    ctx.beginPath();
    ctx.arc(0, -39 + bob, 11.4, Math.PI * 0.86, Math.PI * 2.08);
    ctx.closePath();
    ctx.fill();
    drawBraidedStrand(-8.5, -43 + bob, 7.5, -42 + bob, 5, 3.2);

    const drawLargeDagger = (hx: number, hy: number, angle: number) => {
      ctx.save();
      ctx.translate(hx, hy);
      ctx.rotate(angle);
      ctx.fillStyle = skinLight;
      ctx.beginPath();
      ctx.arc(-2.5, 0, 3.3, 0, Math.PI * 2);
      ctx.fill();

      if (!weaponItem) {
        // Adaguinha nível zero (sem item equipado)
        ctx.strokeStyle = '#78350f';
        ctx.lineWidth = 3.0;
        ctx.beginPath();
        ctx.moveTo(-5, 0);
        ctx.lineTo(1.2, 0);
        ctx.stroke();
        ctx.fillStyle = '#94a3b8';
        ctx.fillRect(0.8, -3.6, 1.8, 7.2);
        ctx.fillStyle = '#94a3b8';
        ctx.strokeStyle = '#334155';
        ctx.lineWidth = 0.8;
        ctx.beginPath();
        ctx.moveTo(2.4, -2.4);
        ctx.lineTo(14.5, 0);
        ctx.lineTo(2.4, 2.4);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.restore();
        return;
      }

      const wRId = weaponRarity?.id || 'comum';
      const wColor = weaponRarity?.color || '#cbd5e1';

      ctx.fillStyle = '#facc15';
      ctx.beginPath();
      ctx.arc(-7.5, 0, 2.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#451a03';
      ctx.lineWidth = 3.6;
      ctx.beginPath();
      ctx.moveTo(-6.2, 0);
      ctx.lineTo(1.5, 0);
      ctx.stroke();
      ctx.fillStyle = wRId === 'deus' ? '#ffffff' : wRId === 'supremo' ? '#fca5a5' : '#fbbf24';
      ctx.beginPath();
      ctx.moveTo(1.2, -6.4);
      ctx.lineTo(3.6, -4.6);
      ctx.lineTo(2.6, 0);
      ctx.lineTo(3.6, 4.6);
      ctx.lineTo(1.2, 6.4);
      ctx.lineTo(0.2, 0);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = wRId === 'comum' ? '#fb7185' : wColor;
      ctx.beginPath();
      ctx.arc(2.0, 0, 1.5, 0, Math.PI * 2);
      ctx.fill();

      applyRarityGlow(ctx, wRId, wColor, 1.05);
      const bladeGrad = ctx.createLinearGradient(2.5, -4.5, 25, 4.5);
      if (wRId === 'deus') {
        bladeGrad.addColorStop(0, '#ffffff');
        bladeGrad.addColorStop(0.5, '#f8fafc');
        bladeGrad.addColorStop(1, '#ffffff');
      } else {
        bladeGrad.addColorStop(0, '#f8fafc');
        bladeGrad.addColorStop(0.55, wColor);
        bladeGrad.addColorStop(1, '#ffffff');
      }
      ctx.fillStyle = bladeGrad;
      ctx.strokeStyle = wRId === 'deus' ? '#ffffff' : wRId === 'comum' ? '#0f172a' : wColor;
      ctx.lineWidth = wRId === 'deus' ? 1.4 : 1.0;
      ctx.beginPath();
      ctx.moveTo(2.5, -4.4);
      ctx.quadraticCurveTo(14, -5.2, 25.5, 0);
      ctx.quadraticCurveTo(14, 5.2, 2.5, 4.4);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    };

    if (isSpinning) {
      drawLargeDagger(rightHandX, rightHandY, rightDaggerOsc);
      drawLargeDagger(leftHandX, leftHandY, Math.PI + leftDaggerOsc);
    } else {
      drawLargeDagger(rightHandX, rightHandY, -0.14 + rightDaggerOsc);
      drawLargeDagger(leftHandX, leftHandY, 0.11 + leftDaggerOsc);
    }
    ctx.restore();
  } else if (hero.id === 'thiago') {
    const isInCombo = Boolean(hero.claudimCombo);
    const jumpArc = hero.jumpArc || 0;
    const flipAngle = hero.flipAngle || 0;
    const isAttacking = hero.slamTimer > 0;
    const rawProg = isAttacking ? Math.max(0, Math.min(1, 1 - hero.slamTimer / 0.42)) : 0;
    const kickPulse = isAttacking ? Math.sin(rawProg * Math.PI) : 0;
    const windupEase = isAttacking ? Math.min(1, rawProg / 0.45) : 0;

    const gingaCycle = hero.animPhase * 1.15;
    const gingaWave = Math.sin(gingaCycle);
    const gingaHarmonic = Math.sin(gingaCycle * 2) * 0.22;
    const gingaBounce = Math.abs(Math.cos(gingaCycle * 0.5));
    const gingaSwayX = isInCombo ? 0 : gingaWave * 4.4 + gingaHarmonic * 2.2;
    const gingaLiftY = isInCombo ? jumpArc : gingaBounce * 2.6 + jumpArc;
    const isBackKick = !isInCombo && isAttacking && hero.kickStyle === 'back_right';
    const isFrontLeftKick = !isInCombo && isAttacking && hero.kickStyle === 'front_left';
    const bodyTwist = isInCombo
      ? 0
      : isBackKick
        ? -0.34 * windupEase - 0.14 * kickPulse
        : isAttacking
          ? -0.2 * kickPulse
          : gingaWave * 0.13 + gingaHarmonic * 0.08;
    const skinMain = hero.hitFlash > 0 ? '#fecaca' : '#c68652';
    const skinShadow = hero.hitFlash > 0 ? '#fca5a5' : '#9c6234';
    const pantsMain = '#f8fafc';
    const pantsShade = '#cbd5e1';

    ctx.save();
    ctx.translate(gingaSwayX, -gingaLiftY);
    if (hero.claudimPose === 'flying_kick') {
      ctx.translate(0, -18);
      ctx.rotate(-0.35 + (flipAngle || 0) * 0.25);
      ctx.translate(0, 18);
    } else if (flipAngle !== 0 && hero.claudimPose !== 'handstand_spin' && hero.claudimPose !== 'leg_sweep_advance') {
      ctx.translate(0, -18);
      ctx.rotate(flipAngle);
      ctx.translate(0, 18);
    }

    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    const stepFront = gingaWave * 4.6;
    const stepBack = -gingaWave * 4.6;
    let supportFootX = -5.6 + stepBack;
    let supportFootY = 5.5;
    let supportKneeX = -4.6 + stepBack * 0.65;
    let supportKneeY = -4.5 + bob - Math.max(0, -gingaWave) * 2.0;

    let kickKneeX = 5.2 + stepFront * 0.65;
    let kickKneeY = -4.5 + bob - Math.max(0, gingaWave) * 2.0;
    let kickFootX = 6.2 + stepFront;
    let kickFootY = 5.5;

    const isHandsOnGroundLegSpin = hero.claudimPose === 'handstand_spin' || hero.claudimPose === 'leg_sweep_advance';
    const isOpenLegParkourLand = hero.claudimPose === 'parkour_land' || hero.claudimPose === 'impact_pause';
    const invProg = hero.claudimPose === 'handstand_spin' ? Math.max(0, Math.min(1, hero.invertProgress ?? 0)) : hero.claudimPose === 'leg_sweep_advance' ? 1 : 0;
    const legLiftProg = isHandsOnGroundLegSpin ? Math.pow(invProg, 1.1) : 0;
    const spinActiveFactor = hero.claudimPose === 'leg_sweep_advance' ? 1 : invProg >= 0.98 ? 1 : 0;
    const legSpinAngle = isHandsOnGroundLegSpin ? state.time * 7.5 * spinActiveFactor : 0;

    if (isHandsOnGroundLegSpin) {
      const spinLeftX = Math.cos(legSpinAngle) * 34;
      const spinLeftY = -34 + Math.sin(legSpinAngle) * 7;
      const spinRightX = Math.cos(legSpinAngle + Math.PI) * 34;
      const spinRightY = -34 + Math.sin(legSpinAngle + Math.PI) * 7;
      supportFootX = -25.5 * (1 - legLiftProg) + spinLeftX * legLiftProg;
      supportFootY = 5.6 * (1 - legLiftProg) + spinLeftY * legLiftProg;
      supportKneeX = -15.5 * (1 - legLiftProg) + spinLeftX * 0.58 * legLiftProg;
      supportKneeY = 0.5 * (1 - legLiftProg) + (-25 + Math.sin(legSpinAngle) * 4) * legLiftProg;
      kickFootX = 27 * (1 - legLiftProg) + spinRightX * legLiftProg;
      kickFootY = 5.6 * (1 - legLiftProg) + spinRightY * legLiftProg;
      kickKneeX = 16.5 * (1 - legLiftProg) + spinRightX * 0.58 * legLiftProg;
      kickKneeY = 0.2 * (1 - legLiftProg) + (-25 + Math.sin(legSpinAngle + Math.PI) * 4) * legLiftProg;
    } else if (hero.claudimPose === 'flying_kick') {
      supportKneeX = -7.5;
      supportKneeY = -9 + bob;
      supportFootX = -11.5;
      supportFootY = -3.5 + bob;
      kickKneeX = 11.5;
      kickKneeY = -14.5 + bob;
      kickFootX = 21.5;
      kickFootY = -12.5 + bob;
    } else if ((isBackKick || isFrontLeftKick || kickPulse > 0) && isAttacking) {
      const hipX = 4;
      const hipY = -14.5 + bob;
      supportFootX = -5.6 - kickPulse * 2;
      supportKneeX = -4.5 - kickPulse * 1.2;
      const reach = 14 + 14.5 * kickPulse;
      const kickAngle = -0.2 - 0.38 * kickPulse;
      kickFootX = hipX + Math.cos(kickAngle) * reach;
      kickFootY = hipY + Math.sin(kickAngle) * reach;
      kickKneeX = hipX + (kickFootX - hipX) * 0.53;
      kickKneeY = hipY + (kickFootY - hipY) * 0.53 - 1.5 * kickPulse;
    }

    ctx.strokeStyle = pantsShade;
    ctx.lineWidth = 8.4;
    ctx.beginPath();
    ctx.moveTo(isHandsOnGroundLegSpin ? 0 : -4.5, isHandsOnGroundLegSpin ? -17 * legLiftProg : isOpenLegParkourLand ? -10.5 : -14 + bob);
    ctx.lineTo(supportKneeX, supportKneeY);
    ctx.lineTo(supportFootX, supportFootY);
    ctx.stroke();

    ctx.fillStyle = skinShadow;
    ctx.beginPath();
    ctx.ellipse(supportFootX - 1.5, supportFootY + 0.5, 5.2, 2.5, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = isFrontLeftKick && kickPulse > 0.15 ? skinMain : pantsMain;
    ctx.lineWidth = 9.0;
    ctx.beginPath();
    ctx.moveTo(isHandsOnGroundLegSpin ? 0 : 4.5, isHandsOnGroundLegSpin ? -17 * legLiftProg : isOpenLegParkourLand ? -10.5 : -14 + bob);
    ctx.lineTo(kickKneeX, kickKneeY);
    ctx.lineTo(kickFootX, kickFootY);
    ctx.stroke();

    ctx.save();
    if (isHandsOnGroundLegSpin) {
      ctx.translate(0, -11.5 * (1 - legLiftProg) + -17.5 * legLiftProg);
      ctx.rotate(Math.PI * legLiftProg);
    } else if (isOpenLegParkourLand) {
      ctx.translate(0, -11.5);
    } else {
      ctx.translate(0, -15 + bob);
      ctx.rotate(bodyTwist);
    }

    ctx.fillStyle = pantsMain;
    ctx.beginPath();
    ctx.roundRect(-9.5, -2, 19, 8.5, 3);
    ctx.fill();

    const cordSwing = gingaWave * 2.2;
    ctx.strokeStyle = '#eab308';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(-9.2, -0.5);
    ctx.lineTo(9.2, -0.5);
    ctx.stroke();
    ctx.strokeStyle = '#16a34a';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(5, 0);
    ctx.quadraticCurveTo(7.5 + cordSwing * 0.5, 3.5, 8.5 + cordSwing, 6.8);
    ctx.stroke();

    const torsoGrad = ctx.createLinearGradient(0, -21, 0, 0);
    torsoGrad.addColorStop(0, skinMain);
    torsoGrad.addColorStop(1, skinShadow);
    ctx.fillStyle = torsoGrad;
    ctx.beginPath();
    ctx.roundRect(-7.8, -21, 15.6, 20, 5.5);
    ctx.fill();

    const armGingaY = gingaWave * 2.4;
    const guardLift = kickPulse * 3.5;

    ctx.strokeStyle = skinShadow;
    ctx.lineWidth = 6.0;
    ctx.beginPath();
    ctx.moveTo(-6.8, -18.5);
    ctx.lineTo(-2.5, -12 + armGingaY * 0.6);
    ctx.lineTo(8.2, -16.5 - guardLift + armGingaY);
    ctx.stroke();

    ctx.strokeStyle = skinMain;
    ctx.lineWidth = 6.2;
    ctx.beginPath();
    ctx.moveTo(7.2, -18.5);
    ctx.lineTo(4.0, -10.5 - guardLift * 0.65 - armGingaY * 0.6);
    ctx.lineTo(12.6, -12.8 - guardLift - armGingaY);
    ctx.stroke();

    if (weaponItem && weaponRarity) {
      ctx.save();
      applyRarityGlow(ctx, weaponRarity.id, weaponRarity.color, 0.9);
      ctx.fillStyle = weaponRarity.color;
      ctx.strokeStyle = weaponRarity.id === 'deus' ? '#ffffff' : '#0f172a';
      ctx.lineWidth = 0.9;
      ctx.beginPath();
      ctx.arc(8.2, -16.5 - guardLift + armGingaY, 3.6, 0, Math.PI * 2);
      ctx.arc(12.6, -12.8 - guardLift - armGingaY, 3.9, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    ctx.fillStyle = skinMain;
    ctx.beginPath();
    ctx.arc(0, -29.5, 8.6, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#1c1917';
    ctx.beginPath();
    ctx.arc(0, -30.5, 8.9, Math.PI * 0.92, Math.PI * 2.08);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.roundRect(-8.8, -34.2, 17.6, 3.6, 1.5);
    ctx.fill();

    const bandWave = Math.sin(hero.animPhase * 1.8) * 3.2;
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(-8.5, -32.2);
    ctx.quadraticCurveTo(-14, -33.5 + bandWave * 0.5, -17.5, -29 + bandWave);
    ctx.stroke();

    if (!isBackKick) {
      ctx.fillStyle = '#0f172a';
      ctx.beginPath();
      ctx.arc(2.5, -29.2, 1.35, 0, Math.PI * 2);
      ctx.arc(6.5, -29.2, 1.35, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
    ctx.restore();
  } else if (hero.id === 'helena') {
    const kneelOffset = hero.kneeling ? 10 : 0;
    const isChargingStun = hero.channelType === 'stun';
    const isRainVolley = hero.channelType === 'rain';
    const isMovingHelena = Boolean(hero.isMoving);
    const stunChargeProgress = isChargingStun ? Math.max(0, Math.min(1, 1 - hero.channelTimer / 1.8)) : 0;
    const strainShake = isChargingStun ? Math.sin(state.time * 42) * (0.6 + stunChargeProgress * 1.1) : 0;
    const rapidVolleyCycle = isRainVolley ? (state.time * 12) % 1 : 0;
    const attackCycle = Math.max(0, Math.min(1, 1 - Math.max(0, hero.attackTimer) / Math.max(0.1, hero.attackInterval)));
    const drawProgress = isRainVolley ? Math.min(1, rapidVolleyCycle / 0.72) : hero.kneeling ? 1 : Math.min(1, attackCycle / 0.82);
    const isReleasingShot = isRainVolley ? rapidVolleyCycle > 0.72 : !hero.channelType && Boolean(hero.currentTargetId) && attackCycle > 0.82;
    const isDrawing = isRainVolley ? !isReleasingShot : Boolean(hero.channelType) || (Boolean(hero.currentTargetId) && !isReleasingShot);
    const bowX = hero.kneeling ? 11.5 + strainShake * 0.4 : 13.5;
    const bowY = hero.kneeling ? -35 + kneelOffset + strainShake * 0.4 : -26;
    const bowRadius = isChargingStun ? 19 : 16.5;
    const stringPull = isChargingStun ? 9.5 + stunChargeProgress * 6.5 : isReleasingShot ? 0 : isRainVolley ? drawProgress * 11 : hero.kneeling ? 11 : isDrawing ? drawProgress * 9 : 0;

    const hairSwing = isMovingHelena ? Math.sin(hero.animPhase * 1.1) * 2.2 : 0;
    const hairGrad = ctx.createLinearGradient(-18, -42 + kneelOffset, -12, -2 + kneelOffset);
    hairGrad.addColorStop(0, '#1f2937');
    hairGrad.addColorStop(0.5, '#111827');
    hairGrad.addColorStop(1, '#030712');
    ctx.fillStyle = hairGrad;
    ctx.beginPath();
    ctx.moveTo(-5.5, -43 + kneelOffset);
    ctx.lineTo(-16.5 + hairSwing * 0.7, -28 + kneelOffset);
    ctx.lineTo(-18.5 + hairSwing * 1.15, -4 + kneelOffset);
    ctx.lineTo(-7.2 + hairSwing * 0.9, -3 + kneelOffset);
    ctx.lineTo(-4.5, -26 + kneelOffset);
    ctx.closePath();
    ctx.fill();

    // Lacinho azul no cabelo
    const bowCenterX = -15.2 + hairSwing * 0.92;
    const bowCenterY = -20 + kneelOffset;
    ctx.fillStyle = '#38bdf8';
    ctx.beginPath();
    ctx.moveTo(bowCenterX, bowCenterY);
    ctx.lineTo(bowCenterX - 5.2, bowCenterY - 4.2);
    ctx.lineTo(bowCenterX - 4.2, bowCenterY + 3.8);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(bowCenterX, bowCenterY);
    ctx.lineTo(bowCenterX + 4.8, bowCenterY - 3.6);
    ctx.lineTo(bowCenterX + 3.8, bowCenterY + 3.5);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#facc15';
    ctx.beginPath();
    ctx.arc(bowCenterX, bowCenterY, 1.8, 0, Math.PI * 2);
    ctx.fill();

    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    if (hero.kneeling) {
      ctx.strokeStyle = hero.hitFlash > 0 ? '#fecaca' : '#1d4ed8';
      ctx.lineWidth = 4.5;
      ctx.beginPath();
      ctx.moveTo(-2, -13 + kneelOffset);
      ctx.lineTo(-4.5, 4.8);
      ctx.lineTo(-16.5, 5.2);
      ctx.stroke();

      ctx.strokeStyle = hero.hitFlash > 0 ? '#fecaca' : '#2563eb';
      ctx.lineWidth = 4.7;
      ctx.beginPath();
      ctx.moveTo(2, -13 + kneelOffset);
      ctx.lineTo(13.5, -11.5 + kneelOffset);
      ctx.lineTo(12.5, 5.2);
      ctx.stroke();
    } else {
      const stride = isMovingHelena ? Math.sin(hero.animPhase) * 3.5 : 0;
      ctx.strokeStyle = hero.hitFlash > 0 ? '#fecaca' : '#2563eb';
      ctx.lineWidth = 4.5;
      ctx.beginPath();
      ctx.moveTo(-3.8, -12);
      ctx.lineTo(-3.8 - stride, 5.4);
      ctx.moveTo(3.8, -12);
      ctx.lineTo(3.8 + stride, 5.4);
      ctx.stroke();
    }

    const shirtGrad = ctx.createLinearGradient(0, -30 + kneelOffset, 0, -10 + kneelOffset);
    shirtGrad.addColorStop(0, '#60a5fa');
    shirtGrad.addColorStop(0.55, '#3b82f6');
    shirtGrad.addColorStop(1, '#1d4ed8');
    ctx.fillStyle = hero.hitFlash > 0 ? '#fca5a5' : shirtGrad;
    ctx.beginPath();
    ctx.moveTo(-7.8, -30 + kneelOffset);
    ctx.lineTo(7.8, -30 + kneelOffset);
    ctx.lineTo(10.8, -11 + kneelOffset);
    ctx.quadraticCurveTo(0, -8.5 + kneelOffset, -10.8, -11 + kneelOffset);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#bfdbfe';
    ctx.lineWidth = 1.2;
    ctx.stroke();

    ctx.fillStyle = '#1e3a8a';
    ctx.fillRect(-8.5, -18 + kneelOffset, 17, 2.8);
    ctx.fillStyle = '#facc15';
    ctx.fillRect(-2, -18.5 + kneelOffset, 4, 3.8);

    // Aljava com flechas
    ctx.fillStyle = '#1e3a8a';
    ctx.beginPath();
    ctx.moveTo(-12.5, -27 + kneelOffset);
    ctx.lineTo(-6.5, -25 + kneelOffset);
    ctx.lineTo(-10.5, -13 + kneelOffset);
    ctx.lineTo(-16, -15 + kneelOffset);
    ctx.closePath();
    ctx.fill();
    for (let q = 0; q < 3; q++) {
      ctx.strokeStyle = '#e0f2fe';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(-12 + q * 2.4, -26 + kneelOffset);
      ctx.lineTo(-14.5 + q * 2.4, -33.5 + kneelOffset);
      ctx.stroke();
    }

    ctx.fillStyle = hero.hitFlash > 0 ? '#fecaca' : '#ffe6d5';
    ctx.beginPath();
    ctx.ellipse(0, -38.5 + kneelOffset, 9.8, 10.2, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#111827';
    ctx.beginPath();
    ctx.arc(0, -40.2 + kneelOffset, 10.4, Math.PI * 0.9, Math.PI * 2.08);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.ellipse(4.4, -38.2 + kneelOffset, 2.2, 2.6, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(3.6, -39.2 + kneelOffset, 0.9, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = 'rgba(244, 114, 182, 0.55)';
    ctx.beginPath();
    ctx.ellipse(5.8, -35.4 + kneelOffset, 2.4, 1.45, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = '#ffe6d5';
    ctx.lineWidth = 3.4;
    ctx.beginPath();
    ctx.moveTo(4.5, -26 + kneelOffset);
    ctx.lineTo(bowX - 2, bowY);
    ctx.stroke();

    ctx.save();
    ctx.translate(bowX, bowY);
    if (hero.channelType === 'rain') ctx.rotate(-Math.PI * 0.46);
    else if (isChargingStun) ctx.rotate(-Math.PI * 0.44);
    else ctx.rotate(hero.aimAngle || 0);

    const bowIsStarter = !weaponItem;
    const bowRId = weaponRarity?.id || null;
    const bowColor = bowIsStarter ? '#78350f' : weaponRarity?.color || '#cbd5e1';

    ctx.save();
    applyRarityGlow(ctx, bowRId, bowColor, 1.05);
    ctx.strokeStyle = bowColor;
    ctx.lineWidth = isChargingStun ? 4.4 : bowIsStarter ? 3.0 : 3.7;
    ctx.beginPath();
    ctx.arc(0, 0, bowRadius, -Math.PI * 0.48, Math.PI * 0.48);
    ctx.stroke();
    if (bowRId === 'deus') {
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(0, 0, bowRadius, -Math.PI * 0.46, Math.PI * 0.46);
      ctx.stroke();
    }
    ctx.restore();

    const topTipX = Math.cos(-Math.PI * 0.48) * bowRadius;
    const topTipY = Math.sin(-Math.PI * 0.48) * bowRadius;
    const botTipX = Math.cos(Math.PI * 0.48) * bowRadius;
    const botTipY = Math.sin(Math.PI * 0.48) * bowRadius;
    const nockX = -stringPull;

    ctx.strokeStyle = isChargingStun ? '#fef08a' : bowRId === 'deus' ? '#ffffff' : 'rgba(241, 245, 249, 0.92)';
    ctx.lineWidth = isChargingStun ? 2.2 : 1.5;
    ctx.beginPath();
    ctx.moveTo(topTipX, topTipY);
    ctx.lineTo(nockX, 0);
    ctx.lineTo(botTipX, botTipY);
    ctx.stroke();

    if (isChargingStun || isRainVolley || isDrawing) {
      const arrowScale = isChargingStun ? 1.95 : isRainVolley ? 1.15 : 1.0;
      const tipX = bowRadius + 10 * arrowScale - stringPull * 0.25;
      const nockedHeadColor = isChargingStun
        ? '#facc15'
        : bowIsStarter
          ? '#94a3b8'
          : bowRId === 'comum'
            ? '#bef264'
            : bowColor;
      ctx.save();
      applyRarityGlow(ctx, bowRId, nockedHeadColor, 0.9);
      ctx.strokeStyle = isChargingStun ? '#facc15' : bowRId === 'deus' ? '#ffffff' : bowIsStarter ? '#a8a29e' : '#fde68a';
      ctx.lineWidth = 2.6 * arrowScale;
      ctx.beginPath();
      ctx.moveTo(nockX, 0);
      ctx.lineTo(tipX, 0);
      ctx.stroke();
      ctx.fillStyle = nockedHeadColor;
      ctx.beginPath();
      ctx.moveTo(tipX + 7 * arrowScale, 0);
      ctx.lineTo(tipX - 2.5 * arrowScale, -4 * arrowScale);
      ctx.lineTo(tipX - 2.5 * arrowScale, 4 * arrowScale);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }

    ctx.strokeStyle = '#ffe6d5';
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.moveTo(-4, 2);
    ctx.lineTo(nockX, 0);
    ctx.stroke();
    ctx.restore();
  } else if (hero.id === 'clesia') {
    const wingFlap = Math.sin(hero.animPhase * 2.2) * 0.28;
    const isPointingForward = hero.staffGestureTimer > 0 && hero.staffGestureType === 'forward';
    const isRaisingHigh = hero.staffGestureTimer > 0 && hero.staffGestureType === 'up';

    ctx.save();
    ctx.translate(0, -25 + bob);
    const wingGrad = ctx.createLinearGradient(-28, -14, 4, 12);
    wingGrad.addColorStop(0, 'rgba(167, 243, 208, 0.32)');
    wingGrad.addColorStop(0.6, 'rgba(110, 231, 183, 0.52)');
    wingGrad.addColorStop(1, 'rgba(244, 114, 182, 0.35)');
    ctx.fillStyle = wingGrad;
    ctx.strokeStyle = '#a7f3d0';
    ctx.lineWidth = 1.5;

    ctx.save();
    ctx.rotate(-0.42 - wingFlap);
    ctx.beginPath();
    ctx.ellipse(-15, -7, 15.5, 7.8, -0.28, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    ctx.save();
    ctx.rotate(0.35 + wingFlap);
    ctx.beginPath();
    ctx.ellipse(-12.5, 6.5, 11.5, 5.8, 0.32, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
    ctx.restore();

    ctx.lineCap = 'round';
    ctx.strokeStyle = '#fde2c4';
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.moveTo(-3.5, -2 + bob);
    ctx.lineTo(-4.5, 5.5);
    ctx.moveTo(3.5, -2 + bob);
    ctx.lineTo(4.5, 5.5);
    ctx.stroke();

    ctx.fillStyle = '#f472b6';
    ctx.beginPath();
    ctx.ellipse(-3.5, 6.2, 4.2, 2.2, 0, 0, Math.PI * 2);
    ctx.ellipse(5.5, 6.2, 4.2, 2.2, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#8d4925';
    ctx.beginPath();
    ctx.moveTo(-8, -38 + bob);
    ctx.quadraticCurveTo(-19, -24 + bob, -15, -8 + bob);
    ctx.quadraticCurveTo(-11, -11 + bob, -8, -7 + bob);
    ctx.quadraticCurveTo(-6, -22 + bob, -5, -34 + bob);
    ctx.closePath();
    ctx.fill();

    const dressGrad = ctx.createLinearGradient(0, -30 + bob, 0, 1 + bob);
    dressGrad.addColorStop(0, '#34d399');
    dressGrad.addColorStop(0.55, '#10b981');
    dressGrad.addColorStop(1, '#047857');
    ctx.fillStyle = hero.hitFlash > 0 ? '#fca5a5' : dressGrad;
    ctx.beginPath();
    ctx.moveTo(-6.5, -29 + bob);
    ctx.lineTo(6.5, -29 + bob);
    ctx.lineTo(5, -18 + bob);
    ctx.quadraticCurveTo(15, -8 + bob, 16.5, 0 + bob);
    ctx.quadraticCurveTo(8, 2.5 + bob, 0, 0.5 + bob);
    ctx.quadraticCurveTo(-8, 2.5 + bob, -16.5, 0 + bob);
    ctx.quadraticCurveTo(-15, -8 + bob, -5, -18 + bob);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#a7f3d0';
    ctx.lineWidth = 1.3;
    ctx.stroke();

    ctx.fillStyle = '#f472b6';
    ctx.beginPath();
    ctx.arc(0, -18 + bob, 2.8, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = hero.hitFlash > 0 ? '#fecaca' : '#fde2c4';
    ctx.beginPath();
    ctx.ellipse(0, -37.5 + bob, 9.8, 10.2, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#9a3412';
    ctx.beginPath();
    ctx.arc(0, -40 + bob, 10.2, Math.PI * 0.92, Math.PI * 2.08);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#f472b6';
    ctx.beginPath();
    ctx.ellipse(0, -46.5 + bob, 11.5, 2.8, -0.05, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#1e1b4b';
    ctx.beginPath();
    ctx.ellipse(-4.3, -37.5 + bob, 2.1, 2.5, 0, 0, Math.PI * 2);
    ctx.ellipse(4.3, -37.5 + bob, 2.1, 2.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(-5.1, -38.5 + bob, 0.9, 0, Math.PI * 2);
    ctx.arc(3.5, -38.5 + bob, 0.9, 0, Math.PI * 2);
    ctx.fill();

    let handX = 11;
    let handY = -30 + bob;
    let tipX = 12;
    let tipY = -63 + bob;
    if (isPointingForward) {
      handX = 18;
      handY = -23 + bob;
      tipX = 41;
      tipY = -24 + bob;
    } else if (isRaisingHigh) {
      handX = 10;
      handY = -44 + bob;
      tipX = 11;
      tipY = -73 + bob;
    }

    ctx.strokeStyle = '#fde2c4';
    ctx.lineWidth = 3.1;
    ctx.beginPath();
    ctx.moveTo(6.5, -25 + bob);
    ctx.lineTo(handX, handY);
    ctx.stroke();

    if (!weaponItem) {
      // Varetinha simples nível zero (sem cajado equipado)
      ctx.strokeStyle = '#78350f';
      ctx.lineWidth = 2.1;
      ctx.beginPath();
      ctx.moveTo(handX - (isPointingForward ? 5 : 0), handY + (isPointingForward ? 1 : 9));
      ctx.lineTo(
        handX + (isPointingForward ? 15 : 1),
        handY - (isPointingForward ? 1 : 17)
      );
      ctx.stroke();
      ctx.fillStyle = '#a16207';
      ctx.beginPath();
      ctx.arc(
        handX + (isPointingForward ? 15 : 1),
        handY - (isPointingForward ? 1 : 17),
        2.1,
        0,
        Math.PI * 2
      );
      ctx.fill();
    } else {
      const sRId = weaponRarity?.id || 'comum';
      const sColor = weaponRarity?.color || '#cbd5e1';
      ctx.save();
      applyRarityGlow(ctx, sRId, sColor, 1.05);
      ctx.strokeStyle = sColor;
      ctx.lineWidth = sRId === 'deus' ? 3.4 : 3;
      ctx.beginPath();
      ctx.moveTo(handX - (isPointingForward ? 8 : 0), handY + (isPointingForward ? 2 : 17));
      ctx.lineTo(tipX, tipY);
      ctx.stroke();

      const orbColor =
        sRId === 'comum'
          ? isRaisingHigh
            ? '#fde047'
            : isPointingForward
              ? '#67e8f9'
              : '#f9a8d4'
          : sColor;
      ctx.fillStyle = orbColor;
      ctx.beginPath();
      ctx.arc(tipX, tipY, isRaisingHigh ? 6.5 : 5.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = sRId === 'deus' ? 1.8 : 1.2;
      ctx.stroke();
      ctx.restore();
    }
  }

  // Barra discreta de HP e Mana acima do herói
  const hpRatio = Math.max(0, Math.min(1, hero.hp / Math.max(1, hero.maxHp)));
  const manaRatio = Math.max(0, Math.min(1, hero.mana / Math.max(1, hero.maxMana)));

  ctx.font = '900 10.5px "Outfit", system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.lineWidth = 3.2;
  ctx.strokeStyle = '#020617';
  ctx.strokeText(`${hero.name} Nv.${hero.level}`, 0, -70);
  ctx.fillStyle = hero.id === state.selectedHeroId ? '#38bdf8' : '#f8fafc';
  ctx.fillText(`${hero.name} Nv.${hero.level}`, 0, -70);

  ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
  ctx.fillRect(-30, -66, 60, 5);
  ctx.fillStyle = '#4ade80';
  ctx.fillRect(-30, -66, 60 * hpRatio, 5);

  ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
  ctx.fillRect(-30, -60, 60, 3.5);
  ctx.fillStyle = '#38bdf8';
  ctx.fillRect(-30, -60, 60 * manaRatio, 3.5);

  ctx.restore();
}

function drawEnemy(ctx: CanvasRenderingContext2D, e: Enemy) {
  ctx.save();
  const arcLift = e.launchArcHeight || 0;
  ctx.translate(e.x, e.y - arcLift);

  const step = Math.sin(e.walkPhase) * 2.5;
  const scale = (e.sizeScale || (e.isBrute ? 1.25 : 1.0)) * 1.04;

  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.beginPath();
  ctx.ellipse(0, 7 + arcLift, 16 * scale, 5 * scale, 0, 0, Math.PI * 2);
  ctx.fill();

  if (e.breed === 'snowman') {
    const hop = Math.abs(step) * 0.6;
    ctx.fillStyle = e.hitFlash > 0 ? '#fef08a' : '#e2e8f0';
    ctx.strokeStyle = '#94a3b8';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(0, -11 * scale - hop, 12.5 * scale, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = e.isBrute ? '#f97316' : '#ef4444';
    ctx.fillRect(-10 * scale, -21 * scale - hop, 20 * scale, 4.5 * scale);

    ctx.fillStyle = e.hitFlash > 0 ? '#fef08a' : '#f8fafc';
    ctx.beginPath();
    ctx.arc(0, -29 * scale - hop, 9.2 * scale, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#1e293b';
    ctx.fillRect(-11 * scale, -37.5 * scale - hop, 22 * scale, 2.6 * scale);
    ctx.fillRect(-7.5 * scale, -44 * scale - hop, 15 * scale, 6.8 * scale);

    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.arc(-3.5 * scale, -30 * scale - hop, 1.4 * scale, 0, Math.PI * 2);
    ctx.arc(2.5 * scale, -30 * scale - hop, 1.4 * scale, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#f97316';
    ctx.beginPath();
    ctx.moveTo(0, -28.5 * scale - hop);
    ctx.lineTo(-8.5 * scale, -26.8 * scale - hop);
    ctx.lineTo(0, -25.8 * scale - hop);
    ctx.closePath();
    ctx.fill();
  } else if (e.breed === 'slime') {
    const squashY = 0.86 + Math.sin(e.walkPhase * 1.3) * 0.12;
    const stretchX = 1.12 - Math.sin(e.walkPhase * 1.3) * 0.1;
    ctx.save();
    ctx.translate(0, -10 * scale);
    ctx.scale(scale * stretchX, scale * squashY);

    const slimeGrad = ctx.createRadialGradient(-3, -6, 2, 0, 0, 16);
    if (e.hitFlash > 0) {
      slimeGrad.addColorStop(0, '#ffffff');
      slimeGrad.addColorStop(1, '#fde047');
    } else if (e.isBrute) {
      slimeGrad.addColorStop(0, '#86efac');
      slimeGrad.addColorStop(1, '#15803d');
    } else {
      slimeGrad.addColorStop(0, '#67e8f9');
      slimeGrad.addColorStop(0.6, '#22c55e');
      slimeGrad.addColorStop(1, '#15803d');
    }

    ctx.fillStyle = slimeGrad;
    ctx.beginPath();
    ctx.arc(0, 2, 13.5, Math.PI, 0);
    ctx.quadraticCurveTo(15, 11, 0, 11);
    ctx.quadraticCurveTo(-15, 11, -13.5, 2);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = 'rgba(255, 255, 255, 0.55)';
    ctx.beginPath();
    ctx.ellipse(-5, -4, 3.5, 1.8, -0.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.arc(-4.5, 1, 1.8, 0, Math.PI * 2);
    ctx.arc(2.5, 1, 1.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  } else {
    const spColor = e.color || '#a855f7';
    const hop = Math.abs(step) * 0.75;
    ctx.fillStyle = e.hitFlash > 0 ? '#fef08a' : spColor;
    ctx.strokeStyle = '#f8fafc';
    ctx.lineWidth = e.isBoss ? 2.4 : 1.5;
    ctx.beginPath();
    ctx.arc(0, -16 * scale - hop, 13 * scale, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    if (e.breed === 'goblin' || e.breed === 'orc' || e.breed === 'demon') {
      ctx.fillStyle = e.breed === 'demon' ? '#991b1b' : '#fde047';
      ctx.beginPath();
      ctx.moveTo(-9 * scale, -24 * scale - hop);
      ctx.lineTo(-14 * scale, -35 * scale - hop);
      ctx.lineTo(-4 * scale, -27 * scale - hop);
      ctx.moveTo(9 * scale, -24 * scale - hop);
      ctx.lineTo(14 * scale, -35 * scale - hop);
      ctx.lineTo(4 * scale, -27 * scale - hop);
      ctx.fill();
    } else if (e.breed === 'bat' || e.breed === 'drake') {
      const wingFlap = Math.sin(e.walkPhase * 1.8) * 6 * scale;
      ctx.fillStyle = e.breed === 'drake' ? '#f97316' : '#7e22ce';
      ctx.beginPath();
      ctx.moveTo(-10 * scale, -18 * scale - hop);
      ctx.lineTo(-24 * scale, -26 * scale - hop + wingFlap);
      ctx.lineTo(-18 * scale, -10 * scale - hop);
      ctx.moveTo(10 * scale, -18 * scale - hop);
      ctx.lineTo(24 * scale, -26 * scale - hop - wingFlap);
      ctx.lineTo(18 * scale, -10 * scale - hop);
      ctx.fill();
    }

    ctx.fillStyle = '#fef08a';
    ctx.beginPath();
    ctx.arc(-4.5 * scale, -17 * scale - hop, 2.2 * scale, 0, Math.PI * 2);
    ctx.arc(4.5 * scale, -17 * scale - hop, 2.2 * scale, 0, Math.PI * 2);
    ctx.fill();
  }

  if (e.isBoss) {
    ctx.font = '900 11px "Outfit", system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.lineWidth = 3.5;
    ctx.strokeStyle = '#020617';
    ctx.strokeText(`👑 ${e.name}`, 0, -64);
    ctx.fillStyle = '#facc15';
    ctx.fillText(`👑 ${e.name}`, 0, -64);
  }
  if (e.stunTimer > 0) {
    ctx.font = 'bold 12px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('💫', 0, -48 * scale + step);
  }

  const ratio = Math.max(0, Math.min(1, e.hp / Math.max(1, e.maxHp)));
  ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
  ctx.fillRect(-16, -54, 32, 4);
  ctx.fillStyle = '#f87171';
  ctx.fillRect(-16, -54, 32 * ratio, 4);

  ctx.restore();
}

export function drawArenaScene(canvas: HTMLCanvasElement, engine: GameEngineContext, dpr = 1) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const w = engine.canvasWidth || canvas.width || 1100;
  const h = engine.canvasHeight || canvas.height || 540;
  ctx.save();
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, w, h);

  if (engine.screenShakeTimer > 0 && engine.screenShakeIntensity > 0) {
    const mag = engine.screenShakeIntensity * Math.min(1, engine.screenShakeTimer / 0.25);
    ctx.translate((Math.random() - 0.5) * 2 * mag, (Math.random() - 0.5) * 2 * mag);
  }

  const skyGrad = ctx.createLinearGradient(0, 0, 0, h * 0.54);
  skyGrad.addColorStop(0, '#0b1730');
  skyGrad.addColorStop(1, '#172b4d');
  ctx.fillStyle = skyGrad;
  ctx.fillRect(0, 0, w, h * 0.54);

  const groundGrad = ctx.createLinearGradient(0, h * 0.54, 0, h);
  groundGrad.addColorStop(0, '#14332a');
  groundGrad.addColorStop(1, '#0d211b');
  ctx.fillStyle = groundGrad;
  ctx.fillRect(0, h * 0.54, w, h * 0.46);

  ctx.strokeStyle = 'rgba(255, 255, 255, 0.05)';
  ctx.lineWidth = 1;
  for (let l = 0; l < 3; l++) {
    const ly = getLaneY(engine, l);
    ctx.beginPath();
    ctx.moveTo(85, ly);
    ctx.lineTo(w - 20, ly);
    ctx.stroke();
  }

  drawCastle(ctx, engine, w, h);

  const renderables: Array<{ y: number; draw: () => void }> = [
    ...engine.heroes
      .filter((hero) => hero.unlocked)
      .map((hero) => ({ y: hero.y, draw: () => drawHero(ctx, engine, hero) })),
    ...engine.enemies.map((enemy) => ({ y: enemy.y, draw: () => drawEnemy(ctx, enemy) })),
    ...engine.visualEffects
      .filter((v) => v.type === 'stuckArrow')
      .map((v) => ({
        y: v.y,
        draw: () => {
          const elapsed = v.maxLife - v.life;
          const fadeStart = v.stuckDuration || 3.0;
          const alpha =
            elapsed <= fadeStart ? 1 : Math.max(0, 1 - (elapsed - fadeStart) / Math.max(0.1, v.fadeDuration || 0.75));
          if (alpha <= 0) return;
          ctx.save();
          ctx.globalAlpha = alpha;
          ctx.translate(v.x, v.y);
          ctx.rotate(v.angle || Math.PI * 0.45);
          if (v.giant) ctx.scale(v.personScale || 3.9, v.personScale || 3.9);

          const arrowColor = v.color || '#a3e635';
          applyRarityGlow(ctx, v.rarityId || null, arrowColor, 0.85);
          ctx.fillStyle = 'rgba(15, 23, 42, 0.45)';
          ctx.beginPath();
          ctx.ellipse(0, 0, 7, 3, 0, 0, Math.PI * 2);
          ctx.fill();

          ctx.strokeStyle = v.rarityId === 'deus' ? '#ffffff' : v.giant ? '#fde047' : '#fde68a';
          ctx.lineWidth = 2.6;
          ctx.beginPath();
          ctx.moveTo(-16, 0);
          ctx.lineTo(4, 0);
          ctx.stroke();

          ctx.fillStyle = arrowColor;
          ctx.beginPath();
          ctx.moveTo(8, 0);
          ctx.lineTo(1, -4);
          ctx.lineTo(1, 4);
          ctx.closePath();
          ctx.fill();

          ctx.strokeStyle = v.rarityId && v.rarityId !== 'comum' ? arrowColor : '#f87171';
          ctx.lineWidth = 1.8;
          ctx.beginPath();
          ctx.moveTo(-13, 0);
          ctx.lineTo(-18, -3.8);
          ctx.moveTo(-13, 0);
          ctx.lineTo(-18, 3.8);
          ctx.stroke();
          ctx.restore();
        },
      })),
  ].sort((a, b) => a.y - b.y);

  for (const item of renderables) item.draw();

  // Drops no chão
  for (const d of engine.groundDrops) {
    ctx.save();
    const py = d.y - (d.z || 0);
    const pulseGlow = 0.65 + Math.sin(engine.state.time * 6 + d.seed) * 0.35;

    ctx.fillStyle = 'rgba(0, 0, 0, 0.35)';
    ctx.beginPath();
    ctx.ellipse(d.x, d.y + 3, 10, 4, 0, 0, Math.PI * 2);
    ctx.fill();

    if (d.kind === 'gold') {
      ctx.save();
      ctx.shadowColor = '#facc15';
      ctx.shadowBlur = 10 * pulseGlow;
      ctx.fillStyle = '#facc15';
      ctx.strokeStyle = '#fef08a';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(d.x, py - 5, 7, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
      ctx.font = 'bold 10px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillStyle = '#fde047';
      ctx.fillText(`${d.amount}g`, d.x, py - 15);
    } else if (d.kind === 'item' && d.item) {
      const isDeusDrop = d.item.rarityId === 'deus';
      const isSupremoDrop = d.item.rarityId === 'supremo';
      const rColor = isDeusDrop ? '#ffffff' : d.item.rarityColor || '#cbd5e1';
      let dropIcon = '⚔️';
      if (d.item.slot === 'weapon') dropIcon = d.item.heroId === 'helena' ? '🏹' : '⚔️';
      else if (d.item.slot === 'armor') dropIcon = '🛡️';
      else if (d.item.slot === 'shield') dropIcon = '🧤';
      else if (d.item.slot === 'relic') dropIcon = '🪖';
      else if (d.item.slot === 'boots') dropIcon = '🥾';

      ctx.save();
      ctx.shadowColor = rColor;
      ctx.shadowBlur = (isDeusDrop ? 24 : isSupremoDrop ? 16 : 12) * pulseGlow;
      ctx.fillStyle = isDeusDrop ? 'rgba(30, 41, 59, 0.96)' : 'rgba(15, 23, 42, 0.94)';
      ctx.strokeStyle = rColor;
      ctx.lineWidth = isDeusDrop ? 3.0 : 2.2;
      ctx.beginPath();
      ctx.roundRect(d.x - 11, py - 16, 22, 22, 6);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
      ctx.font = '13px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(dropIcon, d.x, py - 1);
      ctx.font = '900 12px "Plus Jakarta Sans", sans-serif';
      ctx.lineWidth = 3.2;
      ctx.strokeStyle = '#020617';
      ctx.strokeText(d.item.name, d.x, py - 21);
      ctx.fillStyle = rColor;
      ctx.fillText(d.item.name, d.x, py - 21);
    }
    ctx.restore();
  }

  for (const v of engine.visualEffects) {
    if (v.type === 'ring') {
      const alpha = Math.max(0, v.life / v.maxLife);
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.strokeStyle = v.color || '#fde047';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.ellipse(v.x, v.y, v.radius || 20, (v.radius || 20) * 0.48, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    } else if (v.type === 'healPlusAura') {
      const alpha = Math.max(0, v.life / v.maxLife);
      const prog = 1 - alpha;
      ctx.save();
      ctx.globalAlpha = alpha * 0.85;
      ctx.strokeStyle = '#4ade80';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(v.x, v.y - prog * 14, 18 + prog * 18, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    } else if (v.type === 'slash') {
      const alpha = Math.max(0, v.life / v.maxLife);
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.strokeStyle = v.color || '#fb7185';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(v.x - 16, v.y - 24);
      ctx.lineTo(v.x + 16, v.y - 4);
      ctx.stroke();
      ctx.restore();
    } else if (v.type === 'fallingMeteorRock') {
      const prog = Math.max(0, Math.min(1, 1 - v.life / v.maxLife));
      const curX = v.startX + (v.targetX - v.startX) * prog;
      const curY = v.startY + (v.targetY - v.startY) * prog;
      const angle = Math.atan2(v.targetY - v.startY, v.targetX - v.startX);

      ctx.save();
      ctx.strokeStyle = 'rgba(186, 230, 253, 0.78)';
      ctx.lineWidth = 2.5;
      ctx.setLineDash([7, 5]);
      ctx.beginPath();
      ctx.ellipse(v.targetX, v.targetY, (v.radius || 150) * 0.88, (v.radius || 150) * 0.42, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);

      ctx.fillStyle = 'rgba(224, 242, 254, 0.16)';
      ctx.beginPath();
      ctx.ellipse(v.targetX, v.targetY, (v.radius || 150) * 0.88, (v.radius || 150) * 0.42, 0, 0, Math.PI * 2);
      ctx.fill();

      const perpX = -Math.sin(angle);
      const perpY = Math.cos(angle);
      ctx.strokeStyle = 'rgba(186, 230, 253, 0.72)';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(v.startX, v.startY);
      ctx.lineTo(curX, curY);
      ctx.stroke();

      for (let s = 1; s <= 12; s++) {
        const tBack = s / 12;
        const trailX = curX - Math.cos(angle) * (s * 13);
        const trailY = curY - Math.sin(angle) * (s * 13);
        const wave = Math.sin(engine.state.time * 20 + s * 1.4) * (6 + s * 1.6);
        ctx.fillStyle = `rgba(240, 249, 255, ${(1 - tBack * 0.7) * 0.9})`;
        ctx.beginPath();
        ctx.arc(trailX + perpX * wave, trailY + perpY * wave, Math.max(2.2, (1 - tBack * 0.55) * 7), 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.translate(curX, curY);
      ctx.rotate(angle);

      const tailGrad = ctx.createLinearGradient(-86, 0, 0, 0);
      tailGrad.addColorStop(0, 'rgba(125, 211, 252, 0)');
      tailGrad.addColorStop(0.55, 'rgba(186, 230, 253, 0.65)');
      tailGrad.addColorStop(1, 'rgba(240, 249, 255, 0.98)');
      ctx.fillStyle = tailGrad;
      ctx.beginPath();
      ctx.moveTo(-86, -20);
      ctx.lineTo(0, -28);
      ctx.lineTo(0, 28);
      ctx.lineTo(-86, 20);
      ctx.closePath();
      ctx.fill();

      const iceGrad = ctx.createLinearGradient(-26, -24, 26, 24);
      iceGrad.addColorStop(0, '#e0f2fe');
      iceGrad.addColorStop(0.5, '#7dd3fc');
      iceGrad.addColorStop(1, '#0284c7');
      ctx.fillStyle = iceGrad;
      ctx.strokeStyle = '#f0f9ff';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(28, 0);
      ctx.lineTo(11, -23);
      ctx.lineTo(-16, -20);
      ctx.lineTo(-26, 0);
      ctx.lineTo(-15, 21);
      ctx.lineTo(12, 22);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(6, -5, 7, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    } else if (v.type === 'meteorStrike') {
      const elapsed = v.maxLife - v.life;
      if (elapsed < (v.delay || 0)) continue;
      const activeLife = Math.max(0, v.life);
      const activeMax = Math.max(0.01, v.maxLife - (v.delay || 0));
      const progress = 1 - activeLife / activeMax;
      const alpha = progress > 0.82 ? Math.max(0, (1 - progress) / 0.18) : 1;

      ctx.save();
      ctx.globalAlpha = alpha;

      if (progress < 0.25) {
        const shockProg = progress / 0.25;
        ctx.strokeStyle = `rgba(224, 242, 254, ${1 - shockProg})`;
        ctx.lineWidth = 3.5;
        ctx.beginPath();
        ctx.ellipse(
          v.x,
          v.y,
          (v.radius || 150) * (0.25 + shockProg * 0.65),
          (v.radius || 150) * (0.12 + shockProg * 0.3),
          0,
          0,
          Math.PI * 2
        );
        ctx.stroke();
      }

      const rx = (v.radius || 150) * 0.88;
      const ry = (v.radius || 150) * 0.42;
      ctx.fillStyle = v.color === '#facc15' ? 'rgba(250, 204, 21, 0.2)' : 'rgba(186, 230, 253, 0.22)';
      ctx.beginPath();
      ctx.ellipse(v.x, v.y, rx, ry, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = v.color === '#facc15' ? '#fde047' : '#bae6fd';
      ctx.lineWidth = 2.4;
      ctx.stroke();

      for (const sm of v.smokes || []) {
        const ang = sm.angle + engine.state.time * sm.speed;
        const pulse = 0.85 + Math.sin(engine.state.time * 3.5 + sm.phase) * 0.2;
        const sx = v.x + Math.cos(ang) * rx * sm.distRatio;
        const sy = v.y + Math.sin(ang) * ry * sm.distRatio;
        const rad = sm.radius * pulse;
        const smokeGrad = ctx.createRadialGradient(sx, sy, rad * 0.1, sx, sy, rad);
        smokeGrad.addColorStop(0, 'rgba(240, 249, 255, 0.42)');
        smokeGrad.addColorStop(0.55, 'rgba(186, 230, 253, 0.24)');
        smokeGrad.addColorStop(1, 'rgba(125, 211, 252, 0)');
        ctx.fillStyle = smokeGrad;
        ctx.beginPath();
        ctx.ellipse(sx, sy, rad * 1.25, rad * 0.72, 0, 0, Math.PI * 2);
        ctx.fill();
      }

      if (v.color !== '#facc15') {
        const embedScale = Math.min(1, progress * 8);
        ctx.save();
        ctx.translate(v.x, v.y + 4);
        ctx.scale(embedScale, embedScale);
        const rockGrad = ctx.createLinearGradient(0, -34, 0, 10);
        rockGrad.addColorStop(0, '#f0f9ff');
        rockGrad.addColorStop(0.45, '#7dd3fc');
        rockGrad.addColorStop(1, '#0369a1');
        ctx.fillStyle = rockGrad;
        ctx.strokeStyle = '#e0f2fe';
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.moveTo(-22, 4);
        ctx.lineTo(-17, -22);
        ctx.lineTo(-4, -33);
        ctx.lineTo(13, -29);
        ctx.lineTo(22, -12);
        ctx.lineTo(18, 6);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        ctx.strokeStyle = 'rgba(255, 255, 255, 0.75)';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(-4, -32);
        ctx.lineTo(-2, -10);
        ctx.lineTo(-14, 2);
        ctx.moveTo(-2, -10);
        ctx.lineTo(14, -14);
        ctx.stroke();
        ctx.restore();

        for (const sh of v.shards || []) {
          const scatter = Math.min(1, progress * 5);
          const sx = v.x + sh.dx * scatter;
          const sy = v.y + sh.dy * scatter + 3;
          const sc = sh.size * (1 - Math.max(0, progress - 0.75) * 1.4);
          if (sc <= 0) continue;
          ctx.save();
          ctx.translate(sx, sy);
          ctx.rotate(sh.rot);
          ctx.scale(sc, sc);
          ctx.fillStyle = 'rgba(186, 230, 253, 0.9)';
          ctx.strokeStyle = '#ffffff';
          ctx.lineWidth = 1.4;
          ctx.beginPath();
          ctx.moveTo(8, 0);
          ctx.lineTo(1, -5);
          ctx.lineTo(-7, -3);
          ctx.lineTo(-8, 3);
          ctx.lineTo(1, 5);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
          ctx.restore();
        }
      }
      ctx.restore();
    } else if (v.type === 'stunImpactMark') {
      const progress = 1 - Math.max(0, v.life / v.maxLife);
      const alpha = progress > 0.55 ? Math.max(0, (1 - progress) / 0.45) : 1;
      const rad = v.radius || 135;
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.fillStyle = 'rgba(239, 68, 68, 0.22)';
      ctx.beginPath();
      ctx.ellipse(v.x, v.y, rad * 0.68, rad * 0.28, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#ef4444';
      ctx.lineWidth = 3;
      ctx.stroke();
      ctx.strokeStyle = '#fca5a5';
      ctx.lineWidth = 2;
      for (let r = 0; r < 8; r++) {
        const ang = (r / 8) * Math.PI * 2 + 0.2;
        ctx.beginPath();
        ctx.moveTo(v.x + Math.cos(ang) * 10, v.y + Math.sin(ang) * 5);
        ctx.lineTo(v.x + Math.cos(ang) * (rad * 0.56), v.y + Math.sin(ang) * (rad * 0.23));
        ctx.stroke();
      }
      ctx.restore();
    } else if (v.type === 'corpseImpactZone') {
      const elapsed = v.maxLife - v.life;
      const impacted = elapsed >= (v.timer || 0.32);
      const alpha = Math.max(0, Math.min(1, v.life / Math.max(0.1, v.maxLife * 0.45)));
      const rx = (v.radius || 115) * 0.92;
      const ry = (v.radius || 115) * 0.42;
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.fillStyle = impacted ? 'rgba(239, 68, 68, 0.34)' : 'rgba(239, 68, 68, 0.16)';
      ctx.beginPath();
      ctx.ellipse(v.x, v.y, rx, ry, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = impacted ? '#f87171' : '#ef4444';
      ctx.lineWidth = impacted ? 3 : 2.2;
      if (!impacted) ctx.setLineDash([6, 4]);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = 'rgba(127, 29, 29, 0.32)';
      ctx.beginPath();
      ctx.ellipse(v.x, v.y, rx * 0.28, ry * 0.28, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    } else if (v.type === 'blessingBeam') {
      const alpha = Math.max(0, v.life / v.maxLife);
      ctx.save();
      ctx.globalAlpha = alpha * 0.7;
      ctx.strokeStyle = '#4ade80';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(v.x, v.y - 70);
      ctx.lineTo(v.x, v.y + 4);
      ctx.stroke();
      ctx.restore();
    }
  }

  for (const p of engine.projectiles) {
    ctx.save();
    if (p.isGiantPiercingDagger) {
      ctx.translate(p.x, p.y);
      ctx.rotate(p.angle || 0);
      ctx.scale(2.35, 2.35);
      const daggerCol = p.color || '#fda4af';
      applyRarityGlow(ctx, p.rarityId || null, daggerCol, 1.1);
      const trailGrad = ctx.createLinearGradient(-34, 0, 18, 0);
      trailGrad.addColorStop(0, 'rgba(255, 255, 255, 0)');
      trailGrad.addColorStop(0.6, daggerCol);
      trailGrad.addColorStop(1, p.rarityId === 'deus' ? '#ffffff' : 'rgba(253, 224, 71, 0.9)');
      ctx.globalAlpha = 0.55;
      ctx.fillStyle = trailGrad;
      ctx.beginPath();
      ctx.moveTo(-34, -7);
      ctx.lineTo(14, -9);
      ctx.lineTo(14, 9);
      ctx.lineTo(-34, 7);
      ctx.closePath();
      ctx.fill();
      ctx.globalAlpha = 1;

      ctx.fillStyle = '#451a03';
      ctx.fillRect(-14, -2, 8, 4);
      ctx.fillStyle = '#facc15';
      ctx.fillRect(-7, -6.5, 3, 13);
      ctx.fillStyle = daggerCol;
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(-4, -5);
      ctx.lineTo(18, 0);
      ctx.lineTo(-4, 5);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else if (p.sourceHeroId === 'helena') {
      const angle = p.isGiantStunArrow
        ? p.phase === 'ascend'
          ? -Math.PI * 0.46
          : Math.PI * 0.46
        : p.isRainArrow
          ? p.phase === 'ascend'
            ? -Math.PI * 0.48
            : Math.PI * 0.48
          : typeof p.angle === 'number'
            ? p.angle
            : Math.atan2(p.fallbackY - p.y, p.fallbackX - p.x);
      const giantScale = p.isGiantStunArrow ? p.giantScale || 2.2 : 1.15;
      ctx.translate(p.x, p.y);
      ctx.rotate(angle);
      ctx.scale(giantScale, giantScale);

      const projColor = p.isDoublePassiveShot ? '#ef4444' : p.color || '#bef264';
      const projGlowRarity = p.isDoublePassiveShot ? 'supremo' : p.rarityId || null;
      applyRarityGlow(ctx, projGlowRarity, projColor, 1.0);

      if (p.isGiantStunArrow) {
        ctx.fillStyle = p.rarityId === 'deus' ? 'rgba(255, 255, 255, 0.35)' : 'rgba(250, 204, 21, 0.35)';
        ctx.beginPath();
        ctx.ellipse(-10, 0, 18, 7, 0, 0, Math.PI * 2);
        ctx.fill();
      } else if (p.isDoublePassiveShot) {
        ctx.fillStyle = 'rgba(239, 68, 68, 0.28)';
        ctx.beginPath();
        ctx.ellipse(-8, 0, 14, 5.5, 0, 0, Math.PI * 2);
        ctx.fill();
      } else if (p.rarityId && p.rarityId !== 'comum') {
        ctx.save();
        ctx.globalAlpha = p.rarityId === 'deus' ? 0.48 : 0.32;
        ctx.fillStyle = projColor;
        ctx.beginPath();
        ctx.ellipse(-7, 0, 13, 4.8, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
      ctx.strokeStyle = p.isGiantStunArrow
        ? projColor
        : p.isDoublePassiveShot
          ? '#fca5a5'
          : p.rarityId === 'deus'
            ? '#ffffff'
            : p.rarityId && p.rarityId !== 'comum'
              ? projColor
              : '#fde68a';
      ctx.lineWidth = p.rarityId === 'deus' ? 3.2 : 2.8;
      ctx.beginPath();
      ctx.moveTo(-15, 0);
      ctx.lineTo(7, 0);
      ctx.stroke();
      ctx.fillStyle = projColor;
      ctx.beginPath();
      ctx.moveTo(14, 0);
      ctx.lineTo(5, -4.5);
      ctx.lineTo(5, 4.5);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = p.isDoublePassiveShot
        ? '#b91c1c'
        : p.rarityId && p.rarityId !== 'comum'
          ? projColor
          : '#f87171';
      ctx.lineWidth = 1.9;
      ctx.beginPath();
      ctx.moveTo(-12, 0);
      ctx.lineTo(-17, -4);
      ctx.moveTo(-12, 0);
      ctx.lineTo(-17, 4);
      ctx.stroke();
    } else if (p.isCastleBolt) {
      const angle = typeof p.angle === 'number' ? p.angle : Math.atan2(p.fallbackY - p.y, p.fallbackX - p.x);
      ctx.translate(p.x, p.y);
      ctx.rotate(angle);
      ctx.fillStyle = 'rgba(56, 189, 248, 0.35)';
      ctx.beginPath();
      ctx.ellipse(-8, 0, 14, 5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#e0f2fe';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(-14, 0);
      ctx.lineTo(8, 0);
      ctx.stroke();
      ctx.fillStyle = '#facc15';
      ctx.beginPath();
      ctx.moveTo(15, 0);
      ctx.lineTo(6, -4.5);
      ctx.lineTo(6, 4.5);
      ctx.closePath();
      ctx.fill();
    } else {
      applyRarityGlow(ctx, p.rarityId || null, p.color, 1.15);
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
      ctx.fill();
      if (p.rarityId && p.rarityId !== 'comum') {
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(p.x, p.y, Math.max(1.8, p.radius * 0.45), 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();
  }

  for (const ft of engine.floatingTexts) {
    const alpha = Math.max(0, ft.life / ft.maxLife);
    const sz = ft.fontSize || 24;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.textAlign = 'center';
    if (ft.isCrit) {
      const pulse = 1 + Math.sin((1 - alpha) * Math.PI * 3) * 0.08;
      const tagSize = Math.max(13, Math.round(sz * 0.36));
      const dmgSize = Math.round(sz * 1.24);
      ctx.save();
      ctx.translate(ft.x, ft.y - dmgSize * 0.92);
      ctx.scale(pulse, pulse);
      ctx.font = `900 ${tagSize}px "Outfit", system-ui, sans-serif`;
      ctx.lineWidth = 3.5;
      ctx.strokeStyle = '#020617';
      ctx.strokeText(ft.critLabel || 'CRÍTICO!', 0, 0);
      ctx.fillStyle = '#fde047';
      ctx.fillText(ft.critLabel || 'CRÍTICO!', 0, 0);
      ctx.restore();

      ctx.save();
      ctx.translate(ft.x, ft.y);
      ctx.scale(pulse, pulse);
      ctx.shadowColor = '#f97316';
      ctx.shadowBlur = 16;
      ctx.font = `900 ${dmgSize}px "Outfit", system-ui, sans-serif`;
      ctx.lineWidth = Math.max(4, Math.round(dmgSize / 5));
      ctx.strokeStyle = '#020617';
      ctx.strokeText(ft.text, 0, 0);
      const grad = ctx.createLinearGradient(0, -dmgSize * 0.85, 0, 4);
      grad.addColorStop(0, '#ffffff');
      grad.addColorStop(0.4, '#facc15');
      grad.addColorStop(1, '#ef4444');
      ctx.fillStyle = grad;
      ctx.fillText(ft.text, 0, 0);
      ctx.restore();
    } else {
      ctx.font = `900 ${sz}px "Outfit", system-ui, sans-serif`;
      ctx.lineWidth = Math.max(3, Math.round(sz / 4.5));
      ctx.strokeStyle = '#020617';
      ctx.strokeText(ft.text, ft.x, ft.y);
      ctx.fillStyle = ft.color;
      ctx.fillText(ft.text, ft.x, ft.y);
    }
    ctx.restore();
  }

  ctx.restore();
}
