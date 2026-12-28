# Changelog

All notable changes to this project are documented here. This project adheres
to [Semantic Versioning](https://semver.org/).

## 0.2.0

### Added

- `placeholderItem` on `Skeleton` and `withSkeleton`: the item (or
  `index => item`) passed to a list's `renderItem` while its data loads.
- Grid (`numColumns`, `columnWrapperStyle`) and `horizontal` list skeletons.
- `colorScheme` (`'light' | 'dark' | 'auto'`) on `SkeletonProvider`, `Skeleton`,
  and `withSkeleton`. `'auto'` follows the system. Plugins now receive the
  resolved `theme`.
- `Skeleton.Custom` to hand-draw the skeleton for one section. Its children
  aren't mounted while loading.
- `count` option on `withSkeleton`.

### Changed

- Shimmer and pulse are static while the system Reduce Motion setting is on.
- Lists with `numColumns` or `horizontal` previously rendered as one vertical
  column and now match the real layout.

### Fixed

- `Skeleton.Ignore` had no effect in deep mode, which is on by default.
- Plugins registered with `Skelo.register` never ran for custom components in
  deep mode. They now also apply to components nested inside other components.
- `parseChildren` in the plugin context failed when given React children.
- A component that throws on missing data while being measured no longer crashes
  the loading screen.
- Elements with their own `backgroundColor` kept it while loading instead of using
  the skeleton color.
- Short text inside content-sized containers (such as a centered stats row) was
  missing from the skeleton.
- Skelo no longer triggers React Native's `SafeAreaView` and `ImageBackground`
  deprecation warnings.
- Errors thrown while inspecting a component no longer surface in tests on
  React 19.
- Components with a function as children (such as `Pressable`) or that require a
  single child (such as `TouchableWithoutFeedback`) now work inside `Skeleton`.

## 0.1.0

### Added

- `SkeletonProvider` for shared colors, animation, duration, border radius, and
  debug defaults. Nested providers inherit parent settings; individual
  `Skeleton` props override the theme. Also works with `withSkeleton` and
  styles-driven skeletons.

### Changed

- First stable release, promoting the existing API from the `0.0.x` previews.
- Updated package metadata and `Skelo.version` to `0.1.0`.
- Replaced the pre-release notice with the stable release policy.
- Existing `Skeleton` usage keeps its defaults without a provider.

## 0.0.5

### Changed

- **`deep` works with zero setup.** `react-reconciler` now ships as a
  dependency and deep expansion auto-registers, so wrapping a custom component
  produces a structured skeleton out of the box — no manual install, no
  `import 'react-native-skelo/deep'`, no `deep` prop. (Targets React 19; React
  18 apps can override `react-reconciler` to `0.29`.)
- **Animations no longer need `react-native-reanimated`.** Shimmer and pulse
  now use React Native's built-in `Animated` (native driver). The only required
  peers are `react` / `react-native`.

### Required peers now

- `react`, `react-native` (that's it). `react-reconciler` is bundled;
  reanimated and `react-native-linear-gradient` are no longer required.

## 0.0.4

### Added

- **Automatic list skeletons.** Wrapping a `FlatList`/`SectionList` in
  `<Skeleton loading>` now shows a skeleton while data loads — Skelo calls the
  list's `renderItem` with a placeholder and repeats it. Control the number of
  placeholder rows with the `count` prop (default 6). No sample rows or separate
  loading component needed.

## 0.0.3

### Changed

- **Dropped the `react-native-linear-gradient` dependency.** The shimmer now
  draws its gradient with React Native's built-in `experimental_backgroundImage`
  (New Architecture), animated with Reanimated. One less native peer dep to
  install — the only required peers are now `react` / `react-native` /
  `react-native-reanimated`.

## 0.0.2

### Fixed

- **Bundling error for apps that don't use `deep`.** The core library no longer
  requires `react-reconciler` — a static `require` broke Metro bundling for any
  app that installed Skelo without `react-reconciler` installed. Deep mode is
  now opt-in: install `react-reconciler` and `import 'react-native-skelo/deep'`
  in your app entry. Without it, `<Skeleton deep>` falls back to static parsing.

## 0.0.1

First public preview. The API may change before the stable `0.1.0`.

### Added

- **`<Skeleton loading>`** — derives a skeleton from the host-element tree
  (`View` / `Text` / `Image`) you pass, using each element's own styles.
- **`deep` mode (experimental)** — expands opaque custom components into their
  real host tree via an offline `react-reconciler` renderer, producing a
  structured skeleton with no inlining. Also available as the `withSkeleton`
  HOC. Requires `react-reconciler`.
- **`styles` prop** + `Skelo.fromStyles` — generate a skeleton directly from a
  `StyleSheet` (a stack of shapes, one per style with visual dimensions).
- **`Skeleton.Ignore`** — keep children as real content during loading.
- **Plugin registry** — `Skelo.register` custom skeleton strategies for
  specific components.
- **Primitives** — `SkeletonBox`, `SkeletonText`, `SkeletonImage`,
  `SkeletonCircle`.
- **Animations** — shimmer, pulse, and none (Reanimated-based).
- Fallback: components Skelo can't introspect are measured and shown as a
  single size-matched block.

### Known limitations

- `deep` runs a component's mount effects during introspection and renders
  outside app providers; prefer it for presentational trees and register a
  plugin (or provide a manual skeleton) for effectful/context-bound screens.
- Native content (WebView, MapView, Video, …) can only become a single sized
  block, since it isn't part of the React tree.
