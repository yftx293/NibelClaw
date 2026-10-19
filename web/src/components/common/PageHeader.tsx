import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

export interface PageHeaderProps {
  title: string;
  subtitle?: string;
  actions?: ReactNode;
  className?: string;
}

export function PageHeader({
  title,
  subtitle,
  actions,
  className,
}: PageHeaderProps) {
  return (
    <div
      className={cn(
        'yanling-page-header flex flex-wrap items-center justify-between gap-4 border-b border-border pb-5',
        className,
      )}
    >
      <div className="min-w-0">
        <h1 className="text-2xl sm:text-[28px] font-bold leading-tight tracking-tight text-foreground break-words">
          {title}
        </h1>
        {subtitle && (
          <p className="mt-2 text-sm leading-6 text-muted-foreground">
            {subtitle}
          </p>
        )}
      </div>
      {actions && (
        <div className="flex flex-wrap items-center gap-2">{actions}</div>
      )}
    </div>
  );
}
