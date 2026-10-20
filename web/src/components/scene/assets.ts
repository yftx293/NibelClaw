const base = import.meta.env.BASE_URL;
export const SCENE_ASSETS = {
  'rain-archive': {
    src: `${base}assets/yanling/rain-environment-v1.webp`,
    mobile: `${base}assets/yanling/rain-environment-mobile-v1.webp`,
    figure: `${base}assets/yanling/chu-figure-v1.webp`,
    mobileFigure: `${base}assets/yanling/chu-figure-mobile-v1.webp`,
  },
  'dragon-flame': { src: `${base}assets/yanling/dragon-mark-v1.webp` },
} as const;
