import {type FormEvent, useState} from 'react';
import {
  Check,
  Copy,
  Download,
  MessageCircle,
  Pause,
  Play,
  RotateCcw,
  Sparkles,
} from 'lucide-react';
import {
  buildShareUrl,
  buildWhatsAppHref,
  DEFAULT_SENDER_NAME,
  MAX_NAME_LENGTH,
  WISH_PRESETS,
  type WishPresetId,
} from '../lib/wishes';

interface ShareStudioProps {
  senderName: string;
  presetId: WishPresetId;
  fireworksPaused: boolean;
  isExporting: boolean;
  onApplyName: (name: string) => void;
  onResetName: () => void;
  onSelectPreset: (id: WishPresetId) => void;
  onLaunchBurst: () => void;
  onTogglePause: () => void;
  onDownloadPng: () => Promise<void>;
}

export default function ShareStudio({
  senderName,
  presetId,
  fireworksPaused,
  isExporting,
  onApplyName,
  onResetName,
  onSelectPreset,
  onLaunchBurst,
  onTogglePause,
  onDownloadPng,
}: ShareStudioProps) {
  const [draftName, setDraftName] = useState(
    senderName === DEFAULT_SENDER_NAME ? '' : senderName,
  );
  const [validationError, setValidationError] = useState('');
  const [copied, setCopied] = useState(false);

  const shareUrl = buildShareUrl(senderName, presetId);
  const whatsappHref = buildWhatsAppHref(senderName, presetId);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmed = draftName.replace(/\s+/g, ' ').trim();
    if (!trimmed) {
      setValidationError('Pehle apna naam likhein!');
      return;
    }
    setValidationError('');
    onApplyName(trimmed.slice(0, MAX_NAME_LENGTH));
  };

  const handleCopy = async () => {
    const url = shareUrl || window.location.href;
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = url;
      textarea.setAttribute('readonly', '');
      textarea.style.position = 'fixed';
      textarea.style.left = '-9999px';
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    }
  };

  const handleReset = () => {
    setDraftName('');
    setValidationError('');
    onResetName();
  };

  return (
    <section
      aria-label="Personalize and share your New Year 2027 wish"
      data-interactive="true"
      className="animate-card-reveal flex h-full w-full flex-col justify-between rounded-[24px] border border-white/10 bg-[#12100d]/88 p-6 backdrop-blur-md sm:p-8"
    >
      <div>
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-xs font-semibold tracking-[0.12em] text-[#f5b942]">
              Personalize Wish
            </p>
            <h2 className="mt-1.5 font-display text-[1.85rem] font-semibold leading-tight tracking-[0.02em] text-white sm:text-[2.1rem]">
              Apne naam se New Year 2027 wish banayein
            </h2>
          </div>
          {senderName !== DEFAULT_SENDER_NAME && (
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex min-h-[40px] shrink-0 items-center gap-1.5 rounded-lg px-2.5 text-xs font-medium text-[#d4ccc0] transition-colors hover:bg-white/6 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#f5b942] whitespace-nowrap"
              title="Reset to Fusion X Gym"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Reset</span>
            </button>
          )}
        </div>

        <p className="mt-2 text-sm leading-relaxed text-[#bdb4a8]">
          Type your name below to update the card, generate a shareable link, or download a PNG for WhatsApp Status.
        </p>

        {/* Name form */}
        <form onSubmit={handleSubmit} className="mt-6" noValidate>
          <div className="flex items-baseline justify-between gap-2">
            <label htmlFor="sender-name-input" className="text-xs font-medium text-[#e6dfd5]">
              Your name
            </label>
            <span className="text-xs text-[#a59c90] tabular-nums">
              {draftName.length}/{MAX_NAME_LENGTH}
            </span>
          </div>

          <div className="mt-2 flex flex-col gap-2.5 sm:flex-row">
            <input
              id="sender-name-input"
              type="text"
              value={draftName}
              onChange={(event) => {
                setDraftName(event.target.value);
                if (validationError) setValidationError('');
              }}
              placeholder="Apna naam likhein..."
              maxLength={MAX_NAME_LENGTH}
              autoComplete="name"
              aria-invalid={Boolean(validationError)}
              aria-describedby={validationError ? 'sender-name-error' : undefined}
              className="min-h-[48px] flex-1 rounded-xl border border-[#f5b942]/45 bg-[#0a0806] px-4 text-[0.95rem] text-white placeholder-[#82796e] transition-colors focus:border-[#f5b942] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#f5b942]/40"
            />
            <button
              type="submit"
              className="inline-flex min-h-[48px] shrink-0 cursor-pointer items-center justify-center rounded-xl bg-gradient-to-r from-[#ff6b00] to-[#f5b942] px-6 text-sm font-bold tracking-[0.04em] text-[#110c05] transition-transform duration-150 hover:brightness-110 active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ffe299] whitespace-nowrap"
            >
              DEKHEIN
            </button>
          </div>

          {validationError && (
            <p
              id="sender-name-error"
              role="alert"
              className="mt-2 text-xs font-medium text-[#ff9466]"
            >
              {validationError}
            </p>
          )}
        </form>

        {/* Message preset selector */}
        <div className="mt-6">
          <span className="block text-xs font-medium text-[#e6dfd5]">Message tone</span>
          <div
            role="group"
            aria-label="Choose wish message tone"
            className="mt-2 grid grid-cols-3 gap-1 rounded-xl bg-[#0a0806] p-1"
          >
            {WISH_PRESETS.map((preset) => {
              const active = preset.id === presetId;
              return (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => onSelectPreset(preset.id)}
                  aria-pressed={active}
                  className={`min-h-[42px] cursor-pointer rounded-lg px-3 text-xs font-semibold transition-colors whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#f5b942] ${
                    active
                      ? 'bg-[#251b0c] text-[#ffe299]'
                      : 'text-[#b6ada0] hover:text-white'
                  }`}
                >
                  {preset.label}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Share & Export actions */}
      <div className="mt-8 border-t border-white/10 pt-6">
        <a
          href={whatsappHref}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex min-h-[52px] w-full items-center justify-center gap-2.5 rounded-xl bg-[#25D366] px-5 text-sm font-bold tracking-[0.02em] text-[#052411] transition-all duration-150 hover:bg-[#2be070] active:scale-[0.985] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#25D366] whitespace-nowrap sm:text-[0.95rem]"
        >
          <MessageCircle className="h-5 w-5 shrink-0" aria-hidden="true" />
          <span>WhatsApp par share karein</span>
        </a>

        <div className="mt-3 grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex min-h-[46px] cursor-pointer items-center justify-center gap-2 rounded-xl border border-white/14 bg-white/[0.04] px-3 text-xs font-semibold text-[#f5f2ed] transition-colors hover:border-[#f5b942]/50 hover:bg-white/[0.08] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#f5b942] whitespace-nowrap sm:text-sm"
          >
            {copied ? (
              <>
                <Check className="h-4 w-4 shrink-0 text-[#4ade80]" aria-hidden="true" />
                <span>Link copied</span>
              </>
            ) : (
              <>
                <Copy className="h-4 w-4 shrink-0 text-[#f5b942]" aria-hidden="true" />
                <span>Copy link</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={() => void onDownloadPng()}
            disabled={isExporting}
            className="inline-flex min-h-[46px] cursor-pointer items-center justify-center gap-2 rounded-xl border border-white/14 bg-white/[0.04] px-3 text-xs font-semibold text-[#f5f2ed] transition-colors hover:border-[#f5b942]/50 hover:bg-white/[0.08] disabled:cursor-wait disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#f5b942] whitespace-nowrap sm:text-sm"
          >
            <Download className="h-4 w-4 shrink-0 text-[#f5b942]" aria-hidden="true" />
            <span>{isExporting ? 'Saving...' : 'Save card'}</span>
          </button>
        </div>

        {/* Share link preview */}
        {shareUrl && (
          <div className="mt-4 flex items-center justify-between gap-3 rounded-lg bg-[#0a0806]/80 px-3.5 py-2.5 text-xs text-[#a9a093]">
            <span className="truncate">{shareUrl}</span>
          </div>
        )}

        {/* Fireworks controls */}
        <div className="mt-5 flex items-center justify-between gap-3 border-t border-white/8 pt-4">
          <button
            type="button"
            onClick={onLaunchBurst}
            className="inline-flex min-h-[42px] cursor-pointer items-center gap-2 rounded-lg px-2 text-xs font-medium text-[#e6dfd5] transition-colors hover:bg-white/6 hover:text-[#ffe299] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#f5b942] whitespace-nowrap"
          >
            <Sparkles className="h-4 w-4 text-[#f5b942]" aria-hidden="true" />
            <span>Launch fireworks</span>
          </button>

          <button
            type="button"
            onClick={onTogglePause}
            aria-pressed={fireworksPaused}
            className="inline-flex min-h-[42px] cursor-pointer items-center gap-1.5 rounded-lg px-2 text-xs font-medium text-[#bdb4a8] transition-colors hover:bg-white/6 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#f5b942] whitespace-nowrap"
          >
            {fireworksPaused ? (
              <>
                <Play className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Play sky</span>
              </>
            ) : (
              <>
                <Pause className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Pause sky</span>
              </>
            )}
          </button>
        </div>
      </div>
    </section>
  );
}
