import AsyncStorage from '@react-native-async-storage/async-storage';
import { getStoredItem, setStoredItem } from '@/services/storage';

jest.mock('@react-native-async-storage/async-storage', () =>
  jest.requireActual('@react-native-async-storage/async-storage/jest/async-storage-mock'),
);

describe('storage service', () => {
  beforeEach(async () => {
    await AsyncStorage.clear();
  });

  it('stores and retrieves typed values', async () => {
    await setStoredItem('k', { hello: 'world' });
    await expect(getStoredItem<{ hello: string }>('k')).resolves.toEqual({ hello: 'world' });
  });

  it('returns null for missing keys', async () => {
    await expect(getStoredItem('missing')).resolves.toBeNull();
  });
});
