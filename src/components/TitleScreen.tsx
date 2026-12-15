import React, { useState } from 'react';
import castleNightBg from '../assets/images/castle_night_title_1797344462531.jpg';

interface TitleScreenProps {
  onPlay: () => void;
}

export const TitleScreen: React.FC<TitleScreenProps> = ({ onPlay }) => {
  const [imgFailed, setImgFailed] = useState(false);

  return (
    <div className="relative flex h-screen w-screen flex-col items-center justify-center overflow-hidden bg-[#060a14] text-white">
      {/* Ilustração do castelo à noite */}
      {!imgFailed ? (
        <img
          src={castleNightBg}
          alt="Castelo medieval iluminado sob o céu noturno estrelado"
          referrerPolicy="no-referrer"
          onError={() => setImgFailed(true)}
          className="absolute inset-0 h-full w-full object-cover object-center"
        />
      ) : (
        <svg
          viewBox="0 0 1280 720"
          className="absolute inset-0 h-full w-full object-cover"
          preserveAspectRatio="xMidYMid slice"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id="nightSkyFallback" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#040814" />
              <stop offset="60%" stopColor="#0f1b38" />
              <stop offset="100%" stopColor="#162238" />
            </linearGradient>
          </defs>
          <rect width="1280" height="720" fill="url(#nightSkyFallback)" />
          <circle cx="960" cy="140" r="46" fill="#fef08a" opacity="0.85" />
          <path d="M180 620 V360 H260 V280 H320 V360 H420 V220 H500 V360 H620 V310 H700 V360 H820 V620 Z" fill="#0f172a" />
        </svg>
      )}

      {/* Scrim para alto contraste do título e botão Jogar */}
      <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/45 to-slate-950/75" />

      <div className="relative z-10 flex max-w-xl flex-col items-center px-6 text-center">
        <p className="text-xs font-semibold tracking-widest text-amber-300/95 uppercase">
          Defesa de Arena & Evolução Contínua
        </p>
        <h1 className="font-display mt-2 text-balance text-5xl font-black tracking-tight text-white drop-shadow-[0_6px_24px_rgba(0,0,0,0.85)] sm:text-6xl">
          B36 Defense
        </h1>
        <p className="mt-3 max-w-md text-sm leading-relaxed text-slate-200 drop-shadow">
          Proteja o castelo sob a noite, evolua seus campeões, conquiste equipamentos até o nível Deus e libere novos aliados a cada 3 níveis do castelo.
        </p>

        <button
          type="button"
          onClick={onPlay}
          className="mt-7 whitespace-nowrap rounded-xl border border-amber-300/80 bg-amber-500 px-10 py-3.5 text-base font-black tracking-wide text-slate-950 shadow-[0_10px_35px_rgba(245,158,11,0.45)] transition-transform duration-150 hover:scale-105 hover:bg-amber-400 focus-visible:outline-2 focus-visible:outline-amber-300 active:scale-95"
        >
          Jogar
        </button>
      </div>
    </div>
  );
};
