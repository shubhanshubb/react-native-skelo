import React from 'react';
import type { ReactElement, ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import type { StyleProp, ViewStyle } from 'react-native';
import { getComponentName } from '../../utils/componentUtils';
import { SkeletonIgnore } from '../../components/SkeletonIgnore';
import { SkeletonCustom } from '../../components/SkeletonCustom';
import {
  customNode,
  findPlugin,
  ignoreNode,
  mapChildren,
  markNode,
  pluginNode,
} from './boundaries';

// List components whose rows come from `renderItem` (not JSX children).
const LIST_TYPES = new Set(['FlatList', 'SectionList', 'VirtualizedList', 'FlashList']);

const NOOP_SEPARATORS = {
  highlight: () => {},
  unhighlight: () => {},
  updateProps: () => {},
};

export interface ListOptions {
  /** Placeholder items to render per list. */
  count: number;
  /** Item (or `index => item`) passed to `renderItem` while loading. */
  placeholderItem?: unknown;
}

interface ListProps {
  renderItem?: (info: {
    item: unknown;
    index: number;
    section?: unknown;
    separators: typeof NOOP_SEPARATORS;
  }) => ReactNode;
  data?: unknown;
  sections?: unknown;
  numColumns?: number;
  horizontal?: boolean | null;
  columnWrapperStyle?: StyleProp<ViewStyle>;
  contentContainerStyle?: StyleProp<ViewStyle>;
}

const first = (value: unknown): unknown => (Array.isArray(value) ? value[0] : undefined);

let warnedEmptyRows = false;

// Renders `count` sample items from a list's `renderItem` so there's something
// to skeletonize while the real data is still loading (the rows don't exist in
// the tree yet). Items that throw on placeholder data are skipped.
function renderSampleRows(list: ReactElement, options: ListOptions): ReactElement {
  const { count, placeholderItem } = options;
  const props = (list.props || {}) as ListProps;
  const section = first(props.sections) as { data?: unknown } | undefined;
  const loaded = first(props.data) ?? first(section?.data) ?? {};

  const items: ReactNode[] = [];
  for (let index = 0; index < count; index++) {
    try {
      const item =
        typeof placeholderItem === 'function'
          ? placeholderItem(index)
          : (placeholderItem ?? loaded);
      const row = props.renderItem?.({
        item,
        index,
        section: section ?? {},
        separators: NOOP_SEPARATORS,
      });
      if (row) {
        items.push(<React.Fragment key={index}>{row}</React.Fragment>);
      }
    } catch (error) {
      if (__DEV__ && !warnedEmptyRows) {
        warnedEmptyRows = true;
        console.warn(
          '[Skelo] A list `renderItem` threw on placeholder data. Pass `placeholderItem` to ' +
            '<Skeleton> with the fields your rows read.',
          error
        );
      }
    }
  }

  if (props.horizontal) {
    // Rows keep their real size and get clipped, like the scroll view would.
    return (
      <View style={styles.clip}>
        <View style={[styles.row, props.contentContainerStyle]}>{items}</View>
      </View>
    );
  }

  const columns = Math.floor(props.numColumns ?? 1);
  if (columns > 1) {
    // FlashList stretches cells to equal widths; FlatList leaves them as is.
    const stretch = getComponentName(list) === 'FlashList';
    const rows: ReactNode[] = [];
    for (let i = 0; i < items.length; i += columns) {
      const cells = items.slice(i, i + columns);
      rows.push(
        <View key={i} style={[styles.row, props.columnWrapperStyle]}>
          {stretch
            ? cells.map((cell, j) => (
                <View key={j} style={{ width: `${100 / columns}%` }}>
                  {cell}
                </View>
              ))
            : cells}
        </View>
      );
    }
    return <View style={props.contentContainerStyle}>{rows}</View>;
  }

  return <View style={props.contentContainerStyle}>{items}</View>;
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row' },
  clip: { overflow: 'hidden' },
});

// Prepares a child tree for parsing: swaps FlatList/SectionList for sample rows,
// and marks ignored content and registered components so they reach the renderer
// intact (deep expansion would otherwise render straight through them).
export function expandListPlaceholders(children: ReactNode, options: ListOptions): ReactNode {
  return mapChildren(children, (element: ReactElement<any>) => {
    const props = (element.props || {}) as { children?: ReactNode; renderItem?: unknown };

    if (element.type === SkeletonIgnore) {
      return markNode(ignoreNode(props.children));
    }

    if (element.type === SkeletonCustom) {
      return markNode(customNode(element.props.fallback));
    }

    const plugin = findPlugin(element.type);
    if (plugin) {
      return markNode(pluginNode(plugin, element));
    }

    if (LIST_TYPES.has(getComponentName(element)) && typeof props.renderItem === 'function') {
      return expandListPlaceholders(renderSampleRows(element, options), options);
    }

    if (props.children) {
      const next = expandListPlaceholders(props.children, options);
      return next === props.children ? element : React.cloneElement(element, undefined, next);
    }

    return element;
  });
}
