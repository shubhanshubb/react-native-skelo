import React from 'react';
import { Text } from 'react-native';
import { render } from '@testing-library/react-native';
import { Skeleton, SkeletonProvider, Skelo } from '../index';
import { DARK_MODE_COLORS, DEFAULT_CONFIG } from '../constants/defaults';

let mockScheme: string | null = 'light';
jest.mock('react-native/Libraries/Utilities/useColorScheme', () => ({
  __esModule: true,
  default: () => mockScheme,
}));

const block = (props = {}) => (
  <Skeleton loading animation="none" {...props}>
    <Text>x</Text>
  </Skeleton>
);
const html = (element: React.ReactElement) => JSON.stringify(render(element).toJSON());

beforeEach(() => {
  mockScheme = 'light';
  jest.spyOn(console, 'log').mockImplementation(() => {});
});
afterEach(() => jest.restoreAllMocks());

it('stays light by default, even when the system is dark', () => {
  mockScheme = 'dark';
  expect(html(block())).toContain(DEFAULT_CONFIG.baseColor);
});

it('follows the system with auto and updates when it changes', () => {
  const tree = () => <SkeletonProvider colorScheme="auto">{block()}</SkeletonProvider>;
  const { toJSON, rerender } = render(tree());
  expect(JSON.stringify(toJSON())).toContain(DEFAULT_CONFIG.baseColor);
  mockScheme = 'dark';
  rerender(tree());
  expect(JSON.stringify(toJSON())).toContain(DARK_MODE_COLORS.baseColor);
});

it('treats an unknown system scheme as light', () => {
  mockScheme = null;
  expect(html(block({ colorScheme: 'auto' }))).toContain(DEFAULT_CONFIG.baseColor);
});

it('lets explicit colors win over the palette', () => {
  expect(html(block({ colorScheme: 'dark', baseColor: '#123456' }))).toContain('#123456');
});

it('lets a nested colorScheme replace inherited colors', () => {
  const out = html(
    <SkeletonProvider baseColor="#123456">
      <SkeletonProvider colorScheme="dark">{block()}</SkeletonProvider>
    </SkeletonProvider>
  );
  expect(out).toContain(DARK_MODE_COLORS.baseColor);
});

it('gives plugins the resolved theme', () => {
  const Chart = () => null;
  const strategy = jest.fn(() => null);
  Skelo.register({ name: 'Chart', component: Chart, strategy });
  render(
    <Skeleton loading colorScheme="dark">
      <Chart />
    </Skeleton>
  );
  expect(strategy).toHaveBeenCalledWith({}, expect.objectContaining({ theme: 'dark' }));
  Skelo.clearPlugins();
});
