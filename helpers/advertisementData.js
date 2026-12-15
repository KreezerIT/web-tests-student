import { randomUUID } from 'node:crypto';
import { fileURLToPath } from 'node:url';

export const photoPath = fileURLToPath(new URL('../assets/test-photo.png', import.meta.url));

// Готовим данные объявления с новым названием для каждого теста
export function createAdvertisementData(overrides = {}) {
  return {
    title: `UI lab ${randomUUID()}`,
    description: 'Объявление для проверки публикации и избранного',
    price: 1234,
    quantity: 3,
    ...overrides,
  };
}
