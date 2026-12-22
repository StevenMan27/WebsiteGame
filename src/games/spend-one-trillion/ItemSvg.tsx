import type { ShopItem } from './data';

interface Props {
  item: ShopItem;
}

export function ItemSvg({ item }: Props) {
  const { id, category, accent } = item;
  return (
    <svg viewBox="0 0 80 60" className="h-14 w-20 shrink-0 border-2 border-[#0F172A] bg-[#F8FAFC]" aria-hidden>
      <path d="M0 30H80M40 0V60" stroke="#E2E8F0" strokeWidth="1" />
      {category === 'harian' && (
        <g stroke="#0F172A" strokeWidth="2.2" strokeLinejoin="round">
          {id === 'esteh' || id === 'kopi' ? (
            <>
              <polygon points="27,16 53,16 49,50 31,50" fill={accent} />
              <rect x="25" y="13" width="30" height="5" fill="#FFFFFF" />
              <line x1="42" y1="13" x2="48" y2="5" strokeLinecap="round" />
            </>
          ) : id === 'buku' ? (
            <>
              <rect x="24" y="12" width="32" height="36" fill={accent} />
              <line x1="30" y1="12" x2="30" y2="48" />
              <rect x="35" y="20" width="15" height="6" fill="#FFFFFF" stroke="none" />
            </>
          ) : (
            <>
              <rect x="20" y="22" width="40" height="24" rx="4" fill={accent} />
              <circle cx="40" cy="34" r="7" fill="#FEF08A" />
            </>
          )}
        </g>
      )}
      {category === 'gaya' && (
        <g stroke="#0F172A" strokeWidth="2.2" strokeLinejoin="round">
          {id === 'emas' ? (
            <>
              <polygon points="18,44 26,22 54,22 62,44" fill="#FBBF24" />
              <rect x="28" y="28" width="24" height="6" fill="#FEF08A" stroke="none" />
            </>
          ) : id === 'lukisan' ? (
            <>
              <rect x="20" y="10" width="40" height="40" fill="#FDE68A" />
              <rect x="26" y="16" width="28" height="28" fill={accent} />
              <circle cx="40" cy="28" r="6" fill="#FEF08A" stroke="none" />
            </>
          ) : (
            <>
              <rect x="26" y="10" width="28" height="40" rx="4" fill={accent} />
              <rect x="30" y="15" width="20" height="26" fill="#DBEAFE" />
              <circle cx="40" cy="45" r="2" fill="#FFFFFF" stroke="none" />
            </>
          )}
        </g>
      )}
      {category === 'kendaraan' && (
        <g stroke="#0F172A" strokeWidth="2.2" strokeLinejoin="round">
          {id === 'jet' || id === 'pesawat' ? (
            <>
              <path d="M12 36L68 24L56 36L32 42Z" fill={accent} />
              <polygon points="30,30 40,14 48,28" fill="#FFFFFF" />
            </>
          ) : id === 'yacht' || id === 'cruise' ? (
            <>
              <polygon points="12,38 68,38 58,48 20,48" fill={accent} />
              <rect x="24" y="24" width="30" height="14" fill="#FFFFFF" />
              <rect x="34" y="16" width="12" height="8" fill="#CBD5E1" />
            </>
          ) : (
            <>
              <path d="M14 38L22 24H54L64 38V44H14Z" fill={accent} />
              <rect x="26" y="27" width="22" height="8" fill="#DBEAFE" />
              <circle cx="24" cy="44" r="6" fill="#0F172A" />
              <circle cx="56" cy="44" r="6" fill="#0F172A" />
            </>
          )}
        </g>
      )}
      {category === 'properti' && (
        <g stroke="#0F172A" strokeWidth="2.2" strokeLinejoin="round">
          {id === 'pulau' || id === 'resort' ? (
            <>
              <rect x="6" y="40" width="68" height="12" fill="#0EA5E9" stroke="none" />
              <path d="M18 42C24 28 56 28 62 42Z" fill="#FDE68A" />
              <rect x="38" y="18" width="4" height="18" fill="#78350F" />
              <circle cx="40" cy="18" r="9" fill="#16A34A" />
            </>
          ) : (
            <>
              <rect x="22" y="14" width="36" height="36" fill={accent} />
              <rect x="28" y="20" width="8" height="8" fill="#DBEAFE" />
              <rect x="44" y="20" width="8" height="8" fill="#DBEAFE" />
              <rect x="35" y="34" width="10" height="16" fill="#FFFFFF" />
            </>
          )}
        </g>
      )}
      {category === 'mega' && (
        <g stroke="#0F172A" strokeWidth="2.2" strokeLinejoin="round">
          {id === 'roket' ? (
            <>
              <path d="M40 8C48 18 48 34 48 42H32C32 34 32 18 40 8Z" fill="#FFFFFF" />
              <polygon points="32,34 24,46 32,42" fill="#DC2626" />
              <polygon points="48,34 56,46 48,42" fill="#DC2626" />
              <circle cx="40" cy="24" r="4" fill="#2563EB" />
            </>
          ) : id === 'stadion' || id === 'klub' ? (
            <>
              <ellipse cx="40" cy="34" rx="26" ry="14" fill={accent} />
              <ellipse cx="40" cy="31" rx="18" ry="8" fill="#86EFAC" />
            </>
          ) : (
            <>
              <polygon points="40,10 58,28 40,46 22,28" fill={accent} />
              <circle cx="40" cy="28" r="6" fill="#FBBF24" />
            </>
          )}
        </g>
      )}
    </svg>
  );
}
