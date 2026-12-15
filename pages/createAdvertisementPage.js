import { BasePage } from './basePage.js';

export class CreateAdvertisementPage extends BasePage {
  constructor(page) {
    super(page);
    this.form = page.locator('[data-marker="create-ad-form"]');
    this.titleInput = this.form.locator('[data-marker="title-input"]');
    this.descriptionInput = this.form.locator('[data-marker="description-input"]');
    this.priceInput = this.form.locator('[data-marker="price-input"]');
    this.photoInput = this.form.locator('[data-marker="photo-input"]');
    this.photos = this.form.locator('[data-marker="photo-gallery"] img');
    this.quantityToggle = this.form.locator('[data-marker="quantity-toggle"]');
    this.quantityInput = this.form.locator('[data-marker="quantity-input"]');
    this.titleError = this.form.locator('[data-marker="title-error"]');
    this.descriptionError = this.form.locator('[data-marker="description-error"]');
    this.photoError = this.form.locator('[data-marker="photo-error"]');
    this.priceError = this.form.locator('[data-marker="price-error"]');
    this.quantityError = this.form.locator('[data-marker="quantity-error"]');
    this.submitButton = this.form.locator('[data-marker="submit-button"]');
  }

  async open() {
    await super.open('/advertisements/create');
  }

  async fill(data, photo) {
    await this.titleInput.fill(data.title);
    await this.descriptionInput.fill(data.description);
    await this.priceInput.fill(String(data.price));
    await this.photoInput.setInputFiles(photo);
    if (data.quantity > 1) {
      await this.quantityToggle.click();
      await this.quantityInput.fill(String(data.quantity));
    }
  }

  async submit() {
    await this.submitButton.click();
  }
}
