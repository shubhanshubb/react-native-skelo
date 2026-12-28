import React, { memo } from 'react';
import { Image, Pressable, Text, TouchableWithoutFeedback, View } from 'react-native';
import { render } from '@testing-library/react-native';
// Import from the package entry: that is what enables deep mode for real apps.
import { Skeleton, Skelo } from '../../index';

const Avatar = ({ label }: { label?: string }) => (
  <>
    <View style={{ width: 40, height: 40 }} />
    <Text>{label}</Text>
  </>
);
const register = (component: any, strategy: any) =>
  Skelo.register({ name: 'MyAvatar', component, strategy });

beforeEach(() => {
  jest.spyOn(console, 'log').mockImplementation(() => {});
  Skelo.clearPlugins();
});
afterEach(() => jest.restoreAllMocks());

describe.each([undefined, false])('boundaries with deep=%s', deep => {
  it('keeps Skeleton.Ignore content real', () => {
    const { getByText, queryByText } = render(
      <Skeleton loading deep={deep} animation="none">
        <View>
          <Skeleton.Ignore>
            <Text>Heading</Text>
          </Skeleton.Ignore>
          <Text>Body</Text>
        </View>
      </Skeleton>
    );
    expect(getByText('Heading')).toBeTruthy();
    expect(queryByText('Body')).toBeNull();
  });

  it('runs registered plugins with the original props', () => {
    register(Avatar, (props: any) => <Text>{`plugin:${props.label}`}</Text>);
    const { getByText } = render(
      <Skeleton loading deep={deep} animation="none">
        <Avatar label="a" />
      </Skeleton>
    );
    expect(getByText('plugin:a')).toBeTruthy();
  });

  it('parses children for plugins', () => {
    const Card = ({ children }: any) => <View>{children}</View>;
    register(Card, (props: any, ctx: any) => (
      <View testID="card">{ctx.parseChildren(props.children)}</View>
    ));
    const { getByTestId, queryByText } = render(
      <Skeleton loading deep={deep} animation="none">
        <Card>
          <Text>Secret</Text>
        </Card>
      </Skeleton>
    );
    expect(getByTestId('card').children.length).toBe(1);
    expect(queryByText('Secret')).toBeNull();
  });
});

describe('deep mode', () => {
  it('applies plugins and Ignore nested inside custom components, once per instance', () => {
    register(Avatar, (props: any) => <Text>{`plugin:${props.label}`}</Text>);
    const Screen = () => (
      <View>
        <Avatar label="a" />
        <Avatar label="b" />
        <Skeleton.Ignore>
          <Text>Kept</Text>
        </Skeleton.Ignore>
      </View>
    );
    const { getAllByText, getByText } = render(
      <Skeleton loading animation="none">
        <Screen />
      </Skeleton>
    );
    expect(getAllByText(/^plugin:/)).toHaveLength(2);
    expect(getByText('Kept')).toBeTruthy();
  });

  it('supports memo components and never mounts a directly wrapped plugin component', () => {
    const mounted = jest.fn();
    const Heavy = memo(() => {
      mounted();
      return <View />;
    });
    register(Heavy, () => <Text>heavy</Text>);
    const { getByText } = render(
      <Skeleton loading animation="none">
        <Heavy />
      </Skeleton>
    );
    expect(getByText('heavy')).toBeTruthy();
    expect(mounted).not.toHaveBeenCalled();
  });

  it('handles render-prop and single-child components', () => {
    const { toJSON } = render(
      <Skeleton loading animation="none">
        <Pressable>{() => <View style={{ width: 11, height: 11 }} />}</Pressable>
        <TouchableWithoutFeedback>
          <View style={{ width: 22, height: 22 }} />
        </TouchableWithoutFeedback>
      </Skeleton>
    );
    const json = JSON.stringify(toJSON());
    expect(json).toContain('"width":11');
    expect(json).toContain('"width":22');
  });
});

it('paints blocks with the skeleton color, not the element background', () => {
  const { toJSON } = render(
    <Skeleton loading animation="none" baseColor="#abcdef">
      <View style={{ width: 10, height: 10, backgroundColor: 'red' }} />
      <Image source={{}} style={{ width: 20, height: 20, backgroundColor: 'red' }} />
      <Text style={{ backgroundColor: 'red' }}>x</Text>
    </Skeleton>
  );
  const json = JSON.stringify(toJSON());
  expect(json).not.toContain('red');
  expect(json.match(/#abcdef/g)).toHaveLength(3);
});

it('gives short text a minimum width so it survives content-sized parents', () => {
  const { toJSON } = render(
    <Skeleton loading animation="none">
      <View style={{ alignItems: 'center' }}>
        <Text style={{ fontSize: 20 }}>128</Text>
      </View>
    </Skeleton>
  );
  expect(JSON.stringify(toJSON())).toContain('"minWidth":30');
});
