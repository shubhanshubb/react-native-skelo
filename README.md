# React Native Skelo

[![npm version](https://img.shields.io/npm/v/react-native-skelo?style=flat&color=007ec6&label=npm)](https://www.npmjs.com/package/react-native-skelo)
[![downloads](https://img.shields.io/npm/dm/react-native-skelo?style=flat&color=4c1&label=downloads)](https://www.npmjs.com/package/react-native-skelo)
[![license](https://img.shields.io/npm/l/react-native-skelo?style=flat&color=97ca00&label=license)](./LICENSE)

Automatic skeleton loading for React Native, built from the UI you already have. Skelo turns your components and lists into matching loading placeholders, with built-in shimmer and pulse animations. Theme support lets you share colors and animation settings across your app, with nested themes and per-view overrides through `SkeletonProvider`.

<p align="center">
  <img src="./assets/demo-dark.gif" alt="Skelo skeletons loading in dark mode" width="270" />
</p>

**Stop building and maintaining a second copy of your UI just for loading states.** Wrap your components in `<Skeleton>` and Skelo generates a matching skeleton — sized from the styles you already wrote.

```tsx
<Skeleton loading={isLoading}>
  <ProfileCard user={user} />
</Skeleton>
```

That's the whole API. No skeleton screens to hand-draw, no keeping two layouts in sync.

> **New in `0.2.0`** — automatic dark mode, grid and horizontal list skeletons, `placeholderItem`, `Skeleton.Custom`, and Reduce Motion support. See the [changelog](./CHANGELOG.md).

---

## ✨ Features

- 🪄 **Zero-config** — wrap a component, get a skeleton. No setup, no separate loading screen.
- 🧠 **Sees inside your components** — introspects custom components automatically (no inlining).
- 📋 **Lists included** — `FlatList` / `SectionList` render skeleton rows while data loads, including grids and horizontal lists.
- 🎨 **Shimmer · Pulse · None** — built-in animations on the native driver.
- 🌗 **Dark mode and themes** — follow the system with `colorScheme="auto"`, or share your own colors through `SkeletonProvider`.
- ♿ **Respects Reduce Motion** — skeletons stay static when the system setting is on.
- 🪶 **No dependencies** — no `reanimated`, no gradient library. Just `react` + `react-native`.
- 📐 **Style-aware** — every skeleton is sized from your real element styles.

---

## 📦 Installation

```bash
npm install react-native-skelo
```

**That's it — no other dependencies.** Everything (including custom-component introspection) works out of the box.

> React 18 apps: add `"react-reconciler": "0.29.x"` to your deps (Skelo ships targeting React 19's `0.31`).

---

## 🚀 Usage

### Just wrap it

```tsx
import { Skeleton } from 'react-native-skelo';

function Screen({ loading, user }) {
  return (
    <Skeleton loading={loading} animation="shimmer">
      <ProfileCard user={user} />
    </Skeleton>
  );
}
```

Skelo renders `ProfileCard`, reads its real `View`/`Text`/`Image` tree + styles, and draws a matching skeleton while `loading` is `true`. When it's `false`, your real UI renders.

### Theme support

Wrap your app or a group of views in `SkeletonProvider` to share colors and animation settings:

```tsx
import { Skeleton, SkeletonProvider } from 'react-native-skelo';

<SkeletonProvider
  baseColor="#2A3F4F"
  highlightColor="#3A5364"
  animation="pulse"
  duration={1500}
>
  <App />
</SkeletonProvider>
```

Individual `Skeleton` props override the theme. Nested providers inherit settings
from their parent, so a section can override just its colors. Themes also apply to
`withSkeleton` and styles-driven skeletons. The provider accepts `colorScheme`,
`animation`, `duration`, `baseColor`, `highlightColor`, `borderRadius`, and `debug`; without a
provider, existing defaults are unchanged. Standalone primitives keep their own
explicit props and defaults.

#### Follow light and dark mode

Set `colorScheme="auto"` and skeletons switch palette with the system:

```tsx
<SkeletonProvider colorScheme="auto">
  <App />
</SkeletonProvider>
```

<p align="center">
  <img src="./assets/dark-profile.png" alt="Profile skeleton in dark mode" width="180" />
  <img src="./assets/dark-list.png" alt="List skeleton in dark mode" width="180" />
  <img src="./assets/dark-cards.png" alt="Cards skeleton in dark mode" width="180" />
  <img src="./assets/dark-features.png" alt="Horizontal list and grid skeletons in dark mode" width="180" />
</p>

Use `"light"` or `"dark"` to force a palette, on the provider or on a single
`<Skeleton>`. Explicit `baseColor` / `highlightColor` on the same component win,
so for custom colors in both modes, switch them yourself with `useColorScheme`.

Without `colorScheme`, skeletons keep the light palette.

#### Override a view's theme

Nest a provider to customize one section, or pass props to a single skeleton:

```tsx
<SkeletonProvider animation="pulse" baseColor="#E1E9EE">
  <Skeleton loading={loading}>
    <ProfileCard user={user} />
  </Skeleton>

  <SkeletonProvider baseColor="#2A3F4F" highlightColor="#3A5364">
    <Skeleton loading={loading} animation="none">
      <StatsCard stats={stats} />
    </Skeleton>
  </SkeletonProvider>
</SkeletonProvider>
```

Here, the profile uses the shared pulse animation. The stats view uses the nested
dark colors and its own static animation.

### Lists

Wrap a `FlatList` — Skelo fills it with skeleton rows while the data loads:

```tsx
<Skeleton loading={loading} count={6}>
  <FlatList data={items} renderItem={renderItem} />
</Skeleton>
```

Works with `numColumns` and `horizontal` too. `count` is the number of items, so
`count={6}` with `numColumns={2}` draws three rows.

If your rows read nested fields, pass a `placeholderItem` for `renderItem` to use
while there's no data:

```tsx
<Skeleton loading={loading} count={6} placeholderItem={{ user: { name: 'Jane Doe' } }}>
  <FlatList
    numColumns={2}
    data={items}
    renderItem={({ item }) => <Card title={item.user.name} />}
  />
</Skeleton>
```

Pass a function (`index => item`) to vary the rows.

### Keep something visible

```tsx
<Skeleton loading={loading}>
  <Skeleton.Ignore>
    <Text style={styles.heading}>Profile</Text>   {/* stays real */}
  </Skeleton.Ignore>
  <ProfileBody />
</Skeleton>
```

### Hand-draw one section

Use `Skeleton.Custom` for a chart, map, or anything Skelo can't guess. The rest
stays automatic, and the real children aren't mounted while loading:

```tsx
<Skeleton loading={loading}>
  <Header />
  <Skeleton.Custom
    fallback={({ config, primitives: { Box } }) => (
      <Box {...config} width="100%" height={180} borderRadius={16} />
    )}
  >
    <RevenueChart data={data} />
  </Skeleton.Custom>
</Skeleton>
```

`fallback` can also be a plain element.

### Generate from a StyleSheet

```tsx
<Skeleton loading={loading} styles={styles} excludeStyles={['container']} />
```

### Custom skeleton for a component

```tsx
import { Skelo } from 'react-native-skelo';

Skelo.register({
  name: 'Avatar',
  component: Avatar,
  strategy: (props, { primitives }) => <primitives.Circle size={props.size ?? 40} />,
});
```

---

## ⚙️ `<Skeleton>` props

| Prop | Type | Default | Description |
|---|---|---|---|
| `loading` | `boolean` | — | Show skeleton (`true`) or real content (`false`) |
| `animation` | `'shimmer' \| 'pulse' \| 'none'` | `'shimmer'` | Animation style |
| `duration` | `number` | `1200` | Animation duration (ms) |
| `colorScheme` | `'light' \| 'dark' \| 'auto'` | inherited, else `'light'` | Built-in palette; `'auto'` follows the system |
| `baseColor` / `highlightColor` | `string` | theme | Skeleton colors |
| `borderRadius` | `number` | `4` | Default corner radius |
| `count` | `number` | `6` | Placeholder items for a `FlatList`/`SectionList` |
| `placeholderItem` | `item \| (index) => item` | first item, else `{}` | Data passed to `renderItem` while loading |
| `deep` | `boolean` | auto | Force component introspection on/off (auto when available) |
| `styles` | `StyleSheet \| style[]` | — | Generate from styles instead of children |
| `accessibilityLabel` | `string` | `'Loading content'` | Screen-reader label |

Also exported: `withSkeleton`, `SkeletonIgnore`, `SkeletonCustom`, `StyleSkeleton`, the primitives (`SkeletonBox`, `SkeletonText`, `SkeletonImage`, `SkeletonCircle`), and `Skelo` (`register` / `fromStyles`).

---

## 🧩 How it works

- **Host elements** (`View` / `Text` / `Image`) are read directly (`React.Children` + `StyleSheet.flatten`).
- **Custom components** are expanded by a tiny JS-only `react-reconciler` renderer (bundled) that renders them off-screen to recover their real host tree + styles — then feeds the same skeleton engine.
- Anything Skelo can't introspect (native content) is measured and shown as one size-matched block.

---

## ⚠️ Good to know

Skelo skeletonizes **what your component renders during loading**:

- Introspection **runs mount effects** — a screen that fetches on mount may fetch twice. Prefer it for presentational trees; register a plugin for effect-heavy screens.
- It renders **outside your providers** — components needing navigation/theme/redux context fall back to a measured block.
- **Native content** (`WebView`, `MapView`, `Video`, …) lives outside React, so it becomes a single sized block.
- A **data-driven list/grid** that renders nothing while loading has nothing to skeletonize — keep placeholder items rendered (see the [example](./example)).

---

## 📋 Requirements

- React Native (New Architecture recommended)
- React 19 (React 18 → override `react-reconciler` to `0.29`)
- No other dependencies

---

## 📄 License

MIT © [Shubhanshu Barnwal](https://shubhanshubb.dev)
