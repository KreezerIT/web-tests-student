import { randomUUID } from 'node:crypto';

// Каждый запуск регистрации получает новый email
export function createRegistrationData() {
  const id = randomUUID();

  return {
    firstName: 'Практика',
    lastName: 'Тест',
    email: `ui.practice.${id}@example.com`,
    password: `Practice1!${id}`,
    birthDate: '2000-01-15',
  };
}
