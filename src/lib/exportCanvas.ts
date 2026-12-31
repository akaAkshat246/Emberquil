import {
  BotanicalWrapId,
  BouquetPlacement,
  RibbonBowStyleId,
  SavedGreetingCard,
  WaxSealColorId,
} from '@/src/types/wizarding';
import {
  BOTANICAL_STEMS,
  BOUQUET_WRAPS,
  CARD_THEMES,
} from '@/src/components/BotanicalArtwork';
import { WAX_SEALS } from '@/src/data/wizardingData';
import {
  getBotanicalCutout,
  loadImageElement,
  REAL_BOTANICAL_SOURCES,
} from '@/src/lib/botanicalCutouts';

function triggerDownload(dataUrl: string, filename: string) {
  const link = document.createElement('a');
  link.href = dataUrl;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

async function renderBouquetToCanvas(
  ctx: CanvasRenderingContext2D,
  offsetX: number,
  offsetY: number,
  scale: number,
  placements: BouquetPlacement[],
  wrap: BotanicalWrapId,
  ribbon: WaxSealColorId,
  bowStyle: RibbonBowStyleId,
  tissueLiner: boolean,
) {
  const wrapSpec = BOUQUET_WRAPS.find((w) => w.id === wrap) ?? BOUQUET_WRAPS[0];
  const ribbonSpec = WAX_SEALS.find((s) => s.id === ribbon) ?? WAX_SEALS[0];

  ctx.save();
  ctx.translate(offsetX, offsetY);
  ctx.scale(scale, scale);

  // Soft studio contact shadow
  ctx.fillStyle = 'rgba(0,0,0,0.45)';
  ctx.beginPath();
  ctx.ellipse(220, 466, 92, 18, 0, 0, Math.PI * 2);
  ctx.fill();

  // Back wrap sheets
  ctx.fillStyle = wrapSpec.shadow;
  ctx.strokeStyle = wrapSpec.stroke;
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(84, 218);
  ctx.lineTo(156, 128);
  ctx.lineTo(220, 156);
  ctx.lineTo(284, 128);
  ctx.lineTo(356, 218);
  ctx.lineTo(272, 442);
  ctx.lineTo(168, 442);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  const backGrad = ctx.createLinearGradient(108, 112, 332, 370);
  backGrad.addColorStop(0, wrapSpec.light);
  backGrad.addColorStop(0.55, wrapSpec.fill);
  backGrad.addColorStop(1, wrapSpec.shadow);
  ctx.fillStyle = backGrad;
  ctx.beginPath();
  ctx.moveTo(108, 202);
  ctx.lineTo(220, 112);
  ctx.lineTo(332, 202);
  ctx.lineTo(288, 370);
  ctx.lineTo(152, 370);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Tissue liner
  if (tissueLiner) {
    ctx.fillStyle = 'rgba(247, 243, 232, 0.92)';
    ctx.beginPath();
    ctx.moveTo(118, 228);
    ctx.quadraticCurveTo(144, 176, 176, 196);
    ctx.quadraticCurveTo(204, 156, 226, 186);
    ctx.quadraticCurveTo(254, 158, 278, 196);
    ctx.quadraticCurveTo(304, 178, 322, 228);
    ctx.lineTo(278, 318);
    ctx.lineTo(162, 318);
    ctx.closePath();
    ctx.fill();
  }

  // Real flower cutouts drawn in layer order
  const sorted = [...placements].sort((a, b) => a.layer - b.layer);
  for (const p of sorted) {
    const spec = BOTANICAL_STEMS.find((s) => s.id === p.stemId);
    if (!spec) continue;
    try {
      const cutoutUrl = await getBotanicalCutout(spec.photoSrc, spec.tint, Boolean(spec.tightMask));
      const img = await loadImageElement(cutoutUrl);
      const drawW = (spec.tall ? 155 : spec.foliage ? 190 : 168) * p.scale;
      const drawH = drawW * (img.naturalHeight / Math.max(img.naturalWidth, 1));
      ctx.save();
      ctx.translate(220 + p.x, 340 + p.y);
      ctx.rotate((p.rotation * Math.PI) / 180);
      ctx.shadowColor = 'rgba(0,0,0,0.42)';
      ctx.shadowBlur = 16;
      ctx.shadowOffsetY = 8;
      ctx.drawImage(img, -drawW / 2, -drawH * 0.62, drawW, drawH);
      ctx.restore();
    } catch {
      // Skip stem gracefully if canvas decode fails
    }
  }

  // Front overlapping flaps
  const leftGrad = ctx.createLinearGradient(84, 252, 226, 456);
  leftGrad.addColorStop(0, wrapSpec.light);
  leftGrad.addColorStop(0.65, wrapSpec.fill);
  leftGrad.addColorStop(1, wrapSpec.shadow);
  ctx.fillStyle = leftGrad;
  ctx.strokeStyle = wrapSpec.stroke;
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(84, 252);
  ctx.lineTo(226, 322);
  ctx.lineTo(212, 456);
  ctx.quadraticCurveTo(188, 460, 164, 446);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  const rightGrad = ctx.createLinearGradient(356, 252, 198, 458);
  rightGrad.addColorStop(0, wrapSpec.fill);
  rightGrad.addColorStop(0.6, wrapSpec.shadow);
  rightGrad.addColorStop(1, wrapSpec.fold);
  ctx.fillStyle = rightGrad;
  ctx.beginPath();
  ctx.moveTo(356, 252);
  ctx.lineTo(198, 326);
  ctx.lineTo(218, 458);
  ctx.quadraticCurveTo(248, 462, 276, 446);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Ribbon & bow
  if (bowStyle === 'twine') {
    ctx.strokeStyle = '#B69362';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(158, 340);
    ctx.quadraticCurveTo(220, 355, 282, 340);
    ctx.stroke();
    ctx.fillStyle = '#997445';
    ctx.beginPath();
    ctx.arc(220, 348, 6, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.fillStyle = ribbonSpec.hex;
    ctx.beginPath();
    ctx.moveTo(154, 334);
    ctx.quadraticCurveTo(220, 352, 286, 334);
    ctx.lineTo(280, 356);
    ctx.quadraticCurveTo(220, 372, 160, 356);
    ctx.closePath();
    ctx.fill();

    // Tails
    const tailY = bowStyle === 'trailing' ? 474 : 424;
    ctx.beginPath();
    ctx.moveTo(213, 354);
    ctx.lineTo(bowStyle === 'trailing' ? 168 : 184, tailY);
    ctx.lineTo(198, tailY - 10);
    ctx.lineTo(220, 358);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = ribbonSpec.darkHex;
    ctx.beginPath();
    ctx.moveTo(227, 354);
    ctx.lineTo(bowStyle === 'trailing' ? 272 : 256, tailY);
    ctx.lineTo(242, tailY - 10);
    ctx.lineTo(220, 358);
    ctx.closePath();
    ctx.fill();

    // Bow loops
    ctx.fillStyle = ribbonSpec.hex;
    ctx.beginPath();
    ctx.ellipse(187, 344, 28, 13, -0.22, 0, Math.PI * 2);
    ctx.ellipse(253, 344, 28, 13, 0.22, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = ribbonSpec.darkHex;
    ctx.beginPath();
    ctx.roundRect(208, 336, 24, 22, 6);
    ctx.fill();
  }

  ctx.restore();
}

export async function downloadRealBouquetPng(options: {
  placements: BouquetPlacement[];
  wrap: BotanicalWrapId;
  ribbon: WaxSealColorId;
  bowStyle: RibbonBowStyleId;
  tissueLiner: boolean;
  title: string;
  note: string;
}): Promise<boolean> {
  try {
    const canvas = document.createElement('canvas');
    canvas.width = 1000;
    canvas.height = 1220;
    const ctx = canvas.getContext('2d');
    if (!ctx) return false;

    const bgGrad = ctx.createRadialGradient(500, 390, 60, 500, 540, 760);
    bgGrad.addColorStop(0, '#1B2030');
    bgGrad.addColorStop(1, '#080A10');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.strokeStyle = 'rgba(212, 176, 106, 0.42)';
    ctx.lineWidth = 2;
    ctx.strokeRect(36, 36, canvas.width - 72, canvas.height - 72);

    ctx.fillStyle = '#D4B06A';
    ctx.font = '600 18px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('HERBOLOGY ATELIER · NEW YEAR 2027', canvas.width / 2, 92);

    await renderBouquetToCanvas(
      ctx,
      148,
      118,
      1.6,
      options.placements,
      options.wrap,
      options.ribbon,
      options.bowStyle,
      options.tissueLiner,
    );

    ctx.fillStyle = '#F4F1EA';
    ctx.font = '600 40px Georgia, serif';
    ctx.fillText(options.title || 'Winter 2027 Bouquet', canvas.width / 2, 996);

    ctx.fillStyle = '#C8C4BA';
    ctx.font = 'italic 23px Georgia, serif';
    ctx.fillText(
      `“${(options.note || 'Bound with candlelight for 2027.').slice(0, 88)}”`,
      canvas.width / 2,
      1052,
    );

    ctx.fillStyle = 'rgba(212, 176, 106, 0.72)';
    ctx.font = '500 15px Georgia, serif';
    ctx.fillText('HARRY POTTER · WIZARDING WORLD HUB', canvas.width / 2, 1138);

    triggerDownload(
      canvas.toDataURL('image/png'),
      `bouquet-2027-${(options.title || 'keepsake').toLowerCase().replace(/[^a-z0-9]+/g, '-')}.png`,
    );
    return true;
  } catch {
    return false;
  }
}

export async function downloadGreetingCardPng(
  card: Pick<
    SavedGreetingCard,
    | 'headline'
    | 'recipient'
    | 'sender'
    | 'message'
    | 'themeId'
    | 'sealColor'
    | 'includeBouquet'
    | 'salutation'
    | 'signoff'
    | 'inkStyle'
  >,
  bouquet?: {
    placements: BouquetPlacement[];
    wrap: BotanicalWrapId;
    ribbon: WaxSealColorId;
    bowStyle: RibbonBowStyleId;
    tissueLiner: boolean;
  },
): Promise<boolean> {
  try {
    const theme = CARD_THEMES.find((t) => t.id === card.themeId) ?? CARD_THEMES[0];
    const seal = WAX_SEALS.find((s) => s.id === card.sealColor) ?? WAX_SEALS[0];
    const inkColor =
      card.inkStyle === 'emerald'
        ? '#1E5434'
        : card.inkStyle === 'house'
          ? theme.accent
          : '#2C1F13';

    const canvas = document.createElement('canvas');
    canvas.width = 1360;
    canvas.height = 980;
    const ctx = canvas.getContext('2d');
    if (!ctx) return false;

    // Draw real cotton parchment background photo
    try {
      const bgImg = await loadImageElement(REAL_BOTANICAL_SOURCES.parchmentBg);
      ctx.drawImage(bgImg, 0, 0, canvas.width, canvas.height);
    } catch {
      ctx.fillStyle = theme.bg;
      ctx.fillRect(0, 0, canvas.width, canvas.height);
    }

    ctx.fillStyle = 'rgba(239, 224, 190, 0.28)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Ornate double-hairline inner frame safely inside parchment margins
    ctx.strokeStyle = theme.border;
    ctx.lineWidth = 2.4;
    ctx.strokeRect(104, 88, canvas.width - 208, canvas.height - 176);
    ctx.lineWidth = 1;
    ctx.strokeRect(118, 102, canvas.width - 236, canvas.height - 204);

    ctx.textAlign = 'center';
    ctx.fillStyle = '#2B1F14';
    ctx.font = '700 22px Georgia, serif';
    ctx.fillText('HOGWARTS SCHOOL OF WITCHCRAFT AND WIZARDRY', canvas.width / 2, 186);

    ctx.font = 'italic 18px Georgia, serif';
    ctx.fillStyle = 'rgba(43, 31, 20, 0.78)';
    ctx.fillText('New Year’s Eve Dispatch · 31 December 2026 · For 2027', canvas.width / 2, 224);

    // Decorative rule
    ctx.strokeStyle = theme.border;
    ctx.beginPath();
    ctx.moveTo(canvas.width / 2 - 140, 250);
    ctx.lineTo(canvas.width / 2 + 140, 250);
    ctx.stroke();

    // Headline
    ctx.fillStyle = inkColor;
    ctx.font = '600 48px Georgia, serif';
    ctx.fillText(card.headline || 'Happy New Year 2027', canvas.width / 2, 326);

    // Salutation + message (left-aligned literary letter format)
    const showBouquet = Boolean(card.includeBouquet && bouquet && bouquet.placements.length > 0);
    const textLeft = 186;
    const textMaxW = showBouquet ? 670 : 980;

    ctx.textAlign = 'left';
    ctx.fillStyle = inkColor;
    ctx.font = '600 26px Georgia, serif';
    ctx.fillText(`${card.salutation || 'Dear'} ${card.recipient || 'Friend'},`, textLeft, 412);

    ctx.fillStyle = '#2B1F14';
    ctx.font = '400 24px Georgia, serif';
    const words = (
      card.message ||
      'We are pleased to inform you that 2027 stands ready before you—bright with candlelight and bold beginnings.'
    ).split(' ');
    const lines: string[] = [];
    let current = '';
    for (const word of words) {
      const test = current ? `${current} ${word}` : word;
      if (ctx.measureText(test).width > textMaxW) {
        lines.push(current);
        current = word;
      } else {
        current = test;
      }
    }
    if (current) lines.push(current);
    lines.slice(0, 7).forEach((line, idx) => {
      ctx.fillText(line, textLeft, 466 + idx * 38);
    });

    if (showBouquet && bouquet) {
      await renderBouquetToCanvas(
        ctx,
        896,
        366,
        0.58,
        bouquet.placements,
        bouquet.wrap,
        bouquet.ribbon,
        bouquet.bowStyle,
        bouquet.tissueLiner,
      );
    }

    // Sign-off & Signature
    ctx.fillStyle = '#2B1F14';
    ctx.font = 'italic 22px Georgia, serif';
    ctx.fillText(card.signoff || 'Yours sincerely,', textLeft, 728);

    ctx.fillStyle = inkColor;
    ctx.font = 'italic 46px "Pinyon Script", Georgia, serif';
    ctx.fillText(card.sender || 'Hogwarts Student', textLeft, 782);

    // Wax seal at lower right
    ctx.fillStyle = seal.hex;
    ctx.shadowColor = 'rgba(0,0,0,0.4)';
    ctx.shadowBlur = 14;
    ctx.beginPath();
    ctx.arc(1078, 742, 46, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.strokeStyle = '#F4E2B6';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(1078, 742, 34, 0, Math.PI * 2);
    ctx.stroke();

    ctx.textAlign = 'center';
    ctx.fillStyle = '#F4E2B6';
    ctx.font = '700 32px Georgia, serif';
    ctx.fillText((card.sender || 'H').slice(0, 1).toUpperCase(), 1078, 754);

    // Motto footer
    ctx.fillStyle = 'rgba(43, 31, 20, 0.72)';
    ctx.font = 'italic 16px Georgia, serif';
    ctx.fillText(theme.houseMotto, canvas.width / 2, 848);

    triggerDownload(
      canvas.toDataURL('image/png'),
      `hogwarts-wish-card-2027-${(card.recipient || 'friend').toLowerCase().replace(/[^a-z0-9]+/g, '-')}.png`,
    );
    return true;
  } catch {
    return false;
  }
}
