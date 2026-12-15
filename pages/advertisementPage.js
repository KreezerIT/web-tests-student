import { BasePage } from './basePage.js';

export class AdvertisementPage extends BasePage {
  constructor(page) {
    super(page);
    const root = page.locator('[data-marker="ad-detail-page"]');
    this.title = root.locator('[data-marker="ad-title"]');
    this.description = root.locator('[data-marker="ad-description"]');
    this.price = root.locator('[data-marker="ad-price"]');
    this.quantity = root.locator('[data-marker="ad-quantity"]');
    this.photo = root.getByRole('img');
  }
}
