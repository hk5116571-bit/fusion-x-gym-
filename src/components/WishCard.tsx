import {useState} from 'react';
import {CARD_BG_IMAGE_URL, GYM_LOGO_URL, type WishPreset} from '../lib/wishes';

interface WishCardProps {
  senderName: string;
  preset: WishPreset;
  updateCounter: number;
}

export default function WishCard({senderName, preset, updateCounter}: WishCardProps) {
  const [imageFailed, setImageFailed] = useState(false);
  const [logoFailed, setLogoFailed] = useState(false);

  return (
    <article
      aria-label={`Happy New Year 2027 wish card from ${senderName}`}
      className="animate-card-reveal relative flex h-full w-full flex-col justify-between overflow-hidden rounded-[24px] border border-[#f5b942]/45 bg-[#0e0b07] px-6 py-7 text-center shadow-[0_24px_80px_-20px_rgba(255,107,0,0.32)] sm:px-9 sm:py-8"
    >
      {/* Background artwork with measured fallback */}
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_22%,rgba(245,185,66,0.2),rgba(20,12,4,0.92)_58%,#070605_100%)]" />
      {!imageFailed && (
        <img
          src={CARD_BG_IMAGE_URL}
          alt=""
          referrerPolicy="no-referrer"
          onError={() => setImageFailed(true)}
          className="pointer-events-none absolute inset-0 h-full w-full object-cover object-bottom opacity-60"
        />
      )}
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#070605]/75 via-[#070605]/52 to-[#070605]/88" />
      <div className="pointer-events-none absolute inset-3 rounded-[16px] border border-[#ffe299]/14" />

      {/* Top brand lockup */}
      <div className="relative z-10 flex flex-col items-center">
        {!logoFailed ? (
          <img
            src={GYM_LOGO_URL}
            alt="Fusion X Gym logo"
            referrerPolicy="no-referrer"
            onError={() => setLogoFailed(true)}
            className="h-24 w-24 rounded-[22px] object-contain shadow-[0_10px_32px_-8px_rgba(255,107,0,0.65)] sm:h-28 sm:w-28"
          />
        ) : (
          <div className="flex items-center gap-3 text-xs font-semibold tracking-[0.26em] text-[#f5b942]">
            <span aria-hidden="true" className="h-px w-8 bg-[#f5b942]/50" />
            <span className="font-display text-base font-semibold uppercase tracking-[0.22em]">
              Fusion X Gym
            </span>
            <span aria-hidden="true" className="h-px w-8 bg-[#f5b942]/50" />
          </div>
        )}

        {/* Personalized sender highlight */}
        <div className="mt-5 w-full rounded-[14px] border border-dashed border-[#f5b942]/55 bg-[#ff6b00]/10 px-4 py-3 backdrop-blur-xs">
          <p
            key={`${senderName}-${updateCounter}`}
            className="animate-sender-update font-display text-[1.7rem] font-bold uppercase leading-tight tracking-[0.04em] text-[#ffe299] break-words sm:text-[2rem]"
          >
            {senderName}
          </p>
          <p className="mt-1 text-sm font-medium text-[#e7dfd4]">
            ki taraf se aapko aur aapki family ko
          </p>
        </div>
      </div>

      {/* Main celebratory typography */}
      <div className="relative z-10 my-5 flex flex-col items-center sm:my-7">
        <p className="text-[2.35rem] font-semibold italic leading-none tracking-tight text-[#fffaf0] drop-shadow-[0_4px_18px_rgba(255,255,255,0.25)] sm:text-[2.9rem]">
          Happy
        </p>
        <h1 className="title-gradient mt-1 font-display text-[2.7rem] font-bold uppercase leading-[1.02] tracking-[0.08em] text-balance sm:text-[3.4rem]">
          New Year
        </h1>
        <p className="year-gradient animate-year-glow font-display text-[5.25rem] font-bold leading-[0.9] tracking-[-0.02em] tabular-nums sm:text-[6.4rem]">
          2027
        </p>
      </div>

      {/* Tagline and message */}
      <div className="relative z-10 flex flex-col items-center">
        <div className="w-full border-y border-[#f5b942]/30 py-3">
          <p className="text-base font-bold tracking-[0.01em] text-white sm:text-lg">
            {preset.taglineLead}{' '}
            <span className="text-[#f5b942]">{preset.taglineAccent}</span>
          </p>
        </div>

        <p className="mt-4 max-w-[36ch] text-sm leading-relaxed text-[#e6dfd5] sm:text-[0.95rem]">
          {preset.messageBefore}
          <strong className="font-semibold text-[#ffe299]">{preset.highlightOne}</strong>
          {preset.messageMid}
          <strong className="font-semibold text-[#ffe299]">{preset.highlightTwo}</strong>
          {preset.messageAfter}
        </p>
      </div>
    </article>
  );
}
