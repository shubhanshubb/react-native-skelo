import { useColorScheme } from 'react-native';

const light = {
  background: '#fff',
  card: '#fff',
  text: '#111',
  body: '#333',
  muted: '#666',
  border: '#eee',
};

const dark = {
  background: '#111820',
  card: '#1A232D',
  text: '#fff',
  body: '#D3DAE1',
  muted: '#9AA7B4',
  border: '#26313C',
};

// Colors for the example screens, following the system appearance.
export function useColors() {
  return useColorScheme() === 'dark' ? dark : light;
}
