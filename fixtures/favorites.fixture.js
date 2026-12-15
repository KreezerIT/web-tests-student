import { test as base, expect } from './advertisements.fixture.js';
import { createAdvertisementData } from '../helpers/advertisementData.js';
import { MainPage } from '../pages/mainPage.js';
import { FavoritesPage } from '../pages/favoritesPage.js';

export const test = base.extend({
  openFavoritesWithAds: async ({ page, advertisements }, use) => {
    await use(async (count = 1) => {
      const mainPage = new MainPage(page);
      const favorites = new FavoritesPage(page);
      const ads = [];
      for (let i = 0; i < count; i++) {
        const data = createAdvertisementData();
        const { id } = await advertisements.create(data);
        ads.push({ id, title: data.title });
      }

      await mainPage.open();
      for (const ad of ads) {
        await mainPage.search(ad.title);
        const card = mainPage.card(ad.id);
        await card.toggleFavorite();
        await expect(card.favoriteButton, `Подготовка: объявление ${ad.id} добавлено в избранное`)
          .toHaveAttribute('aria-pressed', 'true');
      }
      await favorites.open();
      return { favorites, ads };
    });
  },
});

export { expect };
