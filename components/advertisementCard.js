export class AdvertisementCard {
  static all(page) {
    return page.locator('[data-marker="advertisement-card"]');
  }

  constructor(page, id) {
    this.root = AdvertisementCard.all(page).filter({
      has: page.locator(`a[href="/advertisements/${id}"]`),
    });
    this.link = this.root.locator('a[href^="/advertisements/"]');
    this.title = this.root.locator('[data-marker="ad-card-title"]');
    this.favoriteButton = this.root.locator('[data-marker="favorite-button"]');
  }

  async open() {
    await this.link.click();
  }

  async toggleFavorite() {
    await this.favoriteButton.click();
  }
}
