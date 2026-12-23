import type { ShopItem } from './data';

interface Props {
  item: ShopItem;
}

export function ItemSvg({ item }: Props) {
  const { id, category, accent } = item;
  const gId = `item-${id}`;
  return (
    <svg
      viewBox="0 0 80 60"
      className="h-14 w-20 shrink-0 rounded-xl border border-[var(--border)] bg-white shadow-[var(--shadow-sm)]"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={`${gId}-bg`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor={accent} stopOpacity="0.16" />
          <stop offset="100%" stopColor="#F8FAFC" stopOpacity="0.95" />
        </linearGradient>
        <linearGradient id={`${gId}-main`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={accent} />
          <stop offset="100%" stopColor="#0F172A" stopOpacity="0.82" />
        </linearGradient>
        <linearGradient id={`${gId}-gold`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#FEF08A" />
          <stop offset="50%" stopColor="#F59E0B" />
          <stop offset="100%" stopColor="#B45309" />
        </linearGradient>
      </defs>
      <rect width="80" height="60" fill={`url(#${gId}-bg)`} />
      <ellipse cx="40" cy="49" rx="22" ry="4" fill="#0F172A" opacity="0.1" />
      {category === 'harian' && (
        <g>
          {id === 'esteh' || id === 'kopi' ? (
            <>
              <line x1="42" y1="13" x2="49" y2="5" stroke="#334155" strokeWidth="2.4" strokeLinecap="round" />
              <path d="M27 16 H53 L49 48 C48.8 50 31.2 50 31 48 Z" fill={accent} />
              <path d="M29 22 H51 L49.5 34 H30.5 Z" fill="#FFFFFF" opacity="0.22" />
              <rect x="24" y="12" width="32" height="5" rx="2.5" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="1" />
            </>
          ) : id === 'buku' ? (
            <>
              <rect x="24" y="11" width="32" height="37" rx="4" fill={accent} />
              <rect x="24" y="11" width="7" height="37" rx="2" fill="#0F172A" opacity="0.22" />
              <rect x="35" y="19" width="16" height="6" rx="2" fill="#FFFFFF" opacity="0.9" />
              <rect x="35" y="29" width="12" height="2.5" rx="1" fill="#FFFFFF" opacity="0.55" />
            </>
          ) : (
            <>
              <rect x="19" y="20" width="42" height="26" rx="6" fill={accent} />
              <rect x="19" y="20" width="42" height="9" rx="5" fill="#FFFFFF" opacity="0.18" />
              <circle cx="40" cy="34" r="7" fill="#FEF08A" />
              <circle cx="40" cy="34" r="4" fill="#F59E0B" opacity="0.55" />
            </>
          )}
        </g>
      )}
      {category === 'gaya' && (
        <g>
          {id === 'emas' ? (
            <>
              <path d="M18 44 L27 21 H53 L62 44 Z" fill={`url(#${gId}-gold)`} />
              <path d="M28 24 H52 L55 32 H25 Z" fill="#FEF9C3" opacity="0.65" />
            </>
          ) : id === 'lukisan' ? (
            <>
              <rect x="19" y="10" width="42" height="40" rx="4" fill="#D97706" />
              <rect x="24" y="15" width="32" height="30" rx="2" fill={accent} />
              <circle cx="38" cy="27" r="6" fill="#FEF08A" />
              <path d="M24 39 Q34 30 42 36 T56 32 V45 H24 Z" fill="#0F172A" opacity="0.28" />
            </>
          ) : (
            <>
              <rect x="26" y="9" width="28" height="42" rx="6" fill="#1E293B" />
              <rect x="29" y="13" width="22" height="31" rx="3" fill={accent} opacity="0.88" />
              <path d="M29 13 H51 L38 44 H29 Z" fill="#FFFFFF" opacity="0.16" />
              <circle cx="40" cy="47.5" r="1.6" fill="#94A3B8" />
            </>
          )}
        </g>
      )}
      {category === 'kendaraan' && (
        <g>
          {id === 'jet' || id === 'pesawat' ? (
            <>
              <path d="M12 36 C28 30 50 24 68 23 C71 23 68 28 60 32 L30 42 C24 44 16 41 12 36 Z" fill={accent} />
              <path d="M30 31 L41 13 L49 27 Z" fill="#F8FAFC" opacity="0.92" />
              <circle cx="58" cy="26" r="2" fill="#E0F2FE" />
            </>
          ) : id === 'yacht' || id === 'cruise' ? (
            <>
              <rect x="33" y="15" width="14" height="9" rx="2" fill="#CBD5E1" />
              <rect x="23" y="23" width="32" height="14" rx="3" fill="#FFFFFF" />
              <path d="M11 36 H69 L60 47 H20 Z" fill={accent} />
              <rect x="27" y="27" width="8" height="4" rx="1" fill="#38BDF8" opacity="0.7" />
              <rect x="39" y="27" width="8" height="4" rx="1" fill="#38BDF8" opacity="0.7" />
            </>
          ) : (
            <>
              <path d="M13 37 L22 24 C24 22 50 22 54 24 L65 36 V43 H13 Z" fill={accent} />
              <path d="M24 26 H51 L55 33 H21 Z" fill="#DBEAFE" />
              <circle cx="24" cy="43" r="6" fill="#0F172A" />
              <circle cx="24" cy="43" r="2.6" fill="#CBD5E1" />
              <circle cx="56" cy="43" r="6" fill="#0F172A" />
              <circle cx="56" cy="43" r="2.6" fill="#CBD5E1" />
            </>
          )}
        </g>
      )}
      {category === 'properti' && (
        <g>
          {id === 'pulau' || id === 'resort' ? (
            <>
              <rect x="0" y="40" width="80" height="20" fill="#0EA5E9" opacity="0.32" />
              <path d="M16 42 C24 26 56 26 64 42 Z" fill="#FDE68A" />
              <path d="M38 19 Q41 28 39 38" stroke="#92400E" strokeWidth="3.8" strokeLinecap="round" fill="none" />
              <circle cx="39" cy="18" r="9" fill="#16A34A" />
              <circle cx="44" cy="15" r="5" fill="#4ADE80" opacity="0.55" />
            </>
          ) : (
            <>
              <rect x="21" y="13" width="38" height="36" rx="4" fill={accent} />
              <rect x="27" y="19" width="9" height="9" rx="2" fill="#E0F2FE" />
              <rect x="44" y="19" width="9" height="9" rx="2" fill="#E0F2FE" />
              <rect x="35" y="34" width="10" height="15" rx="2" fill="#FFFFFF" opacity="0.92" />
            </>
          )}
        </g>
      )}
      {category === 'mega' && (
        <g>
          {id === 'roket' ? (
            <>
              <path d="M33 34 L23 47 L33 43 Z" fill="#DC2626" />
              <path d="M47 34 L57 47 L47 43 Z" fill="#DC2626" />
              <path d="M40 7 C48 18 48 34 48 43 H32 C32 34 32 18 40 7 Z" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="1" />
              <circle cx="40" cy="24" r="4.5" fill="#2563EB" />
              <circle cx="38.5" cy="22.5" r="1.4" fill="#E0F2FE" />
              <path d="M36 43 L40 52 L44 43 Z" fill="#F97316" opacity="0.85" />
            </>
          ) : id === 'stadion' || id === 'klub' ? (
            <>
              <ellipse cx="40" cy="34" rx="27" ry="14" fill={accent} />
              <ellipse cx="40" cy="31" rx="20" ry="9" fill="#22C55E" />
              <ellipse cx="40" cy="31" rx="9" ry="4" fill="none" stroke="#FFFFFF" strokeWidth="1.2" opacity="0.7" />
            </>
          ) : (
            <>
              <polygon points="40,10 60,28 40,46 20,28" fill={`url(#${gId}-main)`} />
              <polygon points="40,10 60,28 40,28" fill="#FFFFFF" opacity="0.22" />
              <circle cx="40" cy="28" r="6" fill="#FDE047" />
            </>
          )}
        </g>
      )}
    </svg>
  );
}
