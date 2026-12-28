import React from 'react';
import type { ReactElement, ReactNode } from 'react';
import { View } from 'react-native';
import { getComponentName } from '../../utils/componentUtils';
import { SkeletonIgnore } from '../../components/SkeletonIgnore';
import { findPlugin, ignoreNode, mapChildren, markNode, pluginNode } from './boundaries';

// List components whose rows come from `renderItem` (not JSX children).
const LIST_TYPES = new Set(['FlatList', 'SectionList', 'VirtualizedList', 'FlashList']);

const NOOP_SEPARATORS = {
  highlight: () => {},
  unhighlight: () => {},
  updateProps: () => {},
};

// Renders `count` sample rows from a list's `renderItem` so there's something
// to skeletonize while the real data is still loading (the rows don't exist in
// the tree yet). Rows that throw on placeholder data are skipped.
function renderSampleRows(list: ReactElement, count: number): ReactNode {
  const props = (list.props || {}) as {
    renderItem?: (info: {
      item: unknown;
      index: number;
      section?: unknown;
      separators: typeof NOOP_SEPARATORS;
    }) => ReactNode;
    data?: unknown[];
    contentContainerStyle?: unknown;
  };

  const data = Array.isArray(props.data) ? props.data : [];
  const sample = data.length > 0 ? data[0] : {};

  const rows: ReactNode[] = [];
  for (let i = 0; i < count; i++) {
    try {
      const row = props.renderItem?.({
        item: sample,
        index: i,
        section: {},
        separators: NOOP_SEPARATORS,
      });
      if (row) {
        rows.push(<React.Fragment key={i}>{row}</React.Fragment>);
      }
    } catch {
      // Row couldn't render with placeholder data — skip it.
    }
  }

  return <View style={props.contentContainerStyle as never}>{rows}</View>;
}

// Prepares a child tree for parsing: swaps FlatList/SectionList for sample rows,
// and marks ignored content and registered components so they reach the renderer
// intact (deep expansion would otherwise render straight through them).
export function expandListPlaceholders(children: ReactNode, count: number): ReactNode {
  return mapChildren(children, element => {
    const props = (element.props || {}) as { children?: ReactNode; renderItem?: unknown };

    if (element.type === SkeletonIgnore) {
      return markNode(ignoreNode(props.children));
    }

    const plugin = findPlugin(element.type);
    if (plugin) {
      return markNode(pluginNode(plugin, element));
    }

    if (LIST_TYPES.has(getComponentName(element)) && typeof props.renderItem === 'function') {
      return expandListPlaceholders(renderSampleRows(element, count), count);
    }

    if (props.children) {
      const next = expandListPlaceholders(props.children, count);
      return next === props.children ? element : React.cloneElement(element, undefined, next);
    }

    return element;
  });
}
