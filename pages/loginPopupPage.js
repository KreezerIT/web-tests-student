import { BasePage } from './basePage.js';

export class LoginPopupPage extends BasePage {
  constructor(page) {
    super(page);
    this.popup = page.locator('[data-marker="login-modal-content"]');
    this.submitButton = this.popup.locator('[data-marker="login-submit-button"]');
    this.emailError = this.popup.locator('[data-marker="email-error"]');
    this.passwordError = this.popup.locator('[data-marker="password-error"]');
    this.registrationLink = this.popup.getByRole('link', { name: 'Зарегистрироваться', exact: true });
  }

  async submit() {
    await this.submitButton.click();
  }

  async openRegistration() {
    await this.registrationLink.click();
  }
}
