import { test, expect } from '../../fixtures/auth.fixture.js';
import { loadCredentials } from '../../configs/environment.js';
import { createRegistrationData } from '../../helpers/registrationData.js';
import { MainPage } from '../../pages/mainPage.js';
import { LoginPopupPage } from '../../pages/loginPopupPage.js';
import { ProfilePage } from '../../pages/profilePage.js';
import { RegistrationPage } from '../../pages/registrationPage.js';

test('пустая форма показывает ошибки email и пароля', async ({ page }) => {
  // Arrange
  const mainPage = new MainPage(page);
  const loginPopup = new LoginPopupPage(page);
  await mainPage.open();
  await mainPage.openLogin();

  // Act
  await loginPopup.submit();

  // Assert
  await expect(loginPopup.emailError).toBeVisible();
  await expect(loginPopup.emailError).toHaveText('Email обязателен');
  await expect(loginPopup.passwordError).toBeVisible();
  await expect(loginPopup.passwordError).toHaveText('Пароль обязателен');
});

test('вход через API показывает email учебного аккаунта в профиле', async ({ authedPage }) => {
  // Arrange
  const mainPage = new MainPage(authedPage);
  const profilePage = new ProfilePage(authedPage);
  const { email } = loadCredentials();

  // Act
  await mainPage.openProfile();

  // Assert
  await expect(authedPage).toHaveURL('/my/profile');
  await expect(profilePage.heading).toBeVisible();
  await expect(profilePage.email).toBeVisible();
  await expect(profilePage.email).toHaveText(email);
});

test('регистрация создаёт профиль с введёнными данными', async ({ page }) => {
  // Arrange
  const mainPage = new MainPage(page);
  const loginPopup = new LoginPopupPage(page);
  const registrationPage = new RegistrationPage(page);
  const profilePage = new ProfilePage(page);
  const user = createRegistrationData();
  await mainPage.open();
  await mainPage.openLogin();

  // Act
  await loginPopup.openRegistration();
  await registrationPage.fill(user);
  await registrationPage.submit();
  await mainPage.openProfile();

  // Assert
  await expect(page).toHaveURL('/my/profile');
  await expect(profilePage.heading).toBeVisible();
  await expect(profilePage.email).toBeVisible();
  await expect(profilePage.email).toHaveText(user.email);
  await expect(profilePage.name).toHaveText(`${user.firstName} ${user.lastName}`);
});
