import { BrandMark } from '../brand/BrandMark';

interface LogoLoadingProps {
  /** Show full animated logo with wordmark */
  full?: boolean;
  /** Size of the icon-only variant (default 64) */
  size?: number;
  /** Optional label below the logo */
  label?: string;
}

/** Brand and status remain readable at every motion level. */
export function LogoLoading({ full, size = 64, label }: LogoLoadingProps) {
  if (full) {
    return (
      <div
        role="status"
        aria-live="polite"
        aria-label={label || '正在加载'}
        className="min-h-screen bg-background text-foreground flex flex-col items-center justify-center"
      >
        <BrandMark size={64} />
        <span
          aria-hidden="true"
          className="brand-loading-line mt-7 h-px w-40 bg-primary/50"
        />
        {label && <p className="mt-6 text-sm text-muted-foreground">{label}</p>}
      </div>
    );
  }

  return (
    <div
      role="status"
      aria-live="polite"
      aria-label={label || '正在加载'}
      className="min-h-screen bg-background flex flex-col items-center justify-center gap-4"
    >
      <BrandMark compact size={size} />
      <span
        aria-hidden="true"
        className="brand-loading-line h-px w-20 bg-primary/50"
      />
      {label && <p className="text-sm text-muted-foreground">{label}</p>}
    </div>
  );
}
