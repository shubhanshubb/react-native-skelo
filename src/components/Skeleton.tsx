import React, { useCallback, useMemo } from 'react';
import type { ReactNode } from 'react';
import { useColorScheme } from 'react-native';
import type { SkeletonProps } from '../types';
import { buildSkeletonTree } from '../core/parser/buildSkeletonTree';
import { SkeletonRenderer } from './SkeletonRenderer';
import { SkeletonIgnore } from './SkeletonIgnore';
import { StyleSkeleton } from '../core/generator/StyleSkeleton';
import { useSkeletonTheme } from './SkeletonProvider';
import { SkeletonCustom } from './SkeletonCustom';
import { resolveColors } from '../utils/colorScheme';

/**
 * Main Skeleton component
 *
 * Automatically generates skeleton loading states for your React Native components.
 * Wraps your UI and shows skeleton placeholders while loading.
 *
 * @example
 * ```tsx
 * <Skeleton loading={isLoading}>
 *   <ProfileScreen />
 * </Skeleton>
 * ```
 *
 * @example
 * ```tsx
 * <Skeleton
 *   loading={isLoading}
 *   animation="pulse"
 *   baseColor="#f0f0f0"
 *   highlightColor="#ffffff"
 * >
 *   <View>
 *     <Text>Hello World</Text>
 *     <Image source={avatar} />
 *   </View>
 * </Skeleton>
 * ```
 */
export function Skeleton(props: SkeletonProps) {
  const theme = useSkeletonTheme();
  const {
    loading,
    children,
    styles,
    excludeStyles,
    deep,
    count = 6,
    placeholderItem,
    animation = theme.animation,
    duration = theme.duration,
    borderRadius = theme.borderRadius,
    accessible = true,
    accessibilityLabel = 'Loading content',
    debug = theme.debug,
  } = props;
  const {
    baseColor,
    highlightColor,
    theme: colorTheme,
  } = resolveColors(props, useColorScheme(), theme);
  const buildTree = useCallback(
    (nodes: ReactNode) => buildSkeletonTree(nodes, { deep, count, placeholderItem, debug }),
    [deep, count, placeholderItem, debug]
  );

  // Hooks must run unconditionally (rules of hooks), but parsing stays lazy:
  // we skip the work entirely when not loading or in styles-driven mode.
  const skeletonTree = useMemo(
    () => (!loading || styles ? [] : buildTree(children)),
    [loading, styles, children, buildTree]
  );

  // Create skeleton config
  const config = useMemo(
    () => ({
      animation,
      duration,
      baseColor,
      highlightColor,
      borderRadius,
    }),
    [animation, duration, baseColor, highlightColor, borderRadius]
  );

  // If not loading, render the real children directly.
  if (!loading) {
    return <>{children}</>;
  }

  // Styles-driven mode: derive the skeleton from the provided styles instead of
  // introspecting the child tree (useful when children are opaque components).
  if (styles) {
    return <StyleSkeleton styles={styles} config={config} exclude={excludeStyles} />;
  }

  return (
    <SkeletonRenderer
      tree={skeletonTree}
      config={config}
      theme={colorTheme}
      parseTree={buildTree}
      accessible={accessible}
      accessibilityLabel={accessibilityLabel}
      debug={debug}
    />
  );
}

Skeleton.displayName = 'Skeleton';

/**
 * Escape hatch to keep children as real content inside a loading `<Skeleton>`.
 * @see SkeletonIgnore
 */
Skeleton.Ignore = SkeletonIgnore;

/**
 * Hand-drawn skeleton for one section of a loading `<Skeleton>`.
 * @see SkeletonCustom
 */
Skeleton.Custom = SkeletonCustom;
