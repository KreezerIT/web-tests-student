import { randomUUID } from 'node:crypto';
import { test, expect } from '../../fixtures/favorites.fixture.js';
import { createAdvertisementData } from '../../helpers/advertisementData.js';
import { MainPage } from '../../pages/mainPage.js';
import { FavoritesPage } from '../../pages/favoritesPage.js';

test('F1: у гостя при первом открытии избранное пусто', async ({ page }) => {
  // Arrange
  const favorites = new FavoritesPage(page);

  // Act
  await favorites.open();

  // Assert
  await expect(favorites.heading).toHaveText('Избранное');
  await expect(favorites.heading).toBeVisible();
  await expect(favorites.emptyMessage, 'У нового гостя виден текст пустого списка').toBeVisible();
  await expect(favorites.cards, 'У нового гостя нет избранных карточек').toHaveCount(0);
});

test('F2: сердечко в каталоге добавляет нужное объявление в избранное', async ({ page, advertisements }) => {
  // Arrange
  const data = createAdvertisementData();
  const ad = await advertisements.create(data);
  const mainPage = new MainPage(page);
  const favorites = new FavoritesPage(page);
  await mainPage.open();
  await mainPage.search(data.title);

  // Act
  await mainPage.card(ad.id).toggleFavorite();

  // Assert
  await expect(mainPage.card(ad.id).favoriteButton, 'Сердечко в каталоге выбрано').toHaveAttribute('aria-pressed', 'true');
  await favorites.open();
  await expect(favorites.card(ad.id).title, 'В избранном есть карточка с тем же ID и точным названием').toHaveText(data.title);
  await expect(favorites.card(ad.id).favoriteButton).toHaveAttribute('aria-pressed', 'true');
});

test('F3: избранное и выбранное сердечко сохраняются после обновления', async ({ page, openFavoritesWithAds }) => {
  // Arrange
  const { favorites, ads: [ad] } = await openFavoritesWithAds();
  await expect(favorites.card(ad.id).title, 'Подготовка: карточка видна до обновления').toHaveText(ad.title);

  // Act
  await page.reload();

  // Assert
  await expect(favorites.card(ad.id).title, 'После обновления сохранены ID и название объявления').toHaveText(ad.title);
  await expect(favorites.card(ad.id).favoriteButton, 'После обновления сердечко остаётся выбранным').toHaveAttribute('aria-pressed', 'true');
});

test('F4: удаление из избранного очищает список и сердечко каталога', async ({ page, openFavoritesWithAds }) => {
  // Arrange
  const mainPage = new MainPage(page);
  const { favorites, ads: [ad] } = await openFavoritesWithAds();

  // Act
  await favorites.card(ad.id).toggleFavorite();

  // Assert
  await expect(favorites.card(ad.id).root, 'Удалённая карточка исчезла').toHaveCount(0);
  await expect(favorites.cards, 'После удаления единственной карточки список пуст').toHaveCount(0);
  await expect(favorites.emptyMessage).toBeVisible();
  await mainPage.open();
  await mainPage.search(ad.title);
  await expect(mainPage.card(ad.id).favoriteButton, 'Сердечко этого объявления в каталоге больше не выбрано').toHaveAttribute('aria-pressed', 'false');
});

test('F5: поиск без совпадений скрывает карточки, очистка возвращает обе', async ({ openFavoritesWithAds }) => {
  // Arrange
  const { favorites, ads } = await openFavoritesWithAds(2);
  const missingTitle = `missing-${randomUUID()}`;
  await expect(favorites.cards, 'Подготовка: в избранном ровно две карточки').toHaveCount(2);

  // Act
  await favorites.search(missingTitle);

  // Assert
  await expect(favorites.cards, 'Поиск по отсутствующему слову не возвращает карточек').toHaveCount(0);
  await expect(favorites.emptyMessage).toBeVisible();
  await favorites.search('');
  await expect(favorites.cards, 'Очистка поиска восстанавливает обе карточки').toHaveCount(2);
  for (const ad of ads) {
    await expect(favorites.card(ad.id).title, `После очистки поиска видна карточка ${ad.id}`).toHaveText(ad.title);
    await expect(favorites.card(ad.id).favoriteButton, `Сердечко ${ad.id} остаётся выбранным`).toHaveAttribute('aria-pressed', 'true');
  }
});
