import { ASPECT_RATIOS, AspectRatioId, StudioMode } from '../types/studio';

export interface ScenePromptPreset {
  id: string;
  mode: StudioMode;
  title: string;
  prompt: string;
  motif:
    | 'breakfast'
    | 'kitchen'
    | 'studio'
    | 'lantern'
    | 'mosque'
    | 'eid'
    | 'yemen'
    | 'wedding'
    | 'condolence';
}

export const SCENE_PROMPT_PRESETS: ScenePromptPreset[] = [
  {
    id: 'preset-prod-breakfast',
    mode: 'products',
    title: 'طاولة إفطار طازجة',
    prompt: 'طاولة إفطار خشبية مشرقة مع بيض طازج وإضاءة صباحية ناعمة ومساحة فارغة للنص العربي',
    motif: 'breakfast',
  },
  {
    id: 'preset-prod-kitchen',
    mode: 'products',
    title: 'مطبخ عائلي دافئ',
    prompt: 'مطبخ عائلي مشمس دافئ مع سطح خشبي طبيعي وإضاءة ذهبية ناعمة',
    motif: 'kitchen',
  },
  {
    id: 'preset-prod-studio',
    mode: 'products',
    title: 'طاولة استوديو داكنة',
    prompt: 'خلفية استوديو خضراء داكنة مع إضاءة ذهبية محيطية ومساحة علوية نظيفة للعناوين',
    motif: 'studio',
  },
  {
    id: 'preset-fri-lantern',
    mode: 'friday',
    title: 'فوانيس إسلامية ذهبية',
    prompt: 'فوانيس إسلامية ذهبية دافئة مع إضاءة صباحية ناعمة ومساحة مفتوحة للخط العربي والدعاء',
    motif: 'lantern',
  },
  {
    id: 'preset-fri-mosque',
    mode: 'friday',
    title: 'أقواس مسجد وإضاءة هادئة',
    prompt: 'أقواس مسجد هادئة مطلة على ضوء الصباح الساكن بظلال ذهبية وخضراء مريحة للعين',
    motif: 'mosque',
  },
  {
    id: 'preset-yemen-patriotic',
    mode: 'yemen_national',
    title: 'خلفية وطنية يمنية وقورة',
    prompt: 'تكوين وطني بألوان العلم اليمني الأحمر والأبيض والأسود مع لمسات ذهبية راقية',
    motif: 'yemen',
  },
  {
    id: 'preset-eid-festive',
    mode: 'eids',
    title: 'احتفالات عيد مبارك',
    prompt: 'خلفية عيد احتفالية باللون الأخضر الزمردي وهلال ذهبي وزخارف مضيئة',
    motif: 'eid',
  },
  {
    id: 'preset-wedding-floral',
    mode: 'weddings',
    title: 'إطار زفاف ذهبي وزهور',
    prompt: 'خلفية دعوة زفاف عاجية ناعمة مع إطار ذهبي فاخر وزخارف نباتية رقيقة',
    motif: 'wedding',
  },
  {
    id: 'preset-condolence-somber',
    mode: 'condolences',
    title: 'خلفية تعزية ومواساة وقورة',
    prompt: 'تصميم هادئ وقور باللون الرمادي الداكن والزيتوني مع خط ذهبي مطفأ بدون زخارف صاخبة',
    motif: 'condolence',
  },
];

function inferMotifFromPrompt(
  promptText: string,
  mode: StudioMode
): ScenePromptPreset['motif'] {
  const q = promptText.toLowerCase();
  if (q.includes('بيض') || q.includes('فطور') || q.includes('breakfast') || q.includes('egg')) {
    return 'breakfast';
  }
  if (q.includes('مطبخ') || q.includes('kitchen') || q.includes('دافئ')) {
    return 'kitchen';
  }
  if (q.includes('فانوس') || q.includes('رجب') || q.includes('lantern')) {
    return 'lantern';
  }
  if (q.includes('مسجد') || q.includes('mosque') || q.includes('جمعة')) {
    return 'mosque';
  }
  if (q.includes('يمن') || q.includes('سبتمبر') || q.includes('أكتوبر') || q.includes('نوفمبر') || q.includes('مايو') || q.includes('وطن')) {
    return 'yemen';
  }
  if (q.includes('زفاف') || q.includes('عرس') || q.includes('فرح') || q.includes('wedding')) {
    return 'wedding';
  }
  if (q.includes('عزاء') || q.includes('تعزية') || q.includes('مواساة') || q.includes('condolence')) {
    return 'condolence';
  }
  if (q.includes('عيد') || q.includes('هلال') || q.includes('eid')) {
    return 'eid';
  }

  switch (mode) {
    case 'friday':
      return 'lantern';
    case 'yemen_national':
      return 'yemen';
    case 'eids':
      return 'eid';
    case 'weddings':
      return 'wedding';
    case 'condolences':
      return 'condolence';
    default:
      return 'studio';
  }
}

export function generateProceduralSceneImage(params: {
  prompt: string;
  mode: StudioMode;
  aspectRatio: AspectRatioId;
  explicitMotif?: ScenePromptPreset['motif'];
}): { dataUrl: string; isDarkBackground: boolean } {
  const { prompt, mode, aspectRatio, explicitMotif } = params;
  const spec = ASPECT_RATIOS[aspectRatio];
  const width = spec.width;
  const height = spec.height;
  const motif = explicitMotif || inferMotifFromPrompt(prompt, mode);

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    return { dataUrl: '', isDarkBackground: false };
  }

  let isDarkBackground = false;

  if (motif === 'studio') {
    isDarkBackground = true;
    const bg = ctx.createRadialGradient(width * 0.5, height * 0.45, 60, width * 0.5, height * 0.45, width * 0.85);
    bg.addColorStop(0, '#22643B');
    bg.addColorStop(0.55, '#0F2A1A');
    bg.addColorStop(1, '#07120C');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, width, height);

    const glow = ctx.createRadialGradient(width * 0.2, height * 0.18, 20, width * 0.2, height * 0.18, 460);
    glow.addColorStop(0, 'rgba(245, 184, 0, 0.36)');
    glow.addColorStop(1, 'rgba(245, 184, 0, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, width, height);

    const tableGrad = ctx.createLinearGradient(0, height * 0.72, 0, height);
    tableGrad.addColorStop(0, '#181F1B');
    tableGrad.addColorStop(1, '#090D0B');
    ctx.fillStyle = tableGrad;
    ctx.fillRect(0, height * 0.72, width, height * 0.28);
  } else if (motif === 'breakfast') {
    const bg = ctx.createLinearGradient(0, 0, 0, height);
    bg.addColorStop(0, '#FCFBF8');
    bg.addColorStop(0.6, '#F2ECE0');
    bg.addColorStop(1, '#E6DCCB');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, width, height);

    ctx.strokeStyle = 'rgba(170, 152, 125, 0.22)';
    ctx.lineWidth = 2;
    for (let y = 90; y < height; y += 115) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(width, y);
      ctx.stroke();
    }
  } else if (motif === 'kitchen') {
    const bg = ctx.createLinearGradient(0, 0, width, height);
    bg.addColorStop(0, '#FFFDF7');
    bg.addColorStop(0.52, '#F7EBD6');
    bg.addColorStop(1, '#E8CEAA');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, width, height);

    const wood = ctx.createLinearGradient(0, height * 0.69, 0, height);
    wood.addColorStop(0, '#C8925A');
    wood.addColorStop(0.5, '#9F6B3B');
    wood.addColorStop(1, '#734720');
    ctx.fillStyle = wood;
    ctx.fillRect(0, height * 0.69, width, height * 0.31);
  } else if (motif === 'lantern') {
    const bg = ctx.createLinearGradient(0, 0, width, height);
    bg.addColorStop(0, '#FDF6E4');
    bg.addColorStop(0.5, '#F3DFBA');
    bg.addColorStop(1, '#DFBE86');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, width, height);

    ctx.fillStyle = 'rgba(182, 134, 62, 0.14)';
    ctx.beginPath();
    ctx.arc(width * 0.5, height * 0.42, width * 0.42, Math.PI, 0, false);
    ctx.lineTo(width * 0.92, height);
    ctx.lineTo(width * 0.08, height);
    ctx.closePath();
    ctx.fill();

    const lanternGlow = ctx.createRadialGradient(width * 0.22, height * 0.24, 10, width * 0.22, height * 0.24, 260);
    lanternGlow.addColorStop(0, 'rgba(245, 184, 0, 0.7)');
    lanternGlow.addColorStop(1, 'rgba(245, 184, 0, 0)');
    ctx.fillStyle = lanternGlow;
    ctx.fillRect(0, 0, width, height);
  } else if (motif === 'mosque') {
    const bg = ctx.createLinearGradient(0, 0, 0, height);
    bg.addColorStop(0, '#CBE7F8');
    bg.addColorStop(0.58, '#EBF5FA');
    bg.addColorStop(1, '#E6EBDF');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, width, height);

    ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
    ctx.beginPath();
    ctx.arc(width * 0.5, height * 0.68, width * 0.22, Math.PI, 0, false);
    ctx.fill();
  } else if (motif === 'yemen') {
    const bg = ctx.createLinearGradient(0, 0, 0, height);
    bg.addColorStop(0, '#FFFFFF');
    bg.addColorStop(0.65, '#F9F8F5');
    bg.addColorStop(1, '#EFECE4');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, width, height);

    // Top Red Wave (Yemen Flag Red)
    ctx.fillStyle = '#CE1126';
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(width, 0);
    ctx.lineTo(width, height * 0.13);
    ctx.quadraticCurveTo(width * 0.5, height * 0.06, 0, height * 0.12);
    ctx.closePath();
    ctx.fill();

    // Gold Accent Trim
    ctx.strokeStyle = '#D4A017';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(0, height * 0.125);
    ctx.quadraticCurveTo(width * 0.5, height * 0.065, width, height * 0.135);
    ctx.stroke();

    // Bottom Black Wave (Yemen Flag Black)
    ctx.fillStyle = '#181A19';
    ctx.beginPath();
    ctx.moveTo(0, height * 0.89);
    ctx.quadraticCurveTo(width * 0.5, height * 0.83, width, height * 0.88);
    ctx.lineTo(width, height);
    ctx.lineTo(0, height);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = '#D4A017';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(0, height * 0.885);
    ctx.quadraticCurveTo(width * 0.5, height * 0.825, width, height * 0.875);
    ctx.stroke();
  } else if (motif === 'wedding') {
    const bg = ctx.createRadialGradient(width * 0.5, height * 0.45, 50, width * 0.5, height * 0.45, width * 0.85);
    bg.addColorStop(0, '#FFFDF9');
    bg.addColorStop(0.6, '#FAF1E2');
    bg.addColorStop(1, '#EFE0C6');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, width, height);

    // Double gold invitation frame
    ctx.strokeStyle = '#C99B3B';
    ctx.lineWidth = 4;
    ctx.strokeRect(42, 42, width - 84, height - 84);
    ctx.strokeStyle = 'rgba(201, 155, 59, 0.45)';
    ctx.lineWidth = 2;
    ctx.strokeRect(58, 58, width - 116, height - 116);
  } else if (motif === 'condolence') {
    isDarkBackground = true;
    const bg = ctx.createRadialGradient(width * 0.5, height * 0.45, 40, width * 0.5, height * 0.45, width * 0.9);
    bg.addColorStop(0, '#27302C');
    bg.addColorStop(0.65, '#19201D');
    bg.addColorStop(1, '#0F1412');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, width, height);

    // Minimalist muted gold hairline frame
    ctx.strokeStyle = 'rgba(196, 169, 98, 0.38)';
    ctx.lineWidth = 2.5;
    ctx.strokeRect(48, 48, width - 96, height - 96);
  } else {
    // eid
    isDarkBackground = true;
    const bg = ctx.createLinearGradient(0, 0, width, height);
    bg.addColorStop(0, '#0C321C');
    bg.addColorStop(0.5, '#195E33');
    bg.addColorStop(1, '#092313');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, width, height);

    ctx.strokeStyle = 'rgba(245, 184, 0, 0.45)';
    ctx.lineWidth = 4;
    ctx.strokeRect(36, 36, width - 72, height - 72);
  }

  return {
    dataUrl: canvas.toDataURL('image/png'),
    isDarkBackground,
  };
}
