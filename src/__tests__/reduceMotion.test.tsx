import React from 'react';
import { AccessibilityInfo, Animated } from 'react-native';
import { act, render } from '@testing-library/react-native';
import { SkeletonBox } from '../components/primitives';

it('stops animating while Reduce Motion is on, with one shared subscription', async () => {
  const remove = jest.fn();
  const addListener = jest
    .spyOn(AccessibilityInfo, 'addEventListener')
    .mockReturnValue({ remove } as any);
  jest.spyOn(AccessibilityInfo, 'isReduceMotionEnabled').mockResolvedValue(true);
  const loop = jest.spyOn(Animated, 'loop');

  const { unmount } = render(
    <>
      <SkeletonBox width={10} height={10} />
      <SkeletonBox width={10} height={10} />
    </>
  );
  await act(async () => {});
  expect(addListener).toHaveBeenCalledTimes(1);

  // Reduced: a newly mounted block never starts a loop.
  loop.mockClear();
  const second = render(<SkeletonBox width={10} height={10} />);
  expect(loop).not.toHaveBeenCalled();

  // Turned back off: animation resumes.
  const onChange = addListener.mock.calls[0][1] as unknown as (value: boolean) => void;
  act(() => onChange(false));
  expect(loop).toHaveBeenCalledTimes(3);

  second.unmount();
  expect(remove).not.toHaveBeenCalled();
  unmount();
  expect(remove).toHaveBeenCalledTimes(1);
});
