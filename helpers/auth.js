import { baseURL } from '../configs/environment.js';

// Получаем сессию для подготовки UI-теста через API
export async function login(request, credentials) {
  const response = await request.post('/api/v1/auth/login', { data: credentials });

  if (!response.ok()) {
    throw new Error(`Вход через API завершился с HTTP ${response.status()}`);
  }

  const auth = await response.json();
  if (!auth.token || !auth.user?.id || !auth.user?.email) {
    throw new Error('В ответе авторизации отсутствуют token, user.id или user.email');
  }

  return auth;
}

// Записываем сессию до загрузки приложения и открываем главную
export async function applyAuthToLocalStorage(page, auth) {
  await page.addInitScript(({ origin, user, token }) => {
    if (window.location.origin !== origin) {
      return;
    }

    localStorage.setItem('auth-storage', JSON.stringify({ state: { user, token }, version: 0 }));
    localStorage.setItem('auth_user', JSON.stringify(user));
    localStorage.setItem('auth_token', token);
  }, { origin: new URL(baseURL).origin, user: auth.user, token: auth.token });

  await page.goto('/', { waitUntil: 'domcontentloaded' });
}
