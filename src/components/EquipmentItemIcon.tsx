import React, { useId } from 'react';
import { HeroId, RarityId, SlotKey } from '../game/types';

interface EquipmentItemIconProps {
  heroId: HeroId;
  slot: SlotKey;
  rarityColor?: string;
  rarityId?: RarityId;
  className?: string;
}

export const EquipmentItemIcon: React.FC<EquipmentItemIconProps> = ({
  heroId,
  slot,
  rarityColor = '#cbd5e1',
  rarityId = 'comum',
  className = 'h-7 w-7',
}) => {
  const uid = useId().replace(/:/g, '');
  const isDeus = rarityId === 'deus';
  const isSupremo = rarityId === 'supremo';
  const isHigh = isDeus || isSupremo || rarityId === 'lendario' || rarityId === 'epico';

  const deusGradId = `rpgDeus-${uid}`;
  const steelGradId = `rpgSteel-${uid}`;
  const bgGradId = `rpgBg-${uid}`;
  const glowFilterId = `rpgGlow-${uid}`;

  const primaryFill = isDeus ? `url(#${deusGradId})` : rarityColor;
  const trimStroke = isDeus ? '#ffffff' : isSupremo ? '#fecaca' : '#f8fafc';

  const renderShape = () => {
    if (slot === 'weapon') {
      if (heroId === 'helena') {
        // Arco recurvo entalhado com flecha de ponta metálica
        return (
          <g>
            <path
              d="M11 6 C22 10.5, 22 25.5, 11 30"
              fill="none"
              stroke={primaryFill}
              strokeWidth="3.1"
              strokeLinecap="round"
            />
            <path
              d="M12 8.5 C20 12.5, 20 23.5, 12 27.5"
              fill="none"
              stroke="#0f172a"
              strokeWidth="1"
              opacity="0.55"
            />
            <rect x="17" y="15.5" width="3" height="5" rx="1" fill="#78350f" stroke={trimStroke} strokeWidth="0.6" />
            <line x1="11" y1="6.5" x2="11" y2="29.5" stroke="#e2e8f0" strokeWidth="1" />
            <line x1="7.5" y1="18" x2="27.5" y2="18" stroke="#f8fafc" strokeWidth="1.5" strokeLinecap="round" />
            <polygon points="7.5,18 10.5,16 10.5,20" fill="#94a3b8" />
            <polygon points="30.5,18 24.5,14.8 26,18 24.5,21.2" fill={primaryFill} stroke={trimStroke} strokeWidth="0.6" />
          </g>
        );
      }
      if (heroId === 'bruna') {
        // Adagas gêmeas serrilhadas com guarda cruzada
        return (
          <g>
            {/* Adaga esquerda-fundo */}
            <line x1="26" y1="27" x2="11.5" y2="12.5" stroke={`url(#${steelGradId})`} strokeWidth="2.8" strokeLinecap="round" />
            <polygon points="8.5,9.5 14.5,11 11,14.5" fill={primaryFill} stroke={trimStroke} strokeWidth="0.5" />
            <line x1="21.5" y1="25.5" x2="25.5" y2="21.5" stroke="#f59e0b" strokeWidth="2" strokeLinecap="round" />
            <line x1="23.8" y1="24.8" x2="27" y2="28" stroke="#78350f" strokeWidth="2.4" strokeLinecap="round" />
            {/* Adaga principal */}
            <line x1="10" y1="27" x2="25.5" y2="11.5" stroke={primaryFill} strokeWidth="3.2" strokeLinecap="round" />
            <line x1="12" y1="25" x2="24" y2="13" stroke="#ffffff" strokeWidth="0.9" opacity="0.7" />
            <polygon points="28.5,8.5 22.5,10.5 26.5,14.5" fill="#ffffff" stroke={primaryFill} strokeWidth="0.7" />
            <line x1="10" y1="21" x2="15" y2="26" stroke="#fbbf24" strokeWidth="2.2" strokeLinecap="round" />
            <line x1="8.5" y1="28.5" x2="11.8" y2="25.2" stroke="#78350f" strokeWidth="2.6" strokeLinecap="round" />
          </g>
        );
      }
      if (heroId === 'henrique') {
        // Martelo de guerra com cabeça dupla biselada e runa
        return (
          <g>
            <line x1="9" y1="29" x2="22" y2="14" stroke="#78350f" strokeWidth="3.1" strokeLinecap="round" />
            <line x1="11" y1="27" x2="20" y2="16" stroke="#cbd5e1" strokeWidth="1" strokeDasharray="2 2" />
            <g transform="rotate(36 22 12)">
              <rect x="14" y="7" width="16" height="9.5" rx="2" fill={`url(#${steelGradId})`} stroke={primaryFill} strokeWidth="1.3" />
              <rect x="19.5" y="7" width="5" height="9.5" fill={primaryFill} />
              <circle cx="22" cy="11.8" r="1.7" fill="#ffffff" />
            </g>
          </g>
        );
      }
      if (heroId === 'thiago') {
        // Soqueira / Manopla de ferro com cravos e runa de impacto
        return (
          <g>
            <path d="M9 14 C9 11, 27 11, 27 14 L26 22 L10 22 Z" fill={`url(#${steelGradId})`} stroke={primaryFill} strokeWidth="1.2" />
            <polygon points="11.5,11 13,7.5 14.5,11" fill={primaryFill} />
            <polygon points="16.5,11 18,7 19.5,11" fill={primaryFill} />
            <polygon points="21.5,11 23,7.5 24.5,11" fill={primaryFill} />
            <rect x="11" y="22" width="14" height="5.5" rx="1.5" fill="#78350f" stroke={primaryFill} strokeWidth="1" />
            <circle cx="18" cy="17" r="2.2" fill={primaryFill} />
          </g>
        );
      }
      // Cetro / Cajado arcano com cristal facetado
      return (
        <g>
          <line x1="9" y1="30" x2="22" y2="14.5" stroke="#94a3b8" strokeWidth="2.4" strokeLinecap="round" />
          <path d="M19 13 Q23 18 28 14" fill="none" stroke="#fbbf24" strokeWidth="1.6" strokeLinecap="round" />
          <polygon points="25.5,5.5 30,11 25.5,16.5 21,11" fill={primaryFill} stroke="#ffffff" strokeWidth="1" />
          <polygon points="25.5,7.5 27.8,11 25.5,14.5 23.2,11" fill="#ffffff" opacity="0.55" />
        </g>
      );
    }

    if (slot === 'relic') {
      if (heroId === 'clesia') {
        // Tiara arcana com asas metálicas e gema
        return (
          <g>
            <path
              d="M7 24 C9 18, 13 15, 18 15 C23 15, 27 18, 29 24 L26.5 26.5 C23 22, 13 22, 9.5 26.5 Z"
              fill={`url(#${steelGradId})`}
              stroke={primaryFill}
              strokeWidth="1.1"
            />
            <polygon points="18,7.5 22,15.5 18,21 14,15.5" fill={primaryFill} stroke="#ffffff" strokeWidth="0.9" />
            <circle cx="18" cy="14.5" r="1.5" fill="#ffffff" />
          </g>
        );
      }
      // Elmo metálico de batalha RPG com visor, crista e protetor de bochecha
      return (
        <g>
          <path
            d="M9.5 21 C9.5 11.5, 13 8, 18 8 C23 8, 26.5 11.5, 26.5 21 L27 28 L21.5 28 L20.5 21.5 L15.5 21.5 L14.5 28 L9 28 Z"
            fill={`url(#${steelGradId})`}
            stroke={primaryFill}
            strokeWidth="1.2"
          />
          <rect x="16.8" y="6.8" width="2.4" height="8" rx="1" fill={primaryFill} />
          <path d="M12.5 16.8 L18 18.2 L23.5 16.8" stroke="#020617" strokeWidth="2.1" fill="none" strokeLinecap="round" />
          <path d="M10.5 22.5 L14.5 24.5 M25.5 22.5 L21.5 24.5" stroke={primaryFill} strokeWidth="1.1" />
          {heroId === 'helena' && (
            <path d="M23.5 9.5 C29 7, 30 11, 25.5 14" fill="none" stroke={primaryFill} strokeWidth="1.8" strokeLinecap="round" />
          )}
        </g>
      );
    }

    if (slot === 'armor') {
      // Couraça RPG com ombreiras blindadas, peitoral metálico, núcleo rúnico e cinto (zero aspecto de roupa)
      return (
        <g>
          {/* Ombreiras de placa */}
          <path d="M6.5 13 L12.5 8.5 L15 13.5 L8.5 17 Z" fill={`url(#${steelGradId})`} stroke={primaryFill} strokeWidth="1.1" strokeLinejoin="round" />
          <path d="M29.5 13 L23.5 8.5 L21 13.5 L27.5 17 Z" fill={`url(#${steelGradId})`} stroke={primaryFill} strokeWidth="1.1" strokeLinejoin="round" />
          {/* Peitoral central metálico */}
          <path
            d="M12 10.5 L18 13 L24 10.5 L25 23 L22 28.5 L14 28.5 L11 23 Z"
            fill={`url(#${steelGradId})`}
            stroke={primaryFill}
            strokeWidth="1.2"
            strokeLinejoin="round"
          />
          {/* Crista do peitoral + gema central */}
          <line x1="18" y1="13" x2="18" y2="27.5" stroke="#0f172a" strokeWidth="1.2" />
          <polygon points="18,14.5 20.6,17.5 18,20.5 15.4,17.5" fill={primaryFill} stroke="#ffffff" strokeWidth="0.6" />
          {/* Cinturão e placa da cintura */}
          <rect x="12" y="23.2" width="12" height="2.6" rx="0.8" fill="#78350f" stroke={primaryFill} strokeWidth="0.7" />
          <rect x="16.4" y="22.8" width="3.2" height="3.4" rx="0.6" fill={primaryFill} />
        </g>
      );
    }

    if (slot === 'shield') {
      if (heroId === 'henrique') {
        // Escudo torreão heráldico com borda metálica e boss central
        return (
          <g>
            <path
              d="M9 8 H27 V19.5 C27 25.5, 18 29.5, 18 29.5 C18 29.5, 9 25.5, 9 19.5 Z"
              fill={`url(#${steelGradId})`}
              stroke={primaryFill}
              strokeWidth="1.5"
            />
            <path d="M18 10 V27 M11 17.5 H25" stroke={primaryFill} strokeWidth="1.3" opacity="0.85" />
            <circle cx="18" cy="17.5" r="3.6" fill={primaryFill} stroke="#ffffff" strokeWidth="0.9" />
          </g>
        );
      }
      if (heroId === 'clesia') {
        // Orbe / Relíquia arcana com anéis rúnicos
        return (
          <g>
            <ellipse cx="18" cy="18" rx="12" ry="4.2" fill="none" stroke="#fde047" strokeWidth="1.3" transform="rotate(-24 18 18)" />
            <circle cx="18" cy="18" r="7.5" fill={primaryFill} stroke="#ffffff" strokeWidth="1.2" />
            <ellipse cx="16" cy="15.5" rx="2.4" ry="1.4" fill="#ffffff" opacity="0.65" />
            <ellipse cx="18" cy="18" rx="12" ry="4.2" fill="none" stroke={primaryFill} strokeWidth="1" transform="rotate(24 18 18)" opacity="0.8" />
          </g>
        );
      }
      // Manopla blindada de aço (placas articuladas + cravos nos nós + braçadeira)
      return (
        <g>
          <path
            d="M12.5 23 L11.5 14 C11.5 11.5, 13.5 9.5, 15 10.5 L15.8 8.5 C17.5 8, 18.8 9, 19.2 10.5 L20.8 8.8 C22.5 8.8, 24.5 10.8, 24.5 14 L23.5 23 Z"
            fill={`url(#${steelGradId})`}
            stroke={primaryFill}
            strokeWidth="1.15"
            strokeLinejoin="round"
          />
          <line x1="12.5" y1="15.5" x2="23.5" y2="15.5" stroke={primaryFill} strokeWidth="1.5" />
          <polygon points="18,17.2 19.8,19.4 18,21.5 16.2,19.4" fill={primaryFill} />
          <rect x="11.5" y="22.8" width="13" height="5.5" rx="1.4" fill="#1e293b" stroke={primaryFill} strokeWidth="1.1" />
        </g>
      );
    }

    // Grevas blindadas (Botas de guerra com joelheira, placa frontal e fivelas)
    return (
      <g>
        {/* Joelheira / topo metálico */}
        <path
          d="M11 8.5 L18.5 7.5 L19.5 12.5 L18.5 21 L27 23.5 L27 28 L10.5 28 L10.5 12.5 Z"
          fill={`url(#${steelGradId})`}
          stroke={primaryFill}
          strokeWidth="1.2"
          strokeLinejoin="round"
        />
        <polygon points="14.8,8.5 18.5,11 14.8,13.5 11,11" fill={primaryFill} />
        <line x1="11" y1="16.5" x2="18.5" y2="16.5" stroke="#78350f" strokeWidth="2" />
        <line x1="11" y1="20.5" x2="18.5" y2="20.5" stroke="#78350f" strokeWidth="2" />
        <rect x="14" y="15.6" width="2.5" height="2" fill={primaryFill} />
        <path d="M21 22.8 L26.5 24.2 L26.5 27.5 L20.5 27.5 Z" fill={primaryFill} opacity="0.85" />
        <line x1="10.5" y1="27.5" x2="27" y2="27.5" stroke="#020617" strokeWidth="1.5" />
      </g>
    );
  };

  return (
    <svg viewBox="0 0 36 36" className={className} aria-hidden="true">
      <defs>
        <linearGradient id={deusGradId} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="50%" stopColor="#f8fafc" />
          <stop offset="100%" stopColor="#e0f2fe" />
        </linearGradient>
        <linearGradient id={steelGradId} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#cbd5e1" />
          <stop offset="52%" stopColor="#64748b" />
          <stop offset="100%" stopColor="#334155" />
        </linearGradient>
        <radialGradient id={bgGradId} cx="50%" cy="45%" r="55%">
          <stop offset="0%" stopColor={isDeus ? '#475569' : isSupremo ? '#450a0a' : '#1e293b'} />
          <stop offset="100%" stopColor={isDeus ? '#1e293b' : '#080d1a'} />
        </radialGradient>
        {(isDeus || isSupremo) && (
          <filter id={glowFilterId} x="-35%" y="-35%" width="170%" height="170%">
            <feGaussianBlur stdDeviation={isDeus ? '1.8' : '1.4'} result="glow" />
            <feMerge>
              <feMergeNode in="glow" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        )}
      </defs>

      <rect
        x="1.2"
        y="1.2"
        width="33.6"
        height="33.6"
        rx="7"
        fill={`url(#${bgGradId})`}
        stroke={isDeus ? '#ffffff' : primaryFill}
        strokeWidth={isDeus ? '2.4' : isSupremo ? '1.9' : '1.2'}
        strokeOpacity={isHigh ? '0.98' : '0.68'}
      />
      {isHigh && (
        <circle
          cx="18"
          cy="18"
          r="12.5"
          fill={isDeus ? '#ffffff' : primaryFill}
          fillOpacity={isDeus ? '0.28' : isSupremo ? '0.22' : '0.13'}
        />
      )}
      {isDeus && (
        <>
          <circle
            cx="18"
            cy="18"
            r="14.4"
            fill="none"
            stroke="#ffffff"
            strokeWidth="1.25"
            strokeDasharray="3.2 2"
            opacity="0.95"
          />
          <circle cx="7.5" cy="7.5" r="1.1" fill="#ffffff" />
          <circle cx="28.5" cy="28.5" r="1.1" fill="#ffffff" />
        </>
      )}
      {isSupremo && (
        <circle
          cx="18"
          cy="18"
          r="14.2"
          fill="none"
          stroke="#ef4444"
          strokeWidth="1.1"
          strokeDasharray="4 2.2"
          opacity="0.9"
        />
      )}
      <g filter={isDeus || isSupremo ? `url(#${glowFilterId})` : undefined}>
        {renderShape()}
      </g>
    </svg>
  );
};
