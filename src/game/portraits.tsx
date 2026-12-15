import React from 'react';
import { HeroId } from './types';

interface HeroPortraitProps {
  heroId: HeroId;
  className?: string;
}

export const HeroPortrait: React.FC<HeroPortraitProps> = ({ heroId, className = 'w-12 h-12' }) => {
  switch (heroId) {
    case 'henrique':
      return (
        <svg viewBox="0 0 48 48" className={className} aria-hidden="true">
          <defs>
            <radialGradient id="junimBg" cx="50%" cy="45%" r="55%">
              <stop offset="0%" stopColor="#1e3a8a" />
              <stop offset="100%" stopColor="#0f172a" />
            </radialGradient>
            <clipPath id="junimClip">
              <circle cx="24" cy="24" r="22" />
            </clipPath>
          </defs>
          <circle cx="24" cy="24" r="22.5" fill="url(#junimBg)" stroke="#60a5fa" strokeWidth="1.5" />
          <g clipPath="url(#junimClip)">
            {/* Ombreiras de aço */}
            <path d="M6 45 Q24 33 42 45 Z" fill="#475569" stroke="#cbd5e1" strokeWidth="1.2" />
            {/* Cabeça redondinha */}
            <circle cx="24" cy="24" r="11.5" fill="#c48255" />
            {/* Elmo metálico arredondado com crista dourada */}
            <path d="M12 22 C12 10, 36 10, 36 22 Q24 19 12 22 Z" fill="#94a3b8" stroke="#e2e8f0" strokeWidth="1.1" />
            <rect x="22.3" y="9.5" width="3.4" height="7" rx="1.5" fill="#facc15" />
            {/* Sobrancelhas + olhos expressivos */}
            <path d="M16.5 21.5 Q19.5 20 21.5 21.5" stroke="#451a03" strokeWidth="1.6" fill="none" strokeLinecap="round" />
            <path d="M26.5 21.5 Q28.5 20 31.5 21.5" stroke="#451a03" strokeWidth="1.6" fill="none" strokeLinecap="round" />
            <circle cx="19.2" cy="24.2" r="2" fill="#0f172a" />
            <circle cx="28.8" cy="24.2" r="2" fill="#0f172a" />
            <circle cx="19.8" cy="23.5" r="0.7" fill="#ffffff" />
            <circle cx="29.4" cy="23.5" r="0.7" fill="#ffffff" />
            {/* Barba cheia arredondada + sorriso */}
            <path d="M13 26.5 Q13 38.5 24 40 Q35 38.5 35 26.5 Q30 30.5 24 29.5 Q18 30.5 13 26.5 Z" fill="#78350f" />
            <path d="M20 30.5 Q24 33.5 28 30.5" stroke="#fef08a" strokeWidth="1.8" fill="none" strokeLinecap="round" />
          </g>
        </svg>
      );
    case 'bruna':
      return (
        <svg viewBox="0 0 48 48" className={className} aria-hidden="true">
          <rect width="48" height="48" rx="10" fill="#23160c" />
          {/* Fundo cabelo dourado */}
          <path d="M10 20 C10 8, 38 8, 38 20 L39 39 L9 39 Z" fill="#ca8a04" />
          {/* Rosto */}
          <ellipse cx="24" cy="25" rx="10.5" ry="11.2" fill="#b47449" />
          {/* Franja dourada ondulada */}
          <path d="M12 22 C12 10, 36 10, 36 22 Q32 18 29 20 Q26 16 24 19 Q21 16 19 20 Q16 18 12 22 Z" fill="#facc15" />
          {/* Tranças laterais */}
          <circle cx="12.5" cy="27" r="2.6" fill="#facc15" stroke="#a16207" strokeWidth="0.6" />
          <circle cx="12.2" cy="32" r="2.4" fill="#facc15" stroke="#a16207" strokeWidth="0.6" />
          <circle cx="12" cy="36.5" r="2.1" fill="#facc15" stroke="#a16207" strokeWidth="0.6" />
          <circle cx="35.5" cy="27" r="2.6" fill="#facc15" stroke="#a16207" strokeWidth="0.6" />
          <circle cx="35.8" cy="32" r="2.4" fill="#facc15" stroke="#a16207" strokeWidth="0.6" />
          <circle cx="36" cy="36.5" r="2.1" fill="#facc15" stroke="#a16207" strokeWidth="0.6" />
          {/* Olhos + cílios */}
          <circle cx="19.5" cy="25.2" r="2" fill="#0f172a" />
          <circle cx="28.5" cy="25.2" r="2" fill="#0f172a" />
          <circle cx="20.2" cy="24.5" r="0.7" fill="#ffffff" />
          <circle cx="29.2" cy="24.5" r="0.7" fill="#ffffff" />
          {/* Piercing na sobrancelha */}
          <circle cx="29.6" cy="20.6" r="0.9" fill="#ffffff" />
          <circle cx="30.8" cy="22.4" r="0.9" fill="#ffffff" />
          {/* Bochechas + boca com piercingzinho */}
          <ellipse cx="16.5" cy="28.8" rx="2.3" ry="1.2" fill="rgba(244,114,182,0.5)" />
          <ellipse cx="31.5" cy="28.8" rx="2.3" ry="1.2" fill="rgba(244,114,182,0.5)" />
          <path d="M20.5 31.8 Q24 30.2 27.5 31.8 Q24 34.4 20.5 31.8 Z" fill="#9d174d" />
          <circle cx="26.8" cy="32.2" r="0.85" fill="#ffffff" />
          <circle cx="27.8" cy="33.4" r="0.85" fill="#ffffff" />
        </svg>
      );
    case 'thiago':
      return (
        <svg viewBox="0 0 48 48" className={className} aria-hidden="true">
          <defs>
            <radialGradient id="claudimBg" cx="50%" cy="45%" r="55%">
              <stop offset="0%" stopColor="#14532d" />
              <stop offset="100%" stopColor="#052e16" />
            </radialGradient>
            <clipPath id="claudimClip">
              <circle cx="24" cy="24" r="22" />
            </clipPath>
          </defs>
          <circle cx="24" cy="24" r="22.5" fill="url(#claudimBg)" stroke="#4ade80" strokeWidth="1.5" />
          <g clipPath="url(#claudimClip)">
            {/* Ombros + gola abadá branco */}
            <path d="M9 45 Q24 34 39 45 Z" fill="#f8fafc" />
            <path d="M18 37 Q24 41 30 37 L28 45 H20 Z" fill="#eab308" />
            {/* Cabeça redonda */}
            <circle cx="24" cy="24.5" r="11.2" fill="#cc8a56" />
            {/* Cabelo escuro + faixa branca com nó lateral */}
            <path d="M12.5 21.5 C12.5 10.5, 35.5 10.5, 35.5 21.5 Q24 18 12.5 21.5 Z" fill="#1c1917" />
            <path d="M12.6 18 Q24 15.8 35.4 18 L35 21.5 Q24 19.3 13 21.5 Z" fill="#ffffff" />
            <circle cx="13" cy="19.5" r="1.8" fill="#f8fafc" />
            {/* Olhos determinados + sorriso largo */}
            <path d="M16.5 22.8 Q19.5 21.5 21.5 23" stroke="#1c1917" strokeWidth="1.4" fill="none" strokeLinecap="round" />
            <path d="M26.5 23 Q28.5 21.5 31.5 22.8" stroke="#1c1917" strokeWidth="1.4" fill="none" strokeLinecap="round" />
            <circle cx="19.3" cy="25.2" r="2.0" fill="#0f172a" />
            <circle cx="28.7" cy="25.2" r="2.0" fill="#0f172a" />
            <circle cx="20.0" cy="24.5" r="0.7" fill="#ffffff" />
            <circle cx="29.4" cy="24.5" r="0.7" fill="#ffffff" />
            <ellipse cx="16.2" cy="28.5" rx="2.0" ry="1.0" fill="rgba(249,115,22,0.35)" />
            <ellipse cx="31.8" cy="28.5" rx="2.0" ry="1.0" fill="rgba(249,115,22,0.35)" />
            <path d="M19.5 30.8 Q24 35.2 28.5 30.8" stroke="#ffffff" strokeWidth="2.1" fill="none" strokeLinecap="round" />
          </g>
        </svg>
      );
    case 'helena':
      return (
        <svg viewBox="0 0 48 48" className={className} aria-hidden="true">
          <defs>
            <radialGradient id="helenaBg" cx="50%" cy="45%" r="55%">
              <stop offset="0%" stopColor="#1e3a8a" />
              <stop offset="100%" stopColor="#09152b" />
            </radialGradient>
            <clipPath id="helenaClip">
              <circle cx="24" cy="24" r="22" />
            </clipPath>
          </defs>
          <circle cx="24" cy="24" r="22.5" fill="url(#helenaBg)" stroke="#38bdf8" strokeWidth="1.5" />
          <g clipPath="url(#helenaClip)">
            {/* Cabelão preto solto atrás */}
            <path d="M10 21 C10 8, 38 8, 38 21 L40 44 L8 44 Z" fill="#111827" />
            {/* Gola colegial azul + branco */}
            <path d="M12 45 Q24 34 36 45 Z" fill="#2563eb" />
            <path d="M18 37 L24 43 L30 37" fill="none" stroke="#f8fafc" strokeWidth="2" strokeLinejoin="round" />
            {/* Rosto redondo e delicado */}
            <ellipse cx="24" cy="24.5" rx="10.5" ry="11" fill="#ffe6d5" />
            {/* Franja + mechas laterais */}
            <path d="M13 21 C13 10, 35 10, 35 21 Q31 16.5 27.5 19.5 Q24 15.5 20.5 19.5 Q17 16.5 13 21 Z" fill="#111827" />
            {/* Dois olhos grandes expressivos com íris azul e brilho */}
            <ellipse cx="19.5" cy="25" rx="2.3" ry="2.5" fill="#0f172a" />
            <ellipse cx="28.5" cy="25" rx="2.3" ry="2.5" fill="#0f172a" />
            <circle cx="19.5" cy="25.5" r="1.3" fill="#1d4ed8" />
            <circle cx="28.5" cy="25.5" r="1.3" fill="#1d4ed8" />
            <circle cx="18.9" cy="24.1" r="0.8" fill="#ffffff" />
            <circle cx="27.9" cy="24.1" r="0.8" fill="#ffffff" />
            {/* Blush + sorriso fofo */}
            <ellipse cx="16.4" cy="28.5" rx="2.2" ry="1.1" fill="rgba(244,114,182,0.45)" />
            <ellipse cx="31.6" cy="28.5" rx="2.2" ry="1.1" fill="rgba(244,114,182,0.45)" />
            <path d="M21.2 31.3 Q24 33.8 26.8 31.3" stroke="#e11d48" strokeWidth="1.7" fill="none" strokeLinecap="round" />
            {/* Lacinho azul no cabelo */}
            <g transform="translate(13.5, 16) rotate(-22)">
              <polygon points="0,0 -4.5,-3 -4,3" fill="#38bdf8" />
              <polygon points="0,0 4.5,-3 4,3" fill="#38bdf8" />
              <circle cx="0" cy="0" r="1.4" fill="#facc15" />
            </g>
          </g>
        </svg>
      );
    case 'clesia':
      return (
        <svg viewBox="0 0 48 48" className={className} aria-hidden="true">
          <defs>
            <radialGradient id="clesiaBg" cx="50%" cy="45%" r="55%">
              <stop offset="0%" stopColor="#065f46" />
              <stop offset="100%" stopColor="#022c22" />
            </radialGradient>
            <clipPath id="clesiaClip">
              <circle cx="24" cy="24" r="22" />
            </clipPath>
          </defs>
          <circle cx="24" cy="24" r="22.5" fill="url(#clesiaBg)" stroke="#6ee7b7" strokeWidth="1.5" />
          <g clipPath="url(#clesiaClip)">
            {/* Asinhas luminosas de fada */}
            <ellipse cx="11" cy="25" rx="7.5" ry="4" transform="rotate(-24 11 25)" fill="rgba(167,243,208,0.5)" stroke="#a7f3d0" strokeWidth="0.9" />
            <ellipse cx="37" cy="25" rx="7.5" ry="4" transform="rotate(24 37 25)" fill="rgba(167,243,208,0.5)" stroke="#a7f3d0" strokeWidth="0.9" />
            {/* Vestido esmeralda */}
            <path d="M12 45 Q24 35 36 45 Z" fill="#10b981" />
            {/* Cabelo ruivo ondulado */}
            <path d="M11 22 C11 10, 37 10, 37 22 L38 41 L10 41 Z" fill="#9a3412" />
            {/* Rosto redondinho */}
            <ellipse cx="24" cy="25.5" rx="10.2" ry="10.8" fill="#fde2c4" />
            {/* Franja ruiva + tiara rosada */}
            <path d="M13 21.5 C14 11.5, 34 11.5, 35 21.5 Q29 17 24 20 Q19 17 13 21.5 Z" fill="#9a3412" />
            <ellipse cx="24" cy="14.2" rx="10.5" ry="2.6" fill="#f472b6" stroke="#fde047" strokeWidth="0.8" />
            {/* Olhos grandes brilhantes */}
            <circle cx="19.6" cy="25.6" r="2.2" fill="#1e1b4b" />
            <circle cx="28.4" cy="25.6" r="2.2" fill="#1e1b4b" />
            <circle cx="19.0" cy="24.8" r="0.8" fill="#ffffff" />
            <circle cx="27.8" cy="24.8" r="0.8" fill="#ffffff" />
            {/* Blush + sorriso */}
            <ellipse cx="16.5" cy="29" rx="2.1" ry="1.1" fill="rgba(244,114,182,0.45)" />
            <ellipse cx="31.5" cy="29" rx="2.1" ry="1.1" fill="rgba(244,114,182,0.45)" />
            <path d="M21 31.5 Q24 34 27 31.5" stroke="#be123c" strokeWidth="1.7" fill="none" strokeLinecap="round" />
          </g>
        </svg>
      );
  }
};
