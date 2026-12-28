import type { SkeletonColorScheme, SkeletonTheme } from '../types';
import { DARK_MODE_COLORS, DEFAULT_CONFIG } from '../constants/defaults';

interface ColorOverrides {
  colorScheme?: SkeletonColorScheme;
  baseColor?: string;
  highlightColor?: string;
}

/**
 * Resolve skeleton colors. Explicit colors win, then the palette of an explicit
 * `colorScheme`, then whatever the parent theme uses.
 */
export function resolveColors(
  { colorScheme, baseColor, highlightColor }: ColorOverrides,
  systemScheme: string | null | undefined,
  parent: SkeletonTheme
): Pick<SkeletonTheme, 'baseColor' | 'highlightColor' | 'theme'> {
  let { theme } = parent;
  let palette: { baseColor: string; highlightColor: string } = parent;

  if (colorScheme) {
    const scheme = colorScheme === 'auto' ? systemScheme : colorScheme;
    theme = scheme === 'dark' ? 'dark' : 'light';
    palette = theme === 'dark' ? DARK_MODE_COLORS : DEFAULT_CONFIG;
  }

  return {
    theme,
    baseColor: baseColor ?? palette.baseColor,
    highlightColor: highlightColor ?? palette.highlightColor,
  };
}
