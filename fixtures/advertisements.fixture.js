import { test as base, expect } from './auth.fixture.js';
import {
  createAdvertisement,
  deleteAdvertisement,
  getAdvertisement,
  isAdvertisementCreation,
  readCreatedAdvertisement,
} from '../helpers/advertisements.js';

export const test = base.extend({
  advertisements: async ({ request, page, authSession }, use) => {
    const ids = new Set();
    const creations = new Map();
    const errors = [];

    const register = (advertisement) => {
      ids.add(advertisement.id);
      return advertisement;
    };

    const observeCreation = (request) => {
      if (!isAdvertisementCreation(request)) {
        return;
      }
      const created = request.response().then(async (response) => {
        if (!response) {
          throw new Error('Создание объявления: запрос завершился без ответа');
        }
        return register(await readCreatedAdvertisement(response));
      });
      created.catch((error) => errors.push(error));
      creations.set(request, created);
    };

    page.on('request', observeCreation);
    try {
      await use({
        get creationRequestCount() {
          return creations.size;
        },
        create: async (data) => register(await createAdvertisement(request, authSession.token, data)),
        publish: async (submit) => {
          const [creationRequest] = await Promise.all([
            page.waitForRequest(isAdvertisementCreation),
            submit(),
          ]);
          return creations.get(creationRequest);
        },
      });
    } finally {
      page.off('request', observeCreation);
      await Promise.allSettled(creations.values());

      for (const id of ids) {
        try {
          const advertisement = await getAdvertisement(request, id);
          if (!advertisement) {
            continue;
          }
          if (advertisement.user_id !== authSession.user.id) {
            throw new Error(`Очистка ${id}: владелец не совпадает с пользователем теста, удаление отменено`);
          }
          await deleteAdvertisement(request, authSession.token, id);
        } catch (error) {
          errors.push(error);
        }
      }

      if (errors.length) {
        throw new AggregateError(errors, `Очистка объявлений: ${errors.map((error) => error.message).join('; ')}`);
      }
    }
  },
});

export { expect };
