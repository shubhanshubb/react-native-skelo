import { useEffect, useState } from 'react';
import { AccessibilityInfo } from 'react-native';

// One system subscription shared by every skeleton block on screen.
const listeners = new Set<(enabled: boolean) => void>();
let reduceMotion = false;
let subscription: { remove?: () => void } | undefined;

function update(enabled: boolean) {
  if (typeof enabled !== 'boolean' || enabled === reduceMotion) return;
  reduceMotion = enabled;
  listeners.forEach(listener => listener(enabled));
}

function subscribe(listener: (enabled: boolean) => void) {
  listeners.add(listener);
  if (listeners.size === 1) {
    subscription = AccessibilityInfo.addEventListener('reduceMotionChanged', update);
    Promise.resolve(AccessibilityInfo.isReduceMotionEnabled()).then(update, () => {});
  }
  return () => {
    listeners.delete(listener);
    if (listeners.size === 0) {
      subscription?.remove?.();
      subscription = undefined;
    }
  };
}

/** Whether the user asked the system to reduce motion. */
export function useReduceMotion(): boolean {
  const [enabled, setEnabled] = useState(reduceMotion);

  useEffect(() => {
    const unsubscribe = subscribe(setEnabled);
    // Catch a change that landed between render and this effect.
    setEnabled(reduceMotion);
    return unsubscribe;
  }, []);

  return enabled;
}
