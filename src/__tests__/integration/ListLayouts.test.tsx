import React from 'react';
import { FlatList, SectionList, StyleSheet, Text, View } from 'react-native';
import { render } from '@testing-library/react-native';
import { Skeleton } from '../../index';
import { expandListPlaceholders } from '../../core/parser/expandLists';

const nameRow = ({ item }: any) => <Text>{item.user.name}</Text>;
const show = (list: React.ReactElement, options: any) =>
  render(<>{expandListPlaceholders(list, options)}</>);

beforeEach(() => {
  jest.spyOn(console, 'warn').mockImplementation(() => {});
  jest.spyOn(console, 'error').mockImplementation(() => {});
});
afterEach(() => jest.restoreAllMocks());

it('passes placeholderItem to renderItem', () => {
  const list = <FlatList data={[]} renderItem={nameRow} />;
  const { getAllByText } = show(list, { count: 3, placeholderItem: { user: { name: 'Jane' } } });
  expect(getAllByText('Jane')).toHaveLength(3);
});

it('accepts a placeholderItem function', () => {
  const list = <FlatList data={[]} renderItem={nameRow} />;
  const { getByText } = show(list, {
    count: 2,
    placeholderItem: (i: number) => ({ user: { name: `Jane ${i}` } }),
  });
  expect(getByText('Jane 0')).toBeTruthy();
  expect(getByText('Jane 1')).toBeTruthy();
});

it('samples the first SectionList item when sections are loaded', () => {
  const list = (
    <SectionList sections={[{ data: [{ user: { name: 'Sam' } }] }]} renderItem={nameRow} />
  );
  expect(show(list, { count: 2 }).getAllByText('Sam')).toHaveLength(2);
});

it('lays out numColumns as rows', () => {
  const list = (
    <FlatList
      data={[]}
      numColumns={2}
      columnWrapperStyle={{ gap: 8 }}
      renderItem={() => <View testID="cell" />}
    />
  );
  const root = show(list, { count: 5 }).toJSON() as any;
  expect(root.children.map((row: any) => row.children.length)).toEqual([2, 2, 1]);
  expect(StyleSheet.flatten(root.children[0].props.style)).toEqual({
    flexDirection: 'row',
    gap: 8,
  });
});

it('lays out horizontal lists in a clipped row', () => {
  const list = <FlatList data={[]} horizontal renderItem={() => <View testID="cell" />} />;
  const root = show(list, { count: 3 }).toJSON() as any;
  expect(StyleSheet.flatten(root.props.style).overflow).toBe('hidden');
  expect(StyleSheet.flatten(root.children[0].props.style).flexDirection).toBe('row');
  expect(root.children[0].children).toHaveLength(3);
});

it('keeps the grid in the rendered skeleton', () => {
  const { toJSON } = render(
    <Skeleton loading animation="none" count={4}>
      <FlatList
        data={[]}
        numColumns={2}
        renderItem={() => <View style={{ width: 50, height: 50 }} />}
      />
    </Skeleton>
  );
  expect(JSON.stringify(toJSON()).match(/"flexDirection":"row"/g)).toHaveLength(2);
});

it('does not crash when a row component throws on missing data', () => {
  const Row = ({ item }: any) => <Text>{item.user.name}</Text>;
  const list = <FlatList data={[]} renderItem={({ item }) => <Row item={item} />} />;
  expect(() =>
    render(
      <Skeleton loading animation="none" count={2}>
        {list}
      </Skeleton>
    )
  ).not.toThrow();
});
