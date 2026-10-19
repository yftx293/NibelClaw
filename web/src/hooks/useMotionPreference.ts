import { setMotionLevel, useAppearance } from '../features/appearance/store';
export type { MotionLevel } from '../features/appearance/preferences';

export function useMotionPreference() {
  const { level, effectiveLevel, systemReducedMotion } = useAppearance();
  return {
    level,
    effectiveLevel,
    systemReducedMotion,
    setLevel: setMotionLevel,
  };
}
