import React from 'react';
import { StatusBar, Text, useColorScheme } from 'react-native';
import { DarkTheme, DefaultTheme, NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { SkeletonProvider } from 'react-native-skelo';

import { useColors } from './theme';
import ProfileScreen from './screens/ProfileScreen';
import ListScreen from './screens/ListScreen';
import GridScreen from './screens/GridScreen';
import CardsScreen from './screens/CardsScreen';
import FeaturesScreen from './screens/FeaturesScreen';

const Tab = createBottomTabNavigator();

const icon = emoji => () => <Text style={{ fontSize: 20 }}>{emoji}</Text>;

export default function App() {
  const dark = useColorScheme() === 'dark';
  const { background, text, border } = useColors();
  const base = dark ? DarkTheme : DefaultTheme;
  const theme = {
    ...base,
    colors: {
      ...base.colors,
      primary: dark ? '#A29BFE' : '#6C5CE7',
      background,
      card: background,
      text,
      border,
    },
  };

  return (
    <SafeAreaProvider>
      <StatusBar barStyle={dark ? 'light-content' : 'dark-content'} />
      <SkeletonProvider colorScheme="auto">
        <NavigationContainer theme={theme}>
          <Tab.Navigator screenOptions={{ headerTitleAlign: 'center' }}>
            <Tab.Screen
              name="Profile"
              component={ProfileScreen}
              options={{ tabBarIcon: icon('👤') }}
            />
            <Tab.Screen name="List" component={ListScreen} options={{ tabBarIcon: icon('📋') }} />
            <Tab.Screen name="Grid" component={GridScreen} options={{ tabBarIcon: icon('🖼️') }} />
            <Tab.Screen name="Cards" component={CardsScreen} options={{ tabBarIcon: icon('🗂️') }} />
            <Tab.Screen
              name="Features"
              component={FeaturesScreen}
              options={{ tabBarIcon: icon('✨') }}
            />
          </Tab.Navigator>
        </NavigationContainer>
      </SkeletonProvider>
    </SafeAreaProvider>
  );
}
