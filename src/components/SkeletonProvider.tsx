import React, { createContext, useContext, useMemo } from 'react';
import type { ReactNode } from 'react';
import { useColorScheme } from 'react-native';
import type { SkeletonColorScheme, SkeletonConfig, SkeletonTheme } from '../types';
import { DEFAULT_CONFIG } from '../constants/defaults';
import { resolveColors } from '../utils/colorScheme';

const SkeletonThemeContext = createContext<SkeletonTheme>({ ...DEFAULT_CONFIG, theme: 'light' });

export interface SkeletonProviderProps extends SkeletonConfig {
  children: ReactNode;

  /**
   * Built-in palette for this subtree: 'light', 'dark', or 'auto' to follow the
   * system. Explicit colors on the same provider override it.
   */
  colorScheme?: SkeletonColorScheme;
}

/** App-wide skeleton defaults. Nested providers inherit unspecified values. */
export function SkeletonProvider({
  children,
  animation,
  duration,
  colorScheme,
  baseColor,
  highlightColor,
  borderRadius,
  debug,
}: SkeletonProviderProps) {
  const parent = useContext(SkeletonThemeContext);
  const systemScheme = useColorScheme();
  const value = useMemo(
    () => ({
      animation: animation ?? parent.animation,
      duration: duration ?? parent.duration,
      ...resolveColors({ colorScheme, baseColor, highlightColor }, systemScheme, parent),
      borderRadius: borderRadius ?? parent.borderRadius,
      debug: debug ?? parent.debug,
    }),
    [
      parent,
      systemScheme,
      colorScheme,
      animation,
      duration,
      baseColor,
      highlightColor,
      borderRadius,
      debug,
    ]
  );

  return <SkeletonThemeContext.Provider value={value}>{children}</SkeletonThemeContext.Provider>;
}

export function useSkeletonTheme() {
  return useContext(SkeletonThemeContext);
}
