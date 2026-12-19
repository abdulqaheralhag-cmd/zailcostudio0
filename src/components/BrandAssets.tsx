import React from 'react';
import {
  DEFAULT_PACKAGING_COLORS,
  DEFAULT_PACKAGING_COPY,
  DEFAULT_PRODUCT_EMBLEM,
  ProductEmblemConfig,
  ProductPackagingColors,
  ProductPackagingCopy,
  ProductPresetId,
  ScenePresetId,
  StudioMode,
} from '../types/studio';
import zailaiChickenKitchenImg from '../assets/images/zailai_chicken_kitchen_1797446228214.jpg';
import fridayMosqueGoldenImg from '../assets/images/friday_mosque_golden_1797553030200.jpg';
import fridayQuranTasbihImg from '../assets/images/friday_quran_tasbih_1797553031928.jpg';
import fridayMosqueInteriorImg from '../assets/images/friday_mosque_interior_1797553031772.jpg';
import landmarkOldSanaaImg from '../assets/images/landmark_old_sanaa_1797553031458.jpg';
import landmarkDarAlhajarImg from '../assets/images/landmark_dar_alhajar_1797553032768.jpg';
import landmarkShibamImg from '../assets/images/landmark_shibam_ancient_1797553032916.jpg';

export interface PhotoSceneCatalogEntry {
  id: ScenePresetId;
  title: string;
  subtitle: string;
  categoryTag: string;
  modes: StudioMode[];
  imageUrl: string;
  isDarkScene: boolean;
  recommendedHeadlineColor: string;
  recommendedSubColor: string;
  recommendedBodyColor: string;
  recommendedScrimColor: string;
  recommendedTopScrim: number;
  recommendedBottomScrim: number;
}

export const PHOTO_SCENE_CATALOG: PhotoSceneCatalogEntry[] = [
  {
    id: 'photo-friday-mosque-golden',
    title: 'مئذنة المسجد الذهبية',
    subtitle: 'لقطة مسجد مشرقة بمساحة حرة للخط العربي',
    categoryTag: 'مساجد • جمعة',
    modes: ['friday', 'eids'],
    imageUrl: fridayMosqueGoldenImg,
    isDarkScene: false,
    recommendedHeadlineColor: '#1B7F3A',
    recommendedSubColor: '#1E3A28',
    recommendedBodyColor: '#1E2421',
    recommendedScrimColor: '#0A2914',
    recommendedTopScrim: 0,
    recommendedBottomScrim: 42,
  },
  {
    id: 'photo-friday-quran-tasbih',
    title: 'المصحف الشريف والمسبحة',
    subtitle: 'مصحف مفتوح ومسبحة زمردية في ضوء دافئ',
    categoryTag: 'مصحف ومسبحة • جمعة',
    modes: ['friday', 'eids', 'condolences'],
    imageUrl: fridayQuranTasbihImg,
    isDarkScene: true,
    recommendedHeadlineColor: '#F7D259',
    recommendedSubColor: '#FFFFFF',
    recommendedBodyColor: '#F3F7F4',
    recommendedScrimColor: '#0D2215',
    recommendedTopScrim: 38,
    recommendedBottomScrim: 54,
  },
  {
    id: 'photo-friday-mosque-interior',
    title: 'أروقة المسجد والسكينة',
    subtitle: 'أقواس رخامية وفانوس نحاسي مضاء',
    categoryTag: 'مساجد • روحانيات',
    modes: ['friday', 'eids'],
    imageUrl: fridayMosqueInteriorImg,
    isDarkScene: false,
    recommendedHeadlineColor: '#156A31',
    recommendedSubColor: '#1E2421',
    recommendedBodyColor: '#1E2421',
    recommendedScrimColor: '#0B2413',
    recommendedTopScrim: 0,
    recommendedBottomScrim: 40,
  },
  {
    id: 'photo-landmark-old-sanaa',
    title: 'صنعاء القديمة التاريخية',
    subtitle: 'معلم معماري يمني أصيل في ضوء الغروب',
    categoryTag: 'معالم تاريخية • اليمن',
    modes: ['yemen_national', 'friday', 'eids'],
    imageUrl: landmarkOldSanaaImg,
    isDarkScene: true,
    recommendedHeadlineColor: '#FFFFFF',
    recommendedSubColor: '#F5C438',
    recommendedBodyColor: '#F8FAF8',
    recommendedScrimColor: '#161C18',
    recommendedTopScrim: 34,
    recommendedBottomScrim: 56,
  },
  {
    id: 'photo-landmark-dar-alhajar',
    title: 'دار الحجر — وادي ظهر',
    subtitle: 'القصر الصخري اليمني الشهير بإضاءة ذهبية',
    categoryTag: 'معالم تاريخية • تراث',
    modes: ['yemen_national', 'eids'],
    imageUrl: landmarkDarAlhajarImg,
    isDarkScene: true,
    recommendedHeadlineColor: '#FFFFFF',
    recommendedSubColor: '#F5C438',
    recommendedBodyColor: '#F5F7F5',
    recommendedScrimColor: '#181E1A',
    recommendedTopScrim: 36,
    recommendedBottomScrim: 52,
  },
  {
    id: 'photo-landmark-shibam',
    title: 'شبام حضرموت التاريخية',
    subtitle: 'ناطحات السحاب الطينية والنخيل اليمني',
    categoryTag: 'معالم تاريخية • حضرموت',
    modes: ['yemen_national', 'eids'],
    imageUrl: landmarkShibamImg,
    isDarkScene: true,
    recommendedHeadlineColor: '#FFFFFF',
    recommendedSubColor: '#F5C438',
    recommendedBodyColor: '#F6F8F6',
    recommendedScrimColor: '#1A1E1A',
    recommendedTopScrim: 34,
    recommendedBottomScrim: 52,
  },
];

export const ZailaiLogoCrest: React.FC<{ size?: number; className?: string }> = ({ size = 260, className = '' }) => {
  const uid = React.useId().replace(/:/g, '');
  const sunGradId = `crestSun_${uid}`;
  const eggGradId = `crestEgg_${uid}`;
  const innerClipId = `crestClip_${uid}`;

  return (
    <svg width={size} height={size} viewBox="0 0 400 400" fill="none" xmlns="http://www.w3.org/2000/svg" className={className}>
      <defs>
        <radialGradient id={sunGradId} cx="50%" cy="55%" r="52%">
          <stop offset="0%" stopColor="#FFE44D" />
          <stop offset="65%" stopColor="#F7C21B" />
          <stop offset="100%" stopColor="#F2B200" />
        </radialGradient>
        <radialGradient id={eggGradId} cx="45%" cy="35%" r="65%">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="72%" stopColor="#F6F7F5" />
          <stop offset="100%" stopColor="#D9DFDB" />
        </radialGradient>
        <clipPath id={innerClipId}>
          <circle cx="206" cy="204" r="134" />
        </clipPath>
      </defs>

      <circle cx="206" cy="204" r="134" fill="#FFFFFF" />

      <g clipPath={`url(#${innerClipId})`}>
        <circle cx="206" cy="204" r="134" fill="#FFFFFF" />
        <g fill={`url(#${sunGradId})`}>
          <path d="M 206,204 L 62,144 L 74,114 Z" />
          <path d="M 206,204 L 84,96 L 106,74 Z" />
          <path d="M 206,204 L 122,64 L 150,52 Z" />
          <path d="M 206,204 L 170,48 L 198,46 Z" />
          <path d="M 206,204 L 220,48 L 248,54 Z" />
          <path d="M 206,204 L 266,64 L 292,80 Z" />
          <path d="M 206,204 L 306,96 L 326,120 Z" />
          <path d="M 206,204 L 334,138 L 344,166 Z" />
          <path d="M 206,204 L 346,184 L 346,214 Z" />
          <path d="M 206,204 L 342,232 L 330,260 Z" />
          <path d="M 206,204 L 62,190 L 66,162 Z" />
          <path d="M 206,204 L 72,240 L 64,212 Z" />
          <path d="M 206,204 L 92,286 L 78,260 Z" />
        </g>

        <path
          d="M 102,324
             C 92,235 125,134 198,96
             C 226,82 256,92 268,112
             L 296,122
             L 270,136
             C 242,152 240,185 260,224
             C 272,248 282,276 284,316
             L 102,324 Z"
          fill="#FFFFFF"
        />
        <path
          d="M 103,320 C 95,232 128,132 200,96 C 228,83 254,94 266,113 L 296,123 L 268,136"
          fill="none"
          stroke="#111111"
          strokeWidth="6.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M 252,150 C 234,166 238,200 264,236 C 277,255 284,282 286,312"
          fill="none"
          stroke="#111111"
          strokeWidth="6.5"
          strokeLinecap="round"
        />

        <path
          d="M 196,97 C 188,76 202,64 216,74 C 218,54 240,52 246,70 C 262,64 274,78 262,96 C 244,88 214,88 196,97 Z"
          fill="#E1251B"
        />
        <path
          d="M 254,136 C 266,138 272,152 263,164 C 254,173 243,166 244,152 C 244,144 249,138 254,136 Z"
          fill="#E1251B"
        />
        <ellipse cx="242" cy="112" rx="6" ry="5" fill="#111111" />
        <circle cx="244" cy="110.5" r="2" fill="#FFFFFF" />

        <rect x="195" y="138" width="8" height="36" fill="#0B7A34" />
        <rect x="191" y="174" width="16" height="28" fill="#0B7A34" />
        <rect x="187" y="202" width="24" height="22" fill="#0B7A34" />
        <rect x="182" y="224" width="34" height="12" fill="#0B7A34" />
        <path
          d="M 199,112 C 206,120 211,126 206,135 C 202,138 196,138 192,135 C 187,126 192,120 199,112 Z"
          fill="#E1251B"
        />
        <path d="M 199,120 C 202,125 203,130 199,134 C 195,130 196,125 199,120 Z" fill="#FFFFFF" />

        <ellipse
          cx="199"
          cy="276"
          rx="52"
          ry="43"
          fill={`url(#${eggGradId})`}
          stroke="#E4E9E5"
          strokeWidth="1.5"
        />
        <text
          x="199"
          y="286"
          textAnchor="middle"
          fill="#111111"
          fontFamily="Georgia, 'Times New Roman', serif"
          fontSize="29"
          fontWeight="900"
          letterSpacing="0.5"
        >
          ZAILCO
        </text>
      </g>

      <circle cx="206" cy="204" r="134" fill="none" stroke="#111111" strokeWidth="4" />
    </svg>
  );
};

export const ZailaiLogoMark: React.FC<{ size?: number; className?: string }> = ({
  size = 86,
  className = '',
}) => {
  const uid = React.useId().replace(/:/g, '');
  const leftArcId = `zailcoLeftArc_${uid}`;
  const rightArcId = `zailcoRightArc_${uid}`;

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 400 400"
      preserveAspectRatio="xMidYMid meet"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-label="الشعار الرسمي لشركة الزيلعي للصناعات الزراعية المتنوعة"
    >
      <defs>
        <path id={leftArcId} d="M 152,354 A 164,164 0 0 1 152,46" />
        <path id={rightArcId} d="M 176,34 A 170,170 0 0 1 365,204" />
      </defs>

      <circle cx="206" cy="204" r="168" fill="#FFFFFF" />

      <path
        d="M 152,366
           L 141,372 A 184,184 0 0 1 104,356 L 109,344
           A 166,166 0 0 1 82,324 L 71,331
           A 184,184 0 0 1 46,300 L 56,291
           A 166,166 0 0 1 40,260 L 27,262
           A 184,184 0 0 1 20,224 L 33,221
           A 166,166 0 0 1 33,187 L 20,184
           A 184,184 0 0 1 27,146 L 40,148
           A 166,166 0 0 1 56,117 L 46,108
           A 184,184 0 0 1 71,77 L 82,84
           A 166,166 0 0 1 109,64 L 104,52
           A 184,184 0 0 1 141,36 L 152,42
           L 152,70 A 136,136 0 0 0 152,338 Z"
        fill="#FFFFFF"
        stroke="#111111"
        strokeWidth="4"
        strokeLinejoin="round"
      />

      <text
        fill="#111111"
        fontFamily="Georgia, 'Times New Roman', serif"
        fontSize="15.5"
        fontWeight="700"
        letterSpacing="0.4"
      >
        <textPath href={`#${leftArcId}`} startOffset="50%" textAnchor="middle">
          AlZailai for Diversified Agricultural Industries Ltd.Co.
        </textPath>
      </text>

      <text
        fill="#111111"
        fontFamily="'Amiri', 'Cairo', sans-serif"
        fontSize="18.5"
        fontWeight="700"
      >
        <textPath href={`#${rightArcId}`} startOffset="52%" textAnchor="middle">
          شركة الزيلعي للصناعات الزراعية المتنوعة المحدودة
        </textPath>
      </text>

      <g transform="translate(0, 0)">
        <ZailaiLogoCrest size={400} />
      </g>

      <g fill="#0B7A34">
        <path
          d="M 155,346 C 245,374 345,322 362,216 C 365,196 364,174 358,154"
          fill="none"
          stroke="#0B7A34"
          strokeWidth="4.5"
          strokeLinecap="round"
        />
        <ellipse cx="174" cy="356" rx="13" ry="5.5" transform="rotate(14 174 356)" />
        <ellipse cx="204" cy="362" rx="14" ry="5.5" transform="rotate(5 204 362)" />
        <ellipse cx="235" cy="360" rx="14" ry="5.5" transform="rotate(-6 235 360)" />
        <ellipse cx="266" cy="352" rx="14" ry="5.5" transform="rotate(-18 266 352)" />
        <ellipse cx="295" cy="336" rx="14" ry="5.5" transform="rotate(-30 295 336)" />
        <ellipse cx="320" cy="314" rx="14" ry="5.5" transform="rotate(-44 320 314)" />
        <ellipse cx="340" cy="288" rx="14" ry="5.5" transform="rotate(-56 340 288)" />
        <ellipse cx="354" cy="258" rx="14" ry="5.5" transform="rotate(-68 354 258)" />
        <ellipse cx="362" cy="226" rx="14" ry="5.5" transform="rotate(-80 362 226)" />
        <ellipse cx="364" cy="194" rx="14" ry="5.5" transform="rotate(-92 364 194)" />
        <ellipse cx="360" cy="162" rx="13" ry="5" transform="rotate(-104 360 162)" />

        <ellipse cx="186" cy="342" rx="11" ry="4.5" transform="rotate(-16 186 342)" />
        <ellipse cx="216" cy="346" rx="12" ry="4.8" transform="rotate(-24 216 346)" />
        <ellipse cx="246" cy="342" rx="12" ry="4.8" transform="rotate(-34 246 342)" />
        <ellipse cx="274" cy="332" rx="12" ry="4.8" transform="rotate(-46 274 332)" />
        <ellipse cx="300" cy="316" rx="12" ry="4.8" transform="rotate(-58 300 316)" />
        <ellipse cx="320" cy="294" rx="12" ry="4.8" transform="rotate(-70 320 294)" />
        <ellipse cx="336" cy="268" rx="12" ry="4.8" transform="rotate(-82 336 268)" />
        <ellipse cx="346" cy="238" rx="12" ry="4.8" transform="rotate(-94 346 238)" />
        <ellipse cx="349" cy="208" rx="12" ry="4.8" transform="rotate(-106 349 208)" />
        <ellipse cx="346" cy="178" rx="11" ry="4.5" transform="rotate(-118 346 178)" />
      </g>
    </svg>
  );
};

export const ProductEmblemGraphic: React.FC<{
  emblem?: ProductEmblemConfig;
  customCompanyLogoUrl?: string | null;
  cx?: number;
  cy?: number;
  uid?: string;
}> = ({ emblem, customCompanyLogoUrl, cx = 210, cy = 180, uid = 'emb' }) => {
  const cfg = { ...DEFAULT_PRODUCT_EMBLEM, ...emblem };
  if (!cfg.visible || cfg.preset === 'none') return null;

  const primary = cfg.primaryColor || '#D62323';
  const secondary = cfg.secondaryColor || '#1B7F3A';
  const tintFilterId = `emblemTint_${uid}`;
  const hueFilterId = `emblemHue_${uid}`;
  const clipCircleId = `emblemClip_${uid}`;

  const transform = `translate(${cx + cfg.x}, ${cy + cfg.y}) rotate(${cfg.rotation}) scale(${cfg.scale}) translate(${-cx}, ${-cy})`;
  const opacity = Math.max(0.05, Math.min(1, (cfg.opacity ?? 100) / 100));

  return (
    <g transform={transform} opacity={opacity}>
      <defs>
        {cfg.tintCustomImage && (
          <filter id={tintFilterId} colorInterpolationFilters="sRGB">
            <feColorMatrix
              type="matrix"
              values="0.299 0.587 0.114 0 0  0.299 0.587 0.114 0 0  0.299 0.587 0.114 0 0  0 0 0 1 0"
              result="gray"
            />
            <feFlood floodColor={primary} floodOpacity="0.88" result="tint" />
            <feComposite in="tint" in2="gray" operator="in" result="colored" />
            <feBlend in="colored" in2="SourceGraphic" mode="multiply" />
          </filter>
        )}
        {(cfg.hueRotate ?? 0) !== 0 && !cfg.tintCustomImage && (
          <filter id={hueFilterId}>
            <feColorMatrix type="hueRotate" values={String(cfg.hueRotate ?? 0)} />
          </filter>
        )}
        <clipPath id={clipCircleId}>
          <circle cx={cx} cy={cy} r="60" />
        </clipPath>
      </defs>

      {cfg.preset === 'chicken-default' && (
        <g>
          {/* Red Rooster Silhouette matching official Al-Zailai mark: sharp left beak, 4-lobe scalloped comb, open white C-arch neck, smooth diagonal tail slope */}
          <path
            d={`M ${cx - 58} ${cy - 14}
                C ${cx - 53} ${cy - 22}, ${cx - 45} ${cy - 27}, ${cx - 39} ${cy - 29}
                C ${cx - 41} ${cy - 39}, ${cx - 32} ${cy - 46}, ${cx - 24} ${cy - 42}
                C ${cx - 23} ${cy - 53}, ${cx - 11} ${cy - 57}, ${cx - 5} ${cy - 48}
                C ${cx - 1} ${cy - 64}, ${cx + 15} ${cy - 66}, ${cx + 18} ${cy - 49}
                C ${cx + 28} ${cy - 53}, ${cx + 36} ${cy - 43}, ${cx + 28} ${cy - 34}
                C ${cx + 36} ${cy - 19}, ${cx + 46} ${cy - 2}, ${cx + 54} ${cy + 13}
                C ${cx + 40} ${cy - 4}, ${cx + 23} ${cy - 27}, ${cx + 2} ${cy - 35}
                C ${cx - 12} ${cy - 39}, ${cx - 21} ${cy - 27}, ${cx - 19} ${cy - 11}
                C ${cx - 17} ${cy + 4}, ${cx - 27} ${cy + 16}, ${cx - 46} ${cy + 13}
                C ${cx - 33} ${cy + 10}, ${cx - 25} ${cy - 6}, ${cx - 37} ${cy - 16}
                C ${cx - 45} ${cy - 18}, ${cx - 52} ${cy - 16}, ${cx - 58} ${cy - 14} Z`}
            fill={primary}
          />
          {/* Three curved parallel green swooshes beneath the rooster */}
          <path
            d={`M ${cx - 55} ${cy + 27}
                C ${cx - 16} ${cy + 3}, ${cx + 28} ${cy + 3}, ${cx + 68} ${cy + 18}
                C ${cx + 26} ${cy + 10}, ${cx - 16} ${cy + 13}, ${cx - 55} ${cy + 27} Z`}
            fill={secondary}
          />
          <path
            d={`M ${cx - 56} ${cy + 38}
                C ${cx - 18} ${cy + 14}, ${cx + 18} ${cy + 14}, ${cx + 46} ${cy + 25}
                C ${cx + 16} ${cy + 20}, ${cx - 18} ${cy + 23}, ${cx - 56} ${cy + 38} Z`}
            fill={secondary}
          />
          <path
            d={`M ${cx - 47} ${cy + 48}
                C ${cx - 18} ${cy + 27}, ${cx + 10} ${cy + 27}, ${cx + 30} ${cy + 35}
                C ${cx + 9} ${cy + 32}, ${cx - 16} ${cy + 35}, ${cx - 47} ${cy + 48} Z`}
            fill={secondary}
          />
        </g>
      )}

      {cfg.preset === 'chicken-classic' && (
        <g>
          <path
            d={`M ${cx - 38} ${cy + 12} C ${cx - 48} ${cy - 8}, ${cx - 43} ${cy - 38}, ${cx - 22} ${cy - 52} C ${cx - 16} ${cy - 62}, ${cx - 4} ${cy - 68}, ${cx + 7} ${cy - 64} C ${cx + 3} ${cy - 58}, ${cx + 5} ${cy - 53}, ${cx + 13} ${cy - 53} C ${cx + 21} ${cy - 53}, ${cx + 26} ${cy - 59}, ${cx + 23} ${cy - 66} C ${cx + 36} ${cy - 60}, ${cx + 38} ${cy - 45}, ${cx + 30} ${cy - 35} C ${cx + 41} ${cy - 31}, ${cx + 46} ${cy - 22}, ${cx + 38} ${cy - 13} C ${cx + 29} ${cy - 16}, ${cx + 21} ${cy - 17}, ${cx + 11} ${cy - 14} C ${cx + 3} ${cy - 11}, ${cx - 4} ${cy - 3}, ${cx - 3} ${cy + 8} C ${cx - 1} ${cy + 18}, ${cx + 10} ${cy + 28}, ${cx + 27} ${cy + 33} C ${cx + 2} ${cy + 38}, ${cx - 26} ${cy + 30}, ${cx - 38} ${cy + 12} Z`}
            fill={primary}
          />
          <circle cx={cx + 12} cy={cy - 38} r="4" fill="#FFFFFF" />
          <path
            d={`M ${cx - 62} ${cy + 44} C ${cx - 25} ${cy + 21}, ${cx + 26} ${cy + 18}, ${cx + 64} ${cy + 32} C ${cx + 32} ${cy + 31}, ${cx - 14} ${cy + 40}, ${cx - 52} ${cy + 58} L ${cx - 62} ${cy + 44} Z`}
            fill={secondary}
          />
          <path
            d={`M ${cx - 46} ${cy + 62} C ${cx - 15} ${cy + 44}, ${cx + 26} ${cy + 41}, ${cx + 58} ${cy + 50} C ${cx + 28} ${cy + 51}, ${cx - 8} ${cy + 60}, ${cx - 36} ${cy + 74} L ${cx - 46} ${cy + 62} Z`}
            fill={secondary}
            fillOpacity="0.82"
          />
        </g>
      )}

      {cfg.preset === 'egg-crest' && (
        <g>
          <path
            d={`M ${cx - 54} ${cy + 34} C ${cx - 64} ${cy + 4}, ${cx - 48} ${cy - 34}, ${cx - 22} ${cy - 44} C ${cx - 28} ${cy - 14}, ${cx - 22} ${cy + 16}, ${cx - 4} ${cy + 38} Z`}
            fill={secondary}
          />
          <path
            d={`M ${cx + 54} ${cy + 34} C ${cx + 64} ${cy + 4}, ${cx + 48} ${cy - 34}, ${cx + 22} ${cy - 44} C ${cx + 28} ${cy - 14}, ${cx + 22} ${cy + 16}, ${cx + 4} ${cy + 38} Z`}
            fill={secondary}
            fillOpacity="0.85"
          />
          <ellipse cx={cx} cy={cy - 6} rx="38" ry="48" fill="#FFFDF8" stroke={primary} strokeWidth="5" />
          <ellipse cx={cx - 11} cy={cy - 22} rx="10" ry="16" transform={`rotate(-18 ${cx - 11} ${cy - 22})`} fill={primary} fillOpacity="0.16" />
          <path
            d={`M ${cx - 50} ${cy + 52} Q ${cx} ${cy + 28} ${cx + 50} ${cy + 52}`}
            stroke={primary}
            strokeWidth="6"
            strokeLinecap="round"
            fill="none"
          />
        </g>
      )}

      {cfg.preset === 'company-crest' && (
        <g>
          <circle cx={cx} cy={cy} r="62" fill="#FFFFFF" stroke={secondary} strokeWidth="3.5" />
          {customCompanyLogoUrl ? (
            <image
              href={customCompanyLogoUrl}
              x={cx - 58}
              y={cy - 58}
              width="116"
              height="116"
              preserveAspectRatio="xMidYMid slice"
              clipPath={`url(#${clipCircleId})`}
            />
          ) : (
            <image
              href="/assets/zailco-official-logo.svg"
              x={cx - 58}
              y={cy - 58}
              width="116"
              height="116"
              preserveAspectRatio="xMidYMid meet"
              clipPath={`url(#${clipCircleId})`}
            />
          )}
        </g>
      )}

      {cfg.preset === 'custom' && cfg.customUrl && (
        <image
          href={cfg.customUrl}
          x={cx - 65}
          y={cy - 65}
          width="130"
          height="130"
          preserveAspectRatio="xMidYMid meet"
          filter={
            cfg.tintCustomImage
              ? `url(#${tintFilterId})`
              : (cfg.hueRotate ?? 0) !== 0
                ? `url(#${hueFilterId})`
                : undefined
          }
        />
      )}
    </g>
  );
};

export const ProductEmblemOverlaySvg: React.FC<{
  emblem?: ProductEmblemConfig;
  customCompanyLogoUrl?: string | null;
  className?: string;
}> = ({ emblem, customCompanyLogoUrl, className = '' }) => {
  const uid = React.useId().replace(/:/g, '');
  return (
    <svg
      viewBox="0 0 240 240"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
    >
      <ProductEmblemGraphic
        emblem={emblem}
        customCompanyLogoUrl={customCompanyLogoUrl}
        cx={120}
        cy={120}
        uid={`ov_${uid}`}
      />
    </svg>
  );
};

export const ZailaiChickenBagSvg: React.FC<{
  className?: string;
  packagingCopy?: ProductPackagingCopy;
  emblem?: ProductEmblemConfig;
  packagingColors?: ProductPackagingColors;
  customCompanyLogoUrl?: string | null;
  fallbackWeight?: string;
}> = ({
  className = '',
  packagingCopy,
  emblem,
  packagingColors,
  customCompanyLogoUrl,
  fallbackWeight,
}) => {
  const uid = React.useId().replace(/:/g, '');
  const bodyGradId = `bagBodyGrad_${uid}`;
  const sideShadeId = `bagSideShade_${uid}`;
  const highlightId = `bagHighlight_${uid}`;
  const topSheenId = `bagTopSheen_${uid}`;
  const bagShadowId = `bagShadow_${uid}`;
  const bagClipId = `bagBodyClip_${uid}`;

  const colors = { ...DEFAULT_PACKAGING_COLORS, ...packagingColors };

  const brandTitle =
    packagingCopy?.enabled && packagingCopy.brandTitle?.trim()
      ? packagingCopy.brandTitle
      : 'الزيلعي';
  const englishTitle =
    packagingCopy?.enabled && packagingCopy.englishTitle?.trim()
      ? packagingCopy.englishTitle
      : 'Zailai';
  const badgePrimary =
    packagingCopy?.enabled && packagingCopy.badgePrimary?.trim()
      ? packagingCopy.badgePrimary
      : 'بلدي 100%';
  const rawProductType =
    packagingCopy?.enabled && packagingCopy.productType?.trim()
      ? packagingCopy.productType
      : 'دجاج مجمّد · Frozen Chicken';
  const productTypeParts = rawProductType.split('·').map((s) => s.trim()).filter(Boolean);
  const productTypeAr = productTypeParts[0] || 'دجاج مجمّد';
  const productTypeEn = productTypeParts[1] || '';

  const tagline =
    packagingCopy?.enabled && packagingCopy.tagline?.trim()
      ? packagingCopy.tagline
      : 'دجاج مجمد بدون أحشاء';
  const englishTagline =
    packagingCopy?.enabled && packagingCopy.englishTagline?.trim()
      ? packagingCopy.englishTagline
      : 'Whole chicken without giblets';
  const weightLabel =
    packagingCopy?.enabled && packagingCopy.weightLabel?.trim()
      ? packagingCopy.weightLabel
      : fallbackWeight?.trim() || '1000g';
  const badge1 =
    packagingCopy?.enabled && packagingCopy.badge1?.trim()
      ? packagingCopy.badge1
      : 'مغذي نباتياً';
  const badge2 =
    packagingCopy?.enabled && packagingCopy.badge2?.trim()
      ? packagingCopy.badge2
      : 'درجة أولى';
  const badge3 =
    packagingCopy?.enabled && packagingCopy.badge3?.trim()
      ? packagingCopy.badge3
      : 'مذبوح باليد';

  const splitWords = (text: string): [string, string] => {
    const parts = text.trim().split(/\s+/);
    if (parts.length >= 2) return [parts[0], parts.slice(1).join(' ')];
    return [parts[0] || '', ''];
  };

  const [b1Top, b1Bot] = splitWords(badge1);
  const [b2Top, b2Bot] = splitWords(badge2);
  const [b3Top, b3Bot] = splitWords(badge3);

  const isLightBag = colors.bagBaseColor.toUpperCase() === '#FFFFFF';
  const arBrandRef = React.useRef<SVGTextElement>(null);
  const enBrandRef = React.useRef<SVGTextElement>(null);
  const [zTipPoints, setZTipPoints] = React.useState('160,266 178,266 160,281');
  const [zDotPos, setZDotPos] = React.useState<{ x: number; y: number } | null>({ x: 229, y: 233 });

  React.useLayoutEffect(() => {
    try {
      if (enBrandRef.current && englishTitle.trim().toLowerCase() === 'zailai') {
        const box = enBrandRef.current.getExtentOfChar(0);
        if (box.width > 4 && box.height > 4) {
          setZTipPoints(
            `${(box.x - 1).toFixed(1)},${(box.y - 1).toFixed(1)} ${(box.x + box.width * 0.72).toFixed(1)},${(box.y - 1).toFixed(1)} ${(box.x - 1).toFixed(1)},${(box.y + box.height * 0.54).toFixed(1)}`
          );
        }
      }
      if (arBrandRef.current && brandTitle.trim() === 'الزيلعي') {
        const zIdx = brandTitle.indexOf('ز');
        if (zIdx >= 0) {
          const zBox = arBrandRef.current.getExtentOfChar(zIdx);
          if (zBox.width > 2 && zBox.width < 28 && zBox.height > 4) {
            setZDotPos({
              x: zBox.x + zBox.width * 0.45,
              y: zBox.y + 3.2,
            });
          } else {
            setZDotPos({ x: 229, y: 233 });
          }
        }
      }
    } catch {
      // ignore if hidden / not laid out
    }
  }, [brandTitle, englishTitle]);

  // Exact pear/egg-dome frozen poultry bag silhouette matching reference IMG_________________a3c355f8.jpg
  const bagPath =
    'M 193 73 ' +
    'C 158 92, 122 126, 98 176 ' +
    'C 76 222, 68 264, 65 298 ' +
    'C 63 316, 73 330, 72 346 ' +
    'C 70 374, 62 406, 65 446 ' +
    'C 68 486, 72 522, 82 544 ' +
    'C 104 560, 152 564, 210 564 ' +
    'C 268 564, 316 560, 338 544 ' +
    'C 348 522, 352 486, 355 446 ' +
    'C 358 406, 350 374, 348 346 ' +
    'C 347 330, 357 316, 355 298 ' +
    'C 352 264, 344 222, 322 176 ' +
    'C 298 126, 262 92, 227 73 Z';

  return (
    <svg
      viewBox="0 0 420 588"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-label="دجاج الزيلعي المجمد 1000 جرام"
    >
      <defs>
        <linearGradient id={bodyGradId} x1="210" y1="60" x2="210" y2="565" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor={isLightBag ? '#ECEFEE' : colors.bagBaseColor} />
          <stop offset="16%" stopColor={isLightBag ? '#FFFFFF' : colors.bagBaseColor} />
          <stop offset="72%" stopColor={isLightBag ? '#F8FAF9' : colors.bagBaseColor} />
          <stop offset="92%" stopColor={isLightBag ? '#E3EAE5' : colors.bagBaseColor} />
          <stop offset="100%" stopColor={isLightBag ? '#C8D3CC' : '#143A24'} stopOpacity="0.96" />
        </linearGradient>
        <linearGradient id={sideShadeId} x1="60" y1="310" x2="360" y2="310" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#0C1710" stopOpacity="0.26" />
          <stop offset="13%" stopColor="#FFFFFF" stopOpacity="0" />
          <stop offset="87%" stopColor="#FFFFFF" stopOpacity="0" />
          <stop offset="100%" stopColor="#0C1710" stopOpacity="0.28" />
        </linearGradient>
        <radialGradient id={highlightId} cx="0.45" cy="0.32" r="0.52">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.94" />
          <stop offset="55%" stopColor="#FFFFFF" stopOpacity="0.28" />
          <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={topSheenId} x1="176" y1="12" x2="236" y2="96" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="48%" stopColor="#DCE2DE" />
          <stop offset="100%" stopColor="#AEB9B2" />
        </linearGradient>
        <filter id={bagShadowId} x="-15%" y="-10%" width="130%" height="125%">
          <feDropShadow dx="0" dy="10" stdDeviation="10" floodColor="#07100A" floodOpacity="0.28" />
        </filter>
        <clipPath id={bagClipId}>
          <path d={bagPath} />
        </clipPath>
      </defs>

      {/* Contact Ground Shadow */}
      <ellipse cx="210" cy="566" rx="142" ry="15" fill="#0A120D" fillOpacity="0.40" />

      {/* Top Narrow Twisted Tied Plastic Cone + Silver Crimp Wire (y=14..74) */}
      <g>
        <path
          d="M 207 14 C 201 30, 195 50, 192 72 L 228 72 C 224 52, 214 30, 207 14 Z"
          fill={`url(#${topSheenId})`}
          stroke="#A7B3AC"
          strokeWidth="1.4"
          strokeLinejoin="round"
        />
        <path d="M 207 18 C 204 38, 201 56, 199 71" stroke="#89958D" strokeWidth="1.3" strokeLinecap="round" opacity="0.65" />
        <path d="M 208 20 C 211 40, 214 56, 218 71" stroke="#FFFFFF" strokeWidth="1.5" strokeLinecap="round" opacity="0.85" />
        <path d="M 205 26 C 208 44, 209 58, 209 71" stroke="#78847C" strokeWidth="1.2" strokeLinecap="round" opacity="0.5" />
        {/* Tight Silver Wire Crimp Closure */}
        <path
          d="M 190 69 C 201 72, 219 72, 230 69 L 227 77 C 217 79, 203 79, 193 77 Z"
          fill="#AEB8B2"
          stroke="#5F6B63"
          strokeWidth="1.3"
        />
        <path d="M 192 72 C 203 74, 217 74, 228 72" stroke="#FFFFFF" strokeWidth="1.2" opacity="0.85" />
      </g>

      {/* Main Bag Body */}
      <g filter={`url(#${bagShadowId})`}>
        <path
          d={bagPath}
          fill={`url(#${bodyGradId})`}
          stroke="#BDC8C1"
          strokeWidth="1.8"
        />
      </g>

      {/* Clipped Interior Details: Outer Yellow + Inner Green Ribbons, Volume Shading, Plastic Folds */}
      <g clipPath={`url(#${bagClipId})`}>
        {/* Left Curved Band: Outer Yellow Contour + Inner Vivid Green Curve */}
        <path
          d="M 60 266 C 72 346, 78 446, 86 565 L 56 565 C 50 446, 50 346, 54 266 Z"
          fill={colors.stripeSecondaryColor}
        />
        <path
          d="M 66 270 C 92 348, 108 442, 126 565 L 82 565 C 76 446, 70 350, 62 270 Z"
          fill={colors.stripePrimaryColor}
        />

        {/* Right Curved Band: Outer Yellow Contour + Inner Vivid Green Curve */}
        <path
          d="M 360 266 C 348 346, 342 446, 334 565 L 364 565 C 370 446, 370 346, 366 266 Z"
          fill={colors.stripeSecondaryColor}
        />
        <path
          d="M 354 270 C 328 348, 312 442, 294 565 L 338 565 C 344 446, 350 350, 358 270 Z"
          fill={colors.stripePrimaryColor}
        />

        {/* Cylindrical Volume Shading & Chicken Contour Sheen */}
        <path d={bagPath} fill={`url(#${sideShadeId})`} />
        <ellipse cx="192" cy="195" rx="92" ry="118" fill={`url(#${highlightId})`} />
        <ellipse cx="145" cy="430" rx="48" ry="80" fill="#FFFFFF" fillOpacity="0.22" />
        <ellipse cx="275" cy="430" rx="48" ry="80" fill="#FFFFFF" fillOpacity="0.20" />

        {/* Natural Radiating Plastic Pleats from Silver Crimp */}
        <path d="M 194 78 C 170 108, 144 142, 122 182" stroke="#8F9C94" strokeWidth="1.5" strokeOpacity="0.34" strokeLinecap="round" />
        <path d="M 201 78 C 188 102, 174 126, 164 152" stroke="#8F9C94" strokeWidth="1.4" strokeOpacity="0.28" strokeLinecap="round" />
        <path d="M 222 78 C 242 104, 264 136, 286 176" stroke="#8F9C94" strokeWidth="1.5" strokeOpacity="0.34" strokeLinecap="round" />
        <path d="M 212 78 C 224 102, 236 124, 246 148" stroke="#FFFFFF" strokeWidth="2.4" strokeOpacity="0.72" strokeLinecap="round" />

        {/* Organic Pinch & Base Plastic Folds */}
        <path d="M 68 326 C 84 334, 98 344, 112 356" stroke="#18241C" strokeWidth="2" strokeOpacity="0.14" strokeLinecap="round" />
        <path d="M 352 328 C 336 336, 322 346, 308 358" stroke="#18241C" strokeWidth="2" strokeOpacity="0.14" strokeLinecap="round" />
        <path d="M 78 540 C 118 556, 164 561, 210 561 C 256 561, 302 556, 342 540" stroke="#18241C" strokeWidth="3.2" strokeOpacity="0.16" strokeLinecap="round" />
        <path d="M 122 198 C 106 246, 100 296, 104 336" stroke="#FFFFFF" strokeWidth="5.5" strokeOpacity="0.40" strokeLinecap="round" />
        <path d="M 304 210 C 318 254, 322 298, 316 334" stroke="#FFFFFF" strokeWidth="3.8" strokeOpacity="0.30" strokeLinecap="round" />
      </g>

      {/* HERO ROOSTER EMBLEM + 3 GREEN ARCS */}
      <g transform="translate(210, 174) scale(1.04) translate(-210, -174)">
        <ProductEmblemGraphic
          emblem={emblem}
          customCompanyLogoUrl={customCompanyLogoUrl}
          cx={210}
          cy={174}
          uid={`bag_${uid}`}
        />
      </g>

      {/* EXACT TYPOGRAPHY HIERARCHY ON BAG */}
      {/* 1. Arabic Brand Title: "الزيلعي" in bold royal blue + red dot on 'ز' */}
      <text
        ref={arBrandRef}
        x="210"
        y="256"
        textAnchor="middle"
        fill={colors.brandTitleColor}
        fontSize="32"
        fontWeight="900"
        fontFamily="Cairo, sans-serif"
      >
        {brandTitle}
      </text>
      {brandTitle.trim() === 'الزيلعي' && zDotPos && (
        <circle
          cx={zDotPos.x}
          cy={zDotPos.y}
          r="3.2"
          fill={colors.weightBadgeColor || '#D91E18'}
        />
      )}

      {/* 2. English Brand Title: "Zailai" in bold royal blue block lettering with red accent on 'Z' */}
      {englishTitle.trim().toLowerCase() === 'zailai' ? (
        <g>
          <defs>
            <clipPath id={`zRedTip_${uid}`}>
              <polygon points={zTipPoints} />
            </clipPath>
          </defs>
          <text
            ref={enBrandRef}
            x="210"
            y="289"
            textAnchor="middle"
            fill={colors.englishTitleColor}
            fontSize="31"
            fontWeight="900"
            fontFamily="Georgia, 'Times New Roman', serif"
            letterSpacing="0.5"
            direction="ltr"
          >
            {englishTitle}
          </text>
          <text
            x="210"
            y="289"
            textAnchor="middle"
            fill={colors.weightBadgeColor || '#D91E18'}
            fontSize="31"
            fontWeight="900"
            fontFamily="Georgia, 'Times New Roman', serif"
            letterSpacing="0.5"
            direction="ltr"
            clipPath={`url(#zRedTip_${uid})`}
          >
            {englishTitle}
          </text>
        </g>
      ) : (
        <text
          x="210"
          y="289"
          textAnchor="middle"
          fill={colors.englishTitleColor}
          fontSize="31"
          fontWeight="900"
          fontFamily="Georgia, 'Times New Roman', serif"
          letterSpacing="0.5"
          direction="ltr"
        >
          {englishTitle}
        </text>
      )}

      {/* 3. Primary Green Claim: "بلدي 100%" */}
      <text
        x="210"
        y="321"
        textAnchor="middle"
        fill={colors.badgePrimaryColor}
        fontSize="23"
        fontWeight="900"
        fontFamily="Cairo, sans-serif"
      >
        {badgePrimary}
      </text>

      {/* 4. Product Type Arabic ("دجاج مجمّد") & Italic Blue English ("Frozen Chicken") */}
      <text
        x="210"
        y="352"
        textAnchor="middle"
        fill="#1E2320"
        stroke="#FFFFFF"
        strokeWidth="2.6"
        paintOrder="stroke"
        fontSize="18.5"
        fontWeight="800"
        fontFamily="Cairo, sans-serif"
      >
        {productTypeAr}
      </text>
      {productTypeEn && (
        <text
          x="210"
          y="374"
          textAnchor="middle"
          fill={colors.englishTitleColor}
          stroke="#FFFFFF"
          strokeWidth="2.2"
          paintOrder="stroke"
          fontSize="14.5"
          fontWeight="700"
          fontStyle="italic"
          fontFamily="Georgia, 'Times New Roman', serif"
          direction="ltr"
        >
          {productTypeEn}
        </text>
      )}

      {/* 5. Lower middle lines: "دجاج مجمد بدون أحشاء" & "Whole chicken without giblets" */}
      <text
        x="210"
        y={productTypeEn ? '404' : '390'}
        textAnchor="middle"
        fill="#1E2320"
        stroke="#FFFFFF"
        strokeWidth="2.5"
        paintOrder="stroke"
        fontSize="16"
        fontWeight="800"
        fontFamily="Cairo, sans-serif"
      >
        {tagline}
      </text>
      <text
        x="210"
        y={productTypeEn ? '426' : '412'}
        textAnchor="middle"
        fill="#242926"
        stroke="#FFFFFF"
        strokeWidth="2"
        paintOrder="stroke"
        fontSize="13.2"
        fontWeight="600"
        fontFamily="Georgia, 'Times New Roman', serif"
        direction="ltr"
      >
        {englishTagline}
      </text>

      {/* 6. Left Red Circular Weight Callout ("1000g") sitting cleanly on left curve */}
      {packagingCopy?.weightBadgeShape === 'pill' || weightLabel.trim().length > 6 ? (
        <g filter="drop-shadow(0 2px 5px rgba(0,0,0,0.22))">
          <rect
            x="56"
            y="348"
            width="90"
            height="34"
            rx="17"
            fill={colors.weightBadgeColor}
          />
          <text
            x="101"
            y="370"
            textAnchor="middle"
            fill="#FFFFFF"
            fontSize={weightLabel.trim().length > 11 ? '9.5' : '11.5'}
            fontWeight="900"
            fontFamily="Cairo, sans-serif"
          >
            {weightLabel}
          </text>
        </g>
      ) : packagingCopy?.weightBadgeShape === 'square' ? (
        <g filter="drop-shadow(0 2px 5px rgba(0,0,0,0.22))">
          <rect
            x="64"
            y="344"
            width="54"
            height="46"
            rx="10"
            fill={colors.weightBadgeColor}
          />
          <text
            x="91"
            y="372"
            textAnchor="middle"
            fill="#FFFFFF"
            fontSize={weightLabel.trim().length > 5 ? '10' : '13'}
            fontWeight="900"
            fontFamily="Cairo, sans-serif"
          >
            {weightLabel}
          </text>
        </g>
      ) : (
        <g filter="drop-shadow(0 2px 5px rgba(0,0,0,0.24))">
          <circle cx="94" cy="364" r="25.5" fill={colors.weightBadgeColor} />
          <text
            x="94"
            y="369"
            textAnchor="middle"
            fill="#FFFFFF"
            fontSize="13.2"
            fontWeight="800"
            fontFamily="Cairo, sans-serif"
            direction="ltr"
          >
            {weightLabel}
          </text>
        </g>
      )}

      {/* 7. Bottom Row of Three Circular Badges (Green, Yellow/Amber, Royal Blue — ALL WITH CRISP WHITE TEXT) */}
      <g filter="drop-shadow(0 2px 4px rgba(0,0,0,0.16))">
        {/* Left: Green circle "مغذي نباتياً" */}
        <circle cx="138" cy="492" r="25.5" fill={colors.badge1Color} />
        <text x="138" y="488" textAnchor="middle" fill="#FFFFFF" fontSize="10.2" fontWeight="800" fontFamily="Cairo, sans-serif">
          {b1Top}
        </text>
        <text x="138" y="502" textAnchor="middle" fill="#FFFFFF" fontSize="10.2" fontWeight="800" fontFamily="Cairo, sans-serif">
          {b1Bot}
        </text>

        {/* Center: Yellow/Amber circle "درجة أولى" with crisp white text */}
        <circle cx="210" cy="494" r="25.5" fill={colors.badge2Color} />
        <text x="210" y="490" textAnchor="middle" fill="#FFFFFF" fontSize="10.2" fontWeight="800" fontFamily="Cairo, sans-serif">
          {b2Top}
        </text>
        <text x="210" y="504" textAnchor="middle" fill="#FFFFFF" fontSize="10.2" fontWeight="800" fontFamily="Cairo, sans-serif">
          {b2Bot}
        </text>

        {/* Right: Royal Blue circle "مذبوح باليد" */}
        <circle cx="282" cy="492" r="25.5" fill={colors.badge3Color} />
        <text x="282" y="488" textAnchor="middle" fill="#FFFFFF" fontSize="10.2" fontWeight="800" fontFamily="Cairo, sans-serif">
          {b3Top}
        </text>
        <text x="282" y="502" textAnchor="middle" fill="#FFFFFF" fontSize="10.2" fontWeight="800" fontFamily="Cairo, sans-serif">
          {b3Bot}
        </text>
      </g>
    </svg>
  );
};

export const ZailaiGoldChickenBagSvg: React.FC<{
  className?: string;
  packagingCopy?: ProductPackagingCopy;
  emblem?: ProductEmblemConfig;
  packagingColors?: ProductPackagingColors;
  customCompanyLogoUrl?: string | null;
  fallbackWeight?: string;
}> = ({
  className = '',
  packagingCopy,
  emblem,
  packagingColors,
  customCompanyLogoUrl,
  fallbackWeight,
}) => {
  const uid = React.useId().replace(/:/g, '');
  const colors = { ...DEFAULT_PACKAGING_COLORS, ...packagingColors };
  const weightLabel = packagingCopy?.weightLabel?.trim() || fallbackWeight?.trim() || '1500g';

  const brandTitle = packagingCopy?.brandTitle?.trim() || 'الزيلعي';
  const englishTitle = packagingCopy?.englishTitle?.trim() || 'Zailai';
  const badgePrimary = packagingCopy?.badgePrimary?.trim() || 'بلدي 100%';
  const rawType = packagingCopy?.productType?.trim() || 'دجاج كامل مجمد · Frozen Whole Chicken';
  const typeParts = rawType.split('·').map((s) => s.trim()).filter(Boolean);
  const typeAr = typeParts[0] || 'دجاج كامل مجمد';
  const typeEn = typeParts[1] || 'Frozen Whole Chicken';

  const splitWords = (text: string): [string, string] => {
    const parts = text.trim().split(/\s+/);
    if (parts.length >= 2) return [parts[0], parts.slice(1).join(' ')];
    return [parts[0] || '', ''];
  };
  const [b1Top, b1Bot] = splitWords(packagingCopy?.badge1?.trim() || 'مغذي نباتياً');
  const [b2Top, b2Bot] = splitWords(packagingCopy?.badge2?.trim() || 'درجة أولى');
  const [b3Top, b3Bot] = splitWords(packagingCopy?.badge3?.trim() || 'مذبوح باليد');

  const bagPath =
    'M 193 73 ' +
    'C 158 92, 122 126, 98 176 ' +
    'C 76 222, 68 264, 65 298 ' +
    'C 63 316, 73 330, 72 346 ' +
    'C 70 374, 62 406, 65 446 ' +
    'C 68 486, 72 522, 82 544 ' +
    'C 104 560, 152 564, 210 564 ' +
    'C 268 564, 316 560, 338 544 ' +
    'C 348 522, 352 486, 355 446 ' +
    'C 358 406, 350 374, 348 346 ' +
    'C 347 330, 357 316, 355 298 ' +
    'C 352 264, 344 222, 322 176 ' +
    'C 298 126, 262 92, 227 73 Z';

  return (
    <svg viewBox="0 0 420 588" fill="none" xmlns="http://www.w3.org/2000/svg" className={className} aria-label="دجاج الزيلعي الذهبي الفاخر">
      <defs>
        <linearGradient id={`goldCollar_${uid}`} x1="80" y1="68" x2="340" y2="165" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#A67418" />
          <stop offset="32%" stopColor="#E6BA4B" />
          <stop offset="56%" stopColor="#FFF0B3" />
          <stop offset="82%" stopColor="#D39D2E" />
          <stop offset="100%" stopColor="#946212" />
        </linearGradient>
        <linearGradient id={`goldBody_${uid}`} x1="210" y1="60" x2="210" y2="565" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FAF9F5" />
          <stop offset="22%" stopColor="#FFFFFF" />
          <stop offset="78%" stopColor="#FAF8F2" />
          <stop offset="100%" stopColor="#DFD8C6" />
        </linearGradient>
        <linearGradient id={`goldSideShade_${uid}`} x1="60" y1="310" x2="360" y2="310" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#141008" stopOpacity="0.22" />
          <stop offset="14%" stopColor="#FFFFFF" stopOpacity="0" />
          <stop offset="86%" stopColor="#FFFFFF" stopOpacity="0" />
          <stop offset="100%" stopColor="#141008" stopOpacity="0.24" />
        </linearGradient>
        <clipPath id={`goldClip_${uid}`}>
          <path d={bagPath} />
        </clipPath>
      </defs>

      <ellipse cx="210" cy="566" rx="142" ry="15" fill="#0A120D" fillOpacity="0.40" />

      {/* Twisted top tie */}
      <path d="M 207 14 C 201 30, 195 50, 192 72 L 228 72 C 224 52, 214 30, 207 14 Z" fill="#F1EFE9" stroke="#B7B3A8" strokeWidth="1.4" />
      <rect x="191" y="65" width="38" height="7" rx="3.5" fill="#CFD6D1" stroke="#6E7872" strokeWidth="1" />

      {/* Plump White Body */}
      <path d={bagPath} fill={`url(#goldBody_${uid})`} stroke="#C5BEB0" strokeWidth="1.5" />

      <g clipPath={`url(#goldClip_${uid})`}>
        {/* Gold Top Collar */}
        <path d="M 60 66 L 360 66 L 360 154 C 300 120, 250 112, 210 112 C 170 112, 120 120, 60 154 Z" fill={`url(#goldCollar_${uid})`} />
        <path d="M 64 156 C 122 122, 172 114, 210 114 C 248 114, 298 122, 356 156" stroke="#B5831D" strokeWidth="3" fill="none" />

        {/* Gold Side & Bottom Skirt Bands */}
        <path d="M 64 415 C 94 475, 138 518, 210 534 C 282 518, 326 475, 356 415 L 364 568 L 56 568 Z" fill={`url(#goldCollar_${uid})`} />
        <path d="M 66 402 C 102 478, 152 518, 210 526 C 268 518, 318 478, 354 402 L 356 418 C 318 492, 266 534, 210 542 C 154 534, 102 492, 64 418 Z" fill="#FFFDF6" />

        <rect x="58" y="68" width="304" height="500" fill={`url(#goldSideShade_${uid})`} />
      </g>

      {/* Circular Gold-Framed Central Emblem */}
      <circle cx="210" cy="212" r="76" fill="#FFFFFF" stroke="#C89B3C" strokeWidth="4.5" />
      <circle cx="210" cy="212" r="70" fill="none" stroke="#EED07A" strokeWidth="1.5" />
      <g transform="translate(210, 184) scale(0.76) translate(-210, -174)">
        <ProductEmblemGraphic emblem={emblem} customCompanyLogoUrl={customCompanyLogoUrl} cx={210} cy={174} uid={`gold_${uid}`} />
      </g>
      <text x="210" y="242" textAnchor="middle" fill={colors.brandTitleColor || '#0B3D91'} fontSize="22" fontWeight="900" fontFamily="Cairo, sans-serif">
        {brandTitle}
      </text>
      <text x="210" y="264" textAnchor="middle" fill={colors.englishTitleColor || '#0B3D91'} fontSize="18.5" fontWeight="900" fontFamily="Georgia, serif" direction="ltr">
        {englishTitle}
      </text>

      {/* Red Weight Badge Top-Right on Front */}
      <g filter="drop-shadow(0 2px 4px rgba(0,0,0,0.22))">
        <circle cx="312" cy="308" r="24" fill={colors.weightBadgeColor || '#D91E18'} />
        <text x="312" y="303" textAnchor="middle" fill="#FFE8A3" fontSize="6.8" fontWeight="800" fontFamily="Cairo, sans-serif">الوزن الصافي</text>
        <text x="312" y="317" textAnchor="middle" fill="#FFFFFF" fontSize="12" fontWeight="900" fontFamily="Cairo, sans-serif" direction="ltr">
          {weightLabel}
        </text>
      </g>

      {/* Main Titles */}
      <text x="200" y="328" textAnchor="middle" fill="#16A34A" fontSize="23" fontWeight="900" fontFamily="Cairo, sans-serif">
        {badgePrimary}
      </text>
      <text x="210" y="366" textAnchor="middle" fill="#0B3D91" fontSize="22" fontWeight="900" fontFamily="Cairo, sans-serif">
        {typeAr}
      </text>
      <text x="210" y="394" textAnchor="middle" fill="#D91E18" fontSize="15.5" fontWeight="800" fontFamily="Georgia, serif" direction="ltr">
        {typeEn}
      </text>

      {/* Triple Warm Amber Circular Badges */}
      <g filter="drop-shadow(0 2px 4px rgba(0,0,0,0.18))">
        {[
          { cx: 130, y: 446, top: b1Top, bot: b1Bot, bg: '#B98126' },
          { cx: 210, y: 454, top: b2Top, bot: b2Bot, bg: '#C69332' },
          { cx: 290, y: 446, top: b3Top, bot: b3Bot, bg: '#9B6B19' },
        ].map((b, i) => (
          <g key={i}>
            <circle cx={b.cx} cy={b.y} r="25" fill={b.bg} stroke="#F5DF99" strokeWidth="1.5" />
            <text x={b.cx} y={b.y - 3} textAnchor="middle" fill="#FFFFFF" fontSize="10" fontWeight="800" fontFamily="Cairo, sans-serif">
              {b.top}
            </text>
            <text x={b.cx} y={b.y + 11} textAnchor="middle" fill="#FFFFFF" fontSize="10" fontWeight="800" fontFamily="Cairo, sans-serif">
              {b.bot}
            </text>
          </g>
        ))}
      </g>
    </svg>
  );
};

export const ZailaiDomeBagSvg: React.FC<{
  className?: string;
  packagingCopy?: ProductPackagingCopy;
  emblem?: ProductEmblemConfig;
  packagingColors?: ProductPackagingColors;
  customCompanyLogoUrl?: string | null;
  fallbackWeight?: string;
}> = ({
  className = '',
  packagingCopy,
  emblem,
  packagingColors,
  customCompanyLogoUrl,
  fallbackWeight,
}) => {
  const uid = React.useId().replace(/:/g, '');
  const colors = { ...DEFAULT_PACKAGING_COLORS, ...packagingColors };
  const weightLabel = packagingCopy?.weightLabel?.trim() || fallbackWeight?.trim() || '1000g';

  return (
    <svg viewBox="0 0 420 520" fill="none" xmlns="http://www.w3.org/2000/svg" className={className} aria-label="عبوة دجاج طازج مقوسة الزيلعي">
      <defs>
        <linearGradient id={`domeGrad_${uid}`} x1="210" y1="30" x2="210" y2="510" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="65%" stopColor="#F4F8F5" />
          <stop offset="100%" stopColor="#D2E2D7" />
        </linearGradient>
        <radialGradient id={`domeMeat_${uid}`} cx="0.5" cy="0.4" r="0.65">
          <stop offset="0%" stopColor="#FBE2D7" />
          <stop offset="65%" stopColor="#EDB5A4" />
          <stop offset="100%" stopColor="#C87E6B" />
        </radialGradient>
        <clipPath id={`domeClip_${uid}`}>
          <path d="M 210 32 C 120 32, 74 100, 72 210 C 70 320, 78 440, 84 492 C 120 508, 160 512, 210 512 C 260 512, 300 508, 336 492 C 342 440, 350 320, 348 210 C 346 100, 300 32, 210 32 Z" />
        </clipPath>
      </defs>
      <ellipse cx="210" cy="514" rx="140" ry="12" fill="#0A120D" fillOpacity="0.35" />
      <path
        d="M 210 32 C 120 32, 74 100, 72 210 C 70 320, 78 440, 84 492 C 120 508, 160 512, 210 512 C 260 512, 300 508, 336 492 C 342 440, 350 320, 348 210 C 346 100, 300 32, 210 32 Z"
        fill={`url(#domeGrad_${uid})`}
        stroke="#BDC8C1"
        strokeWidth="2"
      />
      <g clipPath={`url(#domeClip_${uid})`}>
        {/* Side Translucent Windows Revealing Fresh Whole Chicken Inside (matching reference) */}
        <path d="M 64 168 C 110 215, 114 345, 92 480 L 64 480 Z" fill={`url(#domeMeat_${uid})`} opacity="0.92" />
        <path d="M 356 168 C 310 215, 306 345, 328 480 L 356 480 Z" fill={`url(#domeMeat_${uid})`} opacity="0.92" />
        <path d="M 72 210 C 92 320, 102 420, 110 510 L 80 510 C 74 420, 68 320, 64 210 Z" fill={colors.stripeSecondaryColor} />
        <path d="M 78 220 C 102 325, 118 430, 134 510 L 98 510 C 84 430, 74 325, 70 220 Z" fill={colors.stripePrimaryColor} />
        <path d="M 348 210 C 328 320, 318 420, 310 510 L 340 510 C 346 420, 352 320, 356 210 Z" fill={colors.stripeSecondaryColor} />
        <path d="M 342 220 C 318 325, 302 430, 286 510 L 322 510 C 336 430, 346 325, 350 220 Z" fill={colors.stripePrimaryColor} />
      </g>
      <g transform="translate(210, 135) scale(0.95) translate(-210, -135)">
        <ProductEmblemGraphic emblem={emblem} customCompanyLogoUrl={customCompanyLogoUrl} cx={210} cy={135} uid={`dome_${uid}`} />
      </g>
      <text x="210" y="212" textAnchor="middle" fill="#0B3D91" fontSize="28" fontWeight="900" fontFamily="Cairo, sans-serif">
        {packagingCopy?.brandTitle || 'الزيلعي'}
      </text>
      <text x="210" y="240" textAnchor="middle" fill="#0B3D91" fontSize="26" fontWeight="900" fontFamily="Georgia, serif" direction="ltr">
        {packagingCopy?.englishTitle || 'Zailai'}
      </text>
      <text x="210" y="270" textAnchor="middle" fill="#16A34A" fontSize="21" fontWeight="900" fontFamily="Cairo, sans-serif">
        {packagingCopy?.badgePrimary || 'بلدي 100%'}
      </text>
      <text x="210" y="298" textAnchor="middle" fill="#1E2320" fontSize="16.5" fontWeight="800" fontFamily="Cairo, sans-serif">
        {packagingCopy?.productType || 'دجاج طازج · Fresh Chicken'}
      </text>
      <g filter="drop-shadow(0 2px 4px rgba(0,0,0,0.22))">
        <circle cx="98" cy="308" r="24" fill={colors.weightBadgeColor || '#D62323'} />
        <text x="98" y="313" textAnchor="middle" fill="#FFFFFF" fontSize="12" fontWeight="800" fontFamily="Cairo, sans-serif" direction="ltr">
          {weightLabel}
        </text>
      </g>
      <g filter="drop-shadow(0 2px 3px rgba(0,0,0,0.15))">
        <circle cx="138" cy="420" r="23" fill={colors.badge1Color || '#16A34A'} />
        <text x="138" y="416" textAnchor="middle" fill="#FFFFFF" fontSize="9.5" fontWeight="800" fontFamily="Cairo, sans-serif">مغذي</text>
        <text x="138" y="428" textAnchor="middle" fill="#FFFFFF" fontSize="9.5" fontWeight="800" fontFamily="Cairo, sans-serif">نباتياً</text>
        <circle cx="210" cy="422" r="23" fill={colors.badge2Color || '#F5B800'} />
        <text x="210" y="418" textAnchor="middle" fill="#FFFFFF" fontSize="9.5" fontWeight="800" fontFamily="Cairo, sans-serif">درجة</text>
        <text x="210" y="430" textAnchor="middle" fill="#FFFFFF" fontSize="9.5" fontWeight="800" fontFamily="Cairo, sans-serif">أولى</text>
        <circle cx="282" cy="420" r="23" fill={colors.badge3Color || '#0B3D91'} />
        <text x="282" y="416" textAnchor="middle" fill="#FFFFFF" fontSize="9.5" fontWeight="800" fontFamily="Cairo, sans-serif">مذبوح</text>
        <text x="282" y="428" textAnchor="middle" fill="#FFFFFF" fontSize="9.5" fontWeight="800" fontFamily="Cairo, sans-serif">باليد</text>
      </g>
    </svg>
  );
};

const ZailaiCutPouchSvg: React.FC<{
  variant: 'breasts' | 'thighs' | 'wings' | 'fillet';
  className?: string;
  packagingCopy?: ProductPackagingCopy;
  emblem?: ProductEmblemConfig;
  packagingColors?: ProductPackagingColors;
  customCompanyLogoUrl?: string | null;
  fallbackWeight?: string;
}> = ({
  variant,
  className = '',
  packagingCopy,
  emblem,
  packagingColors,
  customCompanyLogoUrl,
  fallbackWeight,
}) => {
  const uid = React.useId().replace(/:/g, '');
  const colors = { ...DEFAULT_PACKAGING_COLORS, ...packagingColors };
  const weightLabel = packagingCopy?.weightLabel?.trim() || fallbackWeight?.trim() || '1000g';

  const defaultArTitle =
    variant === 'breasts'
      ? 'صدور دجاج طرية ومجمدة'
      : variant === 'thighs'
        ? 'أفخاذ دجاج طرية ومجمدة'
        : variant === 'wings'
          ? 'أجنحة دجاج طرية ومجمدة'
          : 'مسحب دجاج صافي وطري';

  const defaultEnTitle =
    variant === 'breasts'
      ? 'Frozen tender chicken half breast'
      : variant === 'thighs'
        ? 'Frozen tender chicken drumsticks'
        : variant === 'wings'
          ? 'Frozen tender chicken wings'
          : 'Frozen tender chicken fillet strips';

  const titleAr = packagingCopy?.productType?.trim() || defaultArTitle;
  const customEn = packagingCopy?.englishTagline?.trim();
  const titleEn =
    customEn && customEn !== 'Whole chicken without giblets' ? customEn : defaultEnTitle;
  const badgePrimary = packagingCopy?.badgePrimary?.trim() || 'بلدي 100%';
  const brandTitle = packagingCopy?.brandTitle?.trim() || 'الزيلعي';
  const englishTitle = packagingCopy?.englishTitle?.trim() || 'Zailai';

  return (
    <svg
      viewBox="0 0 440 340"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-label={titleAr}
    >
      <defs>
        <linearGradient id={`pouchWhite_${uid}`} x1="20" y1="30" x2="420" y2="310" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="68%" stopColor="#F4F7F5" />
          <stop offset="100%" stopColor="#DCE6DF" />
        </linearGradient>
        <linearGradient id={`pouchSheen_${uid}`} x1="220" y1="28" x2="220" y2="312" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.65" />
          <stop offset="14%" stopColor="#FFFFFF" stopOpacity="0.05" />
          <stop offset="86%" stopColor="#0E1A12" stopOpacity="0.02" />
          <stop offset="100%" stopColor="#0E1A12" stopOpacity="0.16" />
        </linearGradient>
        <linearGradient id={`meatPink_${uid}`} x1="240" y1="40" x2="410" y2="190" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FCE0D8" />
          <stop offset="55%" stopColor="#F4BBAE" />
          <stop offset="100%" stopColor="#DA8D7E" />
        </linearGradient>
        <linearGradient id={`meatWarm_${uid}`} x1="240" y1="40" x2="410" y2="190" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FADCC9" />
          <stop offset="55%" stopColor="#EDAF92" />
          <stop offset="100%" stopColor="#CA7D5D" />
        </linearGradient>
        <clipPath id={`pouchClip_${uid}`}>
          <path d="M 32 42 C 130 34, 310 34, 408 42 C 414 118, 414 222, 408 298 C 310 306, 130 306, 32 298 C 26 222, 26 118, 32 42 Z" />
        </clipPath>
        <clipPath id={`windowClip_${uid}`}>
          <path d="M 218 36 L 414 36 L 414 218 C 344 214, 274 198, 232 146 C 204 112, 204 68, 218 36 Z" />
        </clipPath>
      </defs>

      {/* Ground shadow */}
      <ellipse cx="220" cy="316" rx="186" ry="14" fill="#0A120D" fillOpacity="0.34" />

      {/* Top & bottom crimped seals */}
      <path d="M 34 28 L 406 28 L 408 44 L 32 44 Z" fill="#E9EFEA" stroke="#BDC8C1" strokeWidth="1.2" />
      <path d="M 32 296 L 408 296 L 406 312 L 34 312 Z" fill="#D4DFD7" stroke="#AEBCB3" strokeWidth="1.2" />
      {[50, 75, 100, 125, 150, 175, 200, 225, 250, 275, 300, 325, 350, 375, 395].map((lx) => (
        <g key={lx} opacity="0.35">
          <line x1={lx} y1="29" x2={lx} y2="41" stroke="#85948B" strokeWidth="1" />
          <line x1={lx} y1="298" x2={lx} y2="310" stroke="#75847B" strokeWidth="1" />
        </g>
      ))}

      {/* Main Pillow Pouch Body */}
      <path
        d="M 32 42 C 130 34, 310 34, 408 42 C 414 118, 414 222, 408 298 C 310 306, 130 306, 32 298 C 26 222, 26 118, 32 42 Z"
        fill={`url(#pouchWhite_${uid})`}
        stroke="#BDC8C1"
        strokeWidth="1.8"
      />

      {/* Clipped Pouch Interior */}
      <g clipPath={`url(#pouchClip_${uid})`}>
        {/* Transparent Window & Cut Meat Illustration */}
        <g clipPath={`url(#windowClip_${uid})`}>
          <rect x="195" y="30" width="225" height="200" fill="#F2E6DA" />
          {/* Fresh green garnish leaves inside window */}
          <path d="M 215 160 C 232 135, 272 132, 295 165 C 268 184, 232 184, 215 160 Z" fill="#258D42" />
          <path d="M 235 178 C 258 158, 308 164, 332 198 C 296 206, 256 198, 235 178 Z" fill="#1A7032" />

          {variant === 'breasts' && (
            <g>
              {/* Two plump raw skinless chicken breasts */}
              <path
                d="M 244 134 C 242 94, 286 60, 342 66 C 378 70, 396 98, 378 134 C 362 162, 314 174, 272 166 C 250 162, 245 148, 244 134 Z"
                fill={`url(#meatPink_${uid})`}
                stroke="#C97C6C"
                strokeWidth="1.2"
              />
              <path
                d="M 272 168 C 282 134, 332 110, 386 116 C 406 118, 412 146, 396 176 C 378 198, 326 204, 288 192 C 272 186, 268 178, 272 168 Z"
                fill={`url(#meatPink_${uid})`}
                stroke="#C97C6C"
                strokeWidth="1.2"
              />
              <path d="M 276 98 C 304 82, 338 82, 358 96" stroke="#FFFFFF" strokeWidth="3.5" strokeOpacity="0.45" strokeLinecap="round" />
              <path d="M 304 142 C 334 128, 366 130, 382 144" stroke="#FFFFFF" strokeWidth="3" strokeOpacity="0.4" strokeLinecap="round" />
            </g>
          )}

          {variant === 'thighs' && (
            <g>
              {/* Three plump raw chicken drumsticks / thighs */}
              <g transform="rotate(-14 310 105)">
                <ellipse cx="305" cy="96" rx="46" ry="28" fill={`url(#meatWarm_${uid})`} stroke="#B86E52" strokeWidth="1.2" />
                <rect x="342" y="88" width="44" height="14" rx="7" fill="#F2E2D2" stroke="#D1BA9F" strokeWidth="1" />
                <circle cx="386" cy="91" r="6" fill="#F8EEE2" />
                <circle cx="386" cy="99" r="6" fill="#F8EEE2" />
              </g>
              <g transform="rotate(8 335 148)">
                <ellipse cx="320" cy="144" rx="50" ry="30" fill={`url(#meatWarm_${uid})`} stroke="#B86E52" strokeWidth="1.2" />
                <rect x="360" y="138" width="42" height="13" rx="6.5" fill="#F2E2D2" stroke="#D1BA9F" strokeWidth="1" />
                <circle cx="402" cy="141" r="5.5" fill="#F8EEE2" />
                <circle cx="402" cy="148" r="5.5" fill="#F8EEE2" />
              </g>
              <path d="M 278 86 C 296 76, 318 76, 330 86" stroke="#FFFFFF" strokeWidth="3" strokeOpacity="0.4" strokeLinecap="round" />
              <path d="M 294 134 C 316 124, 342 126, 356 136" stroke="#FFFFFF" strokeWidth="3" strokeOpacity="0.38" strokeLinecap="round" />
            </g>
          )}

          {variant === 'wings' && (
            <g>
              {/* Fresh three-joint chicken wings arranged neatly inside window */}
              {[
                { tx: 272, ty: 88, rot: -16 },
                { tx: 312, ty: 118, rot: 4 },
                { tx: 288, ty: 152, rot: 14 },
              ].map((w, idx) => (
                <g key={idx} transform={`translate(${w.tx}, ${w.ty}) rotate(${w.rot})`}>
                  <path
                    d="M -32 6 C -26 -14, 4 -18, 30 -6 C 48 2, 74 -4, 88 8 C 76 20, 44 22, 22 14 C 2 20, -24 20, -32 6 Z"
                    fill={`url(#meatWarm_${uid})`}
                    stroke="#B86E52"
                    strokeWidth="1.2"
                  />
                  <path
                    d="M -14 0 C 4 -8, 22 -4, 34 4"
                    stroke="#FFFFFF"
                    strokeWidth="2.8"
                    strokeOpacity="0.44"
                    strokeLinecap="round"
                  />
                </g>
              ))}
            </g>
          )}

          {variant === 'fillet' && (
            <g>
              {/* Clean raw tender chicken fillet strips */}
              {[
                { x: 252, y: 74, w: 128, h: 28, rot: -12 },
                { x: 274, y: 112, w: 130, h: 28, rot: -6 },
                { x: 258, y: 148, w: 134, h: 29, rot: 4 },
              ].map((st, idx) => (
                <g key={idx} transform={`rotate(${st.rot} ${st.x + st.w / 2} ${st.y + st.h / 2})`}>
                  <rect
                    x={st.x}
                    y={st.y}
                    width={st.w}
                    height={st.h}
                    rx={14}
                    fill={`url(#meatPink_${uid})`}
                    stroke="#C97C6C"
                    strokeWidth="1.1"
                  />
                  <path
                    d={`M ${st.x + 20} ${st.y + 8} Q ${st.x + st.w / 2} ${st.y + 4} ${st.x + st.w - 22} ${st.y + 10}`}
                    stroke="#FFFFFF"
                    strokeWidth="2.5"
                    strokeOpacity="0.42"
                    strokeLinecap="round"
                  />
                </g>
              ))}
            </g>
          )}

          {/* Glossy clear plastic window highlight */}
          <path d="M 225 46 L 402 46 L 392 84 L 214 78 Z" fill="#FFFFFF" fillOpacity="0.24" />
        </g>

        {/* Curved Yellow & Vivid Green Ribbons Framing Window */}
        <path
          d="M 218 34 C 202 72, 204 122, 240 162 C 282 206, 354 218, 414 220 L 414 236 C 344 232, 270 218, 224 170 C 186 128, 186 72, 204 34 Z"
          fill={colors.stripeSecondaryColor || '#FACC15'}
        />
        <path
          d="M 224 34 C 208 70, 210 118, 244 156 C 284 200, 356 212, 414 214 L 414 228 C 346 225, 276 210, 232 164 C 194 122, 194 70, 210 34 Z"
          fill={colors.stripePrimaryColor || '#16A34A'}
        />

        {/* Subtle watermark rooster on bottom-left */}
        <ellipse cx="148" cy="242" rx="68" ry="42" fill="#D91E18" fillOpacity="0.06" />

        {/* Plastic pillow sheen overlay */}
        <rect x="26" y="34" width="388" height="272" fill={`url(#pouchSheen_${uid})`} />
        <path d="M 46 56 C 42 120, 42 200, 48 278" stroke="#FFFFFF" strokeWidth="6" strokeOpacity="0.45" strokeLinecap="round" />
      </g>

      {/* Left Brand Column: Red Rooster + 3 Green Swooshes + Titles */}
      <g transform="translate(120, 90) scale(0.58) translate(-210, -174)">
        <ProductEmblemGraphic
          emblem={emblem}
          customCompanyLogoUrl={customCompanyLogoUrl}
          cx={210}
          cy={174}
          uid={`pouch_${uid}`}
        />
      </g>
      <text
        x="120"
        y="152"
        textAnchor="middle"
        fill={colors.brandTitleColor || '#0B3D91'}
        fontSize="24"
        fontWeight="900"
        fontFamily="Cairo, sans-serif"
      >
        {brandTitle}
      </text>
      <text
        x="120"
        y="175"
        textAnchor="middle"
        fill={colors.englishTitleColor || '#0B3D91'}
        fontSize="20"
        fontWeight="900"
        fontFamily="Georgia, serif"
        direction="ltr"
      >
        {englishTitle}
      </text>

      {/* Product Title Arabic + English */}
      <text
        x="132"
        y="206"
        textAnchor="middle"
        fill="#1B7F3A"
        fontSize="14.5"
        fontWeight="900"
        fontFamily="Cairo, sans-serif"
      >
        {titleAr}
      </text>
      <text
        x="132"
        y="224"
        textAnchor="middle"
        fill="#0B3D91"
        fontSize="10.5"
        fontWeight="700"
        fontFamily="Georgia, serif"
        direction="ltr"
      >
        {titleEn}
      </text>
      <text
        x="132"
        y="246"
        textAnchor="middle"
        fill={colors.badgePrimaryColor || '#16A34A'}
        fontSize="16"
        fontWeight="900"
        fontFamily="Cairo, sans-serif"
      >
        {badgePrimary}
      </text>

      {/* Bottom Left Mini QR + Keep Frozen Seal */}
      <g transform="translate(52, 260)">
        <rect x="0" y="0" width="24" height="24" rx="2" fill="#FFFFFF" stroke="#1E2320" strokeWidth="1" />
        <rect x="3" y="3" width="6" height="6" fill="#1E2320" />
        <rect x="15" y="3" width="6" height="6" fill="#1E2320" />
        <rect x="3" y="15" width="6" height="6" fill="#1E2320" />
        <rect x="11" y="11" width="4" height="4" fill="#1E2320" />
        <rect x="17" y="16" width="4" height="4" fill="#1E2320" />

        <rect x="30" y="2" width="62" height="20" rx="5" fill="#0B5CAD" />
        <text x="61" y="11" textAnchor="middle" fill="#FFFFFF" fontSize="6.5" fontWeight="800" fontFamily="sans-serif" direction="ltr">
          KEEP FROZEN
        </text>
        <text x="61" y="18.5" textAnchor="middle" fill="#CFE7FF" fontSize="6.2" fontWeight="700" fontFamily="Cairo, sans-serif">
          يحفظ مجمد -18°
        </text>
      </g>

      {/* Bottom Right Dark Navy Weight Pill */}
      <g filter="drop-shadow(0 2px 4px rgba(0,0,0,0.22))">
        <rect
          x="294"
          y="258"
          width="96"
          height="30"
          rx="10"
          fill={colors.badge3Color || '#0D3366'}
        />
        <text
          x="342"
          y="278"
          textAnchor="middle"
          fill="#FFFFFF"
          fontSize={weightLabel.trim().length > 8 ? '11' : '13'}
          fontWeight="900"
          fontFamily="Cairo, sans-serif"
          direction="ltr"
        >
          {weightLabel}
        </text>
      </g>
    </svg>
  );
};

export const ZailaiBreastsBagSvg: React.FC<{
  className?: string;
  packagingCopy?: ProductPackagingCopy;
  emblem?: ProductEmblemConfig;
  packagingColors?: ProductPackagingColors;
  customCompanyLogoUrl?: string | null;
  fallbackWeight?: string;
}> = (props) => <ZailaiCutPouchSvg variant="breasts" {...props} />;

export const ZailaiThighsBagSvg: React.FC<{
  className?: string;
  packagingCopy?: ProductPackagingCopy;
  emblem?: ProductEmblemConfig;
  packagingColors?: ProductPackagingColors;
  customCompanyLogoUrl?: string | null;
  fallbackWeight?: string;
}> = (props) => <ZailaiCutPouchSvg variant="thighs" {...props} />;

export const ZailaiWingsBagSvg: React.FC<{
  className?: string;
  packagingCopy?: ProductPackagingCopy;
  emblem?: ProductEmblemConfig;
  packagingColors?: ProductPackagingColors;
  customCompanyLogoUrl?: string | null;
  fallbackWeight?: string;
}> = (props) => <ZailaiCutPouchSvg variant="wings" {...props} />;

export const ZailaiFilletPackSvg: React.FC<{
  className?: string;
  packagingCopy?: ProductPackagingCopy;
  emblem?: ProductEmblemConfig;
  packagingColors?: ProductPackagingColors;
  customCompanyLogoUrl?: string | null;
  fallbackWeight?: string;
}> = (props) => <ZailaiCutPouchSvg variant="fillet" {...props} />;

export const ZailaiCylinderRollSvg: React.FC<{
  variant: 'liver' | 'minced';
  className?: string;
  packagingCopy?: ProductPackagingCopy;
  emblem?: ProductEmblemConfig;
  packagingColors?: ProductPackagingColors;
  customCompanyLogoUrl?: string | null;
  fallbackWeight?: string;
}> = ({
  variant,
  className = '',
  packagingCopy,
  emblem,
  packagingColors,
  customCompanyLogoUrl,
  fallbackWeight,
}) => {
  const uid = React.useId().replace(/:/g, '');
  const colors = { ...DEFAULT_PACKAGING_COLORS, ...packagingColors };
  const weightLabel = packagingCopy?.weightLabel?.trim() || fallbackWeight?.trim() || '500g';

  const isLiver = variant === 'liver';
  const brandTitle = packagingCopy?.brandTitle?.trim() || 'الزيلعي';
  const englishTitle = packagingCopy?.englishTitle?.trim() || 'Zailai';
  const productTitle =
    packagingCopy?.productType?.trim() || (isLiver ? 'كبدة دجاج طازجة' : 'مفروم دجاج طازج');
  const subTitle =
    packagingCopy?.tagline?.trim() || (isLiver ? 'طازجة ومجمدة' : 'مجمد');

  return (
    <svg
      viewBox="0 0 260 540"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-label={isLiver ? 'أسطوانة كبدة دجاج الزيلعي' : 'أسطوانة مفروم دجاج الزيلعي'}
    >
      <defs>
        <linearGradient id={`cylBody_${uid}`} x1="46" y1="260" x2="214" y2="260" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#E1E8E3" />
          <stop offset="22%" stopColor="#FFFFFF" />
          <stop offset="55%" stopColor="#FAFBF9" />
          <stop offset="85%" stopColor="#E5ECE7" />
          <stop offset="100%" stopColor="#C3D0C8" />
        </linearGradient>
        <linearGradient id={`cylGreen_${uid}`} x1="46" y1="430" x2="214" y2="430" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#145D2B" />
          <stop offset="25%" stopColor="#228B44" />
          <stop offset="65%" stopColor={colors.stripePrimaryColor || '#1B7F3A'} />
          <stop offset="100%" stopColor="#0E4720" />
        </linearGradient>
        <linearGradient id={`cylSheen_${uid}`} x1="46" y1="40" x2="214" y2="40" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#0A140D" stopOpacity="0.16" />
          <stop offset="18%" stopColor="#FFFFFF" stopOpacity="0.34" />
          <stop offset="32%" stopColor="#FFFFFF" stopOpacity="0.06" />
          <stop offset="80%" stopColor="#0A140D" stopOpacity="0.04" />
          <stop offset="100%" stopColor="#0A140D" stopOpacity="0.24" />
        </linearGradient>
        <radialGradient id={`liverGloss_${uid}`} cx="0.35" cy="0.3" r="0.7">
          <stop offset="0%" stopColor="#A62D38" />
          <stop offset="55%" stopColor="#6D151D" />
          <stop offset="100%" stopColor="#3B090E" />
        </radialGradient>
        <radialGradient id={`mincedPink_${uid}`} cx="0.35" cy="0.3" r="0.7">
          <stop offset="0%" stopColor="#F5B4B0" />
          <stop offset="55%" stopColor="#DD7A76" />
          <stop offset="100%" stopColor="#AA4946" />
        </radialGradient>
        <clipPath id={`cylClip_${uid}`}>
          <path d="M 118 42 C 74 44, 48 72, 48 118 L 48 446 C 48 486, 76 502, 118 504 L 142 504 C 184 502, 212 486, 212 446 L 212 118 C 212 72, 186 44, 142 42 Z" />
        </clipPath>
      </defs>

      {/* Ground contact shadow */}
      <ellipse cx="130" cy="526" rx="76" ry="10" fill="#0A120D" fillOpacity="0.38" />

      {/* Top gathered green+yellow chub rosette & clip */}
      <g>
        <path d="M 108 12 L 152 12 L 139 38 L 121 38 Z" fill="#16A34A" stroke="#116931" strokeWidth="1" />
        <path d="M 118 12 L 130 37 L 142 12 Z" fill="#FACC15" opacity="0.92" />
        <path d="M 125 12 L 130 37 L 134 12 Z" fill="#FFFFFF" opacity="0.55" />
        <rect x="116" y="34" width="28" height="9" rx="3" fill="#CBD5CE" stroke="#68756C" strokeWidth="1.2" />
      </g>

      {/* Bottom gathered green+yellow chub rosette & clip */}
      <g>
        <rect x="116" y="500" width="28" height="9" rx="3" fill="#CBD5CE" stroke="#68756C" strokeWidth="1.2" />
        <path d="M 121 508 L 139 508 L 150 527 L 110 527 Z" fill="#16A34A" stroke="#116931" strokeWidth="1" />
        <path d="M 122 508 L 130 526 L 138 508 Z" fill="#FACC15" opacity="0.92" />
        <path d="M 127 508 L 130 526 L 133 508 Z" fill="#FFFFFF" opacity="0.5" />
      </g>

      {/* Cylinder Interior Clipped */}
      <g clipPath={`url(#cylClip_${uid})`}>
        {/* 1. Transparent top dome revealing Liver or Minced Chicken */}
        <rect x="44" y="40" width="172" height="125" fill={isLiver ? '#4C0D12' : '#B95452'} />

        {isLiver ? (
          <g>
            {/* Glossy rich burgundy chicken liver lobes */}
            <ellipse cx="82" cy="96" rx="32" ry="26" transform="rotate(-18 82 96)" fill={`url(#liverGloss_${uid})`} />
            <ellipse cx="132" cy="84" rx="36" ry="28" transform="rotate(12 132 84)" fill={`url(#liverGloss_${uid})`} />
            <ellipse cx="176" cy="100" rx="30" ry="25" transform="rotate(24 176 100)" fill={`url(#liverGloss_${uid})`} />
            <ellipse cx="104" cy="126" rx="38" ry="26" transform="rotate(6 104 126)" fill={`url(#liverGloss_${uid})`} />
            <ellipse cx="158" cy="128" rx="36" ry="25" transform="rotate(-12 158 128)" fill={`url(#liverGloss_${uid})`} />
            {/* Glossy moist highlights on liver */}
            <path d="M 64 82 Q 82 72 98 84" stroke="#F49AA0" strokeWidth="2.8" strokeOpacity="0.48" strokeLinecap="round" />
            <path d="M 114 70 Q 134 62 152 74" stroke="#F49AA0" strokeWidth="3" strokeOpacity="0.52" strokeLinecap="round" />
            <path d="M 88 118 Q 112 110 132 122" stroke="#F49AA0" strokeWidth="2.5" strokeOpacity="0.4" strokeLinecap="round" />
          </g>
        ) : (
          <g>
            {/* Granular ground/minced chicken texture */}
            {[
              [72, 66], [96, 60], [122, 58], [148, 60], [174, 68],
              [62, 86], [84, 82], [108, 78], [134, 80], [160, 82], [188, 86],
              [66, 106], [92, 104], [118, 100], [144, 102], [170, 106], [194, 108],
              [74, 128], [102, 124], [130, 122], [158, 126], [184, 130],
            ].map(([gx, gy], idx) => (
              <circle
                key={idx}
                cx={gx}
                cy={gy}
                r={idx % 3 === 0 ? 15 : 13}
                fill={`url(#mincedPink_${uid})`}
              />
            ))}
            {[
              [76, 72], [104, 68], [138, 66], [164, 74],
              [88, 92], [124, 90], [152, 92], [180, 96],
              [80, 114], [112, 112], [146, 114], [176, 118],
            ].map(([hx, hy], idx) => (
              <circle key={`h_${idx}`} cx={hx} cy={hy} r="5.5" fill="#FBE1DF" fillOpacity="0.7" />
            ))}
          </g>
        )}

        {/* 2. White Printed Sleeve Body with Organic Top Wave */}
        <path
          d="M 46 146 Q 92 162, 130 144 Q 170 128, 214 148 L 214 405 L 46 405 Z"
          fill={`url(#cylBody_${uid})`}
        />

        {/* 3. Yellow Curved Divider & Deep Green Bottom Cylinder Base */}
        <path
          d="M 46 376 Q 110 382, 146 394 Q 182 406, 214 400 L 214 422 L 46 422 Z"
          fill={colors.stripeSecondaryColor || '#FACC15'}
        />
        <path
          d="M 46 388 Q 108 394, 146 406 Q 182 418, 214 412 L 214 508 L 46 508 Z"
          fill={`url(#cylGreen_${uid})`}
        />

        {/* 4. Official Rooster & 3 Green Swooshes */}
        <g transform="translate(130, 196) scale(0.56) translate(-210, -174)">
          <ProductEmblemGraphic
            emblem={emblem}
            customCompanyLogoUrl={customCompanyLogoUrl}
            cx={210}
            cy={174}
            uid={`cyl_${uid}`}
          />
        </g>

        {/* Brand Typography */}
        <text
          x="130"
          y="256"
          textAnchor="middle"
          fill={colors.brandTitleColor || '#0B3D91'}
          fontSize="24"
          fontWeight="900"
          fontFamily="Cairo, sans-serif"
        >
          {brandTitle}
        </text>
        <text
          x="130"
          y="278"
          textAnchor="middle"
          fill={colors.englishTitleColor || '#0B3D91'}
          fontSize="21"
          fontWeight="900"
          fontFamily="Georgia, serif"
          direction="ltr"
        >
          {englishTitle}
        </text>

        {/* Product Title */}
        <text
          x="130"
          y="303"
          textAnchor="middle"
          fill="#0B3D91"
          fontSize="16"
          fontWeight="900"
          fontFamily="Cairo, sans-serif"
        >
          {productTitle}
        </text>
        <text
          x="130"
          y="321"
          textAnchor="middle"
          fill="#1E2320"
          fontSize="13.5"
          fontWeight="800"
          fontFamily="Cairo, sans-serif"
        >
          {subTitle}
        </text>

        {/* Mini Certification Seals Row */}
        <g transform="translate(56, 332)">
          <circle cx="14" cy="12" r="10" fill="#FFFFFF" stroke="#16A34A" strokeWidth="1.5" />
          <text x="14" y="15" textAnchor="middle" fill="#16A34A" fontSize="6" fontWeight="900" fontFamily="Cairo, sans-serif">حلال</text>

          <rect x="30" y="3" width="22" height="17" rx="2" fill="#D91E18" />
          <text x="41" y="14" textAnchor="middle" fill="#FFFFFF" fontSize="6.5" fontWeight="900" fontFamily="sans-serif">TÜV</text>

          <rect x="57" y="3" width="22" height="17" rx="2" fill="#D91E18" />
          <text x="68" y="14" textAnchor="middle" fill="#FFFFFF" fontSize="6.5" fontWeight="900" fontFamily="sans-serif">ISO</text>

          <circle cx="94" cy="12" r="10" fill="#FFFFFF" stroke="#0B3D91" strokeWidth="1.5" />
          <text x="94" y="14" textAnchor="middle" fill="#0B3D91" fontSize="5" fontWeight="900" fontFamily="sans-serif">HACCP</text>

          <circle cx="122" cy="12" r="10" fill="#0B5CAD" />
          <text x="122" y="14.5" textAnchor="middle" fill="#FFFFFF" fontSize="5.5" fontWeight="900" fontFamily="sans-serif">GMP</text>
        </g>

        {/* Blue Keep Frozen Cloud Badge */}
        <g transform="translate(142, 360)">
          <rect x="0" y="0" width="60" height="24" rx="11" fill="#0284C7" stroke="#FFFFFF" strokeWidth="1.5" />
          <text x="30" y="11" textAnchor="middle" fill="#FFFFFF" fontSize="6.2" fontWeight="900" fontFamily="sans-serif" direction="ltr">
            KEEP FROZEN
          </text>
          <text x="30" y="19" textAnchor="middle" fill="#E0F2FE" fontSize="6" fontWeight="700" fontFamily="Cairo, sans-serif">
            يحفظ مجمد -18°
          </text>
        </g>

        {/* White Net Weight Pill on Green Base */}
        <g>
          <rect x="54" y="414" width="114" height="32" rx="14" fill="#FFFFFF" />
          <text
            x="111"
            y="428"
            textAnchor="middle"
            fill="#145D2B"
            fontSize={weightLabel.trim().length > 8 ? '8.8' : '10.2'}
            fontWeight="900"
            fontFamily="Cairo, sans-serif"
          >
            {`الوزن الصافي ${weightLabel}`}
          </text>
          <text
            x="111"
            y="440"
            textAnchor="middle"
            fill="#145D2B"
            fontSize="6.8"
            fontWeight="800"
            fontFamily="sans-serif"
            direction="ltr"
          >
            {`NET WEIGHT ${weightLabel.toUpperCase()}`}
          </text>
        </g>

        {/* Quality Bullets on Green Base */}
        <text x="196" y="458" textAnchor="end" fill="#FFFFFF" fontSize="9.5" fontWeight="700" fontFamily="Cairo, sans-serif">
          جودة عالية ◂
        </text>
        <text x="196" y="473" textAnchor="end" fill="#FFFFFF" fontSize="9.5" fontWeight="700" fontFamily="Cairo, sans-serif">
          تغذية طبيعية ونباتية ◂
        </text>
        <text x="196" y="488" textAnchor="end" fill="#FFFFFF" fontSize="9.5" fontWeight="700" fontFamily="Cairo, sans-serif">
          {isLiver ? 'كبدة دجاج طازجة صافية ◂' : 'مفروم من دجاج منزوع العظم ◂'}
        </text>

        {/* Cylindrical 3D Gloss & Rim Shading */}
        <rect x="44" y="40" width="172" height="466" fill={`url(#cylSheen_${uid})`} />
        <path d="M 86 48 C 78 160, 78 360, 86 492" stroke="#FFFFFF" strokeWidth="6" strokeOpacity="0.28" strokeLinecap="round" />
      </g>

      {/* Outer crisp outline */}
      <path
        d="M 118 42 C 74 44, 48 72, 48 118 L 48 446 C 48 486, 76 502, 118 504 L 142 504 C 184 502, 212 486, 212 446 L 212 118 C 212 72, 186 44, 142 42 Z"
        stroke="#A4B2AA"
        strokeWidth="1.4"
      />
    </svg>
  );
};

export const ZailaiChilledWholeChickenSvg: React.FC<{
  className?: string;
  packagingCopy?: ProductPackagingCopy;
  emblem?: ProductEmblemConfig;
  packagingColors?: ProductPackagingColors;
  customCompanyLogoUrl?: string | null;
  fallbackWeight?: string;
}> = ({
  className = '',
  packagingCopy,
  emblem,
  packagingColors,
  customCompanyLogoUrl,
  fallbackWeight,
}) => {
  const uid = React.useId().replace(/:/g, '');
  const colors = { ...DEFAULT_PACKAGING_COLORS, ...packagingColors };
  const weightLabel = packagingCopy?.weightLabel?.trim() || fallbackWeight?.trim() || '1000g';

  return (
    <svg
      viewBox="0 0 420 400"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-label="دجاج مبرد طازج الزيلعي بدون كيس"
    >
      <defs>
        <radialGradient id={`skinMain_${uid}`} cx="0.42" cy="0.35" r="0.65">
          <stop offset="0%" stopColor="#FFF0E3" />
          <stop offset="45%" stopColor="#FAD3B8" />
          <stop offset="82%" stopColor="#E9AE8B" />
          <stop offset="100%" stopColor="#CB8863" />
        </radialGradient>
        <radialGradient id={`skinLeg_${uid}`} cx="0.38" cy="0.32" r="0.68">
          <stop offset="0%" stopColor="#FFE9D9" />
          <stop offset="55%" stopColor="#F4C5A6" />
          <stop offset="100%" stopColor="#C8825E" />
        </radialGradient>
        <radialGradient id={`chillMist_${uid}`} cx="0.5" cy="0.5" r="0.5">
          <stop offset="0%" stopColor="#E0F4FF" stopOpacity="0.65" />
          <stop offset="100%" stopColor="#E0F4FF" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* Subtle cool chilled mist halo behind dressed chicken */}
      <ellipse cx="220" cy="210" rx="175" ry="130" fill={`url(#chillMist_${uid})`} />

      {/* Ground contact shadow */}
      <ellipse cx="220" cy="348" rx="160" ry="22" fill="#0B140E" fillOpacity="0.28" />

      {/* Fresh parsley & lemon slices garnish on surface */}
      <g>
        <path d="M 96 312 C 74 286, 68 258, 94 244 C 118 262, 118 292, 96 312 Z" fill="#1B7F3A" />
        <path d="M 118 320 C 102 292, 112 262, 138 260 C 150 282, 138 308, 118 320 Z" fill="#2EA44F" />
        <path d="M 338 308 C 362 284, 374 256, 352 240 C 328 254, 322 284, 338 308 Z" fill="#1B7F3A" />
        <circle cx="322" cy="316" r="24" fill="#FACC15" stroke="#FFFBEB" strokeWidth="3" />
        <circle cx="322" cy="316" r="17" fill="#FEF08A" />
      </g>

      {/* WHOLE DRESSED SLAUGHTERED RAW CHICKEN (NO BAG) */}
      <g filter="drop-shadow(0 8px 14px rgba(24,14,8,0.22))">
        {/* Back wing & neck rim */}
        <path
          d="M 134 156 C 110 156, 94 176, 102 200 C 110 218, 134 218, 152 202 Z"
          fill="#DE9E7B"
          stroke="#BC7957"
          strokeWidth="1.2"
        />
        <ellipse cx="122" cy="180" rx="18" ry="24" transform="rotate(-24 122 180)" fill="#E7AC8A" />
        <ellipse cx="122" cy="180" rx="10" ry="14" transform="rotate(-24 122 180)" fill="#B86258" opacity="0.55" />

        {/* Main plump raw chicken breast & torso */}
        <path
          d="M 118 164 C 122 114, 174 84, 240 88 C 304 92, 352 134, 352 202 C 352 268, 304 316, 232 320 C 166 324, 118 286, 112 228 C 110 202, 114 182, 118 164 Z"
          fill={`url(#skinMain_${uid})`}
          stroke="#C5825E"
          strokeWidth="1.4"
        />

        {/* Subtle center keel / breast contour */}
        <path
          d="M 142 152 C 186 124, 250 120, 302 146"
          stroke="#DC9D79"
          strokeWidth="2.4"
          strokeOpacity="0.45"
          strokeLinecap="round"
        />
        <path
          d="M 164 134 C 206 108, 258 108, 294 126"
          stroke="#FFFFFF"
          strokeWidth="8"
          strokeOpacity="0.46"
          strokeLinecap="round"
        />

        {/* Front tucked wing */}
        <path
          d="M 144 198 C 154 168, 198 158, 236 176 C 258 188, 260 222, 236 240 C 204 260, 152 248, 144 198 Z"
          fill={`url(#skinLeg_${uid})`}
          stroke="#BE7A56"
          strokeWidth="1.2"
        />
        <path d="M 162 192 C 184 176, 212 178, 228 192" stroke="#FFFFFF" strokeWidth="4" strokeOpacity="0.38" strokeLinecap="round" />

        {/* Back/top thigh & drumstick */}
        <path
          d="M 250 162 C 266 136, 314 138, 338 168 C 354 190, 344 226, 314 236 C 284 246, 244 218, 246 184 Z"
          fill={`url(#skinLeg_${uid})`}
          stroke="#BD7854"
          strokeWidth="1.2"
        />
        {/* Clean trimmed drumstick bone knuckle */}
        <path
          d="M 326 208 L 364 234 C 370 238, 366 250, 356 248 L 320 224 Z"
          fill="#F5E5D5"
          stroke="#C8A98E"
          strokeWidth="1.1"
        />
        <circle cx="364" cy="240" r="7" fill="#FAF0E4" stroke="#CEB095" strokeWidth="1" />
        <circle cx="358" cy="247" r="6" fill="#FAF0E4" stroke="#CEB095" strokeWidth="1" />

        {/* Front plump thigh & drumstick */}
        <path
          d="M 218 228 C 232 194, 288 188, 318 222 C 338 246, 328 292, 294 306 C 254 322, 212 292, 214 252 Z"
          fill={`url(#skinLeg_${uid})`}
          stroke="#BD7854"
          strokeWidth="1.3"
        />
        <path d="M 244 226 C 268 214, 292 220, 304 238" stroke="#FFFFFF" strokeWidth="5" strokeOpacity="0.42" strokeLinecap="round" />
        <path
          d="M 304 276 L 348 302 C 354 306, 350 318, 340 316 L 296 292 Z"
          fill="#F5E5D5"
          stroke="#C8A98E"
          strokeWidth="1.1"
        />
        <circle cx="348" cy="308" r="7.5" fill="#FAF0E4" stroke="#CEB095" strokeWidth="1" />
        <circle cx="341" cy="315" r="6.5" fill="#FAF0E4" stroke="#CEB095" strokeWidth="1" />

        {/* Chilled water droplets / freshness sparkle */}
        {[
          [184, 152], [218, 132], [260, 146], [284, 250], [202, 224],
        ].map(([dx, dy], idx) => (
          <circle key={idx} cx={dx} cy={dy} r="2.6" fill="#FFFFFF" fillOpacity="0.72" />
        ))}
      </g>

      {/* Floating Al-Zailai Freshness Tag beside the unbagged chicken */}
      <g transform="translate(30, 228)" filter="drop-shadow(0 4px 10px rgba(0,0,0,0.18))">
        <rect x="0" y="0" width="122" height="106" rx="14" fill="#FFFFFF" stroke="#16A34A" strokeWidth="2" />
        <g transform="translate(61, 24) scale(0.28) translate(-210, -174)">
          <ProductEmblemGraphic
            emblem={emblem}
            customCompanyLogoUrl={customCompanyLogoUrl}
            cx={210}
            cy={174}
            uid={`chilled_${uid}`}
          />
        </g>
        <text x="61" y="54" textAnchor="middle" fill={colors.brandTitleColor || '#0B3D91'} fontSize="14" fontWeight="900" fontFamily="Cairo, sans-serif">
          {packagingCopy?.brandTitle || 'الزيلعي'}
        </text>
        <text x="61" y="70" textAnchor="middle" fill="#16A34A" fontSize="10.5" fontWeight="800" fontFamily="Cairo, sans-serif">
          {packagingCopy?.productType || 'دجاج مبرد طازج'}
        </text>
        <rect x="18" y="77" width="86" height="21" rx="10.5" fill={colors.weightBadgeColor || '#D91E18'} />
        <text x="61" y="91.5" textAnchor="middle" fill="#FFFFFF" fontSize={weightLabel.trim().length > 8 ? '9.5' : '11'} fontWeight="900" fontFamily="Cairo, sans-serif" direction="ltr">
          {weightLabel}
        </text>
      </g>
    </svg>
  );
};

export const ZailaiEggTraySvg: React.FC<{
  className?: string;
  packagingCopy?: ProductPackagingCopy;
  emblem?: ProductEmblemConfig;
  packagingColors?: ProductPackagingColors;
  customCompanyLogoUrl?: string | null;
  fallbackWeight?: string;
}> = ({
  className = '',
  packagingCopy,
  emblem,
  packagingColors,
  customCompanyLogoUrl,
  fallbackWeight,
}) => {
  const uid = React.useId().replace(/:/g, '');
  const colors = { ...DEFAULT_PACKAGING_COLORS, ...packagingColors };
  const weightLabel = packagingCopy?.weightLabel?.trim() || fallbackWeight?.trim() || 'طبق 30 بيضة';

  const eggRows = [
    { y: 120, xs: [108, 152, 196, 240, 284, 328], rx: 20, ry: 27 },
    { y: 146, xs: [94, 142, 192, 244, 294, 342], rx: 22, ry: 29 },
    { y: 176, xs: [82, 134, 190, 248, 304, 356], rx: 24, ry: 31 },
    { y: 210, xs: [70, 128, 188, 250, 310, 368], rx: 26, ry: 33 },
  ];

  return (
    <svg
      viewBox="0 0 440 380"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-label="طبق بيض الزيلعي الطازج 30 بيضة"
    >
      <defs>
        <radialGradient id={`trayEggWhite_${uid}`} cx="0.34" cy="0.28" r="0.68">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="65%" stopColor="#FBF6EA" />
          <stop offset="100%" stopColor="#D7C3A5" />
        </radialGradient>
        <radialGradient id={`trayEggCream_${uid}`} cx="0.34" cy="0.28" r="0.68">
          <stop offset="0%" stopColor="#FFFDF9" />
          <stop offset="62%" stopColor="#F5E4C8" />
          <stop offset="100%" stopColor="#C8A57B" />
        </radialGradient>
        <linearGradient id={`pulpFront_${uid}`} x1="220" y1="220" x2="220" y2="335" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#D6BC93" />
          <stop offset="45%" stopColor="#BA9B6E" />
          <stop offset="100%" stopColor="#8F6E42" />
        </linearGradient>
        <linearGradient id={`pulpInterior_${uid}`} x1="220" y1="100" x2="220" y2="245" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#9E7F53" />
          <stop offset="100%" stopColor="#C8AA7D" />
        </linearGradient>
      </defs>

      {/* Contact Ground Shadow */}
      <ellipse cx="220" cy="342" rx="194" ry="22" fill="#18120B" fillOpacity="0.32" />

      {/* Fresh Farm Leaf Accents */}
      <path d="M 38 224 C 14 196, 12 162, 42 148 C 64 166, 62 200, 38 224 Z" fill="#1B7F3A" />
      <path d="M 402 224 C 426 196, 428 162, 398 148 C 376 166, 378 200, 402 224 Z" fill="#2EA44F" />

      {/* Tray Top Molded Rim & Interior Cup Bed */}
      <path
        d="M 74 114 L 366 114 L 414 236 L 26 236 Z"
        fill={`url(#pulpInterior_${uid})`}
        stroke="#8C6B3F"
        strokeWidth="2"
        strokeLinejoin="round"
      />

      {/* Molded Pulp Eggs Grid (Back to Front for true 3D overlap) */}
      {eggRows.map((row, rIdx) => (
        <g key={rIdx}>
          {/* Molded cup rim shadow behind row */}
          <path
            d={`M ${row.xs[0] - 28} ${row.y + 8} Q 220 ${row.y + 18} ${row.xs[row.xs.length - 1] + 28} ${row.y + 8}`}
            stroke="#785A32"
            strokeWidth="6"
            strokeOpacity="0.4"
            strokeLinecap="round"
          />
          {row.xs.map((ex, cIdx) => {
            const isCream = (rIdx + cIdx) % 3 === 1;
            return (
              <g key={`${rIdx}_${cIdx}`}>
                <ellipse
                  cx={ex}
                  cy={row.y + 6}
                  rx={row.rx + 4}
                  ry={row.ry * 0.55}
                  fill="#6E522B"
                  fillOpacity="0.38"
                />
                <ellipse
                  cx={ex}
                  cy={row.y}
                  rx={row.rx}
                  ry={row.ry}
                  fill={`url(#${isCream ? 'trayEggCream' : 'trayEggWhite'}_${uid})`}
                  stroke="#D9C8AE"
                  strokeWidth="0.8"
                />
                <ellipse
                  cx={ex - row.rx * 0.28}
                  cy={row.y - row.ry * 0.34}
                  rx={row.rx * 0.24}
                  ry={row.ry * 0.18}
                  transform={`rotate(-22 ${ex - row.rx * 0.28} ${row.y - row.ry * 0.34})`}
                  fill="#FFFFFF"
                  fillOpacity="0.72"
                />
              </g>
            );
          })}
        </g>
      ))}

      {/* Front Scalloped Pulp Tray Rim & Bevel Wall */}
      <path
        d="M 26 232 Q 70 214 102 232 Q 130 214 160 232 Q 190 214 220 232 Q 250 214 280 232 Q 310 214 338 232 Q 370 214 414 232 L 392 324 C 386 334, 374 338, 358 338 L 82 338 C 66 338, 54 334, 48 324 Z"
        fill={`url(#pulpFront_${uid})`}
        stroke="#7D5E36"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      {/* Molded pulp vertical rib texture */}
      {[96, 158, 220, 282, 344].map((rx) => (
        <line key={rx} x1={rx} y1="234" x2={rx} y2="328" stroke="#7A5A32" strokeWidth="2.5" strokeOpacity="0.28" />
      ))}

      {/* Crisp Zailai Tray Band Label on Front Wall */}
      <g transform="translate(88, 248)" filter="drop-shadow(0 3px 6px rgba(0,0,0,0.22))">
        <rect x="0" y="0" width="264" height="74" rx="14" fill="#FFFFFF" stroke="#16A34A" strokeWidth="2" />
        <path d="M 0 58 L 264 58 L 264 62 Q 264 74 250 74 L 14 74 Q 0 74 0 62 Z" fill={colors.stripePrimaryColor || '#16A34A'} />
        <g transform="translate(42, 31) scale(0.32) translate(-210, -174)">
          <ProductEmblemGraphic
            emblem={emblem}
            customCompanyLogoUrl={customCompanyLogoUrl}
            cx={210}
            cy={174}
            uid={`eggtray_${uid}`}
          />
        </g>
        <text x="128" y="27" textAnchor="middle" fill={colors.brandTitleColor || '#0B3D91'} fontSize="18" fontWeight="900" fontFamily="Cairo, sans-serif">
          {packagingCopy?.brandTitle || 'الزيلعي'}
        </text>
        <text x="128" y="45" textAnchor="middle" fill="#16A34A" fontSize="11.5" fontWeight="800" fontFamily="Cairo, sans-serif">
          {packagingCopy?.badgePrimary || 'بيض مزارع بلدي 100%'}
        </text>
        <rect x="174" y="14" width="80" height="28" rx="14" fill={colors.weightBadgeColor || '#D91E18'} />
        <text x="214" y="32" textAnchor="middle" fill="#FFFFFF" fontSize={weightLabel.trim().length > 10 ? '9.5' : '11'} fontWeight="900" fontFamily="Cairo, sans-serif">
          {weightLabel}
        </text>
      </g>
    </svg>
  );
};

export const ZailaiLiverTraySvg: React.FC<{
  className?: string;
  packagingCopy?: ProductPackagingCopy;
  emblem?: ProductEmblemConfig;
  packagingColors?: ProductPackagingColors;
  customCompanyLogoUrl?: string | null;
  fallbackWeight?: string;
}> = ({
  className = '',
  packagingCopy,
  emblem,
  packagingColors,
  customCompanyLogoUrl,
  fallbackWeight,
}) => {
  const uid = React.useId().replace(/:/g, '');
  const colors = { ...DEFAULT_PACKAGING_COLORS, ...packagingColors };
  const weightLabel = packagingCopy?.weightLabel?.trim() || fallbackWeight?.trim() || '450g';

  return (
    <svg viewBox="0 0 440 330" fill="none" xmlns="http://www.w3.org/2000/svg" className={className} aria-label="طبق كبدة دجاج الزيلعي">
      <defs>
        <linearGradient id={`trayRim_${uid}`} x1="220" y1="36" x2="220" y2="296" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="70%" stopColor="#ECEFEF" />
          <stop offset="100%" stopColor="#C8D1CC" />
        </linearGradient>
        <radialGradient id={`trayLiver_${uid}`} cx="0.38" cy="0.32" r="0.72">
          <stop offset="0%" stopColor="#AD303C" />
          <stop offset="55%" stopColor="#72161E" />
          <stop offset="100%" stopColor="#3B080D" />
        </radialGradient>
        <clipPath id={`trayClip_${uid}`}>
          <rect x="26" y="34" width="388" height="248" rx="34" />
        </clipPath>
      </defs>

      {/* Ground shadow */}
      <ellipse cx="220" cy="300" rx="194" ry="18" fill="#0B130E" fillOpacity="0.34" />

      {/* Outer White Foam Tray Frame */}
      <rect x="18" y="26" width="404" height="264" rx="40" fill={`url(#trayRim_${uid})`} stroke="#B8C3BC" strokeWidth="2" />
      <rect x="30" y="38" width="380" height="240" rx="30" fill="#520D14" stroke="#DCE2DF" strokeWidth="3" />

      <g clipPath={`url(#trayClip_${uid})`}>
        {/* Rich Fresh Chicken Liver Pieces Inside Right Window */}
        <g>
          {[
            { cx: 245, cy: 96, rx: 46, ry: 32, rot: -14 },
            { cx: 328, cy: 92, rx: 48, ry: 34, rot: 16 },
            { cx: 222, cy: 165, rx: 52, ry: 34, rot: 12 },
            { cx: 304, cy: 158, rx: 54, ry: 36, rot: -8 },
            { cx: 372, cy: 166, rx: 44, ry: 34, rot: 20 },
            { cx: 246, cy: 230, rx: 54, ry: 34, rot: -10 },
            { cx: 332, cy: 228, rx: 56, ry: 36, rot: 6 },
          ].map((lobe, idx) => (
            <g key={idx}>
              <ellipse
                cx={lobe.cx}
                cy={lobe.cy}
                rx={lobe.rx}
                ry={lobe.ry}
                transform={`rotate(${lobe.rot} ${lobe.cx} ${lobe.cy})`}
                fill={`url(#trayLiver_${uid})`}
                stroke="#3A080C"
                strokeWidth="1.2"
              />
              <path
                d={`M ${lobe.cx - 18} ${lobe.cy - 14} Q ${lobe.cx} ${lobe.cy - 22} ${lobe.cx + 16} ${lobe.cy - 10}`}
                stroke="#F5A1A8"
                strokeWidth="3"
                strokeOpacity="0.46"
                strokeLinecap="round"
              />
            </g>
          ))}
        </g>

        {/* Left White Zailai Film Label Sleeve + Curved Green/Yellow Divider (matching IMG_________________07042a3a) */}
        <path d="M 24 28 L 210 28 C 194 110, 194 198, 210 286 L 24 286 Z" fill="#FFFFFF" />
        <path d="M 192 28 C 176 110, 176 198, 192 286 L 208 286 C 192 198, 192 110, 208 28 Z" fill={colors.stripePrimaryColor || '#16A34A'} />
        <path d="M 184 28 C 168 110, 168 198, 184 286 L 194 286 C 178 198, 178 110, 194 28 Z" fill={colors.stripeSecondaryColor || '#FACC15'} />

        {/* Glossy Plastic Cling-Film Diagonal Reflection Over Entire Tray */}
        <path d="M 28 52 L 404 34 L 386 78 L 28 96 Z" fill="#FFFFFF" fillOpacity="0.22" />
        <path d="M 218 232 L 412 204 L 412 232 L 222 256 Z" fill="#FFFFFF" fillOpacity="0.16" />
      </g>

      {/* Left Brand Typography on Tray Label */}
      <g transform="translate(108, 74) scale(0.48) translate(-210, -174)">
        <ProductEmblemGraphic emblem={emblem} customCompanyLogoUrl={customCompanyLogoUrl} cx={210} cy={174} uid={`tray_${uid}`} />
      </g>
      <text x="108" y="128" textAnchor="middle" fill={colors.brandTitleColor || '#0B3D91'} fontSize="22" fontWeight="900" fontFamily="Cairo, sans-serif">
        {packagingCopy?.brandTitle || 'الزيلعي'}
      </text>
      <text x="108" y="150" textAnchor="middle" fill={colors.englishTitleColor || '#0B3D91'} fontSize="18" fontWeight="900" fontFamily="Georgia, serif" direction="ltr">
        {packagingCopy?.englishTitle || 'Zailai'}
      </text>
      <text x="108" y="176" textAnchor="middle" fill="#16A34A" fontSize="14.5" fontWeight="900" fontFamily="Cairo, sans-serif">
        {packagingCopy?.badgePrimary || 'بلدي 100%'}
      </text>
      <text x="108" y="200" textAnchor="middle" fill="#1E2421" fontSize="13.5" fontWeight="900" fontFamily="Cairo, sans-serif">
        {packagingCopy?.productType || 'كبدة دجاج مجمدة'}
      </text>
      <text x="108" y="218" textAnchor="middle" fill="#0B3D91" fontSize="10" fontWeight="700" fontFamily="Georgia, serif" direction="ltr">
        Frozen Chicken Liver
      </text>
      <rect x="66" y="232" width="84" height="26" rx="13" fill={colors.weightBadgeColor || '#D91E18'} />
      <text x="108" y="249" textAnchor="middle" fill="#FFFFFF" fontSize="12" fontWeight="900" fontFamily="Cairo, sans-serif" direction="ltr">
        {weightLabel}
      </text>
    </svg>
  );
};

export const FreshEggsBowlSvg: React.FC<{
  className?: string;
  weightLabel?: string;
  badgeColor?: string;
}> = ({ className = '', weightLabel, badgeColor = '#D62323' }) => (
  <svg
    viewBox="0 0 460 380"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-label="سلة بيض الزيلعي الطازج"
  >
    <defs>
      <radialGradient id="eggGrad1" cx="0.35" cy="0.3" r="0.65">
        <stop offset="0%" stopColor="#FFFFFF" />
        <stop offset="65%" stopColor="#FBF6EA" />
        <stop offset="100%" stopColor="#DFD0B5" />
      </radialGradient>
      <radialGradient id="eggGrad2" cx="0.35" cy="0.3" r="0.65">
        <stop offset="0%" stopColor="#FFFDF9" />
        <stop offset="60%" stopColor="#F5E5C8" />
        <stop offset="100%" stopColor="#C9A87C" />
      </radialGradient>
      <linearGradient id="woodBowl" x1="230" y1="175" x2="230" y2="335" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#B87B43" />
        <stop offset="50%" stopColor="#945C2C" />
        <stop offset="100%" stopColor="#653B19" />
      </linearGradient>
    </defs>

    <ellipse cx="230" cy="336" rx="165" ry="26" fill="#2A1D12" fillOpacity="0.22" />
    <path d="M84 228C60 202 52 168 78 152C102 170 105 205 84 228Z" fill="#1B7F3A" />
    <path d="M102 225C88 195 95 162 122 156C136 180 124 210 102 225Z" fill="#2EA44F" />
    <path d="M362 232C382 204 396 174 374 152C348 168 340 202 362 232Z" fill="#1B7F3A" />

    <ellipse cx="230" cy="204" rx="154" ry="52" fill="#784820" />
    <ellipse cx="230" cy="208" rx="142" ry="44" fill="#522F13" />
    <ellipse cx="230" cy="212" rx="126" ry="34" fill="#E8D2A6" fillOpacity="0.55" />

    <ellipse cx="164" cy="176" rx="42" ry="54" transform="rotate(-12 164 176)" fill="url(#eggGrad2)" />
    <ellipse cx="232" cy="166" rx="44" ry="56" fill="url(#eggGrad1)" />
    <ellipse cx="298" cy="178" rx="42" ry="54" transform="rotate(14 298 178)" fill="url(#eggGrad2)" />
    <ellipse cx="196" cy="202" rx="44" ry="55" transform="rotate(-6 196 202)" fill="url(#eggGrad1)" />
    <ellipse cx="268" cy="204" rx="44" ry="55" transform="rotate(8 268 204)" fill="url(#eggGrad1)" />

    <path
      d="M76 204C76 286 142 332 230 332C318 332 384 286 384 204C352 240 296 254 230 254C164 254 108 240 76 204Z"
      fill="url(#woodBowl)"
    />
    <path
      d="M84 214C120 245 172 258 230 258C288 258 340 245 376 214"
      stroke="#D3965B"
      strokeWidth="3"
      strokeLinecap="round"
      strokeOpacity="0.6"
    />

    <path d="M326 320C356 306 384 286 404 258" stroke="#D49A1A" strokeWidth="3" strokeLinecap="round" />
    <ellipse cx="378" cy="282" rx="9" ry="4.5" transform="rotate(-35 378 282)" fill="#F5B800" />
    <ellipse cx="394" cy="264" rx="9" ry="4.5" transform="rotate(-35 394 264)" fill="#F5B800" />
    <ellipse cx="362" cy="296" rx="9" ry="4.5" transform="rotate(-35 362 296)" fill="#F5B800" />

    {weightLabel?.trim() && (
      <g>
        <rect
          x="156"
          y="274"
          width="148"
          height="36"
          rx="18"
          fill={badgeColor}
          stroke="#FFFFFF"
          strokeWidth="2.5"
        />
        <text
          x="230"
          y="297"
          textAnchor="middle"
          fill="#FFFFFF"
          fontSize={weightLabel.trim().length > 12 ? '11.5' : '14'}
          fontWeight="800"
          fontFamily="Cairo, sans-serif"
        >
          {weightLabel}
        </text>
      </g>
    )}
  </svg>
);

export const SceneArtwork: React.FC<{
  presetScene: ScenePresetId;
  baseColor: string;
  accentColor: string;
}> = ({ presetScene, baseColor, accentColor }) => {
  switch (presetScene) {
    case 'ref-chicken-dark':
      return (
        <img
          src="/assets/aistudio/IMG-20261129-WA0013_108e2f44.jpg"
          alt="مرجع دجاج الزيلعي الداكن"
          className="h-full w-full object-cover"
          referrerPolicy="no-referrer"
        />
      );
    case 'ref-chicken-kitchen':
      return (
        <img
          src="/assets/aistudio/IMG-20261206-WA0000_8f4f96b1.jpg"
          alt="مرجع دجاج الزيلعي في المطبخ"
          className="h-full w-full object-cover"
          referrerPolicy="no-referrer"
        />
      );
    case 'studio-chicken-kitchen':
      return (
        <img
          src={zailaiChickenKitchenImg}
          alt="صورة استوديو دجاج الزيلعي على طاولة المطبخ الخشبية"
          className="h-full w-full object-cover"
          referrerPolicy="no-referrer"
        />
      );
    case 'ref-minced-duqqa':
      return (
        <img
          src="/assets/aistudio/IMG-20261113-WA0001_f79473f8.jpg"
          alt="مرجع إعلان دقة دجاج الزيلعي"
          className="h-full w-full object-cover"
          referrerPolicy="no-referrer"
        />
      );
    case 'duqqa-emerald-arc':
      return (
        <div
          className="relative h-full w-full overflow-hidden"
          style={{
            background: 'radial-gradient(circle at 38% 58%, #FFFFFF 0%, #FBFDFC 58%, #EEF3EF 100%)',
          }}
        >
          {/* Large Top-Right Emerald Green Quarter-Arc matching IMG-20261113-WA0001 */}
          <svg
            className="absolute inset-0 h-full w-full"
            viewBox="0 0 1080 1080"
            preserveAspectRatio="xMidYMid slice"
          >
            <path
              d="M 615 0 A 465 465 0 0 0 1080 465 L 1080 0 Z"
              fill={baseColor || '#1B7F3A'}
            />
            <ellipse
              cx="450"
              cy="780"
              rx="340"
              ry="95"
              fill="#DCE6DF"
              fillOpacity="0.45"
            />
            {/* Subtle Official Rooster Watermark */}
            <g opacity="0.06" transform="translate(80, 290) scale(1.6)">
              <path
                d="M 105 90 C 110 56, 134 38, 152 52 C 160 32, 182 32, 188 50 C 204 42, 218 58, 204 78 L 224 144 C 194 128, 174 106, 156 106 C 142 106, 136 122, 146 138 C 122 146, 102 124, 105 90 Z"
                fill="#D91E18"
              />
              <path
                d="M 78 168 Q 145 140 228 164"
                stroke="#16A34A"
                strokeWidth="10"
                fill="none"
                strokeLinecap="round"
              />
            </g>
          </svg>
        </div>
      );
    case 'ref-eggs-morning':
      return (
        <img
          src="/assets/aistudio/IMG-20261214-WA0007_588565f2.jpg"
          alt="مرجع بيض الزيلعي الصباحي"
          className="h-full w-full object-cover"
          referrerPolicy="no-referrer"
        />
      );
    case 'ref-friday-mosque':
      return (
        <img
          src="/assets/aistudio/IMG-20261203-WA0012_024694ae.jpg"
          alt="مرجع جمعة مباركة"
          className="h-full w-full object-cover"
          referrerPolicy="no-referrer"
        />
      );
    case 'ref-friday-rajab':
      return (
        <img
          src="/assets/aistudio/IMG-20261210-WA0028_9d0bb679.jpg"
          alt="مرجع جمعة رجب"
          className="h-full w-full object-cover"
          referrerPolicy="no-referrer"
        />
      );

    case 'photo-friday-mosque-golden':
      return (
        <div className="relative h-full w-full overflow-hidden bg-[#ECE8DD]">
          <img
            src={fridayMosqueGoldenImg}
            alt="مئذنة المسجد الذهبية في وقت الشروق"
            className="h-full w-full object-cover"
            referrerPolicy="no-referrer"
          />
          {/* Soft readable left/top sunlit mist so Arabic calligraphy pops clearly */}
          <div
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                'linear-gradient(105deg, rgba(255, 253, 246, 0.72) 0%, rgba(255, 253, 246, 0.48) 46%, rgba(255, 253, 246, 0.08) 72%, transparent 100%)',
            }}
          />
          {/* Signature Zailco subtle emerald curved frame accent on right edge */}
          <svg
            className="pointer-events-none absolute inset-0 h-full w-full"
            viewBox="0 0 1080 1080"
            preserveAspectRatio="xMidYMid slice"
          >
            <path
              d="M 1080 420 C 905 470, 775 565, 745 735 L 725 1080 L 1080 1080 Z"
              fill={baseColor || '#156A31'}
              fillOpacity="0.22"
            />
            <path
              d="M 1080 416 C 902 466, 770 562, 740 735 L 720 1080"
              fill="none"
              stroke={accentColor || '#1B7F3A'}
              strokeOpacity="0.45"
              strokeWidth="4"
            />
          </svg>
        </div>
      );

    case 'photo-friday-quran-tasbih':
      return (
        <div className="relative h-full w-full overflow-hidden bg-[#17281C]">
          <img
            src={fridayQuranTasbihImg}
            alt="المصحف الشريف والمسبحة في إضاءة هادئة"
            className="h-full w-full object-cover"
            referrerPolicy="no-referrer"
          />
          <div
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                'linear-gradient(180deg, rgba(9, 28, 16, 0.56) 0%, rgba(9, 28, 16, 0.24) 44%, rgba(9, 28, 16, 0.52) 100%)',
            }}
          />
        </div>
      );

    case 'photo-friday-mosque-interior':
      return (
        <div className="relative h-full w-full overflow-hidden bg-[#EBF2EE]">
          <img
            src={fridayMosqueInteriorImg}
            alt="أروقة المسجد المضيئة بالرخام الأبيض والزخارف"
            className="h-full w-full object-cover"
            referrerPolicy="no-referrer"
          />
          <div
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                'linear-gradient(180deg, rgba(255, 255, 255, 0.68) 0%, rgba(255, 255, 255, 0.28) 48%, rgba(12, 34, 20, 0.25) 100%)',
            }}
          />
        </div>
      );

    case 'photo-landmark-old-sanaa':
      return (
        <div className="relative h-full w-full overflow-hidden bg-[#2A261E]">
          <img
            src={landmarkOldSanaaImg}
            alt="معالم صنعاء القديمة التاريخية"
            className="h-full w-full object-cover"
            referrerPolicy="no-referrer"
          />
          <div
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                'linear-gradient(180deg, rgba(22, 26, 23, 0.54) 0%, rgba(22, 26, 23, 0.16) 45%, rgba(16, 20, 17, 0.62) 100%)',
            }}
          />
        </div>
      );

    case 'photo-landmark-dar-alhajar':
      return (
        <div className="relative h-full w-full overflow-hidden bg-[#292620]">
          <img
            src={landmarkDarAlhajarImg}
            alt="معلم دار الحجر التاريخي في وادي ظهر"
            className="h-full w-full object-cover"
            referrerPolicy="no-referrer"
          />
          <div
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                'linear-gradient(180deg, rgba(20, 24, 21, 0.52) 0%, rgba(20, 24, 21, 0.15) 44%, rgba(15, 19, 16, 0.62) 100%)',
            }}
          />
        </div>
      );

    case 'photo-landmark-shibam':
      return (
        <div className="relative h-full w-full overflow-hidden bg-[#2B241B]">
          <img
            src={landmarkShibamImg}
            alt="مدينة شبام حضرموت التاريخية"
            className="h-full w-full object-cover"
            referrerPolicy="no-referrer"
          />
          <div
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                'linear-gradient(180deg, rgba(24, 21, 16, 0.5) 0%, rgba(24, 21, 16, 0.14) 44%, rgba(16, 18, 15, 0.62) 100%)',
            }}
          />
        </div>
      );

    case 'studio-dark-green':
      return (
        <div
          className="relative h-full w-full overflow-hidden"
          style={{
            background: `radial-gradient(circle at 50% 48%, #215935 0%, ${baseColor || '#0E2417'} 58%, #07120C 100%)`,
          }}
        >
          <div
            className="absolute -top-24 -left-24 h-[680px] w-[680px] rounded-full opacity-35 blur-3xl"
            style={{ background: `radial-gradient(circle, ${accentColor || '#F5B800'} 0%, transparent 70%)` }}
          />
          <div
            className="absolute bottom-0 inset-x-0 h-[30%] border-t border-white/10"
            style={{ background: 'linear-gradient(180deg, #161B18 0%, #0B0E0C 100%)' }}
          />
          <div
            className="absolute bottom-[25%] left-1/2 -translate-x-1/2 h-40 w-[85%] rounded-full opacity-30 blur-2xl"
            style={{ background: 'radial-gradient(ellipse, #FFFFFF 0%, transparent 72%)' }}
          />
        </div>
      );

    case 'sunlit-kitchen':
      return (
        <div
          className="relative h-full w-full overflow-hidden"
          style={{ background: 'linear-gradient(155deg, #FFFDF7 0%, #F7EFE0 48%, #EADBC0 100%)' }}
        >
          <div
            className="absolute -top-20 right-[-80px] h-[520px] w-[520px] rounded-full opacity-50 blur-3xl"
            style={{ background: `radial-gradient(circle, ${accentColor || '#F5B800'} 0%, transparent 70%)` }}
          />
          <svg className="absolute inset-0 h-full w-full opacity-25" viewBox="0 0 1080 1080" preserveAspectRatio="none">
            <polygon points="1080,0 760,0 240,1080 680,1080" fill="#FFF7E2" />
            <polygon points="700,0 520,0 80,1080 280,1080" fill="#FFFFFF" />
          </svg>
          <div
            className="absolute bottom-0 inset-x-0 h-[31%] border-t border-[#C49A6C]/30"
            style={{ background: 'linear-gradient(180deg, #C7925B 0%, #9E6B3B 55%, #7C4F26 100%)' }}
          />
        </div>
      );

    case 'breakfast-wood':
      return (
        <div
          className="relative h-full w-full overflow-hidden"
          style={{ background: 'linear-gradient(180deg, #FAF8F4 0%, #F0ECE3 60%, #E7E0D3 100%)' }}
        >
          <svg className="absolute inset-0 h-full w-full opacity-25" viewBox="0 0 1080 1080" preserveAspectRatio="none">
            {[110, 220, 340, 470, 590, 720, 840, 960].map((y) => (
              <line key={y} x1="0" y1={y} x2="1080" y2={y} stroke="#CFC5B4" strokeWidth="2" />
            ))}
          </svg>
          <div
            className="absolute -bottom-24 -right-24 h-[460px] w-[460px] rounded-full opacity-20 blur-3xl"
            style={{ background: `radial-gradient(circle, ${baseColor || '#1B7F3A'} 0%, transparent 70%)` }}
          />
          <div
            className="absolute -top-24 -left-24 h-[420px] w-[420px] rounded-full opacity-25 blur-3xl"
            style={{ background: `radial-gradient(circle, ${accentColor || '#F5B800'} 0%, transparent 70%)` }}
          />
        </div>
      );

    case 'golden-mosque-lantern':
      return (
        <div
          className="relative h-full w-full overflow-hidden"
          style={{ background: 'linear-gradient(160deg, #FBF3E2 0%, #F2DFBA 52%, #DFBE88 100%)' }}
        >
          <div
            className="absolute top-[18%] left-[25%] h-[580px] w-[580px] rounded-full opacity-55 blur-3xl"
            style={{ background: `radial-gradient(circle, #FFF8E6 0%, ${accentColor || '#F5B800'}44 60%, transparent 80%)` }}
          />
          <svg className="absolute inset-0 h-full w-full" viewBox="0 0 1080 1080" preserveAspectRatio="xMidYMid slice">
            <path
              d="M70 1080V440C70 210 280 80 540 80C800 80 1010 210 1010 440V1080H890V450C890 270 740 170 540 170C340 170 190 270 190 450V1080H70Z"
              fill="#D4B27D"
              fillOpacity="0.28"
            />
            <line x1="255" y1="0" x2="255" y2="175" stroke="#8C6226" strokeWidth="4" />
            <path d="M225 185L255 155L285 185L278 275L255 305L232 275L225 185Z" fill="#FFF2C2" stroke="#8C6226" strokeWidth="4" />
            <circle cx="255" cy="228" r="24" fill="#F5B800" fillOpacity="0.8" />
            <path d="M680 780C680 680 755 615 840 615C925 615 1000 680 1000 780H680Z" fill="#C49A5B" fillOpacity="0.22" />
            <rect x="650" y="540" width="18" height="240" fill="#C49A5B" fillOpacity="0.22" />
            <path d="M645 540L659 500L673 540H645Z" fill="#C49A5B" fillOpacity="0.25" />
          </svg>
        </div>
      );

    case 'mosque-window':
      return (
        <div
          className="relative h-full w-full overflow-hidden"
          style={{ background: 'linear-gradient(180deg, #CBE8FA 0%, #E8F4FA 55%, #DFEAD8 100%)' }}
        >
          <div
            className="absolute top-10 left-1/2 -translate-x-1/2 h-[420px] w-[620px] rounded-full opacity-70 blur-3xl"
            style={{ background: 'radial-gradient(circle, #FFFFFF 0%, transparent 72%)' }}
          />
          <svg className="absolute inset-0 h-full w-full" viewBox="0 0 1080 1080" preserveAspectRatio="xMidYMid slice">
            <path d="M310 730C310 560 410 470 540 470C670 470 770 560 770 730H310Z" fill="#FFFFFF" fillOpacity="0.92" />
            <rect x="240" y="340" width="24" height="390" fill="#FFFFFF" fillOpacity="0.88" />
            <path d="M232 340L252 280L272 340H232Z" fill="#D4A62A" />
            <rect x="816" y="340" width="24" height="390" fill="#FFFFFF" fillOpacity="0.88" />
            <path d="M808 340L828 280L848 340H808Z" fill="#D4A62A" />
            <rect x="0" y="730" width="1080" height="120" fill="#41914F" fillOpacity="0.28" />
            <rect x="0" y="835" width="1080" height="245" fill="#F2ECE0" />
          </svg>
        </div>
      );

    case 'emerald-arabesque':
      return (
        <div
          className="relative h-full w-full overflow-hidden"
          style={{
            background: `radial-gradient(circle at 50% 38%, #228B44 0%, ${baseColor || '#135729'} 55%, #0B3318 100%)`,
          }}
        >
          <svg className="absolute inset-0 h-full w-full opacity-12" viewBox="0 0 1080 1080" preserveAspectRatio="xMidYMid slice">
            <defs>
              <pattern id="arabesquePattern" width="120" height="120" patternUnits="userSpaceOnUse">
                <polygon
                  points="60,8 74,46 112,60 74,74 60,112 46,74 8,60 46,46"
                  fill="none"
                  stroke="#F5B800"
                  strokeWidth="2"
                />
                <circle cx="60" cy="60" r="22" fill="none" stroke="#FFFFFF" strokeWidth="1.2" />
              </pattern>
            </defs>
            <rect width="1080" height="1080" fill="url(#arabesquePattern)" />
          </svg>
          <div
            className="absolute inset-8 rounded-3xl border-2 pointer-events-none"
            style={{ borderColor: `${accentColor || '#F5B800'}55` }}
          />
        </div>
      );

    case 'eid-festive-gold':
      return (
        <div
          className="relative h-full w-full overflow-hidden"
          style={{ background: 'linear-gradient(155deg, #103A21 0%, #1B6334 45%, #0D2D19 100%)' }}
        >
          <div
            className="absolute top-16 left-1/2 -translate-x-1/2 h-[480px] w-[480px] rounded-full opacity-30 blur-3xl"
            style={{ background: `radial-gradient(circle, ${accentColor || '#F5B800'} 0%, transparent 72%)` }}
          />
          <svg className="absolute inset-0 h-full w-full" viewBox="0 0 1080 1080" preserveAspectRatio="xMidYMid slice">
            <path
              d="M275 180C220 200 185 256 196 318C207 380 264 422 325 412C276 402 240 358 240 305C240 250 265 205 275 180Z"
              fill="#F5B800"
              fillOpacity="0.88"
            />
            <circle cx="350" cy="235" r="7" fill="#F5B800" />
            <circle cx="820" cy="195" r="8" fill="#F5B800" />
            <circle cx="885" cy="285" r="5" fill="#FFFFFF" fillOpacity="0.7" />
            <rect x="34" y="34" width="1012" height="1012" rx="28" fill="none" stroke="#F5B800" strokeOpacity="0.4" strokeWidth="3" />
          </svg>
        </div>
      );

    case 'yemen-patriotic-gold':
      return (
        <div
          className="relative h-full w-full overflow-hidden"
          style={{ background: 'linear-gradient(180deg, #FFFFFF 0%, #FAF8F3 58%, #F0ECE2 100%)' }}
        >
          <svg className="absolute inset-0 h-full w-full" viewBox="0 0 1080 1080" preserveAspectRatio="none">
            <path d="M0 0H1080V132C780 62 310 180 0 105V0Z" fill="#CE1126" />
            <path d="M0 105C310 180 780 62 1080 132V144C780 74 310 192 0 117V105Z" fill="#D4A017" />
            <path d="M0 1080H1080V940C760 1008 310 892 0 968V1080Z" fill="#181A19" />
            <path d="M0 956C310 880 760 996 1080 928V940C760 1008 310 892 0 968V956Z" fill="#D4A017" />
            <circle cx="540" cy="540" r="395" fill="none" stroke="#D4A017" strokeOpacity="0.22" strokeWidth="3" />
            <circle cx="540" cy="540" r="375" fill="none" stroke="#CE1126" strokeOpacity="0.1" strokeWidth="1.5" />
          </svg>
        </div>
      );

    case 'wedding-floral-gold':
      return (
        <div
          className="relative h-full w-full overflow-hidden"
          style={{ background: 'radial-gradient(circle at 50% 45%, #FFFDF9 0%, #FAF0DF 62%, #EEDDC1 100%)' }}
        >
          <svg className="absolute inset-0 h-full w-full" viewBox="0 0 1080 1080" preserveAspectRatio="xMidYMid slice">
            <rect x="44" y="44" width="992" height="992" rx="18" fill="none" stroke="#C89B3C" strokeWidth="3.5" />
            <rect x="62" y="62" width="956" height="956" rx="12" fill="none" stroke="#C89B3C" strokeOpacity="0.45" strokeWidth="1.5" />
            <g opacity="0.72">
              <path d="M980 90C910 120 865 170 845 235C890 195 940 160 980 90Z" fill="#D9B363" />
              <path d="M990 140C935 155 895 190 875 240C920 220 960 190 990 140Z" fill="#C89B3C" />
              <circle cx="935" cy="145" r="14" fill="#F4DFB6" stroke="#C89B3C" strokeWidth="2" />
              <circle cx="895" cy="185" r="10" fill="#FFFFFF" stroke="#C89B3C" strokeWidth="2" />
            </g>
            <g opacity="0.72">
              <path d="M100 990C170 960 215 910 235 845C190 885 140 920 100 990Z" fill="#D9B363" />
              <path d="M90 940C145 925 185 890 205 840C160 860 120 890 90 940Z" fill="#C89B3C" />
              <circle cx="145" cy="935" r="14" fill="#F4DFB6" stroke="#C89B3C" strokeWidth="2" />
              <circle cx="185" cy="895" r="10" fill="#FFFFFF" stroke="#C89B3C" strokeWidth="2" />
            </g>
          </svg>
        </div>
      );

    case 'wedding-royal-crest':
      return (
        <div
          className="relative h-full w-full overflow-hidden"
          style={{
            background: 'radial-gradient(circle at 72% 42%, #FFF9EC 0%, #F4E9D4 48%, #E5D7BE 100%)',
          }}
        >
          {/* Warm Sky / Golden Bokeh Aura */}
          <div
            className="absolute top-[-10%] right-[4%] h-[620px] w-[620px] rounded-full opacity-60 blur-3xl"
            style={{ background: `radial-gradient(circle, #FFFDF7 0%, ${accentColor || '#C89B3C'}55 58%, transparent 80%)` }}
          />
          <svg className="absolute inset-0 h-full w-full" viewBox="0 0 1080 1080" preserveAspectRatio="xMidYMid slice">
            {/* Golden Ornamental Arch Backdrop behind right portrait zone */}
            <path
              d="M 595 960 L 595 390 C 595 200, 710 110, 815 110 C 920 110, 1020 200, 1020 390 L 1020 960 Z"
              fill="#FFFDF7"
              fillOpacity="0.62"
              stroke="#C89B3C"
              strokeOpacity="0.45"
              strokeWidth="3"
            />
            <circle cx="810" cy="360" r="215" fill="none" stroke="#C89B3C" strokeOpacity="0.22" strokeWidth="2.5" strokeDasharray="10 8" />
            <circle cx="810" cy="360" r="175" fill="none" stroke="#C89B3C" strokeOpacity="0.32" strokeWidth="1.5" />
            {/* Left subtle cream silk floral corner */}
            <g opacity="0.72">
              <circle cx="620" cy="495" r="28" fill="#FFFFFF" stroke="#DFCFAF" strokeWidth="2" />
              <circle cx="595" cy="540" r="22" fill="#FBF4E4" stroke="#DFCFAF" strokeWidth="1.5" />
              <circle cx="1005" cy="495" r="26" fill="#FFFFFF" stroke="#DFCFAF" strokeWidth="2" />
              <circle cx="980" cy="545" r="20" fill="#FBF4E4" stroke="#DFCFAF" strokeWidth="1.5" />
            </g>
            {/* Flowing Golden Satin Silk Waves at bottom */}
            <path
              d="M 0 825 Q 290 735 585 835 T 1080 790 L 1080 1080 L 0 1080 Z"
              fill="#DFC48C"
              fillOpacity="0.46"
            />
            <path
              d="M 0 890 Q 340 815 680 905 T 1080 860 L 1080 1080 L 0 1080 Z"
              fill="#FAF3E3"
              fillOpacity="0.88"
            />
            <path
              d="M 0 925 Q 380 875 720 945 T 1080 915"
              fill="none"
              stroke="#C89B3C"
              strokeOpacity="0.55"
              strokeWidth="2.5"
            />
          </svg>
        </div>
      );

    case 'wedding-emerald-eagle':
      return (
        <div
          className="relative h-full w-full overflow-hidden"
          style={{
            background: 'radial-gradient(circle at 38% 45%, #F2E2AD 0%, #D9BD6E 45%, #8D7C46 100%)',
          }}
        >
          <svg className="absolute inset-0 h-full w-full" viewBox="0 0 1080 1080" preserveAspectRatio="xMidYMid slice">
            {/* Subtle Gold-Embossed Ceremonial Crest Emblem Watermark on Left */}
            <g opacity="0.22" stroke="#5A4519" fill="#B58E36" strokeWidth="3">
              <path d="M 190 420 C 120 350, 95 270, 125 225 C 165 255, 225 295, 275 340 C 325 295, 385 255, 425 225 C 455 270, 430 350, 360 420 L 325 570 C 295 615, 255 615, 225 570 Z" />
              <ellipse cx="275" cy="435" rx="58" ry="82" fill="#DFC378" />
              <path d="M 155 585 Q 275 660 395 585" fill="none" strokeWidth="14" strokeLinecap="round" />
            </g>
            {/* Right Emerald Side Panel (#0E3B23) with Double Gold Borders */}
            <rect
              x="768"
              y="26"
              width="286"
              height="950"
              rx="22"
              fill={baseColor || '#0E3B23'}
              stroke="#E7C873"
              strokeWidth="4"
            />
            <rect
              x="782"
              y="40"
              width="258"
              height="922"
              rx="16"
              fill="none"
              stroke="#E7C873"
              strokeOpacity="0.45"
              strokeWidth="1.5"
            />
            {/* Bottom Dark Emerald Footer Ribbon */}
            <rect x="0" y="998" width="1080" height="82" fill="#0A2B1A" />
            <line x1="0" y1="998" x2="1080" y2="998" stroke="#E7C873" strokeWidth="3" />
            {/* Gold Corner Filigree */}
            <rect x="20" y="20" width="1040" height="962" rx="14" fill="none" stroke="#E7C873" strokeOpacity="0.45" strokeWidth="2" />
          </svg>
        </div>
      );

    case 'friday-sunlit-marble':
      return (
        <div
          className="relative h-full w-full overflow-hidden"
          style={{
            background: 'linear-gradient(155deg, #F5FAFC 0%, #E7F1F4 52%, #DCE8E3 100%)',
          }}
        >
          <div
            className="absolute top-[-12%] left-[10%] h-[560px] w-[560px] rounded-full opacity-75 blur-3xl"
            style={{ background: 'radial-gradient(circle, #FFFFFF 0%, transparent 72%)' }}
          />
          <svg className="absolute inset-0 h-full w-full" viewBox="0 0 1080 1080" preserveAspectRatio="xMidYMid slice">
            {/* Subtle Calligraphy Arc Watermark on Left */}
            <g opacity="0.08" fill="#1B7F3A">
              <path d="M -20 180 C 120 190, 175 290, 95 370 C 40 420, -10 470, 80 550 C 170 630, 120 770, -20 820 Z" />
            </g>
            {/* Sunlit Marble Mosque Arches & Minaret Silhouette on Right */}
            <g>
              {/* Tall Minaret */}
              <rect x="708" y="220" width="38" height="440" fill="#F2ECE1" stroke="#DFD5C5" strokeWidth="2" />
              <path d="M 702 220 L 727 120 L 752 220 Z" fill="#E8DEC9" />
              <circle cx="727" cy="112" r="7" fill="#D4A017" />
              {/* Large White Marble Dome */}
              <path d="M 650 560 C 650 400, 760 325, 865 325 C 970 325, 1070 400, 1070 560 Z" fill="#FFFFFF" stroke="#E2DACB" strokeWidth="2" />
              {/* Colonnade Arches */}
              <path
                d="M 550 1080 L 550 610 Q 635 495 720 610 L 720 1080 L 755 1080 L 755 610 Q 845 480 935 610 L 935 1080 L 970 1080 L 970 610 Q 1030 510 1080 610 L 1080 1080 Z"
                fill="#FFFFFF"
                fillOpacity="0.88"
                stroke="#DED5C5"
                strokeWidth="2"
              />
              {/* Soft Misty Foreground Wash */}
              <rect x="0" y="790" width="1080" height="290" fill="url(#marbleMist)" opacity="0.6" />
            </g>
            <defs>
              <linearGradient id="marbleMist" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0" />
                <stop offset="100%" stopColor="#DCE6DF" stopOpacity="0.9" />
              </linearGradient>
            </defs>
          </svg>
        </div>
      );

    case 'friday-emerald-curve':
      return (
        <div
          className="relative h-full w-full overflow-hidden"
          style={{
            background: `radial-gradient(circle at 38% 36%, #2F8E46 0%, ${baseColor || '#156A31'} 55%, #0B401D 100%)`,
          }}
        >
          <svg className="absolute inset-0 h-full w-full" viewBox="0 0 1080 1080" preserveAspectRatio="xMidYMid slice">
            {/* Subtle Mandala / Islamic Star Halo Top-Left */}
            <g opacity="0.12" stroke="#FFFFFF" strokeWidth="2.5" fill="none">
              <circle cx="240" cy="240" r="190" />
              <circle cx="240" cy="240" r="145" strokeDasharray="12 10" />
              <polygon points="240,65 290,185 415,240 290,295 240,415 190,295 65,240 190,185" />
            </g>
            {/* Large Sweeping Olive-Gold Curve Arc */}
            <path
              d="M -60 220 C 120 40, 520 -40, 860 120 C 1020 195, 1110 340, 1130 560"
              fill="none"
              stroke={accentColor || '#A8A81E'}
              strokeOpacity="0.35"
              strokeWidth="22"
            />
            <path
              d="M -40 940 C 260 1060, 740 1050, 1120 820"
              fill="none"
              stroke={accentColor || '#A8A81E'}
              strokeOpacity="0.32"
              strokeWidth="18"
            />
            {/* Soft Luminous Rounded Card Frame */}
            <rect
              x="160"
              y="305"
              width="760"
              height="450"
              rx="38"
              fill="#FFFFFF"
              fillOpacity="0.08"
              stroke="#BFEAC9"
              strokeOpacity="0.35"
              strokeWidth="3"
            />
          </svg>
        </div>
      );

    case 'mawlid-white-botanical':
      return (
        <div
          className="relative h-full w-full overflow-hidden"
          style={{
            background: 'radial-gradient(circle at 40% 40%, #FFFFFF 0%, #FBFDFB 68%, #EEF4EE 100%)',
          }}
        >
          <svg className="absolute inset-0 h-full w-full" viewBox="0 0 1080 1080" preserveAspectRatio="xMidYMid slice">
            {/* Soft Curved Olive-Gold Corner Ribbon */}
            <path
              d="M 0 0 L 290 0 C 245 145, 145 245, 0 290 Z"
              fill="#F7F3E3"
            />
            <path
              d="M 290 0 C 245 145, 145 245, 0 290"
              fill="none"
              stroke="#B0933D"
              strokeWidth="4"
            />
            {/* Stylized Green Dome & Minaret Silhouette Bottom-Right */}
            <g opacity="0.22">
              <rect x="850" y="540" width="24" height="320" fill="#1B7F3A" />
              <path d="M 844 540 L 862 465 L 880 540 Z" fill="#1B7F3A" />
              <path d="M 650 960 C 650 760, 745 675, 840 675 C 935 675, 1020 760, 1020 960 Z" fill="#1B7F3A" />
            </g>
            {/* Fresh Green Botanical Leaves Framing Corners */}
            <g opacity="0.82">
              <path d="M 1080 0 C 980 20, 915 70, 885 135 C 950 115, 1020 75, 1080 0 Z" fill="#49A832" />
              <path d="M 1080 75 C 1010 90, 955 130, 930 185 C 985 165, 1035 135, 1080 75 Z" fill="#1B7F3A" />
              <path d="M 0 1080 C 70 980, 130 925, 200 895 C 175 960, 125 1020, 0 1080 Z" fill="#49A832" />
              <path d="M 75 1080 C 130 1005, 185 965, 250 945 C 220 995, 170 1040, 75 1080 Z" fill="#1B7F3A" />
            </g>
          </svg>
        </div>
      );

    case 'quality-shield-pedestal':
      return (
        <div
          className="relative h-full w-full overflow-hidden"
          style={{
            background: 'radial-gradient(circle at 50% 45%, #FFFFFF 0%, #F1F5F2 65%, #E3EBE5 100%)',
          }}
        >
          <svg className="absolute inset-0 h-full w-full" viewBox="0 0 1080 1080" preserveAspectRatio="xMidYMid slice">
            {/* Top Center Emerald Tab */}
            <path d="M 435 0 H 645 V 92 Q 645 112 625 112 H 455 Q 435 112 435 92 Z" fill={baseColor || '#12642D'} />
            {/* Centered Gold Shield Crest Arch */}
            <path
              d="M 540 280 C 660 325, 760 330, 815 330 L 815 620 C 815 740, 690 820, 540 855 C 390 820, 265 740, 265 620 L 265 330 C 320 330, 420 325, 540 280 Z"
              fill="#E4F2F8"
              stroke={accentColor || '#C89B3C'}
              strokeWidth="12"
            />
            <path
              d="M 540 296 C 650 336, 745 342, 798 342 L 798 616 C 798 725, 680 802, 540 835 C 400 802, 282 725, 282 616 L 282 342 C 335 342, 430 336, 540 296 Z"
              fill="none"
              stroke="#FFFFFF"
              strokeOpacity="0.65"
              strokeWidth="4"
            />
            {/* Top Shield Inspection Medallion Seal */}
            <circle cx="540" cy="306" r="56" fill="#F2D06B" stroke="#A67A1E" strokeWidth="4" />
            <circle cx="540" cy="306" r="34" fill="#16A34A" stroke="#FFFFFF" strokeWidth="3" />
            <path d="M 526 306 L 537 318 L 556 295" fill="none" stroke="#FFFFFF" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
            {/* Marble & Emerald Pedestal */}
            <ellipse cx="540" cy="842" rx="285" ry="52" fill="#0D4D23" />
            <ellipse cx="540" cy="816" rx="285" ry="48" fill="#FFFFFF" stroke="#D5A94E" strokeWidth="6" />
            <ellipse cx="540" cy="816" rx="248" ry="34" fill="#F2F6F4" />
          </svg>
        </div>
      );

    case 'journey-geometric-overlay':
      return (
        <div
          className="relative h-full w-full overflow-hidden"
          style={{
            background: 'linear-gradient(155deg, #FFFFFF 0%, #F5F8F5 60%, #E9F0EA 100%)',
          }}
        >
          <svg className="absolute inset-0 h-full w-full" viewBox="0 0 1080 1080" preserveAspectRatio="xMidYMid slice">
            {/* Signature Diagonal Translucent Green & Yellow Geometric Ribbons */}
            <polygon points="730,0 1080,0 1080,680 560,260" fill={accentColor || '#EAB308'} fillOpacity="0.45" />
            <polygon points="820,0 1080,0 1080,520 710,220" fill={baseColor || '#16A34A'} fillOpacity="0.52" />
            <polygon points="0,840 380,1080 0,1080" fill={baseColor || '#16A34A'} fillOpacity="0.38" />
            <polygon points="180,1080 680,1080 1080,760 1080,1080" fill={accentColor || '#EAB308'} fillOpacity="0.52" />
            {/* Clean Left Editorial Spotlight Ellipse */}
            <circle cx="380" cy="480" r="320" fill="#FFFFFF" fillOpacity="0.72" />
          </svg>
        </div>
      );

    case 'city-coverage-emerald':
      return (
        <div
          className="relative h-full w-full overflow-hidden"
          style={{
            background: `linear-gradient(180deg, #1E6D36 0%, ${baseColor || '#268742'} 50%, #155228 100%)`,
          }}
        >
          <svg className="absolute inset-0 h-full w-full" viewBox="0 0 1080 1080" preserveAspectRatio="xMidYMid slice">
            {/* Soft Atmospheric Horizon Haze */}
            <ellipse cx="540" cy="520" rx="520" ry="300" fill="#FFFFFF" fillOpacity="0.12" />
            {/* Mountain & Hillside City Silhouette */}
            <path
              d="M 0 650 Q 190 520 390 640 T 790 610 T 1080 570 L 1080 1080 L 0 1080 Z"
              fill="#145628"
              fillOpacity="0.55"
            />
            <path
              d="M 0 760 Q 280 680 560 760 T 1080 720 L 1080 1080 L 0 1080 Z"
              fill="#0E441F"
              fillOpacity="0.65"
            />
            {/* Top Atmospheric Glow */}
            <circle cx="540" cy="210" r="360" fill="#9AE6B4" fillOpacity="0.16" />
          </svg>
        </div>
      );

    case 'condolence-dignified':
      return (
        <div
          className="relative h-full w-full overflow-hidden"
          style={{
            background: 'radial-gradient(circle at 50% 42%, #29322E 0%, #1B221F 60%, #101513 100%)',
          }}
        >
          <svg className="absolute inset-0 h-full w-full" viewBox="0 0 1080 1080" preserveAspectRatio="xMidYMid slice">
            <rect x="48" y="48" width="984" height="984" rx="8" fill="none" stroke="#B89D5A" strokeOpacity="0.45" strokeWidth="2.5" />
            <rect x="66" y="66" width="948" height="948" rx="4" fill="none" stroke="#B89D5A" strokeOpacity="0.2" strokeWidth="1" />
            <line x1="420" y1="165" x2="660" y2="165" stroke="#B89D5A" strokeOpacity="0.45" strokeWidth="1.5" />
            <line x1="420" y1="885" x2="660" y2="885" stroke="#B89D5A" strokeOpacity="0.45" strokeWidth="1.5" />
          </svg>
        </div>
      );

    default:
      return <div className="h-full w-full" style={{ background: baseColor || '#1B7F3A' }} />;
  }
};

export const ProductPackagingThumbnail: React.FC<{
  presetId: ProductPresetId;
  customImageUrl?: string | null;
  weightLabel?: string;
  productName?: string;
  className?: string;
}> = ({
  presetId,
  customImageUrl,
  weightLabel,
  productName,
  className = 'w-11 h-11',
}) => {
  if (customImageUrl) {
    return (
      <div className={`relative overflow-hidden rounded-lg bg-white border border-[#DCE3DE] dark:border-[#343E38] flex items-center justify-center shrink-0 ${className}`}>
        <img
          src={customImageUrl}
          alt={productName || 'صورة المنتج'}
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover"
        />
      </div>
    );
  }

  const miniCopy: ProductPackagingCopy | undefined = productName
    ? {
        ...DEFAULT_PACKAGING_COPY,
        productType: productName,
        weightLabel: weightLabel || '',
      }
    : undefined;

  return (
    <div className={`relative overflow-hidden rounded-lg bg-gradient-to-b from-[#F4F8F5] to-[#E6EFE8] dark:from-[#1B241E] dark:to-[#131A15] border border-[#DCE3DE] dark:border-[#343E38] flex items-center justify-center p-0.5 shrink-0 ${className}`}>
      {presetId === 'chilled-chicken-whole' ? (
        <ZailaiChilledWholeChickenSvg className="w-full h-full" packagingCopy={miniCopy} fallbackWeight={weightLabel} />
      ) : presetId === 'chicken-gold-bag' ? (
        <ZailaiGoldChickenBagSvg className="w-full h-full" packagingCopy={miniCopy} fallbackWeight={weightLabel} />
      ) : presetId === 'chicken-cylinder' ? (
        <ZailaiCylinderRollSvg variant="minced" className="w-full h-full" packagingCopy={miniCopy} fallbackWeight={weightLabel} />
      ) : presetId === 'liver-cylinder' ? (
        <ZailaiCylinderRollSvg variant="liver" className="w-full h-full" packagingCopy={miniCopy} fallbackWeight={weightLabel} />
      ) : presetId === 'chicken-tray' ? (
        <ZailaiLiverTraySvg className="w-full h-full" packagingCopy={miniCopy} fallbackWeight={weightLabel} />
      ) : presetId === 'chicken-breasts-bag' ? (
        <ZailaiBreastsBagSvg className="w-full h-full" packagingCopy={miniCopy} fallbackWeight={weightLabel} />
      ) : presetId === 'chicken-thighs-bag' ? (
        <ZailaiThighsBagSvg className="w-full h-full" packagingCopy={miniCopy} fallbackWeight={weightLabel} />
      ) : presetId === 'chicken-wings-bag' ? (
        <ZailaiWingsBagSvg className="w-full h-full" packagingCopy={miniCopy} fallbackWeight={weightLabel} />
      ) : presetId === 'chicken-fillet-pack' ? (
        <ZailaiFilletPackSvg className="w-full h-full" packagingCopy={miniCopy} fallbackWeight={weightLabel} />
      ) : presetId === 'egg-tray' ? (
        <ZailaiEggTraySvg className="w-full h-full" packagingCopy={miniCopy} fallbackWeight={weightLabel} />
      ) : presetId === 'egg-bowl' ? (
        <FreshEggsBowlSvg className="w-full h-full" weightLabel={weightLabel} />
      ) : presetId === 'chicken-dome-bag' ? (
        <ZailaiDomeBagSvg className="w-full h-full" packagingCopy={miniCopy} fallbackWeight={weightLabel} />
      ) : (
        <ZailaiChickenBagSvg className="w-full h-full" packagingCopy={miniCopy} fallbackWeight={weightLabel} />
      )}
    </div>
  );
};