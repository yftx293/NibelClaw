import { useEffect, useState, type ReactNode } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { BrandMark } from '../brand/BrandMark';
import { PRODUCT_BRAND } from '../../config/brand';
import { useAuthStore } from '../../stores/auth';

/** Illustration is decorative; all authentication and onboarding remain DOM. */
export function AuthShell({
  children,
  step = 'ACCESS / 01',
  wide = false,
}: {
  children: ReactNode;
  step?: string;
  wide?: boolean;
}) {
  const [paused, setPaused] = useState(() => document.hidden);
  const appName =
    useAuthStore((state) => state.appearance?.appName) || PRODUCT_BRAND.name;
  useEffect(() => {
    const update = () => setPaused(document.hidden);
    document.addEventListener('visibilitychange', update);
    return () => document.removeEventListener('visibilitychange', update);
  }, []);
  return (
    <div
      className={`auth-shell ${wide ? 'auth-shell-wide' : ''}`}
      data-paused={paused}
    >
      <header className="auth-header">
        {appName === PRODUCT_BRAND.name ? (
          <BrandMark illustrated />
        ) : (
          <span className="flex items-center gap-3">
            <BrandMark illustrated compact />
            <span>{appName}</span>
          </span>
        )}
        <a
          href="https://github.com/yftx293/miniclaw"
          target="_blank"
          rel="noopener noreferrer"
          className="auth-source-link"
        >
          <span>GitHub</span>
          <ArrowUpRight size={16} />
        </a>
      </header>
      <div className="auth-layout">
        <aside className="auth-scene" aria-hidden="true">
          <picture>
            <source
              media="(max-width: 639px)"
              srcSet={`${import.meta.env.BASE_URL}assets/yanling/auth-portrait-mobile-v1.webp`}
            />
            <img
              src={`${import.meta.env.BASE_URL}assets/yanling/auth-portrait.webp`}
              alt=""
              loading="lazy"
              decoding="async"
              fetchPriority="low"
            />
          </picture>
          <div className="auth-scene-shade" />
          <div className="auth-rain" />
          <div className="auth-scene-caption">
            <span className="archive-eyebrow">
              YANLING PROTOCOL / EXECUTION ARCHIVE
            </span>
            <p>
              长夜未尽，
              <br />
              序列已启。
            </p>
            <span className="auth-caption-rule" />
            <span>在此整理思绪，让行动留下回响。</span>
          </div>
        </aside>
        <main className="auth-content">
          <div className="auth-document">
            <div className="auth-document-label">
              <span>{step}</span>
              <span>{appName}</span>
            </div>
            {children}
            <footer className="auth-footnote">
              WORKSPACE · SESSION · MEMORY
              <span>{PRODUCT_BRAND.englishName}</span>
            </footer>
          </div>
        </main>
      </div>
    </div>
  );
}
