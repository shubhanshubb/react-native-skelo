import { Children, createContext, createElement, isValidElement } from 'react';
import type { ReactElement, ReactNode } from 'react';
import type { ComponentNode, SkeletonPlugin } from '../../types';
import { registry } from '../registry';
import { getComponentName } from '../../utils/componentUtils';
import { resolveStyle } from '../../utils/styleUtils';

/**
 * Host type used to carry an already-resolved `ComponentNode` through the
 * offline renderer. Deep expansion flattens everything to host elements, so
 * anything that must survive it (ignored content, plugins) travels as a marker.
 */
export const NODE_MARKER = 'SkeloNode';

/** True only while rendering inside Skelo's offline renderer. */
export const OfflineRenderContext = createContext(false);

export function markNode(node: ComponentNode): ReactElement<any> {
  return createElement(NODE_MARKER, { node });
}

export function ignoreNode(children: ReactNode): ComponentNode {
  return { type: 'Skeleton.Ignore', props: { children }, style: {}, children: [] };
}

export function customNode(fallback: unknown): ComponentNode {
  return { type: 'Skeleton.Custom', props: { fallback }, style: {}, children: [] };
}

export function pluginNode(plugin: SkeletonPlugin, element: ReactElement<any>): ComponentNode {
  return {
    type: plugin.name,
    props: element.props,
    style: resolveStyle(element.props?.style),
    children: [],
    element,
    plugin,
  };
}

/** Find the plugin for an element type: by reference first, then by name. */
export function findPlugin(type: unknown): SkeletonPlugin | undefined {
  if (!type || (typeof type !== 'function' && typeof type !== 'object')) {
    return undefined;
  }
  return (
    registry.getPlugin(type as never) ??
    registry.getPluginByName(getComponentName({ type } as ReactElement<any>))
  );
}

/** Map children, returning the original reference when nothing was replaced. */
export function mapChildren(
  children: ReactNode,
  replace: (element: ReactElement<any>) => ReactNode
): ReactNode {
  // Render-prop children (e.g. Pressable) can't be walked.
  if (typeof children === 'function') {
    return children;
  }
  // Keep a lone child unwrapped: some components require exactly one element.
  if (isValidElement(children)) {
    return replace(children);
  }
  let changed = false;
  const mapped = Children.map(children, child => {
    if (!isValidElement(child)) return child;
    const next = replace(child);
    if (next !== child) changed = true;
    return next;
  });
  return changed ? mapped : children;
}
