import { HouseId } from '@/src/types/wizarding';
import { HOUSES } from '@/src/data/wizardingData';

export interface WrappedPotionBlend {
  name: string;
  tagline: string;
  segments: { label: string; pct: number; color: string }[];
}

export const FUN_HOUSE_TITLES: Record<HouseId, string[]> = {
  gryffindor: [
    'Main Character of the Corridor',
    'Certified Plot-Twist Starter',
    'Bold Heart, Zero Chill',
  ],
  slytherin: [
    'Quietly Running the Castle',
    'Silk Gloves, Sharp Plans',
    'Professional Mastermind at 2 AM',
  ],
  ravenclaw: [
    'Certified Midnight Overthinker',
    'Collector of Niche Obsessions',
    'Library Ghost With Good Taste',
  ],
  hufflepuff: [
    'Chaos With a Gold Heart',
    'Designated Snack & Peace Keeper',
    'Main Source of Castle Warmth',
  ],
};

function triggerDownload(dataUrl: string, filename: string) {
  const link = document.createElement('a');
  link.href = dataUrl;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

export function downloadHouseStoryPng(options: {
  house: HouseId;
  title: string;
  wizardName: string;
}) {
  const profile = HOUSES[options.house];
  const canvas = document.createElement('canvas');
  canvas.width = 1080;
  canvas.height = 1920;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const bg = ctx.createRadialGradient(540, 720, 120, 540, 960, 1200);
  bg.addColorStop(0, profile.accentHex + '38');
  bg.addColorStop(0.5, '#0E1220');
  bg.addColorStop(1, '#06080E');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Double gilt frame
  ctx.strokeStyle = profile.accentHex;
  ctx.globalAlpha = 0.55;
  ctx.lineWidth = 4;
  ctx.strokeRect(58, 58, 964, 1804);
  ctx.lineWidth = 1.5;
  ctx.strokeRect(80, 80, 920, 1760);
  ctx.globalAlpha = 1;

  // Starfield dots
  for (let i = 0; i < 64; i++) {
    const x = 110 + ((i * 197) % 860);
    const y = 120 + ((i * 331) % 1680);
    ctx.fillStyle = i % 3 === 0 ? profile.secondaryHex : 'rgba(255,244,216,0.45)';
    ctx.beginPath();
    ctx.arc(x, y, 2 + (i % 3), 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.textAlign = 'center';
  ctx.fillStyle = profile.secondaryHex;
  ctx.font = '600 28px Georgia, serif';
  ctx.fillText('HOGWARTS SORTING · NEW YEAR 2027', 540, 220);

  // Heraldic crest shield
  ctx.save();
  ctx.translate(540, 620);
  ctx.fillStyle = profile.surfaceTint;
  ctx.strokeStyle = profile.accentHex;
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.moveTo(0, -185);
  ctx.lineTo(155, -130);
  ctx.lineTo(155, 18);
  ctx.quadraticCurveTo(155, 128, 0, 200);
  ctx.quadraticCurveTo(-155, 128, -155, 18);
  ctx.lineTo(-155, -130);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.strokeStyle = profile.secondaryHex;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(0, -150);
  ctx.lineTo(122, -104);
  ctx.lineTo(122, 12);
  ctx.quadraticCurveTo(122, 102, 0, 162);
  ctx.quadraticCurveTo(-122, 102, -122, 12);
  ctx.lineTo(-122, -104);
  ctx.closePath();
  ctx.stroke();

  ctx.fillStyle = '#F4F1EA';
  ctx.font = '700 132px Georgia, serif';
  ctx.fillText(profile.name.slice(0, 1), 0, 48);
  ctx.restore();

  ctx.fillStyle = '#F4F1EA';
  ctx.font = '700 96px Georgia, serif';
  ctx.fillText(profile.name.toUpperCase(), 540, 980);

  ctx.fillStyle = profile.secondaryHex;
  ctx.font = 'italic 44px Georgia, serif';
  ctx.fillText(`“${options.title}”`, 540, 1086);

  ctx.fillStyle = '#D0CEC8';
  ctx.font = '400 32px Georgia, serif';
  ctx.fillText(profile.traits.join('  ·  '), 540, 1210);

  ctx.fillStyle = profile.accentHex;
  ctx.fillRect(360, 1300, 360, 2);

  ctx.fillStyle = '#F4F1EA';
  ctx.font = '600 38px Georgia, serif';
  ctx.fillText(options.wizardName || 'Hogwarts Student', 540, 1396);

  ctx.fillStyle = '#9EA1AE';
  ctx.font = '400 28px Georgia, serif';
  ctx.fillText(`Element: ${profile.element}  ·  ${profile.colorsLabel}`, 540, 1468);

  ctx.fillStyle = profile.secondaryHex;
  ctx.font = 'italic 30px Georgia, serif';
  ctx.fillText(profile.motto, 540, 1612);

  ctx.fillStyle = 'rgba(212, 176, 106, 0.72)';
  ctx.font = '600 22px Georgia, serif';
  ctx.fillText('SHARE YOUR 2027 HOUSE REVEAL', 540, 1780);

  triggerDownload(canvas.toDataURL('image/png'), `house-reveal-${profile.id}-2027.png`);
}

export function downloadWrappedStoryPng(blend: WrappedPotionBlend, wizardName: string) {
  const canvas = document.createElement('canvas');
  canvas.width = 1080;
  canvas.height = 1920;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const bg = ctx.createRadialGradient(540, 820, 80, 540, 960, 1200);
  bg.addColorStop(0, '#1D2240');
  bg.addColorStop(1, '#070910');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.strokeStyle = 'rgba(212, 176, 106, 0.52)';
  ctx.lineWidth = 3;
  ctx.strokeRect(58, 58, 964, 1804);

  ctx.textAlign = 'center';
  ctx.fillStyle = '#D4B06A';
  ctx.font = '600 28px Georgia, serif';
  ctx.fillText('2026 WRAPPED · WIZARD EDITION', 540, 210);

  ctx.fillStyle = '#F4F1EA';
  ctx.font = '700 68px Georgia, serif';
  ctx.fillText(blend.name, 540, 320);

  ctx.fillStyle = '#C8C4BA';
  ctx.font = 'italic 30px Georgia, serif';
  ctx.fillText(blend.tagline, 540, 384);

  // Potion Bottle SVG-like shape on canvas
  ctx.save();
  // Cork
  ctx.fillStyle = '#9D754A';
  ctx.fillRect(486, 470, 108, 66);
  // Neck
  ctx.strokeStyle = 'rgba(230, 199, 130, 0.72)';
  ctx.lineWidth = 8;
  ctx.fillStyle = 'rgba(255,255,255,0.06)';
  ctx.fillRect(472, 536, 136, 118);
  ctx.strokeRect(472, 536, 136, 118);

  // Bottle belly clipped
  ctx.beginPath();
  ctx.arc(540, 880, 240, 0, Math.PI * 2);
  ctx.save();
  ctx.clip();

  let topY = 690;
  const totalH = 430;
  blend.segments.forEach((seg) => {
    const h = (seg.pct / 100) * totalH;
    ctx.fillStyle = seg.color;
    ctx.fillRect(280, topY, 520, h + 4);
    ctx.fillStyle = '#090B12';
    ctx.font = '700 28px Georgia, serif';
    ctx.fillText(`${seg.pct}% ${seg.label}`, 540, topY + h / 2 + 10);
    topY += h;
  });
  ctx.restore();

  // Glass outline & shine
  ctx.strokeStyle = 'rgba(230, 199, 130, 0.85)';
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.arc(540, 880, 240, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = 'rgba(255,255,255,0.28)';
  ctx.lineWidth = 16;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(540, 880, 196, Math.PI * 1.15, Math.PI * 1.48);
  ctx.stroke();
  ctx.restore();

  // Legend below
  blend.segments.forEach((seg, idx) => {
    const y = 1280 + idx * 100;
    ctx.fillStyle = seg.color;
    ctx.beginPath();
    ctx.arc(240, y - 10, 18, 0, Math.PI * 2);
    ctx.fill();
    ctx.textAlign = 'left';
    ctx.fillStyle = '#F4F1EA';
    ctx.font = '600 42px Georgia, serif';
    ctx.fillText(`${seg.pct}% ${seg.label}`, 286, y + 4);
  });

  ctx.textAlign = 'center';
  ctx.fillStyle = '#D4B06A';
  ctx.font = '600 32px Georgia, serif';
  ctx.fillText(`Brewed by ${wizardName || 'Hogwarts Student'}`, 540, 1690);
  ctx.fillStyle = '#9EA1AE';
  ctx.font = '400 24px Georgia, serif';
  ctx.fillText('HARRY POTTER · NEW YEAR 2027 HUB', 540, 1775);

  triggerDownload(canvas.toDataURL('image/png'), 'wizard-wrapped-2026.png');
}
