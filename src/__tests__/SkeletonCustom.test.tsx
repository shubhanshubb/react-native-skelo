import React from 'react';
import { Text, View } from 'react-native';
import { render } from '@testing-library/react-native';
import { Skeleton } from '../index';

const mounted = jest.fn();
const Chart = () => {
  mounted();
  return <Text>chart</Text>;
};
const Screen = ({ fallback }: any) => (
  <View>
    <Skeleton.Custom fallback={fallback}>
      <Chart />
    </Skeleton.Custom>
    <Text>Body</Text>
  </View>
);

beforeEach(() => mounted.mockClear());

it.each([undefined, false])('shows the fallback without mounting children (deep=%s)', deep => {
  const { getByText, queryByText } = render(
    <Skeleton loading deep={deep} animation="none">
      <Skeleton.Custom fallback={<Text>fallback</Text>}>
        <Chart />
      </Skeleton.Custom>
      <Text>Body</Text>
    </Skeleton>
  );
  expect(getByText('fallback')).toBeTruthy();
  expect(queryByText('Body')).toBeNull();
  expect(mounted).not.toHaveBeenCalled();
});

it('works inside custom components and passes the theme to a function fallback', () => {
  const fallback = ({ config, primitives: { Box } }: any) => (
    <Box {...config} width={77} height={10} />
  );
  const { toJSON } = render(
    <Skeleton loading animation="none" baseColor="#abcdef">
      <Screen fallback={fallback} />
    </Skeleton>
  );
  const json = JSON.stringify(toJSON());
  expect(json).toContain('"width":77');
  expect(json).toContain('#abcdef');
  expect(mounted).not.toHaveBeenCalled();
});

it('renders the real children once loaded', () => {
  const { getByText, queryByText } = render(
    <Skeleton loading={false}>
      <Screen fallback={<Text>fallback</Text>} />
    </Skeleton>
  );
  expect(getByText('chart')).toBeTruthy();
  expect(queryByText('fallback')).toBeNull();
});
