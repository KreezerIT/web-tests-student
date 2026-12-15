import { BasePage } from './basePage.js';

export class MyAdvertisementsPage extends BasePage {
  constructor(page) {
    super(page);
    this.heading = page.getByRole('heading', { name: 'Мои объявления', exact: true });
    this.cards = page.locator('[data-marker="my-ad-card"]');
  }

  title(id) {
    return this.cards.filter({
      has: this.page.locator(`a[href="/advertisements/${id}"]`),
    }).locator('[data-marker="my-ad-card-title"]');
  }
}
