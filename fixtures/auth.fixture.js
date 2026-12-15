import { test as base, expect } from '@playwright/test';
import { loadCredentials } from '../configs/environment.js';
import { login, applyAuthToLocalStorage } from '../helpers/auth.js';

export const test = base.extend({
  authSession: async ({ request }, use) => {
    await use(await login(request, loadCredentials()));
  },

  authedPage: async ({ page, authSession }, use) => {
    await applyAuthToLocalStorage(page, authSession);
    await use(page);
  },
});

export { expect };
