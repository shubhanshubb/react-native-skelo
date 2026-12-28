import React from 'react';
import type { ReactNode } from 'react';
import type { ComponentNode } from '../../types';
import { getDeepExpander } from '../deepRegistry';
import { expandListPlaceholders } from './expandLists';
import { Parser } from './Parser';

export interface BuildTreeOptions {
  /** Expand custom components offline. Defaults to on when available. */
  deep?: boolean;
  /** Placeholder items per list. */
  count: number;
  debug?: boolean;
}

/** Turn React children into the node tree the skeleton renderer draws. */
export function buildSkeletonTree(
  children: ReactNode,
  { deep, count, debug }: BuildTreeOptions
): ComponentNode[] {
  try {
    const prepared = expandListPlaceholders(children, count);

    const expand = getDeepExpander();
    const wantDeep = deep === undefined ? expand !== null : deep;
    if (wantDeep && expand) {
      const expanded = expand(<>{prepared}</>);
      if (expanded && expanded.length > 0) {
        return expanded;
      }
      if (__DEV__) {
        console.warn('[Skelo] deep expansion returned nothing; falling back to static parsing.');
      }
    } else if (deep === true && __DEV__) {
      console.warn(
        "[Skelo] `deep` requires react-reconciler. Install it and add `import 'react-native-skelo/deep';` in your app entry."
      );
    }

    const parsed = Parser.parse(prepared);

    if (__DEV__ && debug) {
      // Log a lightweight summary: the raw nodes hold React elements and
      // arbitrary props that aren't safely serializable.
      const summarize = (nodes: ComponentNode[]): unknown =>
        nodes.map(node => ({
          type: node.type,
          style: node.style,
          children: summarize(node.children),
        }));
      console.log('[Skelo] Parsed tree:', JSON.stringify(summarize(parsed), null, 2));
    }

    return parsed;
  } catch (error) {
    if (__DEV__) {
      console.error('[Skelo] Failed to parse component tree:', error);
    }
    return [];
  }
}
