import React, { useContext } from 'react';
import type { ReactNode } from 'react';
import type { SkeletonContext } from '../types';
import { OfflineRenderContext, customNode, markNode } from '../core/parser/boundaries';

export interface SkeletonCustomProps {
  /**
   * What to show while loading. Use the function form to receive the current
   * colors, animation settings and primitives.
   */
  fallback: ReactNode | ((context: SkeletonContext) => ReactNode);

  /** Real content, shown once loaded. */
  children?: ReactNode;
}

/**
 * Hand-draws the skeleton for one section while the rest stays automatic.
 *
 * @example
 * ```tsx
 * <Skeleton loading={loading}>
 *   <Header />
 *   <Skeleton.Custom
 *     fallback={({ config, primitives: { Box } }) => <Box {...config} width="100%" height={180} />}
 *   >
 *     <RevenueChart data={data} />
 *   </Skeleton.Custom>
 * </Skeleton>
 * ```
 */
export function SkeletonCustom({ fallback, children }: SkeletonCustomProps) {
  // Offline, hand the fallback back without rendering the real children.
  if (useContext(OfflineRenderContext)) {
    return markNode(customNode(fallback));
  }
  return <>{children}</>;
}

SkeletonCustom.displayName = 'Skeleton.Custom';
