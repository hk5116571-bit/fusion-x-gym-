export type WishPresetId = 'classic' | 'strength' | 'consistency';

export interface WishPreset {
  id: WishPresetId;
  label: string;
  taglineLead: string;
  taglineAccent: string;
  messageBefore: string;
  highlightOne: string;
  messageMid: string;
  highlightTwo: string;
  messageAfter: string;
  plainMessage: string;
}

export const DEFAULT_SENDER_NAME = 'FUSION X GYM';
export const MAX_NAME_LENGTH = 25;
export const CARD_BG_IMAGE_URL = '/src/assets/images/fusion_gym_bg_1798733285128.jpg';
export const GYM_LOGO_URL = '/assets/aistudio/IMG-20261230-WA0014_46ba1cdc.jpg';

export const WISH_PRESETS: WishPreset[] = [
  {
    id: 'classic',
    label: 'Classic',
    taglineLead: 'A New Year,',
    taglineAccent: 'A Stronger You!',
    messageBefore: "Let's make ",
    highlightOne: '2027',
    messageMid: ' a year of better health, greater strength, and bigger fitness goals together at ',
    highlightTwo: 'Fusion X Gym',
    messageAfter: '.',
    plainMessage:
      "Let's make 2027 a year of better health, greater strength, and bigger fitness goals together at Fusion X Gym.",
  },
  {
    id: 'strength',
    label: 'Strength',
    taglineLead: 'New Goals,',
    taglineAccent: 'Zero Excuses!',
    messageBefore: 'May ',
    highlightOne: '2027',
    messageMid: ' bring heavy lifts, unstoppable energy, and personal bests every week at ',
    highlightTwo: 'Fusion X Gym',
    messageAfter: '.',
    plainMessage:
      'May 2027 bring heavy lifts, unstoppable energy, and personal bests every week at Fusion X Gym.',
  },
  {
    id: 'consistency',
    label: 'Mindset',
    taglineLead: 'Show Up,',
    taglineAccent: 'Level Up!',
    messageBefore: 'Here is to discipline, recovery, and becoming your healthiest self all through ',
    highlightOne: '2027',
    messageMid: ' with ',
    highlightTwo: 'Fusion X Gym',
    messageAfter: '.',
    plainMessage:
      'Here is to discipline, recovery, and becoming your healthiest self all through 2027 with Fusion X Gym.',
  },
];

export function sanitizeSenderName(raw: string | null | undefined): string {
  if (!raw) return DEFAULT_SENDER_NAME;
  const cleaned = raw.replace(/\s+/g, ' ').trim().slice(0, MAX_NAME_LENGTH);
  return cleaned.length > 0 ? cleaned : DEFAULT_SENDER_NAME;
}

export function getPresetById(id: string | null | undefined): WishPreset {
  return WISH_PRESETS.find((preset) => preset.id === id) ?? WISH_PRESETS[0];
}

export function readInitialUrlState(): {name: string; preset: WishPresetId; isCustom: boolean} {
  if (typeof window === 'undefined') {
    return {name: DEFAULT_SENDER_NAME, preset: 'classic', isCustom: false};
  }
  const params = new URLSearchParams(window.location.search);
  const rawName = params.get('name');
  const rawPreset = params.get('style');
  const preset = getPresetById(rawPreset).id;
  const hasCustomName = Boolean(rawName && rawName.trim().length > 0);
  return {
    name: sanitizeSenderName(rawName),
    preset,
    isCustom: hasCustomName,
  };
}

export function buildShareUrl(name: string, presetId: WishPresetId): string {
  if (typeof window === 'undefined') return '';
  const url = new URL(window.location.origin + window.location.pathname);
  url.searchParams.set('name', name);
  if (presetId !== 'classic') {
    url.searchParams.set('style', presetId);
  }
  return url.toString();
}

export function syncBrowserUrl(name: string, presetId: WishPresetId): void {
  if (typeof window === 'undefined') return;
  const url = new URL(window.location.href);
  url.searchParams.set('name', name);
  if (presetId === 'classic') {
    url.searchParams.delete('style');
  } else {
    url.searchParams.set('style', presetId);
  }
  window.history.replaceState({}, '', `${url.pathname}${url.search}${url.hash}`);
}

export function buildWhatsAppHref(name: string, presetId: WishPresetId): string {
  const shareUrl = buildShareUrl(name, presetId);
  const text = [
    `*${name}* ne aapke liye *Fusion X Gym* ki taraf se ek special *New Year 2027* wish bheja hai!`,
    '',
    'Neeche link par click karke dekhein:',
    shareUrl,
  ].join('\n');
  return `https://wa.me/?text=${encodeURIComponent(text)}`;
}
