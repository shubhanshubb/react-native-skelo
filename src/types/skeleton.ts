import type { ReactElement, ReactNode } from 'react';
import type { DimensionValue, ViewStyle } from 'react-native';
import type { SkeletonPlugin } from './plugin';

/**
 * Props for the main Skeleton component
 *
 * @example
 * ```tsx
 * <Skeleton loading={true} animation="shimmer">
 *   <YourComponent />
 * </Skeleton>
 * ```
 */
export interface SkeletonProps {
  /**
   * Whether to show skeleton (true) or actual content (false)
   */
  loading: boolean;

  /**
   * Animation type
   * - 'shimmer': Moving gradient animation (default)
   * - 'pulse': Fade in/out animation
   * - 'none': Static skeleton
   *
   * @default 'shimmer'
   */
  animation?: 'shimmer' | 'pulse' | 'none';

  /**
   * Animation duration in milliseconds
   * @default 1200
   */
  duration?: number;

  /**
   * Built-in color palette to use. `baseColor` / `highlightColor` on the same
   * component override it.
   * @default inherited from `SkeletonProvider`, otherwise 'light'
   */
  colorScheme?: SkeletonColorScheme;

  /**
   * Base skeleton color
   * @default from the theme or `colorScheme`
   */
  baseColor?: string;

  /**
   * Shimmer highlight color
   * @default from the theme or `colorScheme`
   */
  highlightColor?: string;

  /**
   * Default border radius for skeleton elements
   * @default 4
   */
  borderRadius?: number;

  /**
   * Components to render.
   *
   * When `styles` is provided, `children` is optional — the skeleton is derived
   * from the styles instead of the child tree.
   */
  children?: ReactNode;

  /**
   * Generate the skeleton directly from a set of styles instead of from the
   * child element tree. Accepts a `StyleSheet.create` object (values used in
   * definition order) or an array of styles.
   *
   * Because a StyleSheet has no hierarchy, the result is a vertical stack of
   * skeleton shapes — one per style that has visual dimensions.
   *
   * @example
   * ```tsx
   * <Skeleton loading={loading} styles={styles} />
   * ```
   */
  styles?: Record<string, unknown> | unknown[];

  /**
   * When using `styles`, style keys to skip (e.g. layout containers).
   */
  excludeStyles?: string[];

  /**
   * Number of placeholder items to render for a `FlatList` / `SectionList`
   * while its data is still loading (its rows don't exist yet, so Skelo calls
   * `renderItem` with a placeholder and repeats it `count` times). With
   * `numColumns`, this counts items, not rows.
   *
   * @default 6
   */
  count?: number;

  /**
   * Item passed to a list's `renderItem` while loading, or a function returning
   * one per index. Use it when your rows read nested fields that would throw on
   * an empty object. Defaults to the list's first item, or `{}`.
   *
   * @example
   * ```tsx
   * <Skeleton loading={loading} placeholderItem={{ user: { name: 'Jane Doe' } }}>
   * ```
   */
  placeholderItem?: unknown;

  /**
   * Deep mode: expand opaque (custom) child components into their real
   * host-element tree via offline rendering, producing a structured skeleton
   * without inlining host elements.
   *
   * @experimental Renders the children offline to introspect them, so their
   * mount effects run during expansion and they render outside your app's
   * providers (navigation/theme/redux). Best for presentational trees; guard
   * effectful/context-dependent screens or register a plugin for them. Falls
   * back to static parsing if offline rendering is unavailable or fails.
   * Requires `react-reconciler` to be installed.
   *
   * @default false
   */
  deep?: boolean;

  /**
   * Enable accessibility features
   * @default true
   */
  accessible?: boolean;

  /**
   * Screen reader label
   * @default "Loading content"
   */
  accessibilityLabel?: string;

  /**
   * Debug mode (development only)
   * Shows component boundaries and names
   * @default false
   */
  debug?: boolean;
}

/**
 * - 'light' / 'dark': use that built-in palette
 * - 'auto': follow the system appearance
 */
export type SkeletonColorScheme = 'light' | 'dark' | 'auto';

/** Fully resolved theme shared through `SkeletonProvider`. */
export interface SkeletonTheme extends Required<SkeletonConfig> {
  theme: 'light' | 'dark';
}

/**
 * Configuration options for SkeletonProvider
 */
export interface SkeletonConfig {
  /**
   * Default animation type
   * @default 'shimmer'
   */
  animation?: 'shimmer' | 'pulse' | 'none';

  /**
   * Default animation duration in milliseconds
   * @default 1200
   */
  duration?: number;

  /**
   * Default base color
   */
  baseColor?: string;

  /**
   * Default highlight color
   */
  highlightColor?: string;

  /**
   * Default border radius
   * @default 4
   */
  borderRadius?: number;

  /**
   * Enable debug mode globally
   * @default false
   */
  debug?: boolean;
}

/**
 * Resolved style properties extracted from React Native styles
 */
export interface ResolvedStyle {
  width?: DimensionValue;
  height?: DimensionValue;
  borderRadius?: number;
  backgroundColor?: string;
  fontSize?: number;
  lineHeight?: number;
  marginTop?: number;
  marginBottom?: number;
  marginLeft?: number;
  marginRight?: number;
  paddingTop?: number;
  paddingBottom?: number;
  paddingLeft?: number;
  paddingRight?: number;
  flexDirection?: 'row' | 'column';
  alignItems?: ViewStyle['alignItems'];
  justifyContent?:
    'flex-start' | 'flex-end' | 'center' | 'space-between' | 'space-around' | 'space-evenly';
}

/**
 * Parsed component node in the tree
 */
export interface ComponentNode {
  type: string;
  props: any;
  style: ResolvedStyle;
  children: ComponentNode[];
  /**
   * The original React element this node was parsed from.
   *
   * Retained so the renderer can fall back to rendering-and-measuring the
   * real element when it is an opaque (non-host) component the parser can't
   * introspect. Excluded from debug serialization.
   */
  element?: ReactElement;
  /**
   * Plugin that handles this node, when it came from a registered component.
   */
  plugin?: SkeletonPlugin;
}
