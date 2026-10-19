export type FollowUpPreference = 'queue' | 'steer';

export const FOLLOW_UP_MODE_KEY = 'miniclaw:follow-up-mode';
export const FOLLOW_UP_MODE_CHANGED_EVENT = 'miniclaw:follow-up-mode-changed';
let sessionMode: FollowUpPreference = 'queue';

export function normalizeFollowUpMode(
  value: string | null | undefined,
): FollowUpPreference {
  return value === 'steer' ? 'steer' : 'queue';
}

export function getDefaultFollowUpMode(): FollowUpPreference {
  if (typeof window === 'undefined') return 'queue';
  try {
    return normalizeFollowUpMode(
      window.localStorage.getItem(FOLLOW_UP_MODE_KEY),
    );
  } catch {
    return sessionMode;
  }
}

export function setDefaultFollowUpMode(mode: FollowUpPreference): void {
  if (typeof window === 'undefined') return;
  sessionMode = mode;
  try {
    window.localStorage.setItem(FOLLOW_UP_MODE_KEY, mode);
  } catch {
    /* Session-only when storage is denied. */
  }
  window.dispatchEvent(
    new CustomEvent<FollowUpPreference>(FOLLOW_UP_MODE_CHANGED_EVENT, {
      detail: mode,
    }),
  );
}

export function alternateFollowUpMode(
  mode: FollowUpPreference,
): FollowUpPreference {
  return mode === 'queue' ? 'steer' : 'queue';
}
