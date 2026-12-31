import {useCallback, useEffect, useState} from 'react';
import {Sparkles} from 'lucide-react';
import FireworksCanvas from './components/FireworksCanvas';
import ShareStudio from './components/ShareStudio';
import WishCard from './components/WishCard';
import {downloadWishCardPng} from './lib/exportCard';
import {
  DEFAULT_SENDER_NAME,
  getPresetById,
  GYM_LOGO_URL,
  readInitialUrlState,
  syncBrowserUrl,
  type WishPresetId,
} from './lib/wishes';

export default function App() {
  const [initial] = useState(() => readInitialUrlState());
  const [senderName, setSenderName] = useState(initial.name);
  const [presetId, setPresetId] = useState<WishPresetId>(initial.preset);
  const [updateCounter, setUpdateCounter] = useState(0);
  const [burstTrigger, setBurstTrigger] = useState(0);
  const [isExporting, setIsExporting] = useState(false);
  const [fireworksPaused, setFireworksPaused] = useState(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return false;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });

  const activePreset = getPresetById(presetId);

  useEffect(() => {
    document.title = `${senderName} — Happy New Year 2027 | Fusion X Gym`;
  }, [senderName]);

  const handleApplyName = useCallback(
    (name: string) => {
      setSenderName(name);
      setUpdateCounter((prev) => prev + 1);
      syncBrowserUrl(name, presetId);
      setFireworksPaused(false);
      setBurstTrigger((prev) => prev + 1);
    },
    [presetId],
  );

  const handleResetName = useCallback(() => {
    setSenderName(DEFAULT_SENDER_NAME);
    setUpdateCounter((prev) => prev + 1);
    syncBrowserUrl(DEFAULT_SENDER_NAME, presetId);
  }, [presetId]);

  const handleSelectPreset = useCallback(
    (nextPreset: WishPresetId) => {
      setPresetId(nextPreset);
      syncBrowserUrl(senderName, nextPreset);
    },
    [senderName],
  );

  const handleLaunchBurst = useCallback(() => {
    setFireworksPaused(false);
    setBurstTrigger((prev) => prev + 1);
  }, []);

  const handleDownloadPng = useCallback(async () => {
    setIsExporting(true);
    try {
      await downloadWishCardPng(senderName, activePreset);
    } finally {
      setIsExporting(false);
    }
  }, [senderName, activePreset]);

  return (
    <div className="relative flex min-h-screen flex-col bg-[#070605] text-[#f5f2ed]">
      <FireworksCanvas paused={fireworksPaused} burstTrigger={burstTrigger} />

      {/* Minimal top bar */}
      <header className="relative z-10 border-b border-white/8 bg-[#070605]/55 backdrop-blur-sm">
        <div className="mx-auto flex h-16 max-w-5xl items-center justify-between gap-6 px-4 sm:px-6 lg:px-8">
          <a
            href="#wish-card"
            className="flex items-center gap-2.5 font-display text-lg font-bold uppercase tracking-[0.12em] text-[#ffe299] whitespace-nowrap shrink-0"
          >
            <img
              src={GYM_LOGO_URL}
              alt=""
              referrerPolicy="no-referrer"
              className="h-9 w-9 rounded-[10px] object-contain"
            />
            <span>Fusion X Gym</span>
          </a>
          <p className="hidden text-xs font-medium tracking-[0.06em] text-[#bdb4a8] sm:block whitespace-nowrap">
            Happy New Year 2027 · Shareable Wish
          </p>
          <button
            type="button"
            onClick={handleLaunchBurst}
            className="inline-flex min-h-[40px] shrink-0 cursor-pointer items-center gap-1.5 rounded-lg border border-[#f5b942]/40 bg-[#f5b942]/10 px-3.5 text-xs font-semibold text-[#ffe299] transition-colors hover:bg-[#f5b942]/20 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#f5b942] whitespace-nowrap"
          >
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Fireworks</span>
          </button>
        </div>
      </header>

      {/* Main balanced 2-column showcase */}
      <main
        id="wish-card"
        className="relative z-10 mx-auto flex w-full max-w-5xl flex-1 items-center px-4 py-8 sm:px-6 sm:py-10 lg:px-8 lg:py-12"
      >
        <div className="grid w-full grid-cols-1 items-stretch gap-6 lg:grid-cols-12 lg:gap-8">
          <div className="lg:col-span-6">
            <WishCard
              senderName={senderName}
              preset={activePreset}
              updateCounter={updateCounter}
            />
          </div>
          <div className="lg:col-span-6">
            <ShareStudio
              senderName={senderName}
              presetId={presetId}
              fireworksPaused={fireworksPaused}
              isExporting={isExporting}
              onApplyName={handleApplyName}
              onResetName={handleResetName}
              onSelectPreset={handleSelectPreset}
              onLaunchBurst={handleLaunchBurst}
              onTogglePause={() => setFireworksPaused((prev) => !prev)}
              onDownloadPng={handleDownloadPng}
            />
          </div>
        </div>
      </main>

      {/* Quiet footer */}
      <footer className="relative z-10 border-t border-white/8 bg-[#070605]/55">
        <div className="mx-auto flex max-w-5xl flex-col items-center justify-between gap-2 px-4 py-4 text-center text-xs text-[#a59c90] sm:flex-row sm:px-6 lg:px-8">
          <span>Fusion X Gym · New Year 2027</span>
          <span>Tap the night sky for extra fireworks</span>
        </div>
      </footer>
    </div>
  );
}
