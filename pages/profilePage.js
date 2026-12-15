import { BasePage } from './basePage.js';

export class ProfilePage extends BasePage {
  constructor(page) {
    super(page);
    const main = page.getByRole('main');
    this.heading = main.getByRole('heading', { name: 'Профиль и настройки', exact: true });
    this.email = main.getByText('Email:', { exact: true }).locator('+ span');
    this.name = main.getByRole('heading', { level: 2 });
    this.myAdvertisementsLink = page.locator('[data-marker="my-ads-link"]');
  }

  async openMyAdvertisements() {
    await this.myAdvertisementsLink.click();
  }
}
