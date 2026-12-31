import {CARD_BG_IMAGE_URL, GYM_LOGO_URL, type WishPreset} from './wishes';

function loadImage(src: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

function wrapText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  startY: number,
  maxWidth: number,
  lineHeight: number,
) {
  const words = text.split(' ');
  let line = '';
  let y = startY;
  for (let i = 0; i < words.length; i++) {
    const candidate = `${line}${words[i]} `;
    if (ctx.measureText(candidate).width > maxWidth && i > 0) {
      ctx.fillText(line.trim(), x, y);
      line = `${words[i]} `;
      y += lineHeight;
    } else {
      line = candidate;
    }
  }
  ctx.fillText(line.trim(), x, y);
}

export async function downloadWishCardPng(senderName: string, preset: WishPreset): Promise<void> {
  if (typeof document !== 'undefined' && document.fonts) {
    try {
      await document.fonts.ready;
    } catch {
      // Proceed with fallback fonts if font loading fails
    }
  }

  const width = 1080;
  const height = 1440;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  // Base obsidian canvas
  const baseGrad = ctx.createRadialGradient(width / 2, height * 0.35, 80, width / 2, height / 2, 920);
  baseGrad.addColorStop(0, '#211404');
  baseGrad.addColorStop(0.55, '#0c0905');
  baseGrad.addColorStop(1, '#050403');
  ctx.fillStyle = baseGrad;
  ctx.fillRect(0, 0, width, height);

  // Background image overlay
  const bg = await loadImage(CARD_BG_IMAGE_URL);
  if (bg) {
    const scale = Math.max(width / bg.width, height / bg.height);
    const drawW = bg.width * scale;
    const drawH = bg.height * scale;
    ctx.save();
    ctx.globalAlpha = 0.6;
    ctx.drawImage(bg, (width - drawW) / 2, (height - drawH) / 2, drawW, drawH);
    ctx.restore();
  }

  // Contrast scrim for text clarity
  const scrim = ctx.createLinearGradient(0, 0, 0, height);
  scrim.addColorStop(0, 'rgba(7, 6, 5, 0.72)');
  scrim.addColorStop(0.45, 'rgba(7, 6, 5, 0.6)');
  scrim.addColorStop(0.85, 'rgba(7, 6, 5, 0.84)');
  scrim.addColorStop(1, 'rgba(7, 6, 5, 0.94)');
  ctx.fillStyle = scrim;
  ctx.fillRect(0, 0, width, height);

  // Crisp gold border frame
  drawRoundedRect(ctx, 48, 48, width - 96, height - 96, 36);
  ctx.strokeStyle = 'rgba(245, 185, 66, 0.55)';
  ctx.lineWidth = 3;
  ctx.stroke();

  // Inner subtle hairline
  drawRoundedRect(ctx, 64, 64, width - 128, height - 128, 24);
  ctx.strokeStyle = 'rgba(255, 226, 153, 0.16)';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  // Brand logo or text fallback
  const logo = await loadImage(GYM_LOGO_URL);
  if (logo) {
    const logoSize = 200;
    const logoX = (width - logoSize) / 2;
    const logoY = 104;
    ctx.save();
    drawRoundedRect(ctx, logoX, logoY, logoSize, logoSize, 42);
    ctx.clip();
    ctx.drawImage(logo, logoX, logoY, logoSize, logoSize);
    ctx.restore();
  } else {
    ctx.textAlign = 'center';
    ctx.fillStyle = '#f5b942';
    ctx.font = '700 34px "Oswald", sans-serif';
    ctx.fillText('FUSION X GYM', width / 2, 195);

    ctx.strokeStyle = 'rgba(245, 185, 66, 0.45)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(width / 2 - 110, 222);
    ctx.lineTo(width / 2 + 110, 222);
    ctx.stroke();
  }

  ctx.textAlign = 'center';

  // Sender card band
  drawRoundedRect(ctx, 130, 336, width - 260, 172, 22);
  ctx.fillStyle = 'rgba(255, 107, 0, 0.12)';
  ctx.fill();
  ctx.setLineDash([10, 8]);
  ctx.strokeStyle = 'rgba(245, 185, 66, 0.65)';
  ctx.lineWidth = 2.5;
  ctx.stroke();
  ctx.setLineDash([]);

  ctx.fillStyle = '#ffe299';
  ctx.font = '700 64px "Oswald", sans-serif';
  ctx.fillText(senderName.toUpperCase(), width / 2, 418);

  ctx.fillStyle = '#e7dfd4';
  ctx.font = '500 30px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('ki taraf se aapko aur aapki family ko', width / 2, 472);

  // "Happy"
  ctx.fillStyle = '#fff9ee';
  ctx.font = 'italic 600 84px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('Happy', width / 2, 608);

  // "NEW YEAR"
  const titleGrad = ctx.createLinearGradient(0, 628, 0, 740);
  titleGrad.addColorStop(0, '#ffecb3');
  titleGrad.addColorStop(0.58, '#f5b942');
  titleGrad.addColorStop(1, '#ff6b00');
  ctx.fillStyle = titleGrad;
  ctx.font = '700 112px "Oswald", sans-serif';
  ctx.fillText('NEW YEAR', width / 2, 725);

  // "2027"
  const yearGrad = ctx.createLinearGradient(0, 740, 0, 980);
  yearGrad.addColorStop(0, '#fffdf7');
  yearGrad.addColorStop(0.55, '#f5b942');
  yearGrad.addColorStop(1, '#ff6b00');
  ctx.fillStyle = yearGrad;
  ctx.font = '700 255px "Oswald", sans-serif';
  ctx.fillText('2027', width / 2, 975);

  // Tagline dividers
  ctx.strokeStyle = 'rgba(245, 185, 66, 0.35)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(140, 1020);
  ctx.lineTo(width - 140, 1020);
  ctx.stroke();

  ctx.fillStyle = '#ffffff';
  ctx.font = '700 44px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(`${preset.taglineLead} ${preset.taglineAccent}`, width / 2, 1090);

  ctx.beginPath();
  ctx.moveTo(140, 1130);
  ctx.lineTo(width - 140, 1130);
  ctx.stroke();

  // Body message
  ctx.fillStyle = '#e5ded4';
  ctx.font = '400 32px "Plus Jakarta Sans", sans-serif';
  wrapText(ctx, preset.plainMessage, width / 2, 1205, width - 220, 48);

  // Subtle footer line
  ctx.fillStyle = 'rgba(245, 185, 66, 0.75)';
  ctx.font = '600 24px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('Fusion X Gym · New Year 2027', width / 2, 1345);

  const safeFile = senderName.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'fusion-x-gym';
  const link = document.createElement('a');
  link.download = `${safeFile}-new-year-2027.png`;
  link.href = canvas.toDataURL('image/png');
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}
