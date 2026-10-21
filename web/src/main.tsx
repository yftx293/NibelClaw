import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './App';
import './styles/globals.css';
import { shouldUseHashRouter } from './utils/url';
import { cleanupLegacyPwaArtifacts } from './utils/legacyPwaCleanup';

if (typeof window !== 'undefined') {
  window.__MINICLAW_HASH_ROUTER__ = shouldUseHashRouter();
}

if (typeof window !== 'undefined') {
  // NibelClaw no longer uses a Service Worker. Clean up registrations and
  // Cache Storage left by older releases without delaying the first render.
  void cleanupLegacyPwaArtifacts();
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
