import { test, expect } from '../../fixtures/advertisements.fixture.js';
import { createAdvertisementData, photoPath } from '../../helpers/advertisementData.js';
import { CreateAdvertisementPage } from '../../pages/createAdvertisementPage.js';
import { MainPage } from '../../pages/mainPage.js';
import { ProfilePage } from '../../pages/profilePage.js';
import { MyAdvertisementsPage } from '../../pages/myAdvertisementsPage.js';
import { AdvertisementPage } from '../../pages/advertisementPage.js';
import { LoginPage } from '../../pages/loginPage.js';

test('C1: опубликованное объявление видно в моих объявлениях, поиске и карточке', async ({ authedPage, advertisements }) => {
  // Arrange
  const data = createAdvertisementData();
  const createPage = new CreateAdvertisementPage(authedPage);
  const mainPage = new MainPage(authedPage);
  const profilePage = new ProfilePage(authedPage);
  const myAdvertisements = new MyAdvertisementsPage(authedPage);
  const detail = new AdvertisementPage(authedPage);
  await createPage.open();
  await createPage.fill(data, photoPath);

  // Act
  const created = await advertisements.publish(() => createPage.submit());

  // Assert
  await test.step('Точное название в моих объявлениях', async () => {
    await mainPage.openProfile();
    await expect(profilePage.heading).toBeVisible();
    await profilePage.openMyAdvertisements();
    await expect(myAdvertisements.heading).toBeVisible();
    await expect(myAdvertisements.title(created.id), 'Созданное объявление есть в списке владельца').toHaveText(data.title);
  });

  await test.step('Точное название в поиске каталога', async () => {
    await mainPage.open();
    await mainPage.search(data.title);
    await expect(mainPage.card(created.id).title, 'Поиск по полному названию возвращает созданный ID').toHaveText(data.title);
  });

  await test.step('Поля и загруженная фотография в карточке', async () => {
    await mainPage.card(created.id).open();
    await expect(authedPage).toHaveURL(`/advertisements/${created.id}`);
    await expect(detail.title, 'Название карточки совпадает с формой').toHaveText(data.title);
    await expect(detail.description, 'Описание карточки совпадает с формой').toHaveText(data.description);
    await expect(detail.price, 'Цена карточки совпадает с формой').toHaveText(`${data.price.toLocaleString('ru-RU')} ₽`);
    await expect(detail.quantity, 'Количество карточки совпадает с формой').toHaveText(`В наличии ${data.quantity} шт.`);
    await expect(detail.photo, 'Фотография объявления видна').toBeVisible();
    await expect(detail.photo).toHaveAttribute('alt', `${data.title} - фото 1`);
    await expect.poll(() => detail.photo.evaluate((image) => image.naturalWidth), {
      message: 'Файл фотографии загрузился, изображение не сломано',
    }).toBeGreaterThan(0);
  });
});

test('C2: пустая форма остаётся открытой и показывает три обязательных поля', async ({ authedPage, advertisements }) => {
  // Arrange
  const createPage = new CreateAdvertisementPage(authedPage);
  await createPage.open();

  // Act
  await createPage.submit();

  // Assert
  await expect(createPage.form, 'После отказа форма остаётся открытой').toBeVisible();
  await expect(authedPage).toHaveURL('/advertisements/create');
  await expect(createPage.titleError).toBeVisible();
  await expect(createPage.titleError).toHaveText('Введите название объявления');
  await expect(createPage.descriptionError).toBeVisible();
  await expect(createPage.descriptionError).toHaveText('Добавьте описание');
  await expect(createPage.photoError).toBeVisible();
  await expect(createPage.photoError).toHaveText('Загрузите хотя бы одну фотографию');
  expect(advertisements.creationRequestCount, 'Пустая форма не отправляет POST создания').toBe(0);
});

const invalidValues = [
  { name: 'C3: цена выше миллиона блокирует публикацию и сохраняет форму', overrides: { price: 1_000_001 },
    errorField: 'priceError', message: 'Цена не должна превышать 1 000 000 ₽' },
  { name: 'C4: количество больше ста блокирует публикацию и сохраняет форму', overrides: { quantity: 101 },
    errorField: 'quantityError', message: 'Количество не должно превышать 100' },
];

for (const { name, overrides, errorField, message } of invalidValues) {
  test(name, async ({ authedPage, advertisements }) => {
    // Arrange
    const data = createAdvertisementData(overrides);
    const createPage = new CreateAdvertisementPage(authedPage);
    await createPage.open();
    await createPage.fill(data, photoPath);

    // Act
    await createPage.submit();

    // Assert
    await expect(createPage[errorField], 'Видна ошибка проверяемой границы').toBeVisible();
    await expect(createPage[errorField]).toHaveText(message);
    await expect(createPage.form).toBeVisible();
    await expect(authedPage).toHaveURL('/advertisements/create');
    await expect(createPage.titleInput, 'Название сохранено после отказа').toHaveValue(data.title);
    await expect(createPage.descriptionInput, 'Описание сохранено после отказа').toHaveValue(data.description);
    await expect(createPage.priceInput, 'Цена сохранена после отказа').toHaveValue(String(data.price));
    await expect(createPage.quantityInput, 'Количество сохранено после отказа').toHaveValue(String(data.quantity));
    await expect(createPage.photos, 'Превью фотографии сохранено после отказа').toHaveCount(1);
    await expect(createPage.photos).toBeVisible();
    expect(advertisements.creationRequestCount, 'Валидация блокирует POST создания объявления').toBe(0);
  });
}

test('C5: гость перенаправляется с публикации на вход', async ({ page }) => {
  // Arrange
  const createPage = new CreateAdvertisementPage(page);
  const loginPage = new LoginPage(page);

  // Act
  await createPage.open();

  // Assert
  await expect(page, 'Гость перенаправлен на страницу авторизации').toHaveURL('/auth/login');
  await expect(loginPage.heading).toBeVisible();
});
