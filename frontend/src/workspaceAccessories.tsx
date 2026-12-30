import React from 'react';

export type AccessoryCategory =
  | 'girls'
  | 'boys'
  | 'anime'
  | 'pets'
  | 'iran'
  | 'japan'
  | 'korea'
  | 'china'
  | 'europe'
  | 'world'
  | 'dev'
  | 'holiday';

export interface WorkspaceAccessoryDef {
  id: string;
  category: AccessoryCategory;
  nameEn: string;
  nameFa: string;
  keywords: string;
  render: () => React.ReactNode;
}

const S: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg viewBox="0 0 64 64" className="h-full w-full overflow-visible">
    {children}
  </svg>
);

// Clean die-cut transparent vector glyph sticker (zero square background!)
const VectorGlyph: React.FC<{
  glyph: string;
  ring: string;
  glow: string;
  accent?: string;
}> = ({ glyph, ring, glow, accent = '#ffffff' }) => (
  <svg viewBox="0 0 64 64" className="h-full w-full overflow-visible">
    <defs>
      <radialGradient id={`g-${ring.replace('#', '')}-${glyph.codePointAt(0) || 1}`} cx="50%" cy="45%" r="50%">
        <stop offset="0%" stopColor={glow} stopOpacity="0.42" />
        <stop offset="72%" stopColor={ring} stopOpacity="0.14" />
        <stop offset="100%" stopColor={ring} stopOpacity="0" />
      </radialGradient>
    </defs>
    <circle cx="32" cy="33" r="27" fill={`url(#g-${ring.replace('#', '')}-${glyph.codePointAt(0) || 1})`} />
    <path
      d="M52 10 L53.5 13.5 L57 15 L53.5 16.5 L52 20 L50.5 16.5 L47 15 L50.5 13.5 Z"
      fill={accent}
      opacity="0.85"
    />
    <circle cx="13" cy="17" r="2" fill={ring} opacity="0.85" />
    <circle cx="51" cy="50" r="1.8" fill={glow} opacity="0.85" />
    <text
      x="32"
      y="43"
      textAnchor="middle"
      fontSize="36"
      style={{ filter: 'drop-shadow(0 3px 5px rgba(0,0,0,0.35))' }}
    >
      {glyph}
    </text>
  </svg>
);

function makeGlyphSticker(
  id: string,
  category: AccessoryCategory,
  nameEn: string,
  nameFa: string,
  keywords: string,
  glyph: string,
  ring: string,
  glow: string
): WorkspaceAccessoryDef {
  return {
    id,
    category,
    nameEn,
    nameFa,
    keywords,
    render: () => <VectorGlyph glyph={glyph} ring={ring} glow={glow} />,
  };
}

export const WORKSPACE_ACCESSORIES: WorkspaceAccessoryDef[] = [
  // =========================================================================
  // 1. CUTE & PASTEL (GIRLS) - 14 stickers
  // =========================================================================
  {
    id: 'pastel-bow',
    category: 'girls',
    nameEn: 'Pink Ribbon Bow',
    nameFa: 'پاپیون صورتی',
    keywords: 'bow ribbon pink cute girl pastel پاپیون صورتی دخترونه',
    render: () => (
      <S>
        <path d="M28 34 L18 54 L26 50 L31 36 Z" fill="#f472b6" />
        <path d="M36 34 L46 54 L38 50 L33 36 Z" fill="#ec4899" />
        <path d="M31 31 C18 14, 5 18, 8 32 C10 42, 22 42, 31 34 Z" fill="#f9a8d4" stroke="#ec4899" strokeWidth="2.2" />
        <path d="M33 31 C46 14, 59 18, 56 32 C54 42, 42 42, 33 34 Z" fill="#f472b6" stroke="#db2777" strokeWidth="2.2" />
        <circle cx="32" cy="32" r="6.5" fill="#fbcfe8" stroke="#db2777" strokeWidth="2.2" />
        <circle cx="30" cy="30" r="2" fill="#ffffff" opacity="0.85" />
      </S>
    ),
  },
  {
    id: 'sakura-flower',
    category: 'girls',
    nameEn: 'Sakura Blossom',
    nameFa: 'شکوفه ساکورا',
    keywords: 'sakura flower pink blossom spring شکوفه گل ساکورا',
    render: () => (
      <S>
        {[0, 72, 144, 216, 288].map((deg) => (
          <path
            key={deg}
            d="M32 31 C24 20, 23 10, 30 9 L32 13 L34 9 C41 10, 40 20, 32 31 Z"
            fill="#fbcfe8"
            stroke="#f472b6"
            strokeWidth="1.6"
            transform={`rotate(${deg} 32 32)`}
          />
        ))}
        <circle cx="32" cy="32" r="5.5" fill="#fef08a" stroke="#f59e0b" strokeWidth="1.5" />
      </S>
    ),
  },
  {
    id: 'cute-kitty',
    category: 'girls',
    nameEn: 'Pastel Kitty',
    nameFa: 'پیشی ملوس',
    keywords: 'kitty cat cute pink kawaii پیشی گربه ناز',
    render: () => (
      <S>
        <path d="M16 26 L14 10 L27 19 Z" fill="#fff1f2" stroke="#f472b6" strokeWidth="2.2" strokeLinejoin="round" />
        <path d="M48 26 L50 10 L37 19 Z" fill="#fff1f2" stroke="#f472b6" strokeWidth="2.2" strokeLinejoin="round" />
        <path d="M17 22 L17 15 L23 19 Z" fill="#f9a8d4" />
        <path d="M47 22 L47 15 L41 19 Z" fill="#f9a8d4" />
        <ellipse cx="32" cy="36" rx="20" ry="17" fill="#ffffff" stroke="#f472b6" strokeWidth="2.2" />
        <circle cx="24" cy="35" r="2.7" fill="#1f2937" />
        <circle cx="40" cy="35" r="2.7" fill="#1f2937" />
        <ellipse cx="19" cy="40" rx="3.4" ry="2" fill="#f9a8d4" opacity="0.8" />
        <ellipse cx="45" cy="40" rx="3.4" ry="2" fill="#f9a8d4" opacity="0.8" />
        <path d="M29 40 Q32 43 35 40" stroke="#db2777" strokeWidth="2" fill="none" strokeLinecap="round" />
        <circle cx="45" cy="18" r="4" fill="#fb7185" />
      </S>
    ),
  },
  {
    id: 'pastel-bunny',
    category: 'girls',
    nameEn: 'Fluffy Bunny',
    nameFa: 'خرگوش ناز',
    keywords: 'bunny rabbit cute pastel خرگوش سفید ناز',
    render: () => (
      <S>
        <ellipse cx="23" cy="18" rx="5.5" ry="13" fill="#fff7ed" stroke="#f472b6" strokeWidth="2" transform="rotate(-8 23 18)" />
        <ellipse cx="23" cy="18" rx="2.5" ry="8" fill="#fbcfe8" transform="rotate(-8 23 18)" />
        <ellipse cx="41" cy="18" rx="5.5" ry="13" fill="#fff7ed" stroke="#f472b6" strokeWidth="2" transform="rotate(8 41 18)" />
        <ellipse cx="41" cy="18" rx="2.5" ry="8" fill="#fbcfe8" transform="rotate(8 41 18)" />
        <circle cx="32" cy="41" r="16" fill="#ffffff" stroke="#f472b6" strokeWidth="2" />
        <circle cx="26" cy="39" r="2.4" fill="#1f2937" />
        <circle cx="38" cy="39" r="2.4" fill="#1f2937" />
        <ellipse cx="22" cy="43" rx="3" ry="1.8" fill="#fda4af" />
        <ellipse cx="42" cy="43" rx="3" ry="1.8" fill="#fda4af" />
        <path d="M30 43 L32 45 L34 43" stroke="#ec4899" strokeWidth="2" fill="none" strokeLinecap="round" />
      </S>
    ),
  },
  {
    id: 'neon-heart',
    category: 'girls',
    nameEn: 'Sparkle Heart',
    nameFa: 'قلب درخشان',
    keywords: 'heart love pink sparkle قلب عشق صورتی',
    render: () => (
      <S>
        <path d="M32 54 C16 42, 8 32, 8 22 C8 14, 14 9, 21 9 C26 9, 30 12, 32 16 C34 12, 38 9, 43 9 C50 9, 56 14, 56 22 C56 32, 48 42, 32 54 Z" fill="#fb7185" stroke="#ffe4e6" strokeWidth="2.4" />
        <path d="M18 19 C15 22, 15 26, 17 29" stroke="#ffffff" strokeWidth="2.8" strokeLinecap="round" fill="none" opacity="0.85" />
        <path d="M52 10 L54 14 L58 16 L54 18 L52 22 L50 18 L46 16 L50 14 Z" fill="#fef08a" />
      </S>
    ),
  },
  {
    id: 'butterfly-pastel',
    category: 'girls',
    nameEn: 'Pastel Butterfly',
    nameFa: 'پروانه پاستلی',
    keywords: 'butterfly wings purple pink پروانه بنفش',
    render: () => (
      <S>
        <path d="M32 32 C18 10, 4 16, 10 31 C13 38, 24 38, 32 34 Z" fill="#c084fc" stroke="#f5d0fe" strokeWidth="1.8" />
        <path d="M32 32 C46 10, 60 16, 54 31 C51 38, 40 38, 32 34 Z" fill="#f472b6" stroke="#fce7f3" strokeWidth="1.8" />
        <path d="M31 35 C18 38, 13 52, 22 54 C28 55, 31 45, 31 35 Z" fill="#e879f9" />
        <path d="M33 35 C46 38, 51 52, 42 54 C36 55, 33 45, 33 35 Z" fill="#fb7185" />
        <rect x="30" y="22" width="4" height="24" rx="2" fill="#3b0764" />
      </S>
    ),
  },
  {
    id: 'sweet-cupcake',
    category: 'girls',
    nameEn: 'Berry Cupcake',
    nameFa: 'کاپ‌کیک توت‌فرنگی',
    keywords: 'cupcake sweet dessert berry کاپ کیک شیرینی',
    render: () => (
      <S>
        <path d="M16 36 L21 56 L43 56 L48 36 Z" fill="#fbbf24" stroke="#b45309" strokeWidth="2" strokeLinejoin="round" />
        <path d="M14 36 C12 26, 20 22, 24 22 C25 14, 39 14, 40 22 C44 22, 52 26, 50 36 Z" fill="#f9a8d4" stroke="#ec4899" strokeWidth="2" />
        <circle cx="32" cy="14" r="5" fill="#f43f5e" />
      </S>
    ),
  },
  {
    id: 'happy-cloud',
    category: 'girls',
    nameEn: 'Happy Cloud',
    nameFa: 'ابر خندون',
    keywords: 'cloud sky cute happy ابر خندون آسمان',
    render: () => (
      <S>
        <path d="M17 47 H47 C54 47, 58 41, 56 35 C55 30, 50 27, 45 28 C43 19, 34 15, 26 19 C22 21, 20 24, 19 28 C12 28, 8 33, 8 39 C8 44, 12 47, 17 47 Z" fill="#e0f2fe" stroke="#7dd3fc" strokeWidth="2.2" />
        <circle cx="26" cy="36" r="2.2" fill="#0f172a" />
        <circle cx="38" cy="36" r="2.2" fill="#0f172a" />
        <path d="M29 39 Q32 42 35 39" stroke="#0f172a" strokeWidth="1.9" fill="none" strokeLinecap="round" />
      </S>
    ),
  },
  makeGlyphSticker('pastel-unicorn', 'girls', 'Dream Unicorn', 'تک‌شاخ رویایی', 'unicorn magic pastel تک شاخ', '🦄', '#e879f9', '#f5d0fe'),
  makeGlyphSticker('pastel-strawberry', 'girls', 'Sweet Strawberry', 'توت‌فرنگی', 'strawberry fruit sweet توت فرنگی', '🍓', '#fb7185', '#fecdd3'),
  makeGlyphSticker('pastel-crown', 'girls', 'Princess Tiara', 'تاج پرنسسی', 'crown queen princess تاج طلایی', '👑', '#facc15', '#fef08a'),
  makeGlyphSticker('pastel-tulip', 'girls', 'Pink Tulip', 'لاله صورتی', 'tulip flower pink لاله گل', '🌷', '#f472b6', '#fbcfe8'),
  makeGlyphSticker('pastel-lollipop', 'girls', 'Candy Swirl', 'آبنبات چوبی', 'candy lollipop sweet آبنبات', '🍭', '#f472b6', '#fde68a'),
  makeGlyphSticker('pastel-rainbow', 'girls', 'Pastel Rainbow', 'رنگین‌کمان', 'rainbow sky colorful رنگین کمان', '🌈', '#38bdf8', '#f472b6'),

  // =========================================================================
  // 2. CARS & GAMING (BOYS) - 14 stickers
  // =========================================================================
  {
    id: 'sports-car',
    category: 'boys',
    nameEn: 'Sports Coupe',
    nameFa: 'ماشین اسپرت',
    keywords: 'car sports red race auto ماشین اسپرت قرمز',
    render: () => (
      <S>
        <path d="M8 40 L12 31 L24 23 L43 23 L52 32 L58 35 L58 43 L8 43 Z" fill="#ef4444" stroke="#fecaca" strokeWidth="1.8" strokeLinejoin="round" />
        <path d="M25 25 L41 25 L47 32 L18 32 Z" fill="#38bdf8" opacity="0.9" />
        <path d="M52 35 L57 36 L57 39 L52 39 Z" fill="#fef08a" />
        <circle cx="19" cy="44" r="6.5" fill="#18181b" stroke="#94a3b8" strokeWidth="2.2" />
        <circle cx="46" cy="44" r="6.5" fill="#18181b" stroke="#94a3b8" strokeWidth="2.2" />
      </S>
    ),
  },
  {
    id: 'cyber-supercar',
    category: 'boys',
    nameEn: 'Neon GT Supercar',
    nameFa: 'سوپرکار نئونی',
    keywords: 'supercar gt neon drift car ماشین سوپرکار نئونی',
    render: () => (
      <S>
        <path d="M6 41 L14 32 L28 24 L45 25 L57 34 L59 42 L6 42 Z" fill="#06b6d4" stroke="#a5f3fc" strokeWidth="1.8" strokeLinejoin="round" />
        <path d="M27 26 L43 27 L49 33 L19 33 Z" fill="#0f172a" />
        <circle cx="18" cy="43" r="6.2" fill="#090d16" stroke="#22d3ee" strokeWidth="2.2" />
        <circle cx="47" cy="43" r="6.2" fill="#090d16" stroke="#22d3ee" strokeWidth="2.2" />
      </S>
    ),
  },
  {
    id: 'gaming-pad',
    category: 'boys',
    nameEn: 'Pro Gamepad',
    nameFa: 'دسته بازی',
    keywords: 'gamepad controller console gaming دسته بازی گیم',
    render: () => (
      <S>
        <path d="M17 22 H47 C53 22, 57 29, 56 41 C55 48, 49 50, 44 45 L39 39 H25 L20 45 C15 50, 9 48, 8 41 C7 29, 11 22, 17 22 Z" fill="#312e81" stroke="#a5b4fc" strokeWidth="2.2" />
        <path d="M19 29 V37 M15 33 H23" stroke="#e2e8f0" strokeWidth="2.6" strokeLinecap="round" />
        <circle cx="44" cy="29" r="2.2" fill="#4ade80" />
        <circle cx="48" cy="33" r="2.2" fill="#f43f5e" />
        <circle cx="44" cy="37" r="2.2" fill="#38bdf8" />
        <circle cx="40" cy="33" r="2.2" fill="#facc15" />
      </S>
    ),
  },
  {
    id: 'rgb-headphones',
    category: 'boys',
    nameEn: 'Gaming Headset',
    nameFa: 'هدفون گیمینگ',
    keywords: 'headset headphones rgb music هدفون گیمینگ',
    render: () => (
      <S>
        <path d="M14 36 V30 C14 19, 22 12, 32 12 C42 12, 50 19, 50 30 V36" stroke="#38bdf8" strokeWidth="4.5" fill="none" strokeLinecap="round" />
        <rect x="9" y="32" width="11" height="20" rx="5" fill="#1e293b" stroke="#22d3ee" strokeWidth="2.2" />
        <rect x="44" y="32" width="11" height="20" rx="5" fill="#1e293b" stroke="#a855f7" strokeWidth="2.2" />
      </S>
    ),
  },
  {
    id: 'space-rocket',
    category: 'boys',
    nameEn: 'Launch Rocket',
    nameFa: 'موشک فضایی',
    keywords: 'rocket space launch fast موشک فضایی سرعت',
    render: () => (
      <S>
        <path d="M32 6 C42 14, 44 28, 42 42 H22 C20 28, 22 14, 32 6 Z" fill="#f8fafc" stroke="#38bdf8" strokeWidth="2" />
        <path d="M22 33 L12 43 L22 43 Z" fill="#ef4444" />
        <path d="M42 33 L52 43 L42 43 Z" fill="#ef4444" />
        <circle cx="32" cy="24" r="5.5" fill="#38bdf8" stroke="#0284c7" strokeWidth="2" />
        <path d="M26 43 L32 58 L38 43 Z" fill="#f97316" />
      </S>
    ),
  },
  {
    id: 'mecha-bot',
    category: 'boys',
    nameEn: 'Cyber Bot',
    nameFa: 'ربات سایبری',
    keywords: 'robot mecha bot ai cyber ربات سایبری',
    render: () => (
      <S>
        <line x1="32" y1="8" x2="32" y2="17" stroke="#a3e635" strokeWidth="2.6" strokeLinecap="round" />
        <circle cx="32" cy="8" r="3.4" fill="#a3e635" />
        <rect x="13" y="17" width="38" height="33" rx="9" fill="#1e293b" stroke="#84cc16" strokeWidth="2.4" />
        <rect x="19" y="25" width="26" height="12" rx="5" fill="#090d16" />
        <circle cx="26" cy="31" r="3" fill="#a3e635" />
        <circle cx="38" cy="31" r="3" fill="#22d3ee" />
      </S>
    ),
  },
  makeGlyphSticker('f1-racer', 'boys', 'Formula Racer', 'ماشین فرمول یک', 'formula racing car f1 فرمول ماشین مسابقه', '🏎️', '#ef4444', '#fca5a5'),
  makeGlyphSticker('superbike', 'boys', 'Superbike', 'موتور سنگین', 'motorcycle bike speed موتور سنگین مسابقه', '🏍️', '#f97316', '#fdba74'),
  makeGlyphSticker('checkered-flag', 'boys', 'Drift Flag', 'پرچم مسابقه', 'race flag drift finish پرچم مسابقه دریفت', '🏁', '#e2e8f0', '#94a3b8'),
  makeGlyphSticker('champion-trophy', 'boys', 'Champion Cup', 'جام قهرمانی', 'trophy win esports جام قهرمانی', '🏆', '#facc15', '#fef08a'),
  makeGlyphSticker('retro-joystick', 'boys', 'Arcade Stick', 'آرکید رترو', 'arcade joystick retro گیم آرکید', '🕹️', '#a855f7', '#d8b4fe'),
  makeGlyphSticker('football-pro', 'boys', 'Pro Football', 'توپ فوتبال', 'soccer football sport فوتبال ورزش', '⚽', '#22c55e', '#bbf7d0'),
  makeGlyphSticker('turbo-flame', 'boys', 'Turbo Nitro', 'شعله توربو', 'fire turbo nitro speed آتش توربو', '🔥', '#f97316', '#fde047'),
  makeGlyphSticker('stealth-jet', 'boys', 'Stealth Fighter', 'جت جنگنده', 'jet plane fighter speed جت هواپیما', '🛩️', '#38bdf8', '#bae6fd'),

  // =========================================================================
  // 3. FAMOUS ANIME & MANGA - 16 stickers (custom iconic transparent SVGs!)
  // =========================================================================
  {
    id: 'anime-strawhat',
    category: 'anime',
    nameEn: 'Pirate Straw Hat',
    nameFa: 'کلاه حصیری دزددریایی',
    keywords: 'anime one piece luffy straw hat pirate وان پیس لوفی کلاه حصیری انیمه',
    render: () => (
      <S>
        <ellipse cx="32" cy="40" rx="28" ry="9" fill="#facc15" stroke="#b45309" strokeWidth="2.2" />
        <path d="M16 39 C16 20, 48 20, 48 39 Z" fill="#fde047" stroke="#b45309" strokeWidth="2.2" />
        <path d="M16 35 Q32 41 48 35 L48 39 Q32 45 16 39 Z" fill="#dc2626" />
        <path d="M22 26 Q32 23 42 26" stroke="#ca8a04" strokeWidth="1.5" fill="none" strokeDasharray="3 3" />
      </S>
    ),
  },
  {
    id: 'anime-dragonorb',
    category: 'anime',
    nameEn: '4-Star Dragon Orb',
    nameFa: 'گوی ۴ ستاره اژدها',
    keywords: 'anime dragon ball goku star orb دراگون بال گوکو گوی اژدها انیمه',
    render: () => (
      <S>
        <defs>
          <radialGradient id="dbOrb" cx="35%" cy="30%" r="65%">
            <stop offset="0%" stopColor="#fef08a" />
            <stop offset="55%" stopColor="#f97316" />
            <stop offset="100%" stopColor="#c2410c" />
          </radialGradient>
        </defs>
        <circle cx="32" cy="32" r="23" fill="url(#dbOrb)" stroke="#fed7aa" strokeWidth="2" />
        <ellipse cx="23" cy="20" rx="6" ry="3.5" fill="#ffffff" opacity="0.55" transform="rotate(-25 23 20)" />
        {[
          [26, 25],
          [38, 25],
          [26, 38],
          [38, 38],
        ].map(([cx, cy], idx) => (
          <path
            key={idx}
            d={`M${cx} ${cy - 4} L${cx + 1.3} ${cy - 1.2} L${cx + 4.2} ${cy - 1.2} L${cx + 1.9} ${cy + 0.8} L${cx + 2.8} ${cy + 3.8} L${cx} ${cy + 2} L${cx - 2.8} ${cy + 3.8} L${cx - 1.9} ${cy + 0.8} L${cx - 4.2} ${cy - 1.2} L${cx - 1.3} ${cy - 1.2} Z`}
            fill="#dc2626"
          />
        ))}
      </S>
    ),
  },
  {
    id: 'anime-monsterball',
    category: 'anime',
    nameEn: 'Monster Capsule',
    nameFa: 'توپ هیولا (پوکمون)',
    keywords: 'anime pokemon pokeball pikachu capsule پوکمون پیکاچو انیمه',
    render: () => (
      <S>
        <path d="M9 32 A23 23 0 0 1 55 32 Z" fill="#ef4444" stroke="#18181b" strokeWidth="2.4" />
        <path d="M9 32 A23 23 0 0 0 55 32 Z" fill="#f8fafc" stroke="#18181b" strokeWidth="2.4" />
        <line x1="9" y1="32" x2="55" y2="32" stroke="#18181b" strokeWidth="4.2" />
        <circle cx="32" cy="32" r="8" fill="#18181b" />
        <circle cx="32" cy="32" r="4.8" fill="#ffffff" />
      </S>
    ),
  },
  {
    id: 'anime-ninjaeye',
    category: 'anime',
    nameEn: 'Crimson Ninja Eye',
    nameFa: 'چشم نینجا (شارینگان)',
    keywords: 'anime naruto sharingan ninja eye uchiha ناروتو شارینگان نینجا انیمه',
    render: () => (
      <S>
        <circle cx="32" cy="32" r="23" fill="#dc2626" stroke="#18181b" strokeWidth="2.8" />
        <circle cx="32" cy="32" r="14" fill="none" stroke="#18181b" strokeWidth="2" />
        <circle cx="32" cy="32" r="4.5" fill="#09090b" />
        {[0, 120, 240].map((deg) => (
          <g key={deg} transform={`rotate(${deg} 32 32)`}>
            <circle cx="32" cy="18" r="3.2" fill="#09090b" />
            <path d="M34 17 Q38 19 36 22" stroke="#09090b" strokeWidth="2" fill="none" strokeLinecap="round" />
          </g>
        ))}
      </S>
    ),
  },
  {
    id: 'anime-kunai',
    category: 'anime',
    nameEn: 'Shinobi Kunai',
    nameFa: 'کونای شینوبی',
    keywords: 'anime naruto kunai ninja blade شینوبی ناروتو کونای انیمه',
    render: () => (
      <S>
        <g transform="rotate(-40 32 32)">
          <path d="M32 6 L42 26 L35 34 H29 L22 26 Z" fill="#cbd5e1" stroke="#334155" strokeWidth="2" strokeLinejoin="round" />
          <line x1="32" y1="8" x2="32" y2="33" stroke="#64748b" strokeWidth="1.6" />
          <rect x="29.5" y="34" width="5" height="14" rx="1.5" fill="#f8fafc" stroke="#1e293b" strokeWidth="1.6" />
          <line x1="29.5" y1="38" x2="34.5" y2="41" stroke="#ef4444" strokeWidth="2" />
          <line x1="29.5" y1="43" x2="34.5" y2="46" stroke="#ef4444" strokeWidth="2" />
          <circle cx="32" cy="53" r="5" fill="none" stroke="#94a3b8" strokeWidth="2.6" />
        </g>
      </S>
    ),
  },
  {
    id: 'anime-wings',
    category: 'anime',
    nameEn: 'Freedom Wings',
    nameFa: 'بال‌های آزادی',
    keywords: 'anime attack on titan wings scout freedom اتک آن تایتان بال آزادی انیمه',
    render: () => (
      <S>
        <path d="M31 52 C14 45, 7 31, 10 14 C18 19, 24 25, 31 32 Z" fill="#f8fafc" stroke="#334155" strokeWidth="2" strokeLinejoin="round" />
        <path d="M33 52 C50 45, 57 31, 54 14 C46 19, 40 25, 33 32 Z" fill="#1d4ed8" stroke="#93c5fd" strokeWidth="2" strokeLinejoin="round" />
        <path d="M13 24 L27 34 M12 33 L28 41" stroke="#94a3b8" strokeWidth="1.8" />
        <path d="M51 24 L37 34 M52 33 L36 41" stroke="#93c5fd" strokeWidth="1.8" />
      </S>
    ),
  },
  {
    id: 'anime-slayer-blade',
    category: 'anime',
    nameEn: 'Slayer Katana',
    nameFa: 'کاتانای شیطان‌کش',
    keywords: 'anime demon slayer katana sword tanjiro شیطان کش کاتانا شمشیر انیمه',
    render: () => (
      <S>
        <g transform="rotate(-42 32 32)">
          <path d="M29 6 L34 11 V42 H29 Z" fill="#0f172a" stroke="#38bdf8" strokeWidth="1.8" />
          <path d="M31 12 V40" stroke="#7dd3fc" strokeWidth="1.2" opacity="0.8" />
          <ellipse cx="31.5" cy="43" rx="8" ry="2.6" fill="#f59e0b" stroke="#78350f" strokeWidth="1.4" />
          <rect x="29" y="45" width="5" height="14" rx="1.5" fill="#16a34a" stroke="#052e16" strokeWidth="1.4" />
          <path d="M29 48 H34 M29 52 H34 M29 56 H34" stroke="#0f172a" strokeWidth="2" />
        </g>
      </S>
    ),
  },
  {
    id: 'anime-moonwand',
    category: 'anime',
    nameEn: 'Moon Crescent Wand',
    nameFa: 'عصای ماه جادویی',
    keywords: 'anime sailor moon magic wand crescent سیلور مون ماه جادویی انیمه',
    render: () => (
      <S>
        <rect x="30" y="30" width="4" height="27" rx="2" fill="#f472b6" stroke="#db2777" strokeWidth="1.4" />
        <path d="M44 10 C32 7, 19 14, 19 24 C19 33, 30 38, 41 34 C31 33, 27 27, 29 21 C31 15, 37 12, 44 10 Z" fill="#fde047" stroke="#eab308" strokeWidth="2" />
        <circle cx="32" cy="33" r="5" fill="#ec4899" stroke="#fbcfe8" strokeWidth="1.8" />
        <path d="M44 17 L46 21 L50 22 L46 24 L44 28 L42 24 L38 22 L42 21 Z" fill="#fef08a" />
      </S>
    ),
  },
  {
    id: 'chibi-neko',
    category: 'anime',
    nameEn: 'Chibi Lucky Neko',
    nameFa: 'نکو انیمه‌ای',
    keywords: 'anime neko cat chibi kawaii نکو گربه انیمه',
    render: () => (
      <S>
        <path d="M16 25 L14 9 L28 18 Z" fill="#fef3c7" stroke="#f59e0b" strokeWidth="2.2" strokeLinejoin="round" />
        <path d="M48 25 L50 9 L36 18 Z" fill="#fef3c7" stroke="#f59e0b" strokeWidth="2.2" strokeLinejoin="round" />
        <circle cx="32" cy="35" r="18" fill="#fffbeb" stroke="#f59e0b" strokeWidth="2.2" />
        <path d="M22 33 Q25 29 28 33" stroke="#1f2937" strokeWidth="2.4" fill="none" strokeLinecap="round" />
        <path d="M36 33 Q39 29 42 33" stroke="#1f2937" strokeWidth="2.4" fill="none" strokeLinecap="round" />
        <rect x="20" y="48" width="24" height="5" rx="2.5" fill="#ef4444" />
        <circle cx="32" cy="52" r="4" fill="#facc15" stroke="#b45309" strokeWidth="1.5" />
      </S>
    ),
  },
  {
    id: 'hot-ramen',
    category: 'anime',
    nameEn: 'Anime Ramen',
    nameFa: 'رامن داغ انیمه‌ای',
    keywords: 'anime ramen naruto noodle bowl رامن نودل انیمه',
    render: () => (
      <S>
        <path d="M22 14 Q20 10 23 7 M32 13 Q30 9 33 6 M42 14 Q40 10 43 7" stroke="#e2e8f0" strokeWidth="2" fill="none" strokeLinecap="round" />
        <line x1="36" y1="24" x2="56" y2="11" stroke="#b45309" strokeWidth="2.6" strokeLinecap="round" />
        <line x1="39" y1="27" x2="57" y2="17" stroke="#92400e" strokeWidth="2.6" strokeLinecap="round" />
        <ellipse cx="32" cy="31" rx="22" ry="8" fill="#fef08a" stroke="#f59e0b" strokeWidth="2" />
        <circle cx="24" cy="29" r="5" fill="#ffffff" stroke="#f472b6" strokeWidth="1.8" />
        <path d="M10 31 C10 49, 20 55, 32 55 C44 55, 54 49, 54 31 Z" fill="#dc2626" stroke="#fecaca" strokeWidth="1.8" />
      </S>
    ),
  },
  {
    id: 'mini-samurai',
    category: 'anime',
    nameEn: 'Chibi Samurai',
    nameFa: 'سامورایی کوچولو',
    keywords: 'anime samurai kabuto warrior سامورایی انیمه',
    render: () => (
      <S>
        <path d="M16 14 L32 25 L48 14 L42 26 L32 21 L22 26 Z" fill="#facc15" stroke="#b45309" strokeWidth="1.6" strokeLinejoin="round" />
        <path d="M14 40 C14 25, 22 19, 32 19 C42 19, 50 25, 50 40 Z" fill="#1e293b" stroke="#94a3b8" strokeWidth="2" />
        <rect x="20" y="38" width="24" height="14" rx="6" fill="#fde68a" />
        <circle cx="27" cy="44" r="2.2" fill="#0f172a" />
        <circle cx="37" cy="44" r="2.2" fill="#0f172a" />
      </S>
    ),
  },
  {
    id: 'kodama-spirit',
    category: 'anime',
    nameEn: 'Ghibli Forest Spirit',
    nameFa: 'روح جنگل گیبلی',
    keywords: 'anime ghibli kodama totoro spirit گیبلی روح جنگل انیمه',
    render: () => (
      <S>
        <path d="M23 41 C21 52, 24 58, 32 58 C40 58, 43 52, 41 41 Z" fill="#f8fafc" stroke="#cbd5e1" strokeWidth="2" />
        <ellipse cx="32" cy="26" rx="16" ry="14" fill="#ffffff" stroke="#cbd5e1" strokeWidth="2" transform="rotate(-7 32 26)" />
        <ellipse cx="26" cy="25" rx="2.5" ry="3.2" fill="#0f172a" />
        <circle cx="38" cy="24" r="2.6" fill="#0f172a" />
        <ellipse cx="32" cy="31" rx="2" ry="2.6" fill="#0f172a" />
        <path d="M46 14 C50 10, 56 12, 54 18 C50 19, 46 17, 46 14 Z" fill="#4ade80" />
      </S>
    ),
  },
  {
    id: 'anime-shuriken',
    category: 'anime',
    nameEn: 'Ninja Shuriken',
    nameFa: 'شوریکن نینجا',
    keywords: 'anime ninja shuriken star شوریکن نینجا انیمه',
    render: () => (
      <S>
        <path d="M32 6 L39 24 L58 32 L39 40 L32 58 L25 40 L6 32 L25 24 Z" fill="#64748b" stroke="#e2e8f0" strokeWidth="2.2" strokeLinejoin="round" />
        <circle cx="32" cy="32" r="6" fill="#0f172a" stroke="#38bdf8" strokeWidth="2.2" />
      </S>
    ),
  },
  {
    id: 'anime-kitsune-mask',
    category: 'anime',
    nameEn: 'Kitsune Fox Mask',
    nameFa: 'ماسک روباه کیتسونه',
    keywords: 'anime kitsune fox mask demon slayer ماسک روباه کیتسونه انیمه',
    render: () => (
      <S>
        <path d="M16 22 L14 8 L28 17 Z" fill="#f8fafc" stroke="#dc2626" strokeWidth="2" />
        <path d="M48 22 L50 8 L36 17 Z" fill="#f8fafc" stroke="#dc2626" strokeWidth="2" />
        <path d="M14 28 C14 19, 22 15, 32 15 C42 15, 50 19, 50 28 C50 40, 40 53, 32 55 C24 53, 14 40, 14 28 Z" fill="#ffffff" stroke="#e2e8f0" strokeWidth="2" />
        <path d="M21 30 Q25 27 29 31" stroke="#0f172a" strokeWidth="2.6" fill="none" strokeLinecap="round" />
        <path d="M35 31 Q39 27 43 30" stroke="#0f172a" strokeWidth="2.6" fill="none" strokeLinecap="round" />
        <path d="M20 38 L26 40 M44 38 L38 40 M32 20 L35 24 L32 28 L29 24 Z" stroke="#ef4444" strokeWidth="2" fill="#ef4444" />
      </S>
    ),
  },
  makeGlyphSticker('anime-oni', 'anime', 'Anime Oni Mask', 'ماسک اونی', 'anime oni demon mask اونی انیمه', '👹', '#ef4444', '#fca5a5'),
  makeGlyphSticker('anime-dragon', 'anime', 'Spirit Dragon', 'اژدهای روح', 'anime dragon spirited away اژدها انیمه', '🐉', '#10b981', '#6ee7b7'),

  // =========================================================================
  // 4. PETS & ANIMALS - 14 stickers
  // =========================================================================
  {
    id: 'shiba-dog',
    category: 'pets',
    nameEn: 'Shiba Inu',
    nameFa: 'سگ شیبا',
    keywords: 'shiba dog puppy cute pet سگ شیبا',
    render: () => (
      <S>
        <path d="M15 26 L13 10 L27 19 Z" fill="#f59e0b" stroke="#92400e" strokeWidth="2" strokeLinejoin="round" />
        <path d="M49 26 L51 10 L37 19 Z" fill="#f59e0b" stroke="#92400e" strokeWidth="2" strokeLinejoin="round" />
        <ellipse cx="32" cy="36" rx="20" ry="17" fill="#fbbf24" stroke="#b45309" strokeWidth="2" />
        <path d="M16 39 C16 49, 24 53, 32 53 C40 53, 48 49, 48 39 C43 36, 37 35, 32 39 C27 35, 21 36, 16 39 Z" fill="#fffbeb" />
        <circle cx="24" cy="33" r="2.5" fill="#1c1917" />
        <circle cx="40" cy="33" r="2.5" fill="#1c1917" />
        <ellipse cx="32" cy="40" rx="3" ry="2.2" fill="#1c1917" />
      </S>
    ),
  },
  {
    id: 'cute-panda',
    category: 'pets',
    nameEn: 'Chubby Panda',
    nameFa: 'پاندا تپلی',
    keywords: 'panda bear cute animal پاندا خرس',
    render: () => (
      <S>
        <circle cx="17" cy="18" r="7.5" fill="#18181b" />
        <circle cx="47" cy="18" r="7.5" fill="#18181b" />
        <ellipse cx="32" cy="36" rx="20" ry="18" fill="#ffffff" stroke="#27272a" strokeWidth="2.2" />
        <ellipse cx="23" cy="35" rx="6" ry="7" fill="#18181b" transform="rotate(-14 23 35)" />
        <ellipse cx="41" cy="35" rx="6" ry="7" fill="#18181b" transform="rotate(14 41 35)" />
        <circle cx="24" cy="34" r="2" fill="#ffffff" />
        <circle cx="40" cy="34" r="2" fill="#ffffff" />
        <ellipse cx="32" cy="41" rx="3.2" ry="2.2" fill="#18181b" />
      </S>
    ),
  },
  {
    id: 'little-fox',
    category: 'pets',
    nameEn: 'Cozy Fox',
    nameFa: 'روباه کوچولو',
    keywords: 'fox orange cute pet روباه نارنجی',
    render: () => (
      <S>
        <path d="M14 28 L12 9 L28 19 Z" fill="#f97316" stroke="#9a3412" strokeWidth="2" strokeLinejoin="round" />
        <path d="M50 28 L52 9 L36 19 Z" fill="#f97316" stroke="#9a3412" strokeWidth="2" strokeLinejoin="round" />
        <path d="M12 34 C12 22, 22 18, 32 18 C42 18, 52 22, 52 34 C52 44, 42 52, 32 54 C22 52, 12 44, 12 34 Z" fill="#fb923c" stroke="#c2410c" strokeWidth="2" />
        <path d="M13 36 C16 47, 24 52, 32 54 C29 44, 24 38, 13 36 Z" fill="#fff7ed" />
        <path d="M51 36 C48 47, 40 52, 32 54 C35 44, 40 38, 51 36 Z" fill="#fff7ed" />
        <circle cx="24" cy="35" r="2.5" fill="#1c1917" />
        <circle cx="40" cy="35" r="2.5" fill="#1c1917" />
        <circle cx="32" cy="49" r="3" fill="#1c1917" />
      </S>
    ),
  },
  {
    id: 'linux-penguin',
    category: 'pets',
    nameEn: 'Cute Penguin',
    nameFa: 'پنگوئن لینوکس',
    keywords: 'penguin tux linux bird پنگوئن لینوکس',
    render: () => (
      <S>
        <ellipse cx="32" cy="35" rx="18" ry="22" fill="#1e293b" stroke="#94a3b8" strokeWidth="2" />
        <ellipse cx="32" cy="40" rx="12" ry="15" fill="#f8fafc" />
        <circle cx="25" cy="28" r="2.5" fill="#ffffff" />
        <circle cx="39" cy="28" r="2.5" fill="#ffffff" />
        <circle cx="25" cy="28" r="1.3" fill="#0f172a" />
        <circle cx="39" cy="28" r="1.3" fill="#0f172a" />
        <path d="M27 33 L32 39 L37 33 Z" fill="#f59e0b" />
      </S>
    ),
  },
  {
    id: 'baby-dino',
    category: 'pets',
    nameEn: 'Baby Dino',
    nameFa: 'دایناسور کوچولو',
    keywords: 'dino dinosaur green cute دایناسور سبز',
    render: () => (
      <S>
        <path d="M18 20 L14 14 L22 15 Z M14 30 L9 26 L16 25 Z" fill="#facc15" />
        <path d="M22 54 V40 C16 38, 16 18, 28 14 C39 11, 50 18, 49 28 C48 33, 43 36, 38 37 V54 H22 Z" fill="#4ade80" stroke="#15803d" strokeWidth="2" strokeLinejoin="round" />
        <circle cx="37" cy="23" r="2.5" fill="#0f172a" />
      </S>
    ),
  },
  {
    id: 'cute-paw',
    category: 'pets',
    nameEn: 'Pink Paw',
    nameFa: 'پنجه پیشی',
    keywords: 'paw cat dog pet پنجه گربه سگ',
    render: () => (
      <S>
        <ellipse cx="17" cy="26" rx="5.5" ry="7.5" fill="#fda4af" stroke="#fb7185" strokeWidth="2" transform="rotate(-16 17 26)" />
        <ellipse cx="27" cy="18" rx="5.5" ry="7.5" fill="#fda4af" stroke="#fb7185" strokeWidth="2" transform="rotate(-5 27 18)" />
        <ellipse cx="39" cy="18" rx="5.5" ry="7.5" fill="#fda4af" stroke="#fb7185" strokeWidth="2" transform="rotate(6 39 18)" />
        <ellipse cx="48" cy="27" rx="5.5" ry="7.5" fill="#fda4af" stroke="#fb7185" strokeWidth="2" transform="rotate(18 48 27)" />
        <path d="M20 44 C19 35, 25 30, 32 30 C39 30, 45 35, 44 44 C43 51, 38 53, 32 51 C26 53, 21 51, 20 44 Z" fill="#fb7185" stroke="#ffe4e6" strokeWidth="2" />
      </S>
    ),
  },
  makeGlyphSticker('pet-koala', 'pets', 'Sleepy Koala', 'کوالا خوابالو', 'koala bear cute کوالا', '🐨', '#94a3b8', '#e2e8f0'),
  makeGlyphSticker('pet-hamster', 'pets', 'Chubby Hamster', 'همستر تپل', 'hamster cute pet همستر', '🐹', '#fbbf24', '#fef3c7'),
  makeGlyphSticker('pet-frog', 'pets', 'Happy Frog', 'قورباغه بامزه', 'frog green cute قورباغه', '🐸', '#4ade80', '#bbf7d0'),
  makeGlyphSticker('pet-duck', 'pets', 'Yellow Duck', 'اردک زرد', 'duck debug rubber اردک زرد', '🦆', '#facc15', '#fef08a'),
  makeGlyphSticker('pet-owl', 'pets', 'Night Owl', 'جغد شب‌زنده‌دار', 'owl night bird جغد شب', '🦉', '#a78bfa', '#ddd6fe'),
  makeGlyphSticker('pet-cat-black', 'pets', 'Black Cat', 'گربه سیاه', 'cat black magic گربه سیاه', '🐈‍⬛', '#818cf8', '#c7d2fe'),
  makeGlyphSticker('pet-octopus', 'pets', 'Purple Octopus', 'هشت‌پای بنفش', 'octopus sea cute هشت پا', '🐙', '#c084fc', '#f5d0fe'),
  makeGlyphSticker('pet-whale', 'pets', 'Blue Whale', 'نهنگ آبی', 'whale ocean blue نهنگ آبی', '🐳', '#38bdf8', '#bae6fd'),

  // =========================================================================
  // 5. IRAN & PERSIA - 12 iconic stickers
  // =========================================================================
  {
    id: 'iran-azadi',
    category: 'iran',
    nameEn: 'Azadi Tower',
    nameFa: 'برج آزادی تهران',
    keywords: 'iran tehran azadi tower persia ایران تهران برج آزادی',
    render: () => (
      <S>
        <path d="M10 54 L20 26 L27 10 H37 L44 26 L54 54 H42 L39 40 C37 33, 27 33, 25 40 L22 54 Z" fill="#f8fafc" stroke="#38bdf8" strokeWidth="2" strokeLinejoin="round" />
        <path d="M27 14 H37 M25 20 H39" stroke="#0284c7" strokeWidth="2" />
        <path d="M24 54 L26 42 C28 36, 36 36, 38 42 L40 54" fill="none" stroke="#0ea5e9" strokeWidth="2" />
      </S>
    ),
  },
  {
    id: 'iran-pomegranate',
    category: 'iran',
    nameEn: 'Yalda Pomegranate',
    nameFa: 'انار یلدا',
    keywords: 'iran yalda pomegranate red fruit ایران انار شب یلدا',
    render: () => (
      <S>
        <path d="M26 14 L29 8 L32 13 L35 8 L38 14 Z" fill="#be123c" />
        <circle cx="32" cy="36" r="20" fill="#e11d48" stroke="#fecdd3" strokeWidth="2" />
        <path d="M23 27 C19 32, 19 40, 23 45" stroke="#fda4af" strokeWidth="2.5" fill="none" strokeLinecap="round" />
        <circle cx="37" cy="34" r="2.2" fill="#881337" />
        <circle cx="42" cy="38" r="2.2" fill="#881337" />
        <circle cx="36" cy="41" r="2.2" fill="#881337" />
      </S>
    ),
  },
  {
    id: 'iran-turquoisedome',
    category: 'iran',
    nameEn: 'Isfahan Turquoise Dome',
    nameFa: 'گنبد فیروزه‌ای اصفهان',
    keywords: 'iran isfahan dome turquoise tile ایران اصفهان گنبد فیروزه',
    render: () => (
      <S>
        <path d="M32 8 V15" stroke="#facc15" strokeWidth="2.5" strokeLinecap="round" />
        <path d="M12 42 C12 24, 22 15, 32 15 C42 15, 52 24, 52 42 Z" fill="#06b6d4" stroke="#cffafe" strokeWidth="2" />
        <path d="M20 40 C22 28, 27 20, 32 18 C37 20, 42 28, 44 40" stroke="#fef08a" strokeWidth="1.6" fill="none" strokeDasharray="3 3" />
        <rect x="10" y="42" width="44" height="12" rx="3" fill="#0f766e" stroke="#99f6e4" strokeWidth="1.8" />
        <path d="M25 54 V46 C25 43, 39 43, 39 46 V54" fill="#134e4a" />
      </S>
    ),
  },
  {
    id: 'iran-tea',
    category: 'iran',
    nameEn: 'Persian Estekan Tea',
    nameFa: 'چای تازه‌دم ایرانی',
    keywords: 'iran tea estekan persian chai ایران چای استکان قند',
    render: () => (
      <S>
        <path d="M27 12 Q25 8 29 5 M36 12 Q34 8 38 5" stroke="#e2e8f0" strokeWidth="2" fill="none" strokeLinecap="round" />
        <path d="M20 18 H44 L41 34 C40 39, 43 44, 43 47 H21 C21 44, 24 39, 23 34 Z" fill="#b45309" stroke="#fde68a" strokeWidth="2" strokeLinejoin="round" />
        <path d="M22 24 H42" stroke="#f59e0b" strokeWidth="2" />
        <ellipse cx="32" cy="51" rx="20" ry="5" fill="#e2e8f0" stroke="#0ea5e9" strokeWidth="2" />
      </S>
    ),
  },
  {
    id: 'iran-winged-emblem',
    category: 'iran',
    nameEn: 'Persepolis Wings',
    nameFa: 'نماد بالدار تخت‌جمشید',
    keywords: 'iran persepolis cyrus wings persia ایران تخت جمشید کوروش فروهر',
    render: () => (
      <S>
        <path d="M6 26 H58 L52 33 H12 Z" fill="#facc15" stroke="#92400e" strokeWidth="1.6" />
        <path d="M10 34 H54 L47 41 H17 Z" fill="#eab308" stroke="#92400e" strokeWidth="1.6" />
        <circle cx="32" cy="31" r="8" fill="#fef08a" stroke="#b45309" strokeWidth="2.2" />
        <path d="M26 42 L32 54 L38 42 Z" fill="#f59e0b" stroke="#92400e" strokeWidth="1.6" />
      </S>
    ),
  },
  {
    id: 'iran-damavand',
    category: 'iran',
    nameEn: 'Mount Damavand',
    nameFa: 'قله دماوند',
    keywords: 'iran damavand mountain snow ایران دماوند کوه',
    render: () => (
      <S>
        <path d="M6 52 L32 12 L58 52 Z" fill="#475569" stroke="#cbd5e1" strokeWidth="2" strokeLinejoin="round" />
        <path d="M22 28 L32 12 L42 28 L36 25 L32 30 L28 25 Z" fill="#f8fafc" />
        <circle cx="49" cy="17" r="6" fill="#facc15" />
      </S>
    ),
  },
  makeGlyphSticker('iran-persian-cat', 'iran', 'Persian Cat', 'گربه پرشین', 'iran persian cat گربه ایرانی پرشین', '🐱', '#f59e0b', '#fde68a'),
  makeGlyphSticker('iran-saffron', 'iran', 'Persian Saffron', 'گل زعفران', 'iran saffron flower purple ایران زعفران', '🪻', '#a855f7', '#e9d5ff'),
  makeGlyphSticker('iran-pistachio', 'iran', 'Iranian Pistachio', 'پسته ایرانی', 'iran pistachio nut green ایران پسته', '🥜', '#84cc16', '#d9f99d'),
  makeGlyphSticker('iran-nowruz', 'iran', 'Nowruz Haft-Sin', 'هفت‌سین نوروز', 'iran nowruz spring goldfish ایران نوروز عید', '🐠', '#fb923c', '#fed7aa'),
  makeGlyphSticker('iran-carpet', 'iran', 'Persian Rug Art', 'نقش فرش ایرانی', 'iran carpet rug art ایران فرش', '💠', '#06b6d4', '#67e8f9'),
  makeGlyphSticker('iran-tar', 'iran', 'Persian Tar Music', 'ساز تار ایرانی', 'iran music tar setar ایران موسیقی تار', '🪕', '#f59e0b', '#fed7aa'),

  // =========================================================================
  // 6. JAPAN - 12 iconic stickers
  // =========================================================================
  {
    id: 'torii-gate',
    category: 'japan',
    nameEn: 'Torii Gate',
    nameFa: 'دروازه توری ژاپن',
    keywords: 'japan torii kyoto shrine ژاپن کیوتو دروازه توری',
    render: () => (
      <S>
        <path d="M6 16 Q32 23 58 16 L55 22 Q32 27 9 22 Z" fill="#dc2626" stroke="#18181b" strokeWidth="1.5" />
        <rect x="12" y="27" width="40" height="5" rx="1.5" fill="#ef4444" />
        <rect x="18" y="22" width="5.5" height="34" rx="1.5" fill="#dc2626" />
        <rect x="40.5" y="22" width="5.5" height="34" rx="1.5" fill="#dc2626" />
      </S>
    ),
  },
  {
    id: 'japan-fuji',
    category: 'japan',
    nameEn: 'Mount Fuji',
    nameFa: 'کوه فوجی',
    keywords: 'japan fuji mountain tokyo ژاپن کوه فوجی توکیو',
    render: () => (
      <S>
        <circle cx="48" cy="18" r="7" fill="#ef4444" />
        <path d="M6 52 L26 20 H38 L58 52 Z" fill="#1e3a8a" stroke="#93c5fd" strokeWidth="2" strokeLinejoin="round" />
        <path d="M26 20 H38 L44 30 L38 27 L32 32 L26 27 L20 30 Z" fill="#ffffff" />
      </S>
    ),
  },
  makeGlyphSticker('jp-sushi', 'japan', 'Tokyo Sushi', 'سوشی ژاپنی', 'japan sushi food سوشی ژاپن', '🍣', '#fb7185', '#fecdd3'),
  makeGlyphSticker('jp-matcha', 'japan', 'Matcha Tea', 'چای ماچا', 'japan matcha green tea ماچا ژاپن', '🍵', '#4ade80', '#bbf7d0'),
  makeGlyphSticker('jp-onigiri', 'japan', 'Onigiri Rice', 'اونیگیری', 'japan onigiri rice ball اونیگیری ژاپن', '🍙', '#e2e8f0', '#94a3b8'),
  makeGlyphSticker('jp-bento', 'japan', 'Bento Box', 'بنتو باکس', 'japan bento lunch بنتو ژاپن', '🍱', '#f97316', '#fed7aa'),
  makeGlyphSticker('jp-dango', 'japan', 'Sakura Dango', 'دانگو ساکورا', 'japan dango sweet دانگو ژاپن', '🍡', '#f472b6', '#bbf7d0'),
  makeGlyphSticker('jp-carp', 'japan', 'Koinobori Flag', 'ماهی کوی', 'japan koi carp banner کوی ژاپن', '🎏', '#38bdf8', '#f43f5e'),
  makeGlyphSticker('jp-lantern', 'japan', 'Izakaya Lantern', 'فانوس ژاپنی', 'japan lantern red tokyo فانوس ژاپن', '🏮', '#ef4444', '#fde047'),
  makeGlyphSticker('jp-wave', 'japan', 'Great Wave', 'موج بزرگ کاناگاوا', 'japan wave ocean art موج ژاپن', '🌊', '#0ea5e9', '#bae6fd'),
  makeGlyphSticker('jp-fan', 'japan', 'Sensu Fan', 'بادبزن ژاپنی', 'japan fan kimono بادبزن ژاپن', '🪭', '#fb7185', '#fde68a'),
  makeGlyphSticker('jp-bamboo', 'japan', 'Kyoto Bamboo', 'بامبوی کیوتو', 'japan bamboo kyoto بامبو ژاپن', '🎋', '#22c55e', '#86efac'),

  // =========================================================================
  // 7. KOREA - 12 iconic stickers
  // =========================================================================
  {
    id: 'kr-seoul-tower',
    category: 'korea',
    nameEn: 'N Seoul Tower',
    nameFa: 'برج سئول کره',
    keywords: 'korea seoul tower namsan کره سئول برج',
    render: () => (
      <S>
        <line x1="32" y1="6" x2="32" y2="18" stroke="#f472b6" strokeWidth="2.4" strokeLinecap="round" />
        <rect x="21" y="18" width="22" height="10" rx="3" fill="#38bdf8" stroke="#e0f2fe" strokeWidth="1.8" />
        <rect x="28" y="28" width="8" height="24" fill="#e2e8f0" stroke="#64748b" strokeWidth="1.6" />
        <path d="M12 56 Q32 42 52 56 Z" fill="#10b981" />
      </S>
    ),
  },
  {
    id: 'kr-lightstick',
    category: 'korea',
    nameEn: 'K-Pop Lightstick',
    nameFa: 'لایت‌استیک کی‌پاپ',
    keywords: 'korea kpop lightstick bts concert کره کی پاپ کنسرت',
    render: () => (
      <S>
        <circle cx="32" cy="22" r="14" fill="#c084fc" stroke="#f5d0fe" strokeWidth="2.2" />
        <path d="M32 13 L35 19 L41 20 L36 24 L37 30 L32 27 L27 30 L28 24 L23 20 L29 19 Z" fill="#ffffff" />
        <rect x="27" y="36" width="10" height="21" rx="4" fill="#f8fafc" stroke="#a855f7" strokeWidth="2" />
        <circle cx="32" cy="44" r="2.4" fill="#ec4899" />
      </S>
    ),
  },
  makeGlyphSticker('kr-finger-heart', 'korea', 'K-Finger Heart', 'قلب انگشتی کره‌ای', 'korea heart kpop love کره قلب انگشتی', '🫰', '#f472b6', '#fbcfe8'),
  makeGlyphSticker('kr-bibimbap', 'korea', 'Seoul Bibimbap', 'بیبیمباپ کره‌ای', 'korea food bibimbap کره غذا بیبیمباپ', '🍲', '#f97316', '#fde047'),
  makeGlyphSticker('kr-hibiscus', 'korea', 'Mugunghwa Flower', 'گل موگونگ‌هوا', 'korea hibiscus flower کره گل', '🌺', '#ec4899', '#fbcfe8'),
  makeGlyphSticker('kr-tiger', 'korea', 'Korean Folk Tiger', 'ببر افسانه‌ای کره', 'korea tiger folk art کره ببر', '🐯', '#f59e0b', '#fef08a'),
  makeGlyphSticker('kr-ramyun', 'korea', 'Spicy Ramyun', 'رامیون تند', 'korea noodle ramyun کره رامیون', '🍜', '#ef4444', '#fed7aa'),
  makeGlyphSticker('kr-boba', 'korea', 'Seoul Bubble Tea', 'بابل‌تی سئول', 'korea cafe boba tea کره کافه بابل تی', '🧋', '#c084fc', '#fde68a'),
  makeGlyphSticker('kr-mic', 'korea', 'K-Pop Mic', 'میکروفون کی‌پاپ', 'korea kpop idol music کره کی پاپ', '🎤', '#ec4899', '#a5b4fc'),
  makeGlyphSticker('kr-palace', 'korea', 'Hanok Palace', 'کاخ هانوک سئول', 'korea palace hanok seoul کره کاخ', '🏯', '#38bdf8', '#fde68a'),
  makeGlyphSticker('kr-dumpling', 'korea', 'Mandu Dumpling', 'ماندو کره‌ای', 'korea mandu food کره ماندو', '🥟', '#fbbf24', '#fef3c7'),
  makeGlyphSticker('kr-butterfly', 'korea', 'Hanbok Ribbon', 'روبان هانبوک', 'korea hanbok ribbon کره هانبوک', '🎀', '#fb7185', '#fbcfe8'),

  // =========================================================================
  // 8. CHINA - 12 iconic stickers
  // =========================================================================
  {
    id: 'cn-lantern',
    category: 'china',
    nameEn: 'Red Lucky Lantern',
    nameFa: 'فانوس قرمز چین',
    keywords: 'china lantern red lucky new year چین فانوس قرمز',
    render: () => (
      <S>
        <line x1="32" y1="6" x2="32" y2="14" stroke="#facc15" strokeWidth="2.4" />
        <rect x="24" y="13" width="16" height="4" rx="1.5" fill="#facc15" />
        <ellipse cx="32" cy="31" rx="18" ry="15" fill="#dc2626" stroke="#facc15" strokeWidth="2" />
        <ellipse cx="32" cy="31" rx="8" ry="15" fill="none" stroke="#f59e0b" strokeWidth="1.5" />
        <rect x="24" y="45" width="16" height="4" rx="1.5" fill="#facc15" />
        <path d="M29 49 V58 M32 49 V60 M35 49 V58" stroke="#ef4444" strokeWidth="2" strokeLinecap="round" />
      </S>
    ),
  },
  makeGlyphSticker('cn-dragon-face', 'china', 'Golden Dragon', 'اژدهای طلایی چین', 'china dragon gold luck چین اژدها', '🐲', '#f59e0b', '#ef4444'),
  makeGlyphSticker('cn-panda-bambo', 'china', 'Chengdu Panda', 'پاندای چنگدو', 'china panda chengdu چین پاندا', '🐼', '#22c55e', '#f8fafc'),
  makeGlyphSticker('cn-baozi', 'china', 'Steamed Baozi', 'بااوزی داغ', 'china dimsum dumpling baozi چین دامپلینگ', '🥟', '#fde68a', '#f59e0b'),
  makeGlyphSticker('cn-lotus', 'china', 'Jade Lotus', 'نیلوفر آبی', 'china lotus flower zen چین نیلوفر', '🪷', '#f472b6', '#fbcfe8'),
  makeGlyphSticker('cn-mooncake', 'china', 'Mooncake Festival', 'کیک ماه چینی', 'china mooncake autumn چین کیک ماه', '🥮', '#d97706', '#fde68a'),
  makeGlyphSticker('cn-envelope', 'china', 'Lucky Red Packet', 'پاکت شانس قرمز', 'china hongbao red envelope luck چین پاکت شانس', '🧧', '#ef4444', '#facc15'),
  makeGlyphSticker('cn-teapot', 'china', 'Oolong Teapot', 'قوری چای اولونگ', 'china tea oolong teapot چین چای قوری', '🫖', '#10b981', '#a7f3d0'),
  makeGlyphSticker('cn-firecracker', 'china', 'Festive Firecracker', 'ترقه سال نو', 'china new year celebration چین جشن', '🧨', '#ef4444', '#fbbf24'),
  makeGlyphSticker('cn-mahjong', 'china', 'Red Dragon Tile', 'مهره ماهجونگ', 'china mahjong game چین ماهجونگ', '🀄', '#dc2626', '#f8fafc'),
  makeGlyphSticker('cn-takeout', 'china', 'Noodle Box', 'جعبه نودل', 'china noodle food چین نودل', '🥡', '#fb7185', '#fde68a'),
  makeGlyphSticker('cn-temple', 'china', 'Imperial Pagoda', 'پاگودای امپراتوری', 'china pagoda temple beijing چین پاگودا', '⛩️', '#dc2626', '#facc15'),

  // =========================================================================
  // 9. EUROPE - 12 iconic stickers
  // =========================================================================
  {
    id: 'eu-eiffel',
    category: 'europe',
    nameEn: 'Eiffel Tower',
    nameFa: 'برج ایفل پاریس',
    keywords: 'europe france paris eiffel tower اروپا فرانسه پاریس ایفل',
    render: () => (
      <S>
        <path d="M32 6 L28 24 L21 44 L14 56 H24 C26 48, 38 48, 40 56 H50 L43 44 L36 24 Z" fill="#fbbf24" stroke="#92400e" strokeWidth="2" strokeLinejoin="round" />
        <line x1="25" y1="28" x2="39" y2="28" stroke="#78350f" strokeWidth="2.4" />
        <line x1="20" y1="41" x2="44" y2="41" stroke="#78350f" strokeWidth="2.4" />
      </S>
    ),
  },
  makeGlyphSticker('eu-croissant', 'europe', 'Paris Croissant', 'کروسان پاریسی', 'france paris croissant bakery اروپا فرانسه کروسان', '🥐', '#f59e0b', '#fef3c7'),
  makeGlyphSticker('eu-pizza', 'europe', 'Italian Pizza', 'پیتزای ایتالیایی', 'italy pizza rome naples اروپا ایتالیا پیتزا', '🍕', '#ef4444', '#fde047'),
  makeGlyphSticker('eu-pretzel', 'europe', 'German Pretzel', 'پرتزل آلمانی', 'germany berlin munich pretzel اروپا آلمان پرتزل', '🥨', '#d97706', '#fde68a'),
  makeGlyphSticker('eu-vespa', 'europe', 'Roman Scooter', 'اسکوتر وسپا', 'italy vespa scooter rome اروپا وسپا موتور', '🛵', '#ef4444', '#bae6fd'),
  makeGlyphSticker('eu-matryoshka', 'europe', 'Russian Matryoshka', 'عروسک ماتریوشکا', 'russia moscow matryoshka doll روسیه ماتریوشکا', '🪆', '#ef4444', '#facc15'),
  makeGlyphSticker('eu-castle', 'europe', 'Bavarian Castle', 'قلعه اروپایی', 'europe germany castle fairy اروپا قلعه', '🏰', '#818cf8', '#e0e7ff'),
  makeGlyphSticker('eu-alps', 'europe', 'Swiss Alps', 'کوه‌های آلپ', 'europe switzerland alps snow اروپا آلپ سوئیس', '🏔️', '#38bdf8', '#e0f2fe'),
  makeGlyphSticker('eu-paella', 'europe', 'Spanish Paella', 'پائیای اسپانیایی', 'spain madrid paella food اروپا اسپانیا پائیا', '🥘', '#f97316', '#fde047'),
  makeGlyphSticker('eu-violin', 'europe', 'Vienna Violin', 'ویولن وین', 'europe austria music violin اروپا موسیقی ویولن', '🎻', '#b45309', '#fed7aa'),
  makeGlyphSticker('eu-london-bus', 'europe', 'London Bus', 'اتوبوس قرمز لندن', 'uk london bus red اروپا انگلیس لندن', '🚌', '#dc2626', '#fecaca'),
  makeGlyphSticker('eu-tulip-nl', 'europe', 'Dutch Tulip', 'لاله هلندی', 'netherlands amsterdam tulip اروپا هلند لاله', '🌻', '#facc15', '#fef08a'),

  // =========================================================================
  // 10. WORLD, AMERICAS & TROPICAL SEA - 12 iconic stickers
  // =========================================================================
  makeGlyphSticker('wd-liberty', 'world', 'New York Liberty', 'مجسمه آزادی', 'usa new york liberty آمریکا نیویورک', '🗽', '#2dd4bf', '#ccfbf1'),
  makeGlyphSticker('wd-carnival', 'world', 'Rio Carnival Mask', 'کارناوال برزیل', 'brazil rio carnival samba برزیل ریو کارناوال', '🎭', '#facc15', '#4ade80'),
  makeGlyphSticker('wd-taco', 'world', 'Mexican Taco', 'تاکو مکزیکی', 'mexico taco food spicy مکزیک تاکو', '🌮', '#f59e0b', '#84cc16'),
  makeGlyphSticker('wd-maple', 'world', 'Canadian Maple', 'برگ افرا کانادا', 'canada maple leaf red کانادا برگ افرا', '🍁', '#ef4444', '#fdba74'),
  makeGlyphSticker('wd-palm', 'world', 'Bali Palm Tree', 'نخل استوایی بالی', 'indonesia bali tropical palm beach اندونزی بالی نخل', '🌴', '#22c55e', '#fde047'),
  makeGlyphSticker('wd-surf', 'world', 'Ocean Surfboard', 'موج‌سواری اقیانوس', 'bali hawaii surf ocean موج سواری', '🏄', '#06b6d4', '#a5f3fc'),
  makeGlyphSticker('wd-coconut', 'world', 'Tropical Drink', 'نوشیدنی استوایی', 'tropical drink summer beach استوایی ساحل', '🍹', '#fb7185', '#fde047'),
  makeGlyphSticker('wd-volcano', 'world', 'Island Volcano', 'آتشفشان جزیره', 'indonesia island volcano nature آتشفشان', '🌋', '#f97316', '#ef4444'),
  makeGlyphSticker('wd-parrot', 'world', 'Tropical Parrot', 'طوطی رنگی', 'brazil tropical parrot bird طوطی برزیل', '🦜', '#10b981', '#ef4444'),
  makeGlyphSticker('wd-burger', 'world', 'Classic Burger', 'برگر کلاسیک', 'usa burger food برگر', '🍔', '#f59e0b', '#ef4444'),
  makeGlyphSticker('wd-guitar', 'world', 'Latin Guitar', 'گیتار لاتین', 'spain latin mexico guitar گیتار موسیقی', '🎸', '#f43f5e', '#fde047'),
  makeGlyphSticker('wd-globe', 'world', 'Connected World', 'کره زمین', 'world earth global server جهان کره زمین', '🌍', '#38bdf8', '#4ade80'),

  // =========================================================================
  // 11. DEV, LINUX & CYBERPUNK - 14 iconic stickers
  // =========================================================================
  {
    id: 'dev-terminal',
    category: 'dev',
    nameEn: 'Terminal Prompt',
    nameFa: 'ترمینال هکری',
    keywords: 'dev terminal ssh bash code linux ترمینال کدنویسی',
    render: () => (
      <S>
        <rect x="8" y="13" width="48" height="38" rx="8" fill="#090d16" stroke="#22d3ee" strokeWidth="2.4" />
        <path d="M18 26 L27 32 L18 38" stroke="#a3e635" strokeWidth="3.2" fill="none" strokeLinecap="round" strokeLinejoin="round" />
        <line x1="31" y1="38" x2="45" y2="38" stroke="#22d3ee" strokeWidth="3.2" strokeLinecap="round" />
      </S>
    ),
  },
  {
    id: 'dev-docker-whale',
    category: 'dev',
    nameEn: 'Container Whale',
    nameFa: 'نهنگ داکر',
    keywords: 'dev docker container whale cloud داکر کانتینر',
    render: () => (
      <S>
        <rect x="19" y="21" width="7" height="6" rx="1" fill="#38bdf8" />
        <rect x="28" y="21" width="7" height="6" rx="1" fill="#0ea5e9" />
        <rect x="37" y="21" width="7" height="6" rx="1" fill="#38bdf8" />
        <rect x="28" y="13" width="7" height="6" rx="1" fill="#7dd3fc" />
        <path d="M10 31 H48 C52 28, 55 24, 56 26 C57 31, 53 35, 51 36 C48 47, 37 52, 24 51 C14 50, 10 42, 10 31 Z" fill="#0284c7" stroke="#bae6fd" strokeWidth="1.8" />
        <circle cx="20" cy="39" r="2.2" fill="#ffffff" />
      </S>
    ),
  },
  {
    id: 'dev-shield-pq',
    category: 'dev',
    nameEn: 'Quantum Shield',
    nameFa: 'سپر کوانتومی',
    keywords: 'dev security shield ssh quantum firewall امنیت سپر',
    render: () => (
      <S>
        <path d="M32 7 L52 15 V31 C52 44, 43 52, 32 57 C21 52, 12 44, 12 31 V15 Z" fill="#0f766e" stroke="#5eead4" strokeWidth="2.4" strokeLinejoin="round" />
        <path d="M23 32 L29 38 L42 24" stroke="#a7f3d0" strokeWidth="3.6" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      </S>
    ),
  },
  makeGlyphSticker('dev-laptop', 'dev', 'Coder Laptop', 'لپ‌تاپ برنامه‌نویسی', 'dev code laptop macbook لپ تاپ کدنویسی', '💻', '#38bdf8', '#818cf8'),
  makeGlyphSticker('dev-lightning', 'dev', 'High Voltage', 'برق پرسرعت', 'dev fast bolt energy lightning سرعت برق', '⚡', '#facc15', '#fef08a'),
  makeGlyphSticker('dev-satellite', 'dev', 'Server Uplink', 'آپلینک ماهواره', 'dev server satellite network سرور شبکه', '🛰️', '#22d3ee', '#a5f3fc'),
  makeGlyphSticker('dev-bug', 'dev', 'Bug Hunter', 'شکارچی باگ', 'dev bug debug fix باگ دیباگ', '🐞', '#ef4444', '#fca5a5'),
  makeGlyphSticker('dev-key', 'dev', 'SSH Key', 'کلید SSH', 'dev ssh key crypto auth کلید رمز', '🔑', '#facc15', '#fde68a'),
  makeGlyphSticker('dev-alien', 'dev', 'Pixel Alien', 'فضایی پیکسلی', 'dev cyber alien retro game فضایی سایبر', '👾', '#a855f7', '#d8b4fe'),
  makeGlyphSticker('dev-brain', 'dev', 'AI Core', 'هسته هوش مصنوعی', 'dev ai brain neural هوش مصنوعی', '🧠', '#f472b6', '#fbcfe8'),
  makeGlyphSticker('dev-crystal', 'dev', 'Cyber Crystal', 'کریستال سایبری', 'dev neon gem crystal کریستال نئونی', '💎', '#38bdf8', '#e0f2fe'),
  makeGlyphSticker('dev-gear', 'dev', 'DevOps Engine', 'موتور دوآپس', 'dev devops gear system دوآپس تنظیمات', '⚙️', '#94a3b8', '#e2e8f0'),
  makeGlyphSticker('dev-ghost', 'dev', 'Stealth Ghost', 'حالت نامرئی', 'dev privacy stealth ghost نامرئی حریم خصوصی', '👻', '#e2e8f0', '#a5b4fc'),
  makeGlyphSticker('dev-skull', 'dev', 'Cyber Punk', 'سایبرپانک', 'dev cyber hacker skull سایبرپانک هکر', '☠️', '#a3e635', '#d9f99d'),

  // =========================================================================
  // 12. DESK & CHRISTMAS - 12 iconic stickers
  // =========================================================================
  {
    id: 'hot-coffee',
    category: 'holiday',
    nameEn: 'Warm Coffee',
    nameFa: 'قهوه داغ',
    keywords: 'coffee mug desk warm drink قهوه داغ میز',
    render: () => (
      <S>
        <path d="M24 16 Q22 11 26 8 M34 15 Q32 10 36 7" stroke="#e2e8f0" strokeWidth="2.2" fill="none" strokeLinecap="round" />
        <path d="M44 26 H50 C54 26, 56 30, 56 34 C56 39, 53 42, 48 42 H44" stroke="#f59e0b" strokeWidth="3.5" fill="none" />
        <path d="M16 22 H44 V45 C44 51, 39 55, 30 55 C21 55, 16 51, 16 45 Z" fill="#fff7ed" stroke="#d97706" strokeWidth="2.2" />
        <ellipse cx="30" cy="22" rx="14" ry="4" fill="#78350f" />
        <path d="M26 37 C26 35, 28 34, 30 36 C32 34, 34 35, 34 37 C34 39, 30 42, 30 42 C30 42, 26 39, 26 37 Z" fill="#f43f5e" />
      </S>
    ),
  },
  {
    id: 'desk-cactus',
    category: 'holiday',
    nameEn: 'Desk Cactus',
    nameFa: 'کاکتوس رومیزی',
    keywords: 'cactus plant desk green کاکتوس گیاه میز',
    render: () => (
      <S>
        <path d="M26 39 V19 C26 15, 38 15, 38 19 V39 Z" fill="#22c55e" stroke="#15803d" strokeWidth="2" />
        <path d="M26 31 H19 C17 31, 17 22, 21 22 C23 22, 23 27, 23 27 H26" fill="#22c55e" stroke="#15803d" strokeWidth="2" />
        <path d="M38 28 H45 C47 28, 47 20, 43 20 C41 20, 41 24, 41 24 H38" fill="#22c55e" stroke="#15803d" strokeWidth="2" />
        <circle cx="32" cy="14" r="3.5" fill="#f472b6" />
        <path d="M19 39 H45 L41 56 H23 Z" fill="#ea580c" stroke="#9a3412" strokeWidth="2" strokeLinejoin="round" />
      </S>
    ),
  },
  {
    id: 'christmas-tree',
    category: 'holiday',
    nameEn: 'Christmas Tree',
    nameFa: 'درخت کریسمس',
    keywords: 'christmas tree holiday winter xmas درخت کریسمس',
    render: () => (
      <S>
        <rect x="27" y="48" width="10" height="10" rx="2" fill="#92400e" />
        <path d="M32 10 L14 30 H23 L11 43 H21 L10 51 H54 L43 43 H53 L41 30 H50 Z" fill="#16a34a" stroke="#bbf7d0" strokeWidth="1.6" strokeLinejoin="round" />
        <path d="M32 4 L34 9 L39 9 L35 12 L36 17 L32 14 L28 17 L29 12 L25 9 L30 9 Z" fill="#facc15" />
        <circle cx="27" cy="27" r="2.6" fill="#ef4444" />
        <circle cx="38" cy="34" r="2.6" fill="#38bdf8" />
        <circle cx="24" cy="43" r="2.6" fill="#facc15" />
        <circle cx="39" cy="46" r="2.6" fill="#f472b6" />
      </S>
    ),
  },
  {
    id: 'cute-snowman',
    category: 'holiday',
    nameEn: 'Happy Snowman',
    nameFa: 'آدم‌برفی',
    keywords: 'snowman winter christmas snow آدم برفی کریسمس',
    render: () => (
      <S>
        <circle cx="32" cy="44" r="14" fill="#f8fafc" stroke="#bae6fd" strokeWidth="2" />
        <circle cx="32" cy="24" r="10.5" fill="#ffffff" stroke="#bae6fd" strokeWidth="2" />
        <rect x="23" y="13" width="18" height="3.5" rx="1.5" fill="#1e293b" />
        <rect x="26" y="6" width="12" height="8" rx="2" fill="#1e293b" />
        <rect x="22" y="31" width="20" height="4.5" rx="2" fill="#e11d48" />
        <circle cx="28" cy="22" r="1.8" fill="#0f172a" />
        <circle cx="36" cy="22" r="1.8" fill="#0f172a" />
        <path d="M32 24 L39 26 L32 27 Z" fill="#f97316" />
      </S>
    ),
  },
  {
    id: 'christmas-gift',
    category: 'holiday',
    nameEn: 'Holiday Gift',
    nameFa: 'کادو کریسمس',
    keywords: 'gift present christmas box کادو هدیه کریسمس',
    render: () => (
      <S>
        <rect x="13" y="25" width="38" height="31" rx="4" fill="#e11d48" stroke="#fecdd3" strokeWidth="1.8" />
        <rect x="10" y="19" width="44" height="9" rx="3" fill="#f43f5e" stroke="#fecdd3" strokeWidth="1.8" />
        <rect x="28" y="19" width="8" height="37" fill="#facc15" />
      </S>
    ),
  },
  {
    id: 'candy-cane',
    category: 'holiday',
    nameEn: 'Candy Cane',
    nameFa: 'آبنبات کریسمس',
    keywords: 'candy cane christmas sweet آبنبات کریسمس',
    render: () => (
      <S>
        <path d="M25 56 V22 C25 13, 39 11, 41 21 C41 24, 40 26, 39 27" stroke="#ffffff" strokeWidth="9.5" strokeLinecap="round" fill="none" />
        <path d="M25 56 V22 C25 13, 39 11, 41 21 C41 24, 40 26, 39 27" stroke="#ef4444" strokeWidth="9.5" strokeDasharray="6 7" strokeLinecap="round" fill="none" />
      </S>
    ),
  },
  makeGlyphSticker('xmas-santa', 'holiday', 'Santa Claus', 'بابانوئل', 'christmas santa holiday بابانوئل کریسمس', '🎅', '#ef4444', '#fecaca'),
  makeGlyphSticker('xmas-reindeer', 'holiday', 'Rudolph Reindeer', 'گوزن کریسمس', 'christmas reindeer deer گوزن کریسمس', '🦌', '#d97706', '#fde68a'),
  makeGlyphSticker('xmas-snowflake', 'holiday', 'Frost Crystal', 'بلور برف', 'snow winter frost crystal برف زمستان', '❄️', '#38bdf8', '#e0f2fe'),
  makeGlyphSticker('xmas-bell', 'holiday', 'Jingle Bell', 'زنگوله طلایی', 'bell christmas jingle زنگوله کریسمس', '🔔', '#facc15', '#fef08a'),
  makeGlyphSticker('xmas-ginger', 'holiday', 'Gingerbread', 'کوکی زنجبیلی', 'gingerbread cookie christmas کوکی کریسمس', '🍪', '#d97706', '#fed7aa'),
  makeGlyphSticker('desk-plant', 'holiday', 'Desk Bonsai', 'گلدان رومیزی', 'plant bonsai desk green گیاه گلدان میز', '🪴', '#22c55e', '#bbf7d0'),
];

export function getAccessoryById(id: string): WorkspaceAccessoryDef | undefined {
  return WORKSPACE_ACCESSORIES.find((a) => a.id === id);
}
