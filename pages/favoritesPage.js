import { BasePage } from './basePage.js';
import { AdvertisementCard } from '../components/advertisementCard.js';

export class FavoritesPage extends BasePage {
  constructor(page) {
    super(page);
    this.heading = page.locator('[data-marker="favorites-title"]');
    this.emptyMessage = page.getByRole('heading', { name: 'В избранном пока пусто', exact: true });
    this.searchInput = page.locator('[data-marker="favorites-search"]');
    this.cards = AdvertisementCard.all(page);
  }

  async open() {
    await super.open('/favorites');
  }

  async search(title) {
    await this.searchInput.fill(title);
  }

  card(id) {
    return new AdvertisementCard(this.page, id);
  }
}
