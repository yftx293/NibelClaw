import { PRODUCT_BRAND } from '../../config/brand';
import { cn } from '../../lib/utils';
import { SCENE_ASSETS } from '../scene/assets';

/** Typographic brand for the foundation stage; illustrated insignia arrives with assets. */
export function BrandMark({
  compact = false,
  size = 40,
  className,
  illustrated = false,
}: {
  compact?: boolean;
  size?: number;
  className?: string;
  illustrated?: boolean;
}) {
  return (
    <span
      role="img"
      className={cn('brand-mark inline-flex items-center gap-3', className)}
      aria-label={PRODUCT_BRAND.name}
    >
      <span
        className="brand-mark-glyph inline-flex shrink-0 items-center justify-center border border-primary/50 text-primary"
        aria-hidden="true"
        style={{ width: size, height: size, fontSize: size * 0.52 }}
      >
        {illustrated ? (
          <img
            src={SCENE_ASSETS['dragon-flame'].src}
            alt=""
            className="h-full w-full object-contain p-0.5"
          />
        ) : (
          '言'
        )}
      </span>
      {!compact && (
        <span className="min-w-0 text-left" aria-hidden="true">
          <span className="block text-base font-semibold tracking-[0.18em] text-foreground">
            {PRODUCT_BRAND.name}
          </span>
          <span className="mt-1 block font-mono text-[10px] uppercase tracking-[0.14em] text-muted-foreground">
            {PRODUCT_BRAND.englishName}
          </span>
        </span>
      )}
    </span>
  );
}
