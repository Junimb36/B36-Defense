import React, { useEffect, useRef } from 'react';
import { HeroId } from '../game/types';

interface StarterCharacterShowcaseProps {
  heroId: HeroId;
  className?: string;
}

function easeInOutCubic(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

export const StarterCharacterShowcase: React.FC<StarterCharacterShowcaseProps> = ({
  heroId,
  className = 'h-48 w-40',
}) => {
  const upperBodyRef = useRef<SVGGElement | null>(null);
  const headGroupRef = useRef<SVGGElement | null>(null);
  const leftBraidRef = useRef<SVGGElement | null>(null);
  const rightBraidRef = useRef<SVGGElement | null>(null);
  const leftArmRef = useRef<SVGGElement | null>(null);
  const rightArmRef = useRef<SVGGElement | null>(null);
  const leftDaggerSpinRef = useRef<SVGGElement | null>(null);
  const rightDaggerSpinRef = useRef<SVGGElement | null>(null);
  const spinTrailLeftRef = useRef<SVGCircleElement | null>(null);
  const spinTrailRightRef = useRef<SVGCircleElement | null>(null);
  const skirtRef = useRef<SVGGElement | null>(null);
  const eyelidsRef = useRef<SVGGElement | null>(null);

  // Refs exclusivos da animação da Helena
  const helenaHeadRef = useRef<SVGGElement | null>(null);
  const helenaHairFlowRef = useRef<SVGGElement | null>(null);
  const helenaEyelidsRef = useRef<SVGGElement | null>(null);
  const helenaPoseThighRef = useRef<SVGGElement | null>(null);
  const helenaPoseKneeRef = useRef<SVGGElement | null>(null);
  const helenaLeftShoulderRef = useRef<SVGGElement | null>(null);
  const helenaLeftElbowRef = useRef<SVGGElement | null>(null);
  const helenaRightShoulderRef = useRef<SVGGElement | null>(null);
  const helenaRightElbowRef = useRef<SVGGElement | null>(null);
  const helenaPhoneInHandRef = useRef<SVGGElement | null>(null);
  const helenaFlashRef = useRef<SVGCircleElement | null>(null);
  const helenaBowHandRef = useRef<SVGGElement | null>(null);
  const helenaBowStringTopRef = useRef<SVGLineElement | null>(null);
  const helenaBowStringBotRef = useRef<SVGLineElement | null>(null);
  const helenaArrowInRightHandRef = useRef<SVGGElement | null>(null);
  const helenaArrowNockedRef = useRef<SVGGElement | null>(null);
  const helenaSparkleRef = useRef<SVGGElement | null>(null);
  const brunaBellySparkleRef = useRef<SVGGElement | null>(null);

  // Refs para os outros campeões na mochila (Junim, Claudim, Elisa)
  const extraBodyRef = useRef<SVGGElement | null>(null);
  const extraWeaponRef = useRef<SVGGElement | null>(null);
  const extraWingLRef = useRef<SVGGElement | null>(null);
  const extraWingRRef = useRef<SVGGElement | null>(null);

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    let rafId = 0;
    const start = performance.now();

    const animate = (now: number) => {
      const elapsed = (now - start) / 1000;

      // Respiração viva (ciclo suave ~2.4s)
      const breath = Math.sin(elapsed * 2.6);
      const breathOffset = Math.sin(elapsed * 2.6 - 0.55);

      if (heroId === 'bruna') {
        // Corpo / tronco respirando e inclinando levemente em postura agressiva
        if (upperBodyRef.current) {
          const dy = breath * 2.1;
          const tilt = -3.2 + breath * 0.7;
          upperBodyRef.current.setAttribute(
            'transform',
            `translate(0, ${dy.toFixed(2)}) rotate(${tilt.toFixed(2)} 110 154)`
          );
        }

        if (skirtRef.current) {
          const sy = breath * 0.85;
          skirtRef.current.setAttribute('transform', `translate(0, ${sy.toFixed(2)})`);
        }

        if (headGroupRef.current) {
          const hdy = breathOffset * 1.1;
          const hrot = 1.5 + breathOffset * 0.9;
          headGroupRef.current.setAttribute(
            'transform',
            `translate(0, ${hdy.toFixed(2)}) rotate(${hrot.toFixed(2)} 110 80)`
          );
        }

        if (leftBraidRef.current) {
          const brot = 4 + Math.sin(elapsed * 2.6 - 0.8) * 2.4;
          leftBraidRef.current.setAttribute('transform', `rotate(${brot.toFixed(2)} 89 58)`);
        }

        if (rightBraidRef.current) {
          const brot = -3 - Math.sin(elapsed * 2.6 - 0.8) * 2.4;
          rightBraidRef.current.setAttribute('transform', `rotate(${brot.toFixed(2)} 131 58)`);
        }

        if (leftArmRef.current) {
          const armRot = breath * 1.8;
          leftArmRef.current.setAttribute('transform', `rotate(${armRot.toFixed(2)} 90 100)`);
        }

        if (rightArmRef.current) {
          const armRot = -breath * 1.8;
          rightArmRef.current.setAttribute('transform', `rotate(${armRot.toFixed(2)} 130 100)`);
        }

        // Ciclo exato das adagas: 3 giros na mão (1080°) em 1.25s, depois para por 2.75s
        const cycleDur = 4.0;
        const spinDur = 1.25;
        const cycleTime = elapsed % cycleDur;
        let spinDeg = 0;
        let trailOpacity = 0;

        if (cycleTime < spinDur) {
          const p = cycleTime / spinDur;
          const eased = easeInOutCubic(p);
          spinDeg = eased * 1080; // exatos 3 giros completos (3 * 360°)
          trailOpacity = Math.sin(p * Math.PI) * 0.55;
        }

        if (leftDaggerSpinRef.current) {
          leftDaggerSpinRef.current.setAttribute(
            'transform',
            `rotate(${(-spinDeg).toFixed(1)} 67 132)`
          );
        }
        if (rightDaggerSpinRef.current) {
          rightDaggerSpinRef.current.setAttribute(
            'transform',
            `rotate(${spinDeg.toFixed(1)} 150 130)`
          );
        }
        if (spinTrailLeftRef.current) {
          spinTrailLeftRef.current.setAttribute('opacity', trailOpacity.toFixed(2));
        }
        if (spinTrailRightRef.current) {
          spinTrailRightRef.current.setAttribute('opacity', trailOpacity.toFixed(2));
        }

        // Piscada natural a cada ~3.6s
        if (eyelidsRef.current) {
          const blinkCycle = elapsed % 3.6;
          const isBlinking = blinkCycle > 3.44;
          eyelidsRef.current.setAttribute('opacity', isBlinking ? '1' : '0');
        }

        // Brilho vivo discreto no piercing do umbigo
        if (brunaBellySparkleRef.current) {
          const shimmer = 0.6 + 0.4 * Math.sin(elapsed * 4.5);
          brunaBellySparkleRef.current.setAttribute('opacity', shimmer.toFixed(2));
        }
      } else if (heroId === 'helena') {
        // HELENA: Looping contínuo (~12.6s):
        // 1) Selfie com celular + perninha de lado
        // 2) Guarda o celular no bolso direito
        // 3) Puxa flecha das costas, encaixa no arco (corda sempre virada para ela, sem cruzar braços)
        // 4) Fica em guarda segurando a flecha apontada para o chão, pronta para batalha
        // 5) Guarda a flecha de volta nas costas e pega o celular do bolso de novo
        const lerp = (a: number, b: number, t: number) => a + (b - a) * Math.max(0, Math.min(1, t));
        const loopDur = 12.6;
        const ct = elapsed % loopDur;

        let lShoulder = 20;
        let lElbow = -10;
        let bowLocalRot = -4;
        let rShoulder = -36;
        let rElbow = 172;
        let headTilt = -5;
        let poseHipDeg = -17;
        let poseKneeDeg = 24;
        let phoneOpacity = 1;
        let phoneScale = 1;
        let flashOpacity = 0;
        let arrowHandOpacity = 0;
        let arrowNockedOpacity = 0;
        let stringPullX = 12.5;
        let sparkleOpacity = 0.7;

        if (ct < 3.4) {
          // Fase 1: Pose fofa com celular + perninha de lado + flash
          const admireWave = Math.sin((ct / 3.4) * Math.PI * 2);
          lShoulder = 20 + breath * 1.2;
          lElbow = -10;
          bowLocalRot = -4;
          rShoulder = -36 + admireWave * 3.5;
          rElbow = 172 + admireWave * 4.0;
          headTilt = -5 + admireWave * 5.5;
          poseHipDeg = -17 - admireWave * 1.8;
          poseKneeDeg = 24 + admireWave * 2.0;
          phoneOpacity = 1;
          sparkleOpacity = 0.45 + Math.abs(admireWave) * 0.45;
          if (ct > 1.7 && ct < 2.2) {
            flashOpacity = Math.sin(((ct - 1.7) / 0.5) * Math.PI) * 0.9;
          }
        } else if (ct < 4.7) {
          // Fase 2: Guarda o celular no bolso direito e volta à base firme
          const p = easeInOutCubic((ct - 3.4) / 1.3);
          lShoulder = lerp(20, 16, p);
          lElbow = lerp(-10, -16, p);
          bowLocalRot = lerp(-4, -14, p);
          rShoulder = lerp(-36, 8, p);
          rElbow = lerp(172, 14, p);
          headTilt = lerp(-5, 0, p);
          poseHipDeg = lerp(-17, -2, p);
          poseKneeDeg = lerp(24, 2, p);
          phoneOpacity = Math.max(0, 1 - Math.max(0, (p - 0.55) / 0.45));
          phoneScale = lerp(1, 0.35, Math.max(0, (p - 0.45) / 0.55));
          sparkleOpacity = Math.max(0, 0.5 - p);
        } else if (ct < 6.9) {
          // Fase 3: Puxa a flecha da aljava nas costas e encaixa no arco apontada para o chão
          const p = (ct - 4.7) / 2.2;
          phoneOpacity = 0;
          sparkleOpacity = 0;
          poseHipDeg = -2;
          poseKneeDeg = 2;
          headTilt = 0;
          if (p < 0.48) {
            const pReach = easeInOutCubic(p / 0.48);
            lShoulder = lerp(16, 12, pReach);
            lElbow = lerp(-16, -24, pReach);
            bowLocalRot = lerp(-14, -30, pReach);
            rShoulder = lerp(8, -138, pReach);
            rElbow = lerp(14, -108, pReach);
            arrowHandOpacity = p > 0.28 ? (p - 0.28) / 0.2 : 0;
            stringPullX = 12.5;
          } else {
            const pNock = easeInOutCubic((p - 0.48) / 0.52);
            lShoulder = 12;
            lElbow = -24;
            bowLocalRot = -30;
            rShoulder = lerp(-138, 18, pNock);
            rElbow = lerp(-108, 50, pNock);
            arrowHandOpacity = Math.max(0, 1 - pNock * 2.1);
            arrowNockedOpacity = Math.min(1, Math.max(0, (pNock - 0.35) * 1.7));
            stringPullX = 12.5;
          }
        } else if (ct < 9.7) {
          // Fase 4: Pronta para batalha — arco virado certo, corda para dentro, flecha apontada para o chão
          phoneOpacity = 0;
          sparkleOpacity = 0;
          poseHipDeg = -2;
          poseKneeDeg = 2;
          headTilt = 0;
          lShoulder = 12 + breath * 0.9;
          lElbow = -24;
          bowLocalRot = -30;
          rShoulder = 18 - breath * 0.7;
          rElbow = 50;
          arrowNockedOpacity = 1;
          stringPullX = 12.5;
        } else {
          // Fase 5: Guarda a flecha de volta nas costas e depois pega o celular do bolso
          const p = (ct - 9.7) / 2.9;
          if (p < 0.52) {
            // 5a: Desencaixa a flecha e guarda de volta na aljava nas costas
            const pStore = easeInOutCubic(p / 0.52);
            lShoulder = lerp(12, 20, pStore);
            lElbow = lerp(-24, -10, pStore);
            bowLocalRot = lerp(-30, -4, pStore);
            rShoulder = lerp(18, -138, pStore);
            rElbow = lerp(50, -108, pStore);
            arrowNockedOpacity = Math.max(0, 1 - pStore * 3.0);
            arrowHandOpacity = pStore < 0.85 ? Math.min(1, pStore * 3.0) * (1 - Math.max(0, (pStore - 0.6) / 0.25)) : 0;
            phoneOpacity = 0;
            sparkleOpacity = 0;
            poseHipDeg = -2;
            poseKneeDeg = 2;
            headTilt = 0;
          } else if (p < 0.76) {
            // 5b: Abaixa a mão direita até o bolso direito e pega o celular
            const pPocket = easeInOutCubic((p - 0.52) / 0.24);
            lShoulder = 20;
            lElbow = -10;
            bowLocalRot = -4;
            rShoulder = lerp(-138, 8, pPocket);
            rElbow = lerp(-108, 14, pPocket);
            phoneOpacity = Math.max(0, (pPocket - 0.5) / 0.5);
            phoneScale = lerp(0.35, 0.75, Math.max(0, (pPocket - 0.5) / 0.5));
            sparkleOpacity = 0;
            poseHipDeg = -2;
            poseKneeDeg = 2;
            headTilt = 0;
          } else {
            // 5c: Ergue o celular e volta à pose da selfie
            const pSelfie = easeInOutCubic((p - 0.76) / 0.24);
            lShoulder = 20;
            lElbow = -10;
            bowLocalRot = -4;
            rShoulder = lerp(8, -36, pSelfie);
            rElbow = lerp(14, 172, pSelfie);
            phoneOpacity = 1;
            phoneScale = lerp(0.75, 1, pSelfie);
            sparkleOpacity = pSelfie * 0.7;
            poseHipDeg = lerp(-2, -17, pSelfie);
            poseKneeDeg = lerp(2, 24, pSelfie);
            headTilt = lerp(0, -5, pSelfie);
          }
        }

        if (upperBodyRef.current) {
          const dy = breath * 1.3;
          upperBodyRef.current.setAttribute('transform', `translate(0, ${dy.toFixed(2)})`);
        }
        if (helenaHeadRef.current) {
          helenaHeadRef.current.setAttribute('transform', `rotate(${headTilt.toFixed(2)} 109 76)`);
        }
        if (helenaHairFlowRef.current) {
          const hSway = Math.sin(elapsed * 2.0) * 1.8;
          helenaHairFlowRef.current.setAttribute(
            'transform',
            `rotate(${(hSway + headTilt * 0.25).toFixed(2)} 109 56)`
          );
        }
        if (helenaPoseThighRef.current) {
          helenaPoseThighRef.current.setAttribute('transform', `rotate(${poseHipDeg.toFixed(2)} 119 149)`);
        }
        if (helenaPoseKneeRef.current) {
          helenaPoseKneeRef.current.setAttribute('transform', `rotate(${poseKneeDeg.toFixed(2)} 0 38)`);
        }
        if (helenaLeftShoulderRef.current) {
          helenaLeftShoulderRef.current.setAttribute('transform', `rotate(${lShoulder.toFixed(2)} 86 102)`);
        }
        if (helenaLeftElbowRef.current) {
          helenaLeftElbowRef.current.setAttribute('transform', `rotate(${lElbow.toFixed(2)} 0 22)`);
        }
        if (helenaBowHandRef.current) {
          helenaBowHandRef.current.setAttribute('transform', `translate(0, 22) rotate(${bowLocalRot.toFixed(1)})`);
        }
        if (helenaRightShoulderRef.current) {
          helenaRightShoulderRef.current.setAttribute('transform', `rotate(${rShoulder.toFixed(2)} 132 102)`);
        }
        if (helenaRightElbowRef.current) {
          helenaRightElbowRef.current.setAttribute('transform', `rotate(${rElbow.toFixed(2)} 0 23)`);
        }
        if (helenaPhoneInHandRef.current) {
          helenaPhoneInHandRef.current.setAttribute('opacity', phoneOpacity.toFixed(2));
          helenaPhoneInHandRef.current.setAttribute(
            'transform',
            `translate(0, 47) rotate(-146) scale(${phoneScale.toFixed(2)})`
          );
        }
        if (helenaFlashRef.current) {
          helenaFlashRef.current.setAttribute('opacity', flashOpacity.toFixed(2));
        }
        if (helenaArrowInRightHandRef.current) {
          helenaArrowInRightHandRef.current.setAttribute('opacity', arrowHandOpacity.toFixed(2));
        }
        if (helenaArrowNockedRef.current) {
          helenaArrowNockedRef.current.setAttribute('opacity', arrowNockedOpacity.toFixed(2));
          helenaArrowNockedRef.current.setAttribute(
            'transform',
            `translate(${(stringPullX - 12.5).toFixed(1)}, 0)`
          );
        }
        if (helenaBowStringTopRef.current) {
          helenaBowStringTopRef.current.setAttribute('x2', stringPullX.toFixed(1));
        }
        if (helenaBowStringBotRef.current) {
          helenaBowStringBotRef.current.setAttribute('x2', stringPullX.toFixed(1));
        }
        if (helenaSparkleRef.current) {
          helenaSparkleRef.current.setAttribute('opacity', sparkleOpacity.toFixed(2));
        }
        if (helenaEyelidsRef.current) {
          const blinkCycle = elapsed % 3.8;
          helenaEyelidsRef.current.setAttribute('opacity', blinkCycle > 3.64 ? '1' : '0');
        }
      } else {
        // Animação viva para Junim, Claudim e Elisa
        if (extraBodyRef.current) {
          const dy = heroId === 'clesia' ? Math.sin(elapsed * 2.3) * 4.5 : Math.sin(elapsed * 2.8) * 2.2;
          const sway = heroId === 'thiago' ? Math.sin(elapsed * 3.1) * 3.5 : 0;
          extraBodyRef.current.setAttribute(
            'transform',
            `translate(${sway.toFixed(2)}, ${dy.toFixed(2)})`
          );
        }
        if (extraWeaponRef.current) {
          const rot = heroId === 'henrique' ? Math.sin(elapsed * 2.4) * 5 : Math.sin(elapsed * 2.8) * 6;
          extraWeaponRef.current.setAttribute('transform', `rotate(${rot.toFixed(2)} 148 128)`);
        }
        if (extraWingLRef.current) {
          const flap = Math.sin(elapsed * 6.0) * 10;
          extraWingLRef.current.setAttribute('transform', `rotate(${flap.toFixed(2)} 95 110)`);
        }
        if (extraWingRRef.current) {
          const flap = -Math.sin(elapsed * 6.0) * 10;
          extraWingRRef.current.setAttribute('transform', `rotate(${flap.toFixed(2)} 125 110)`);
        }
      }

      rafId = requestAnimationFrame(animate);
    };

    rafId = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(rafId);
  }, [heroId]);

  if (heroId === 'helena') {
    return (
      <svg viewBox="0 0 220 260" className={className} aria-label="Helena Arqueira animada">
        <defs>
          <radialGradient id="helenaStageGlow" cx="50%" cy="58%" r="50%">
            <stop offset="0%" stopColor="rgba(56, 189, 248, 0.25)" />
            <stop offset="100%" stopColor="rgba(15, 23, 42, 0)" />
          </radialGradient>
          <linearGradient id="helenaSkin" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#ffe7d6" />
            <stop offset="100%" stopColor="#f2bf9f" />
          </linearGradient>
          <linearGradient id="helenaTee" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#60a5fa" />
            <stop offset="50%" stopColor="#2563eb" />
            <stop offset="100%" stopColor="#1e3a8a" />
          </linearGradient>
          <linearGradient id="helenaJeans" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#3b82f6" />
            <stop offset="55%" stopColor="#1e40af" />
            <stop offset="100%" stopColor="#172554" />
          </linearGradient>
          <linearGradient id="helenaHair" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#1f2937" />
            <stop offset="55%" stopColor="#111827" />
            <stop offset="100%" stopColor="#030712" />
          </linearGradient>
        </defs>

        <rect width="220" height="260" rx="14" fill="#0b1528" />
        <ellipse cx="110" cy="145" rx="88" ry="98" fill="url(#helenaStageGlow)" />
        <ellipse cx="112" cy="239" rx="54" ry="10.5" fill="rgba(2, 6, 23, 0.72)" />

        {/* ===================================================== */}
        {/* CALÇA JEANS COM PERNINHA DE POSE ANIMADA + TÊNIS      */}
        {/* ===================================================== */}
        <g>
          {/* Perna de apoio (esquerda na tela) */}
          <path
            d="M93 148 L90 190 L88 228 L103 228 L107 190 L109 148 Z"
            fill="url(#helenaJeans)"
            stroke="#0f172a"
            strokeWidth="1.2"
          />
          <path d="M95 156 L92 222" stroke="rgba(147,197,253,0.28)" strokeWidth="1.2" strokeDasharray="3 2" />
          <rect x="87" y="224" width="17" height="4.5" rx="1.5" fill="#93c5fd" opacity="0.7" />
          {/* Tênis apoio */}
          <path d="M84 232 Q86 226 103 227 L105 236 Q91 238 81 236 Z" fill="#f8fafc" stroke="#1e293b" strokeWidth="1.2" />
          <path d="M81 235 L105 235 L105 238 L81 238 Z" fill="#2563eb" />

          {/* Perninha direita (faz pose aberta de lado para tirar foto) */}
          <g ref={helenaPoseThighRef}>
            <g transform="translate(119, 149)">
              {/* Coxa jeans */}
              <path
                d="M-11 -2 L8 -2 L9 40 L-8 40 Z"
                fill="url(#helenaJeans)"
                stroke="#0f172a"
                strokeWidth="1.2"
              />
              <path d="M-2 6 L1 34" stroke="rgba(191,219,254,0.3)" strokeWidth="4" strokeLinecap="round" />

              {/* Joelho e canela articulados */}
              <g ref={helenaPoseKneeRef}>
                <g transform="translate(0, 38)">
                  <path
                    d="M-8 0 L9 0 L10 40 L-6 40 Z"
                    fill="url(#helenaJeans)"
                    stroke="#0f172a"
                    strokeWidth="1.2"
                  />
                  <rect x="-7" y="36" width="18" height="4.5" rx="1.5" fill="#93c5fd" opacity="0.7" />
                  {/* Tênis estiloso */}
                  <path d="M-7 40 Q10 38 17 47 L17 51 L-7 51 Z" fill="#f8fafc" stroke="#1e293b" strokeWidth="1.2" />
                  <path d="M-7 48 L17 48 L17 51 L-7 51 Z" fill="#2563eb" />
                </g>
              </g>
            </g>
          </g>

          {/* Cós, bolsos e cinto do jeans */}
          <rect x="92" y="144" width="35" height="8" rx="2" fill="#1e3a8a" stroke="#0f172a" strokeWidth="1" />
          <rect x="93" y="145" width="33" height="4.2" rx="1" fill="#451a03" />
          <rect x="106" y="144.5" width="6.5" height="5" rx="1" fill="#e2e8f0" />
          <path d="M94 152 Q99 159 93 161" stroke="#93c5fd" strokeWidth="1.1" fill="none" opacity="0.7" />
          <path d="M125 152 Q120 159 126 161" stroke="#93c5fd" strokeWidth="1.1" fill="none" opacity="0.7" />
        </g>

        {/* ===================================================== */}
        {/* TRONCO, CABELÃO PRETO SOLTO, CAMISETA E BRAÇOS        */}
        {/* ===================================================== */}
        <g ref={upperBodyRef}>
          {/* CABELÃO PRETO SOLTO E VOLUMOSO CAINDO PELOS OMBROS E COSTAS */}
          <g ref={helenaHairFlowRef}>
            <path
              d="M78 52 C68 88, 63 132, 68 170 Q84 176 96 162 L123 162 Q134 176 150 168 C154 130, 149 86, 139 52 Z"
              fill="url(#helenaHair)"
            />
            {/* Pontas soltas e onduladas nas laterais */}
            <path d="M74 114 Q62 142 66 171 Q77 166 83 148 Z" fill="#090d16" />
            <path d="M144 114 Q156 142 152 169 Q141 165 135 148 Z" fill="#090d16" />
            {/* Brilho sedoso no cabelão preto */}
            <path d="M78 76 Q71 112 75 150" stroke="#334155" strokeWidth="2.8" fill="none" strokeLinecap="round" opacity="0.55" />
            <path d="M140 76 Q147 112 143 148" stroke="#334155" strokeWidth="2.8" fill="none" strokeLinecap="round" opacity="0.5" />
            {/* Aljava discreta atrás das costas com pontas das flechas */}
            <line x1="126" y1="88" x2="136" y2="69" stroke="#fde68a" strokeWidth="2.4" strokeLinecap="round" />
            <line x1="131" y1="90" x2="142" y2="73" stroke="#fde68a" strokeWidth="2.4" strokeLinecap="round" />
            <polygon points="136,69 131,73 137,75" fill="#38bdf8" />
            <polygon points="142,73 137,77 143,79" fill="#38bdf8" />
          </g>

          {/* CAMISETA AZUL ESTILO COLEGIAL MAIS ESTILOSA */}
          <path
            d="M86 96 L132 96 L128 145 Q109 149 90 145 Z"
            fill="url(#helenaTee)"
            stroke="#1e3a8a"
            strokeWidth="1.3"
          />
          {/* Faixa colegial diagonal + listra esportiva branca no peito */}
          <path d="M89 124 L129 114 L128.5 121 L89.5 131 Z" fill="#f8fafc" opacity="0.92" />
          <path d="M89.5 133 L128.5 123 L128 126.5 L90 136.5 Z" fill="#93c5fd" opacity="0.85" />
          {/* Gola V colegial dupla branca e azul-marinho */}
          <path d="M97 96 L109 108 L121 96" fill="#1e3a8a" stroke="#f8fafc" strokeWidth="3.2" strokeLinejoin="round" />
          {/* Brasão colegial estrela no lado esquerdo do peito */}
          <path
            d="M114 103 H123 V109 C123 113, 118.5 115.5, 118.5 115.5 C118.5 115.5, 114 113, 114 109 Z"
            fill="#1e3a8a"
            stroke="#facc15"
            strokeWidth="1.1"
          />
          <circle cx="118.5" cy="108.5" r="1.8" fill="#facc15" />
          {/* Barra dupla colegial da camiseta */}
          <path d="M90 141 Q109 145 128 141" stroke="#f8fafc" strokeWidth="2.2" fill="none" />
          {/* Preguinhas de caimento da camiseta */}
          <path d="M96 135 Q101 139 103 144" stroke="#1e3a8a" strokeWidth="1" fill="none" opacity="0.6" />
          <path d="M122 135 Q117 139 115 144" stroke="#1e3a8a" strokeWidth="1" fill="none" opacity="0.6" />

          {/* BRAÇO ESQUERDO SÓLIDO E VISÍVEL (já segura o arco desde o começo) */}
          <g ref={helenaLeftShoulderRef}>
            <g transform="translate(86, 102)">
              {/* Braço superior sólido */}
              <rect
                x="-4.8"
                y="-2"
                width="9.6"
                height="26"
                rx="4.8"
                fill="#fcd5be"
                stroke="#d69a7b"
                strokeWidth="1"
              />
              {/* Manga curta colegial acompanha o ombro */}
              <path d="M-2 -7 L-10 4 L-2 11 L6 1 Z" fill="#2563eb" stroke="#1e3a8a" strokeWidth="1.1" />
              <line x1="-9.5" y1="4.5" x2="-2" y2="10.5" stroke="#f8fafc" strokeWidth="2.2" strokeLinecap="round" />
              {/* Cotovelo + antebraço sólido + ARCO SEMPRE SEGURADO PELA MADEIRA (haste central em 0,0) */}
              <g ref={helenaLeftElbowRef}>
                <g transform="translate(0, 22)">
                  <rect
                    x="-4.3"
                    y="-2"
                    width="8.6"
                    height="25"
                    rx="4.3"
                    fill="#fcd5be"
                    stroke="#d69a7b"
                    strokeWidth="1"
                  />
                  {/* Munhequeira azul de arqueira */}
                  <rect x="-4.8" y="14" width="9.6" height="5.5" rx="1.6" fill="#1e3a8a" stroke="#93c5fd" strokeWidth="0.7" />

                  {/* ARCO DOURADO preso pela madeira (0,0), com a corda voltada para o lado da Helena (+12) */}
                  <g ref={helenaBowHandRef} transform="translate(0, 22) rotate(-4)">
                    {/* Corda do arco voltada para dentro (para o lado da Helena) */}
                    <line ref={helenaBowStringTopRef} x1="12" y1="-33" x2="12.5" y2="0" stroke="#e2e8f0" strokeWidth="1.5" />
                    <line ref={helenaBowStringBotRef} x1="12" y1="33" x2="12.5" y2="0" stroke="#e2e8f0" strokeWidth="1.5" />

                    {/* Haste curva do arco passando exatamente por (0, 0) na empunhadura */}
                    <path d="M12 -33 Q-12 0 12 33" fill="none" stroke="#eab308" strokeWidth="4.8" strokeLinecap="round" />
                    <path d="M12 -33 Q-12 0 12 33" fill="none" stroke="#fef08a" strokeWidth="1.4" strokeLinecap="round" opacity="0.75" />
                    {/* Empunhadura de madeira no centro exato da mão */}
                    <rect x="-2.6" y="-6.5" width="5.2" height="13" rx="2" fill="#78350f" stroke="#451a03" strokeWidth="0.8" />

                    {/* Flecha encaixada na corda (lado direito +15) apontando para fora/chão (-33) */}
                    <g ref={helenaArrowNockedRef} opacity="0">
                      <line x1="16" y1="0" x2="-27" y2="0" stroke="#fde68a" strokeWidth="2.8" strokeLinecap="round" />
                      <polygon points="-34,0 -24,-4.5 -24,4.5" fill="#bef264" stroke="#365314" strokeWidth="0.6" />
                      <line x1="13" y1="0" x2="18" y2="-4" stroke="#38bdf8" strokeWidth="1.7" />
                      <line x1="13" y1="0" x2="18" y2="4" stroke="#38bdf8" strokeWidth="1.7" />
                    </g>
                  </g>

                  {/* Mão fechada envolvendo a madeira do arco (desenhada por cima da empunhadura) */}
                  <circle cx="0" cy="22" r="4.9" fill="#ffe1cd" stroke="#d69a7b" strokeWidth="1" />
                  <path d="M-3.5 20.5 Q0 19.2 3.5 20.5" stroke="#d69a7b" strokeWidth="0.9" fill="none" />
                </g>
              </g>
            </g>
          </g>

          {/* Manga curta direita da camiseta */}
          <path d="M131 96 L142 108 L134 115 L127 104 Z" fill="#2563eb" stroke="#1e3a8a" strokeWidth="1.1" />
          <line x1="141" y1="108.5" x2="134" y2="114.5" stroke="#f8fafc" strokeWidth="2.2" strokeLinecap="round" />

          {/* Pescoço com sombra delicada */}
          <rect x="103" y="77" width="12" height="21" rx="5" fill="#fcd5be" stroke="#e5a98b" strokeWidth="0.7" />
          <path d="M103.5 82 Q109 86.5 114.5 82" fill="#e6a687" opacity="0.7" />

          {/* =================================================== */}
          {/* ROSTO MAIOR, MAIS BONITO + CABELÃO SOLTO + LAÇO     */}
          {/* =================================================== */}
          <g ref={helenaHeadRef}>
            {/* Volume do cabelo atrás da cabeça */}
            <path d="M84 52 C83 25, 135 25, 134 52 Z" fill="url(#helenaHair)" />

            {/* Rosto maior e mais bonito */}
            <path
              d="M88 51 C88 33, 130 33, 130 51 C130 69, 121 81, 109 82.5 C97 81, 88 69, 88 51 Z"
              fill="url(#helenaSkin)"
              stroke="#e5a98b"
              strokeWidth="0.8"
            />

            {/* Olhos grandes e expressivos com brilho e cílios longos */}
            <ellipse cx="100.5" cy="57.5" rx="4.2" ry="4.6" fill="#0f172a" />
            <ellipse cx="117.5" cy="57.5" rx="4.2" ry="4.6" fill="#0f172a" />
            <ellipse cx="100.5" cy="58.6" rx="2.7" ry="2.2" fill="#1e3a8a" />
            <ellipse cx="117.5" cy="58.6" rx="2.7" ry="2.2" fill="#1e3a8a" />
            <circle cx="99.3" cy="56" r="1.5" fill="#ffffff" />
            <circle cx="116.3" cy="56" r="1.5" fill="#ffffff" />
            <circle cx="101.8" cy="59.5" r="0.75" fill="#bae6fd" />
            <circle cx="118.8" cy="59.5" r="0.75" fill="#bae6fd" />
            {/* Cílios delicados */}
            <path d="M96 54.5 Q100.5 51.8 105 54.5" stroke="#0f172a" strokeWidth="1.7" fill="none" strokeLinecap="round" />
            <path d="M96 54.2 L94 52.3" stroke="#0f172a" strokeWidth="1.3" strokeLinecap="round" />
            <path d="M113 54.5 Q117.5 51.8 122 54.5" stroke="#0f172a" strokeWidth="1.7" fill="none" strokeLinecap="round" />
            <path d="M122 54.2 L124 52.3" stroke="#0f172a" strokeWidth="1.3" strokeLinecap="round" />

            {/* Sobrancelhas suaves */}
            <path d="M96 50 Q100.5 47.8 104.8 49.8" stroke="#1f2937" strokeWidth="1.4" fill="none" strokeLinecap="round" />
            <path d="M113.2 49.8 Q117.5 47.8 122 50" stroke="#1f2937" strokeWidth="1.4" fill="none" strokeLinecap="round" />

            {/* Pálpebras para piscar */}
            <g ref={helenaEyelidsRef} opacity="0">
              <ellipse cx="100.5" cy="57.5" rx="4.8" ry="4.8" fill="#f9cfb7" />
              <ellipse cx="117.5" cy="57.5" rx="4.8" ry="4.8" fill="#f9cfb7" />
              <path d="M96 58 Q100.5 60.5 105 58" stroke="#0f172a" strokeWidth="1.5" fill="none" />
              <path d="M113 58 Q117.5 60.5 122 58" stroke="#0f172a" strokeWidth="1.5" fill="none" />
            </g>

            {/* Nariz delicado + blush rosado + boquinha sorridente */}
            <path d="M108.8 62.5 L107.8 65.5 L110 66" stroke="#d89b7c" strokeWidth="1.1" fill="none" strokeLinecap="round" />
            <ellipse cx="95.5" cy="65.2" rx="4.5" ry="2.2" fill="rgba(244, 114, 182, 0.42)" />
            <ellipse cx="122.5" cy="65.2" rx="4.5" ry="2.2" fill="rgba(244, 114, 182, 0.42)" />
            <path d="M104 71.5 Q109 75.5 114 71.5" stroke="#e11d48" strokeWidth="1.9" fill="none" strokeLinecap="round" />
            <path d="M106 72 Q109 73.5 112 72" stroke="#fda4af" strokeWidth="0.9" fill="none" />

            {/* Franja + mechas longas e soltas emoldurando o rosto */}
            <path
              d="M84 51 C85 28, 133 28, 134 51 Q127 44 121 50 Q115 41 109 49 Q103 41 97 50 Q91 44 84 51 Z"
              fill="url(#helenaHair)"
            />
            <path d="M87 46 C81 64, 80 86, 86 102 L90 92 C86 76, 87 58, 90 48 Z" fill="#090d16" />
            <path d="M131 46 C137 64, 138 86, 132 102 L128 92 C132 76, 131 58, 128 48 Z" fill="#090d16" />

            {/* Laço azul no cabelo */}
            <g transform="translate(85, 44) rotate(-22)">
              <polygon points="0,0 -8,-6 -7,5" fill="#38bdf8" stroke="#0284c7" strokeWidth="0.8" />
              <polygon points="0,0 8,-5 7,6" fill="#38bdf8" stroke="#0284c7" strokeWidth="0.8" />
              <circle cx="0" cy="0" r="2.5" fill="#facc15" />
            </g>

            {/* Brilhinhos fofos enquanto se admira na pose da selfie */}
            <g ref={helenaSparkleRef} opacity="0.6">
              <polygon points="73,42 74.5,46 78.5,47.5 74.5,49 73,53 71.5,49 67.5,47.5 71.5,46" fill="#bae6fd" />
              <polygon points="145,39 146,42 149,43 146,44 145,47 144,44 141,43 144,42" fill="#fde047" />
            </g>
          </g>

          {/* BRAÇO DIREITO SÓLIDO E VISÍVEL (celular na foto -> guarda -> puxa flecha das costas) */}
          <g ref={helenaRightShoulderRef}>
            <g transform="translate(132, 102)">
              {/* Braço superior sólido */}
              <rect
                x="-4.8"
                y="-2"
                width="9.6"
                height="25"
                rx="4.8"
                fill="#fcd5be"
                stroke="#d69a7b"
                strokeWidth="1"
              />
              {/* Cotovelo + antebraço sólido */}
              <g ref={helenaRightElbowRef}>
                <g transform="translate(0, 23)">
                  <rect
                    x="-4.3"
                    y="-2"
                    width="8.6"
                    height="26"
                    rx="4.3"
                    fill="#fcd5be"
                    stroke="#d69a7b"
                    strokeWidth="1"
                  />
                  <circle cx="0" cy="24" r="4.8" fill="#ffe1cd" stroke="#d69a7b" strokeWidth="1" />
                </g>

                {/* Flecha sendo puxada/guardada nas costas na mão direita */}
                <g ref={helenaArrowInRightHandRef} transform="translate(0, 47) rotate(68)" opacity="0">
                  <line x1="-22" y1="0" x2="26" y2="0" stroke="#fde68a" strokeWidth="2.8" strokeLinecap="round" />
                  <polygon points="33,0 23,-4.5 23,4.5" fill="#bef264" stroke="#365314" strokeWidth="0.6" />
                  <line x1="-19" y1="0" x2="-24" y2="-4" stroke="#38bdf8" strokeWidth="1.7" />
                  <line x1="-19" y1="0" x2="-24" y2="4" stroke="#38bdf8" strokeWidth="1.7" />
                </g>

                {/* Celular na mão direita (tira foto se admirando -> guarda no bolso) */}
                <g ref={helenaPhoneInHandRef} transform="translate(0, 47) rotate(-146)">
                  <rect x="-11" y="-34" width="18" height="31" rx="3.8" fill="#1e293b" stroke="#cbd5e1" strokeWidth="1.2" />
                  <rect x="-9.2" y="-32.2" width="14.4" height="27.4" rx="2.4" fill="#0f172a" />
                  <rect x="-7.4" y="-30.4" width="7.2" height="9" rx="1.6" fill="#334155" />
                  <circle cx="-5.2" cy="-28" r="1.3" fill="#38bdf8" />
                  <circle cx="-5.2" cy="-24.2" r="1.3" fill="#38bdf8" />
                  <circle cx="-1.9" cy="-26.1" r="1" fill="#fde047" />
                  {/* Flash da foto */}
                  <circle
                    ref={helenaFlashRef}
                    cx="-1.9"
                    cy="-26.1"
                    r="16"
                    fill="rgba(255, 255, 255, 0.8)"
                    opacity="0"
                  />
                </g>
              </g>
            </g>
          </g>
        </g>
      </svg>
    );
  }

  if (heroId === 'henrique') {
    return (
      <svg viewBox="0 0 220 260" className={className} aria-label="Junim Tank animado">
        <rect width="220" height="260" rx="14" fill="#0b162c" />
        <ellipse cx="110" cy="238" rx="64" ry="11" fill="rgba(2, 6, 23, 0.72)" />
        <g ref={extraBodyRef}>
          {/* Pernas e botas pesadas */}
          <rect x="83" y="168" width="18" height="46" rx="7" fill="#334155" stroke="#0f172a" strokeWidth="1.5" />
          <rect x="119" y="168" width="18" height="46" rx="7" fill="#334155" stroke="#0f172a" strokeWidth="1.5" />
          <rect x="78" y="206" width="27" height="26" rx="6" fill="#475569" stroke="#1e293b" strokeWidth="1.5" />
          <rect x="115" y="206" width="27" height="26" rx="6" fill="#475569" stroke="#1e293b" strokeWidth="1.5" />

          {/* Tronco encouraçado */}
          <rect x="68" y="94" width="84" height="78" rx="18" fill="#475569" stroke="#94a3b8" strokeWidth="2.2" />
          <rect x="68" y="148" width="84" height="12" fill="#92400e" />
          <rect x="103" y="146" width="14" height="16" rx="3" fill="#facc15" />

          {/* Ombreiras */}
          <circle cx="67" cy="105" r="14" fill="#64748b" stroke="#cbd5e1" strokeWidth="1.8" />
          <circle cx="153" cy="105" r="14" fill="#64748b" stroke="#cbd5e1" strokeWidth="1.8" />

          {/* Braço direito + Martelo */}
          <g ref={extraWeaponRef}>
            <line x1="154" y1="108" x2="168" y2="146" stroke="#b47449" strokeWidth="13" strokeLinecap="round" />
            <line x1="168" y1="165" x2="168" y2="95" stroke="#78350f" strokeWidth="5.5" strokeLinecap="round" />
            <rect x="150" y="76" width="36" height="22" rx="4" fill="#94a3b8" stroke="#e2e8f0" strokeWidth="1.6" />
          </g>

          {/* Cabeça + Elmo + Barba */}
          <circle cx="110" cy="68" r="24" fill="#b47449" />
          <path d="M84 65 A26 26 0 0 1 136 65 Z" fill="#94a3b8" stroke="#e2e8f0" strokeWidth="1.5" />
          <rect x="106" y="34" width="8" height="16" rx="3" fill="#facc15" />
          <circle cx="101" cy="68" r="2.8" fill="#0f172a" />
          <circle cx="119" cy="68" r="2.8" fill="#0f172a" />
          <path d="M86 73 Q84 106 110 112 Q136 106 134 73 Q121 82 110 80 Q99 82 86 73 Z" fill="#78350f" />
          <path d="M102 79 Q110 85 118 79" stroke="#fef08a" strokeWidth="2.2" fill="none" strokeLinecap="round" />

          {/* Grande Escudo Azul na esquerda */}
          <rect x="34" y="96" width="46" height="92" rx="14" fill="#1d4ed8" stroke="#bfdbfe" strokeWidth="3.5" />
          <circle cx="57" cy="142" r="13" fill="none" stroke="#facc15" strokeWidth="3" />
        </g>
      </svg>
    );
  }

  if (heroId === 'thiago') {
    return (
      <svg viewBox="0 0 220 260" className={className} aria-label="Claudim Lutador animado">
        <rect width="220" height="260" rx="14" fill="#071f13" />
        <ellipse cx="110" cy="238" rx="58" ry="10.5" fill="rgba(2, 6, 23, 0.72)" />
        <g ref={extraBodyRef}>
          {/* Pernas em ginga com calça branca de capoeira */}
          <path d="M96 154 L76 192 L72 228" stroke="#f8fafc" strokeWidth="17" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          <path d="M124 154 L142 192 L148 228" stroke="#e2e8f0" strokeWidth="17" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          <ellipse cx="70" cy="231" rx="10" ry="5" fill="#9c6234" />
          <ellipse cx="150" cy="231" rx="10" ry="5" fill="#9c6234" />

          {/* Cós e cordão amarelo/verde */}
          <rect x="86" y="140" width="48" height="20" rx="6" fill="#f8fafc" />
          <line x1="86" y1="145" x2="134" y2="145" stroke="#eab308" strokeWidth="5" />
          <path d="M125 145 Q134 156 138 170" stroke="#16a34a" strokeWidth="3.2" fill="none" strokeLinecap="round" />

          {/* Tronco atlético */}
          <rect x="89" y="92" width="42" height="50" rx="12" fill="#c68652" />

          {/* Braços em guarda de capoeira */}
          <path d="M89 102 L68 118 L80 134" stroke="#c68652" strokeWidth="11" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          <path d="M131 102 L152 114 L140 132" stroke="#c68652" strokeWidth="11" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          <circle cx="80" cy="134" r="6" fill="#facc15" />
          <circle cx="140" cy="132" r="6" fill="#facc15" />

          {/* Cabeça + Faixa branca */}
          <circle cx="110" cy="64" r="22" fill="#c68652" />
          <path d="M88 61 A22 22 0 0 1 132 61 Z" fill="#1c1917" />
          <rect x="88" y="48" width="44" height="8.5" rx="3" fill="#ffffff" />
          <path d="M88 53 Q73 50 66 62" stroke="#ffffff" strokeWidth="4.5" fill="none" strokeLinecap="round" />
          <circle cx="102" cy="65" r="2.7" fill="#0f172a" />
          <circle cx="118" cy="65" r="2.7" fill="#0f172a" />
          <path d="M101 74 Q110 81 119 74" stroke="#fef08a" strokeWidth="2.4" fill="none" strokeLinecap="round" />
        </g>
      </svg>
    );
  }

  if (heroId === 'clesia') {
    return (
      <svg viewBox="0 0 220 260" className={className} aria-label="Elisa Fada Sacerdotisa animada">
        <rect width="220" height="260" rx="14" fill="#062822" />
        <ellipse cx="110" cy="238" rx="50" ry="9.5" fill="rgba(2, 6, 23, 0.72)" />
        <g ref={extraBodyRef}>
          {/* Asas de fada */}
          <g ref={extraWingLRef}>
            <ellipse cx="62" cy="108" rx="32" ry="15" transform="rotate(-24 62 108)" fill="rgba(167,243,208,0.42)" stroke="#a7f3d0" strokeWidth="1.8" />
            <ellipse cx="68" cy="134" rx="22" ry="11" transform="rotate(18 68 134)" fill="rgba(244,114,182,0.35)" stroke="#a7f3d0" strokeWidth="1.5" />
          </g>
          <g ref={extraWingRRef}>
            <ellipse cx="158" cy="108" rx="32" ry="15" transform="rotate(24 158 108)" fill="rgba(167,243,208,0.42)" stroke="#a7f3d0" strokeWidth="1.8" />
            <ellipse cx="152" cy="134" rx="22" ry="11" transform="rotate(-18 152 134)" fill="rgba(244,114,182,0.35)" stroke="#a7f3d0" strokeWidth="1.5" />
          </g>

          {/* Cabelo ruivo comprido */}
          <path d="M84 62 C72 95, 72 135, 80 165 L140 165 C148 135, 148 95, 136 62 Z" fill="#9a3412" />

          {/* Pernas e sapatilhas */}
          <line x1="99" y1="186" x2="96" y2="224" stroke="#fde2c4" strokeWidth="8" strokeLinecap="round" />
          <line x1="121" y1="186" x2="124" y2="224" stroke="#fde2c4" strokeWidth="8" strokeLinecap="round" />
          <ellipse cx="96" cy="227" rx="9" ry="4.5" fill="#f472b6" />
          <ellipse cx="124" cy="227" rx="9" ry="4.5" fill="#f472b6" />

          {/* Vestido esmeralda */}
          <path d="M90 96 L130 96 L146 190 Q110 198 74 190 Z" fill="#10b981" stroke="#a7f3d0" strokeWidth="1.6" />
          <rect x="92" y="130" width="36" height="7" rx="2" fill="#f472b6" />

          {/* Braços + Cajado de cristal */}
          <path d="M91 102 L72 126 L82 140" stroke="#fde2c4" strokeWidth="7.5" strokeLinecap="round" fill="none" />
          <g ref={extraWeaponRef}>
            <path d="M129 102 L146 124 L152 134" stroke="#fde2c4" strokeWidth="7.5" strokeLinecap="round" fill="none" />
            <line x1="152" y1="215" x2="162" y2="68" stroke="#e2e8f0" strokeWidth="4.2" strokeLinecap="round" />
            <polygon points="163,48 172,64 162,78 152,63" fill="#38bdf8" stroke="#ffffff" strokeWidth="1.5" />
          </g>

          {/* Cabeça + Tiara */}
          <circle cx="110" cy="68" r="21" fill="#fde2c4" />
          <path d="M88 64 A22 22 0 0 1 132 64 Q120 55 110 61 Q100 55 88 64 Z" fill="#9a3412" />
          <ellipse cx="110" cy="46" rx="18" ry="4.5" fill="#f472b6" stroke="#fde047" strokeWidth="1.2" />
          <circle cx="102" cy="69" r="3" fill="#1e1b4b" />
          <circle cx="118" cy="69" r="3" fill="#1e1b4b" />
          <circle cx="101" cy="68" r="1" fill="#ffffff" />
          <circle cx="117" cy="68" r="1" fill="#ffffff" />
          <path d="M103 77 Q110 83 117 77" stroke="#be123c" strokeWidth="2" fill="none" strokeLinecap="round" />
        </g>
      </svg>
    );
  }

  // BRUNA — Fiel à imagem enviada (piercing na boca, piercing na sobrancelha, piercing azul no umbigo,
  // tranças douradas, top/saia de couro marrom com tachas douradas, botas de fivela, adagas duplas)
  // + postura agressiva "bora pra briga" (uma perna à frente), respiração viva e 3 giros com a adaga + pausa.
  return (
    <svg viewBox="0 0 220 260" className={className} aria-label="Bruna Mercenária animada">
      <defs>
        <radialGradient id="brunaStageGlow" cx="50%" cy="62%" r="48%">
          <stop offset="0%" stopColor="rgba(245, 158, 11, 0.22)" />
          <stop offset="100%" stopColor="rgba(18, 14, 10, 0)" />
        </radialGradient>
        <linearGradient id="brunaHairGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#fde047" />
          <stop offset="55%" stopColor="#facc15" />
          <stop offset="100%" stopColor="#ca8a04" />
        </linearGradient>
        <linearGradient id="brunaSkinGrad" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#c58456" />
          <stop offset="100%" stopColor="#9c6138" />
        </linearGradient>
        <linearGradient id="brunaLeatherGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#854421" />
          <stop offset="55%" stopColor="#632e13" />
          <stop offset="100%" stopColor="#431d0a" />
        </linearGradient>
        <linearGradient id="brunaBladeGrad" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#94a3b8" />
          <stop offset="50%" stopColor="#f8fafc" />
          <stop offset="100%" stopColor="#cbd5e1" />
        </linearGradient>
        <radialGradient id="brunaBellyGemGrad" cx="35%" cy="32%" r="70%">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="40%" stopColor="#7dd3fc" />
          <stop offset="85%" stopColor="#0ea5e9" />
          <stop offset="100%" stopColor="#0369a1" />
        </radialGradient>
        <filter id="daggerGlow" x="-40%" y="-40%" width="180%" height="180%">
          <feGaussianBlur stdDeviation="2.2" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
        <filter id="bellyGemGlow" x="-80%" y="-80%" width="260%" height="260%">
          <feGaussianBlur stdDeviation="1.6" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      {/* Fundo escuro quente igual ao da arte enviada */}
      <rect width="220" height="260" rx="14" fill="#18120c" />
      <ellipse cx="110" cy="145" rx="84" ry="96" fill="url(#brunaStageGlow)" />

      {/* Sombra no chão acompanhando a base aberta de luta */}
      <ellipse cx="111" cy="238" rx="58" ry="11" fill="rgba(0, 0, 0, 0.72)" />

      {/* ========================================================= */}
      {/* PERNA DE TRÁS (apoiada atrás para impulso de combate)      */}
      {/* ========================================================= */}
      <g>
        {/* Coxa traseira */}
        <path
          d="M118 164 L132 192"
          stroke="#9c6138"
          strokeWidth="17"
          strokeLinecap="round"
        />
        {/* Rótula joelho traseiro */}
        <ellipse cx="132" cy="193" rx="7.5" ry="5.5" fill="#854f2b" stroke="#5e3418" strokeWidth="1.2" />
        {/* Canela traseira */}
        <path
          d="M132 194 L138 220"
          stroke="#a86b40"
          strokeWidth="13"
          strokeLinecap="round"
        />
        {/* Bota traseira de couro com 2 fivelas douradas */}
        <path
          d="M128 206 L146 206 L151 232 L127 232 Z"
          fill="url(#brunaLeatherGrad)"
          stroke="#2d1206"
          strokeWidth="1.6"
        />
        {/* Boca da bota */}
        <rect x="126" y="203" width="22" height="5.5" rx="2" fill="#7c3f1d" stroke="#2d1206" strokeWidth="1.2" />
        {/* Ponta da bota */}
        <path d="M127 232 Q145 224 159 234 Q159 238 127 238 Z" fill="#431d0a" stroke="#2d1206" strokeWidth="1.4" />
        {/* Tiras + fivelas douradas */}
        <rect x="128" y="213" width="20" height="3.2" fill="#3a1707" />
        <rect x="139" y="211.5" width="7" height="6.2" rx="1.2" fill="none" stroke="#facc15" strokeWidth="1.8" />
        <rect x="128" y="223" width="21" height="3.2" fill="#3a1707" />
        <rect x="140" y="221.5" width="7" height="6.2" rx="1.2" fill="none" stroke="#facc15" strokeWidth="1.8" />
      </g>

      {/* ========================================================= */}
      {/* PERNA DA FRENTE ("uma perninha mais pra frente, bora!")   */}
      {/* ========================================================= */}
      <g>
        {/* Coxa dianteira avançada e flexionada */}
        <path
          d="M97 164 L78 193"
          stroke="url(#brunaSkinGrad)"
          strokeWidth="18.5"
          strokeLinecap="round"
        />
        {/* Faixa de couro na coxa com tacha dourada (fiel à imagem) */}
        <path d="M77 181 Q88 185 96 179" stroke="#431d0a" strokeWidth="3.5" fill="none" />
        <circle cx="91" cy="182" r="2.2" fill="#eab308" />

        {/* Joelho dianteiro flexionado */}
        <ellipse cx="78" cy="194" rx="8" ry="6" fill="#9c6138" stroke="#63381b" strokeWidth="1.3" />
        {/* Canela dianteira plantada à frente */}
        <path
          d="M78 196 L82 225"
          stroke="url(#brunaSkinGrad)"
          strokeWidth="14"
          strokeLinecap="round"
        />
        {/* Bota dianteira alta com 2 fivelas douradas */}
        <path
          d="M72 208 L92 208 L94 236 L70 236 Z"
          fill="url(#brunaLeatherGrad)"
          stroke="#2d1206"
          strokeWidth="1.6"
        />
        <rect x="70" y="205" width="24" height="5.5" rx="2" fill="#7c3f1d" stroke="#2d1206" strokeWidth="1.2" />
        {/* Pé da bota voltado para o combate */}
        <path d="M62 238 Q62 228 84 231 L95 236 Q95 241 62 241 Z" fill="#431d0a" stroke="#2d1206" strokeWidth="1.4" />
        {/* Tiras + fivelas douradas */}
        <rect x="71" y="215" width="22" height="3.2" fill="#3a1707" />
        <rect x="81" y="213.5" width="7" height="6.2" rx="1.2" fill="none" stroke="#facc15" strokeWidth="1.8" />
        <rect x="70" y="225" width="23" height="3.2" fill="#3a1707" />
        <rect x="82" y="223.5" width="7" height="6.2" rx="1.2" fill="none" stroke="#facc15" strokeWidth="1.8" />
      </g>

      {/* ========================================================= */}
      {/* SAIA DE COURO MARROM COM COSTURA E TACHAS DOURADAS        */}
      {/* ========================================================= */}
      <g ref={skirtRef}>
        <path
          d="M91 143 L127 143 L141 169 Q109 175 77 169 Z"
          fill="url(#brunaLeatherGrad)"
          stroke="#2d1206"
          strokeWidth="1.6"
        />
        {/* Pregas verticais da saia */}
        <line x1="99" y1="145" x2="93" y2="170" stroke="#3a1707" strokeWidth="1.5" />
        <line x1="110" y1="145" x2="109" y2="172" stroke="#3a1707" strokeWidth="1.5" />
        <line x1="120" y1="145" x2="127" y2="170" stroke="#3a1707" strokeWidth="1.5" />
        {/* Costura tracejada + tachas douradas na barra */}
        <path
          d="M80 165 Q109 171 138 165"
          fill="none"
          stroke="#d97706"
          strokeWidth="1.3"
          strokeDasharray="4 3"
        />
        {[85, 95, 105, 115, 125, 134].map((sx, idx) => (
          <circle
            key={idx}
            cx={sx}
            cy={166 + (idx === 2 || idx === 3 ? 2 : 0)}
            r="2.4"
            fill="#eab308"
            stroke="#713f12"
            strokeWidth="0.7"
          />
        ))}
      </g>

      {/* ========================================================= */}
      {/* TRONCO SUPERIOR COM RESPIRAÇÃO, PIERCING E BRAÇOS         */}
      {/* ========================================================= */}
      <g ref={upperBodyRef}>
        {/* Barriga exposta bronzeada + piercing azul brilhante no umbigo */}
        <path
          d="M94 114 L126 114 L127 145 L91 145 Z"
          fill="url(#brunaSkinGrad)"
        />
        {/* Sombreamento cintura */}
        <path d="M94 114 Q98 130 92 145" stroke="#854f2b" strokeWidth="1.8" fill="none" />
        <path d="M126 114 Q122 130 127 145" stroke="#854f2b" strokeWidth="1.8" fill="none" />
        {/* Umbigo + piercing joia menor, mais brilhosa e lapidada */}
        <line x1="109" y1="125" x2="109" y2="129.5" stroke="#63381b" strokeWidth="1.1" strokeLinecap="round" />
        <line x1="109" y1="129.8" x2="109" y2="133.2" stroke="#cbd5e1" strokeWidth="0.9" />
        <circle cx="109" cy="129.8" r="1.15" fill="#f8fafc" stroke="#94a3b8" strokeWidth="0.35" />
        <g filter="url(#bellyGemGlow)">
          <circle cx="109" cy="133.6" r="3.4" fill="rgba(56, 189, 248, 0.38)" />
          <circle cx="109" cy="133.6" r="2.25" fill="url(#brunaBellyGemGrad)" stroke="#ffffff" strokeWidth="0.7" />
          <circle cx="108.2" cy="132.8" r="0.75" fill="#ffffff" />
        </g>
        <g ref={brunaBellySparkleRef} opacity="0.9">
          <polygon
            points="111.4,130.7 111.8,131.7 112.8,132.1 111.8,132.5 111.4,133.5 111.0,132.5 110.0,132.1 111.0,131.7"
            fill="#ffffff"
          />
        </g>

        {/* Braço da frente (esquerdo na tela) dobrado em guarda de combate */}
        <g ref={leftArmRef}>
          <path
            d="M90 100 L76 118 L68 132"
            fill="none"
            stroke="url(#brunaSkinGrad)"
            strokeWidth="11.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          {/* Bracelete de couro */}
          <rect x="65" y="121" width="9" height="7" rx="2" transform="rotate(28 69 124)" fill="#5c2d16" />
          {/* Mão segurando a adaga */}
          <circle cx="67" cy="132" r="6" fill="#b47449" stroke="#63381b" strokeWidth="1.1" />
          {/* Trilha de giro da adaga (aparece apenas durante os 3 giros) */}
          <circle
            ref={spinTrailLeftRef}
            cx="67"
            cy="132"
            r="26"
            fill="none"
            stroke="#e0f2fe"
            strokeWidth="2.4"
            strokeDasharray="18 10"
            opacity="0"
          />
          {/* Adaga esquerda que dá 3 giros ao redor da mão (67, 132) e para em guarda */}
          <g ref={leftDaggerSpinRef} filter="url(#daggerGlow)">
            <g transform="translate(67, 132) rotate(-32)">
              {/* Cabo marrom + pomo dourado */}
              <rect x="-3.2" y="2" width="6.4" height="14" rx="2" fill="#451a03" stroke="#1e0b02" strokeWidth="1" />
              <line x1="-3" y1="6" x2="3" y2="9" stroke="#9a5228" strokeWidth="1.4" />
              <line x1="-3" y1="10" x2="3" y2="13" stroke="#9a5228" strokeWidth="1.4" />
              <circle cx="0" cy="17.5" r="3.4" fill="#eab308" stroke="#713f12" strokeWidth="0.9" />
              {/* Guarda dourada */}
              <polygon points="-10,2 10,2 8,-2 -8,-2" fill="#facc15" stroke="#713f12" strokeWidth="1" />
              {/* Lâmina de aço brilhante */}
              <polygon
                points="-4.5,-2 4.5,-2 2.8,-31 0,-40 -2.8,-31"
                fill="url(#brunaBladeGrad)"
                stroke="#475569"
                strokeWidth="1.1"
              />
              <line x1="0" y1="-2" x2="0" y2="-36" stroke="#ffffff" strokeWidth="1.2" />
            </g>
          </g>
        </g>

        {/* Braço de trás (direito na tela) pronto para golpear */}
        <g ref={rightArmRef}>
          <path
            d="M130 100 L144 116 L150 130"
            fill="none"
            stroke="#a86b40"
            strokeWidth="11.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <rect x="142" y="119" width="9" height="7" rx="2" transform="rotate(-24 146 122)" fill="#5c2d16" />
          <circle cx="150" cy="130" r="6" fill="#a86b40" stroke="#63381b" strokeWidth="1.1" />
          <circle
            ref={spinTrailRightRef}
            cx="150"
            cy="130"
            r="26"
            fill="none"
            stroke="#e0f2fe"
            strokeWidth="2.4"
            strokeDasharray="18 10"
            opacity="0"
          />
          {/* Adaga direita que dá 3 giros ao redor da mão (150, 130) e para */}
          <g ref={rightDaggerSpinRef} filter="url(#daggerGlow)">
            <g transform="translate(150, 130) rotate(36)">
              <rect x="-3.2" y="2" width="6.4" height="14" rx="2" fill="#451a03" stroke="#1e0b02" strokeWidth="1" />
              <line x1="-3" y1="6" x2="3" y2="9" stroke="#9a5228" strokeWidth="1.4" />
              <line x1="-3" y1="10" x2="3" y2="13" stroke="#9a5228" strokeWidth="1.4" />
              <circle cx="0" cy="17.5" r="3.4" fill="#eab308" stroke="#713f12" strokeWidth="0.9" />
              <polygon points="-10,2 10,2 8,-2 -8,-2" fill="#facc15" stroke="#713f12" strokeWidth="1" />
              <polygon
                points="-4.5,-2 4.5,-2 2.8,-31 0,-40 -2.8,-31"
                fill="url(#brunaBladeGrad)"
                stroke="#475569"
                strokeWidth="1.1"
              />
              <line x1="0" y1="-2" x2="0" y2="-36" stroke="#ffffff" strokeWidth="1.2" />
            </g>
          </g>
        </g>

        {/* Top halter de couro marrom com ombreiras, alças e tachas douradas */}
        <path d="M97 84 L103 84 L101 97 L95 97 Z" fill="#431d0a" />
        <path d="M117 84 L123 84 L125 97 L119 97 Z" fill="#431d0a" />
        <circle cx="91" cy="99" r="8.5" fill="url(#brunaLeatherGrad)" stroke="#2d1206" strokeWidth="1.4" />
        <circle cx="129" cy="99" r="8.5" fill="url(#brunaLeatherGrad)" stroke="#2d1206" strokeWidth="1.4" />
        <path
          d="M90 95 L130 95 L126 116 Q110 119 94 116 Z"
          fill="url(#brunaLeatherGrad)"
          stroke="#2d1206"
          strokeWidth="1.5"
        />
        {/* Recortes e tachas do top */}
        <path d="M95 102 Q103 109 109 103" fill="none" stroke="#3a1707" strokeWidth="1.5" />
        <path d="M111 103 Q117 109 125 102" fill="none" stroke="#3a1707" strokeWidth="1.5" />
        <rect x="106.5" y="102" width="7" height="14" rx="1.5" fill="#431d0a" stroke="#2d1206" strokeWidth="1" />
        <circle cx="110" cy="106" r="1.8" fill="#facc15" />
        <circle cx="110" cy="112" r="1.8" fill="#facc15" />

        {/* Pescoço + sombra */}
        <rect x="102.5" y="74" width="15" height="15" rx="4" fill="#a86b40" stroke="#7c4824" strokeWidth="1" />
        <path d="M103 82 Q110 85 117 82" stroke="#7c4824" strokeWidth="1.2" fill="none" />

        {/* ======================================================= */}
        {/* CABEÇA, CABELO LOIRO TRANÇADO E PIERCINGS FIÉIS À FOTO */}
        {/* ======================================================= */}
        <g ref={headGroupRef}>
          {/* Cabelo dourado de fundo */}
          <path d="M84 52 C82 28, 138 28, 136 52 L138 92 L82 92 Z" fill="#ca8a04" />

          {/* Rosto oval bronzeado */}
          <ellipse cx="110" cy="57" rx="19" ry="20.5" fill="url(#brunaSkinGrad)" />

          {/* Franja ondulada dourada na testa */}
          <path
            d="M87 52 C88 30, 132 30, 133 52 Q128 45 123 48 Q117 42 110 47 Q103 42 97 48 Q92 45 87 52 Z"
            fill="url(#brunaHairGrad)"
            stroke="#a16207"
            strokeWidth="1"
          />

          {/* Olhos escuros expressivos com cílios e brilho */}
          <circle cx="101.5" cy="57.5" r="3.4" fill="#0f172a" />
          <circle cx="118.5" cy="57.5" r="3.4" fill="#0f172a" />
          {/* Cílios */}
          <path d="M98.5 55.2 L96.2 53.5" stroke="#0f172a" strokeWidth="1.4" strokeLinecap="round" />
          <path d="M99.8 54.4 L98.5 52.3" stroke="#0f172a" strokeWidth="1.3" strokeLinecap="round" />
          <path d="M121.5 55.2 L123.8 53.5" stroke="#0f172a" strokeWidth="1.4" strokeLinecap="round" />
          <path d="M120.2 54.4 L121.5 52.3" stroke="#0f172a" strokeWidth="1.3" strokeLinecap="round" />
          {/* Brilhos nos olhos */}
          <circle cx="102.7" cy="56.3" r="1.2" fill="#ffffff" />
          <circle cx="119.7" cy="56.3" r="1.2" fill="#ffffff" />

          {/* Sobrancelhas + PIERCING NA SOBRANCELHA (dois pontinhos prateados/brancos na sobrancelha direita) */}
          <path d="M97 51 Q101.5 48.5 106 50.8" stroke="#713f12" strokeWidth="1.5" fill="none" strokeLinecap="round" />
          <path d="M114 50.8 Q118.5 48.2 123 51" stroke="#713f12" strokeWidth="1.5" fill="none" strokeLinecap="round" />
          {/* Piercing na sobrancelha (igual ao da imagem) */}
          <circle cx="120.6" cy="49.2" r="1.45" fill="#f8fafc" stroke="#94a3b8" strokeWidth="0.4" />
          <circle cx="122.4" cy="52.4" r="1.45" fill="#f8fafc" stroke="#94a3b8" strokeWidth="0.4" />

          {/* Pálpebras para piscar naturalmente */}
          <g ref={eyelidsRef} opacity="0">
            <ellipse cx="101.5" cy="57.5" rx="4.2" ry="3.8" fill="#b47449" />
            <ellipse cx="118.5" cy="57.5" rx="4.2" ry="3.8" fill="#b47449" />
            <path d="M97.5 58 Q101.5 60 105.5 58" stroke="#0f172a" strokeWidth="1.4" fill="none" />
            <path d="M114.5 58 Q118.5 60 122.5 58" stroke="#0f172a" strokeWidth="1.4" fill="none" />
          </g>

          {/* Blush rosado nas bochechas */}
          <ellipse cx="95.5" cy="63.5" rx="4.2" ry="2.2" fill="rgba(244, 114, 182, 0.55)" />
          <ellipse cx="124.5" cy="63.5" rx="4.2" ry="2.2" fill="rgba(244, 114, 182, 0.55)" />

          {/* Boca com batom berry + PIERCINGZINHO NA BOCA igual à imagem */}
          <path
            d="M104 68.5 Q110 66.2 116 68.5 Q110 73.2 104 68.5 Z"
            fill="#9d174d"
            stroke="#500724"
            strokeWidth="0.7"
          />
          <path d="M105.5 68.7 Q110 70.2 114.5 68.7" stroke="#f9a8d4" strokeWidth="0.9" fill="none" />
          {/* Piercingzinho na boca (argolinha / duas bolinhas prateadas no canto inferior direito do lábio) */}
          <path d="M114.3 69.2 Q116.5 70.2 115.6 71.8" stroke="#e2e8f0" strokeWidth="1.1" fill="none" strokeLinecap="round" />
          <circle cx="114.4" cy="69.1" r="1.25" fill="#ffffff" stroke="#94a3b8" strokeWidth="0.35" />
          <circle cx="116.4" cy="71.2" r="1.25" fill="#ffffff" stroke="#94a3b8" strokeWidth="0.35" />

          {/* Mechas laterais + Duas tranças douradas com gomos iguais à foto */}
          <g ref={leftBraidRef}>
            <path d="M89 48 C81 58, 81 74, 87 82 L92 78 C89 68, 90 57, 93 50 Z" fill="url(#brunaHairGrad)" stroke="#a16207" strokeWidth="0.8" />
            {[0, 1, 2, 3, 4].map((idx) => (
              <ellipse
                key={idx}
                cx={87.5 - idx * 0.4}
                cy={78 + idx * 5.6}
                rx={4.6 - idx * 0.35}
                ry={3.4}
                fill="#facc15"
                stroke="#a16207"
                strokeWidth="0.9"
              />
            ))}
          </g>

          <g ref={rightBraidRef}>
            <path d="M131 48 C139 58, 139 74, 133 82 L128 78 C131 68, 130 57, 127 50 Z" fill="url(#brunaHairGrad)" stroke="#a16207" strokeWidth="0.8" />
            {[0, 1, 2, 3, 4].map((idx) => (
              <ellipse
                key={idx}
                cx={132.5 + idx * 0.4}
                cy={78 + idx * 5.6}
                rx={4.6 - idx * 0.35}
                ry={3.4}
                fill="#facc15"
                stroke="#a16207"
                strokeWidth="0.9"
              />
            ))}
          </g>
        </g>
      </g>
    </svg>
  );
};
