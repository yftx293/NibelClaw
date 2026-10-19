const base = import.meta.env.BASE_URL;
export const SCENE_ASSETS = {
  'rain-archive': {
    src: `${base}assets/yanling/rain-archive.webp`,
    mobile: `${base}assets/yanling/rain-archive-mobile.webp`,
  },
  'dragon-flame': { src: `${base}assets/yanling/dragon-flame.webp` },
} as const;
