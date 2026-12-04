// Drawn stand-in for a request without a photo: one line icon per category.
const paths: Record<string, React.ReactNode> = {
  sweets: (<>
    <path d="M22 32 L10 22 L12 32 L10 42 Z" /><path d="M58 32 L70 22 L68 32 L70 42 Z" />
    <rect x="22" y="22" width="36" height="20" rx="10" /><path d="M32 24 L30 40 M40 23 L38 41 M48 24 L46 40" />
  </>),
  coffee: (<>
    <path d="M18 30 H54 V44 A14 14 0 0 1 40 58 H32 A14 14 0 0 1 18 44 Z" /><path d="M54 34 H58 A6 6 0 0 1 58 46 H53" />
    <path d="M28 22 C26 18 30 16 28 12 M36 22 C34 18 38 16 36 12 M44 22 C42 18 46 16 44 12" /><path d="M14 64 H58" />
  </>),
  gift: (<>
    <rect x="16" y="30" width="48" height="32" rx="3" /><rect x="12" y="22" width="56" height="10" rx="3" />
    <path d="M40 22 V62" /><path d="M40 22 C34 10 22 12 26 20 C28 23 36 22 40 22 C44 22 52 23 54 20 C58 12 46 10 40 22" />
  </>),
  medicine: (<>
    <rect x="14" y="28" width="52" height="22" rx="11" transform="rotate(-30 40 39)" /><path d="M33 26 L47 52" />
    <circle cx="62" cy="58" r="6" /><circle cx="18" cy="60" r="4" />
  </>),
  dairy: (<>
    <rect x="24" y="14" width="32" height="8" rx="2" /><path d="M26 22 H54 L56 30 V60 A4 4 0 0 1 52 64 H28 A4 4 0 0 1 24 60 V30 Z" />
    <path d="M24 40 H56" /><path d="M30 48 H46" />
  </>),
  other: (<>
    <path d="M40 12 L66 24 V54 L40 66 L14 54 V24 Z" /><path d="M14 24 L40 36 L66 24 M40 36 V66" /><path d="M27 18 L53 30 V40" />
  </>),
};

export function CategoryArt({ category, label }: { category: string; label: string }) {
  return (
    <span className="cat-art">
      <svg viewBox="0 0 80 76" aria-hidden="true">{paths[category] ?? paths.other}</svg>
      <span>{label}</span>
    </span>
  );
}
