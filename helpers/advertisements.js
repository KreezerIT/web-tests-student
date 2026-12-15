import { readFile } from 'node:fs/promises';
import { baseURL } from '../configs/environment.js';
import { photoPath } from './advertisementData.js';

const endpoint = '/api/v1/advertisement';

// Отбираем запросы создания объявления на нашем стенде
export function isAdvertisementCreation(request) {
  const url = new URL(request.url());
  return request.method() === 'POST'
    && url.origin === new URL(baseURL).origin
    && url.pathname === endpoint;
}

// Читаем ID созданного объявления для последующих проверок и очистки
export async function readCreatedAdvertisement(response) {
  if (response.status() !== 201) {
    throw new Error(`Создание объявления: ожидался HTTP 201, получен ${response.status()}`);
  }
  const advertisement = await response.json();
  if (!advertisement.id) {
    throw new Error('Создание объявления: в ответе отсутствует id для очистки');
  }
  return advertisement;
}

// Создаём объявление через API для гостевых UI-сценариев
export async function createAdvertisement(request, token, data) {
  const response = await request.post(endpoint, {
    headers: { Authorization: `Bearer ${token}` },
    multipart: {
      title: data.title,
      description: data.description,
      price: String(data.price),
      quantity: String(data.quantity),
      photos: { name: 'test-photo.png', mimeType: 'image/png', buffer: await readFile(photoPath) },
    },
  });
  return readCreatedAdvertisement(response);
}

// Получаем объявление для проверки владельца перед удалением
export async function getAdvertisement(request, id) {
  const response = await request.get(endpoint, { params: { id } });
  if (response.status() === 404) {
    return null;
  }
  if (response.status() !== 200) {
    throw new Error(`Получение объявления ${id}: ожидался HTTP 200, получен ${response.status()}`);
  }
  return response.json();
}

// Удаляем конкретное объявление, зарегистрированное тестом
export async function deleteAdvertisement(request, token, id) {
  const response = await request.delete(endpoint, {
    headers: { Authorization: `Bearer ${token}` },
    params: { id },
  });
  if (![204, 404].includes(response.status())) {
    throw new Error(`Удаление объявления ${id}: ожидался HTTP 204, получен ${response.status()}`);
  }
}
