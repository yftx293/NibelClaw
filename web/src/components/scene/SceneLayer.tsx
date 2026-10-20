import { memo, useEffect, useState } from 'react';
import { SCENE_ASSETS } from './assets';

/** Decorative only. Stable across streamed tokens; no API or Agent selection. */
export const SceneLayer = memo(function SceneLayer({
  mode,
  assetId,
}: {
  mode: 'welcome' | 'conversation';
  assetId: 'rain-archive';
}) {
  const [hidden, setHidden] = useState(() => document.hidden);
  useEffect(() => {
    const update = () => setHidden(document.hidden);
    document.addEventListener('visibilitychange', update);
    return () => document.removeEventListener('visibilitychange', update);
  }, []);
  const asset = SCENE_ASSETS[assetId];
  return (
    <div
      className="scene-layer"
      aria-hidden="true"
      data-testid="scene-layer"
      data-mode={mode}
      data-paused={hidden}
    >
      <picture>
        <source media="(max-width: 639px)" srcSet={asset.mobile} />
        <img
          className="scene-image"
          src={asset.src}
          alt=""
          decoding="async"
          loading="lazy"
          fetchPriority="low"
        />
      </picture>
      <div className="scene-shade" />
      {mode === 'welcome' && (
        <picture className="scene-figure-layer">
          <source media="(max-width: 1023px)" srcSet={asset.mobileFigure} />
          <img
            className="scene-figure"
            src={asset.figure}
            alt=""
            loading="lazy"
            decoding="async"
            fetchPriority="low"
          />
        </picture>
      )}
      <div className="scene-rain" />
      <div className="scene-embers">
        <i />
        <i />
        <i />
      </div>
    </div>
  );
});
