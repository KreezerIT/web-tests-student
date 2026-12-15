[ПР-1](https://github.com/KreezerIT/web-tests-student/pull/1) с UI тестом авторизации (практика) - описал TL;DR   
[ПР-2](https://github.com/KreezerIT/web-tests-student/pull/2) с архитектурой UI тестов
[ПР-3](https://github.com/KreezerIT/web-tests-student/pull/3) с лабораторной №4 (E2E тесты на Playwright)

---

# UI тесты TestBoard

Практика по архитектуре UI-тестов на JS и Playwright Test *(Условие — [docs/02-architecture.md](docs/02-architecture.md))*

## Практика

Все три теста находятся в [tests/practice/login.spec.js](tests/practice/login.spec.js) и разделены по Arrange/Act/Assert

| Тест | Подготовка и проверка |
| --- | --- |
| Пустая форма | Гостевая страница; отправка пустой формы показывает `Email обязателен` и `Пароль обязателен` |
| Вход через API | Фикстура authedPage получает сессию через API; тест открывает профиль через меню и сверяет видимый email с настройками аккаунта |
| Регистрация ★ | Гостевая страница; переход из попапа входа, заполнение формы новым пользователем, проверка email и имени в созданном профиле |

У каждого теста свой контекст браузера. В практике API вход нужен только тесту, запросившему authedPage. Гостевые сценарии практики запускаются без учётных данных

Регистрация создаёт пользователя с новым email при каждом запуске. Созданные аккаунты остаются в памяти *(нет прав на удаление, согласовали на практике)*

## Лабораторная

Условие: [Stepik](https://stepik.org/lesson/2561845/step/1?unit=2600969), копия в [docs/03-laboratory.md](docs/03-laboratory.md). Добавлены 10 тестов по AAA; вместе с практикой в проекте 13 тестов

| ID | Сценарий | Результат |
| --- | --- | --- |
| C1 | Публикация через UI | Точное название в моих объявлениях и поиске; поля и загруженное фото в карточке |
| C2 | Пустая форма | Три ошибки обязательных полей, форма открыта |
| C3 | Цена 1 000 001 ₽ | Ошибка лимита цены, данные и фото сохранены, POST не отправлен |
| C4 | Количество 101 | Ошибка лимита количества, данные и фото сохранены, POST не отправлен |
| C5 | Гость открывает публикацию | Переход на /auth/login и заголовок `Вход в аккаунт` |
| F1 | Первое открытие избранного | Заголовок, сообщение пустого списка, карточек нет |
| F2 | Добавление из каталога | Выбранное сердечко, тот же ID и название в избранном |
| F3 | Обновление избранного | Карточка и выбранное сердечко сохранены |
| F4 | Удаление из избранного | Список пуст, сердечко этого объявления в каталоге не выбрано |
| F5 | Поиск без совпадений | Пустой список; очистка поиска возвращает обе карточки с выбранными сердечками |

C1–C5 — [tests/create/create.spec.js](tests/create/create.spec.js), F1–F5 — [tests/favorites/favorites.spec.js](tests/favorites/favorites.spec.js). C2–C5 и F5 проверяют негативные сценарии

C1–C4 получают authedPage. Для F2–F5 API создаёт объявления под учебным аккаунтом, браузер остаётся гостевым. Эти тесты тоже требуют учётных данных. C5 и F1 работают без них

Фикстура сохраняет ID объявлений, созданных через API и UI. В finally она получает каждое объявление, сверяет user_id с владельцем сессии и удаляет только зарегистрированные ID, включая случай падения теста. Чужой владелец или ошибка удаления приводят к падению очистки. Исходные объявления аккаунта не удаляются

## Подготовка

Нужны `Node.js 22.15+`. Из корня репозитория:

```bash
npm ci
npx playwright install chromium
cp .env.example .env
```

Заполнить локальный `.env`:

```ini
BASE_URL=https://testboard.avito.com
E2E_USER_EMAIL=your_account_email
E2E_USER_PASSWORD=your_account_password
```

Использовать один существующий аккаунт. Файл загружается модулем `configs/environment.js`; переменные, уже заданные в окружении, имеют приоритет. Если BASE_URL не задан, используется https://testboard.avito.com

## Запуск

```bash
# Весь набор
npm test

# Лабораторная: 10 тестов трижды, всего 30 запусков
npm test -- tests/create tests/favorites --repeat-each=3

# Один лабораторный сценарий: замените C1 на нужный ID из таблицы
npm test -- tests/create tests/favorites -g "C1:"

# Три повторения практики
npm test -- tests/practice --repeat-each=3

# Каждый сценарий практики отдельно
npm test -- tests/practice -g "пустая форма показывает ошибки email и пароля"
npm test -- tests/practice -g "вход через API показывает email учебного аккаунта в профиле"
npm test -- tests/practice -g "регистрация создаёт профиль с введёнными данными"

# Видимый браузер / пошаговая отладка
npm test -- --headed
npm test -- --debug
```

В конфигурации - Chromium, один воркер и 0 ретраев. Флаг `repeat-each` повторяет каждый сценарий независимо от его результата

Для проверки независимости запустите отдельно каждый ID C1–C5 и F1–F5, затем тройной прогон лабораторной и весь проект через npm test

## Устройство кода

| Модуль | Назначение |
| --- | --- |
| [pages/basePage.js](pages/basePage.js) | Хранит page текущего теста и открывает переданный путь |
| [pages/mainPage.js](pages/mainPage.js) | Наследует BasePage; открывает попап входа и профиль через меню |
| [pages/loginPopupPage.js](pages/loginPopupPage.js) | Локаторы внутри попапа, отправка формы и переход к регистрации |
| [pages/registrationPage.js](pages/registrationPage.js) | Заполнение и отправка формы регистрации |
| [pages/profilePage.js](pages/profilePage.js) | Локаторы заголовка, email и имени профиля |
| [helpers/auth.js](helpers/auth.js) | API-вход и запись трёх ключей сессии в localStorage до загрузки приложения, только для origin стенда |
| [helpers/registrationData.js](helpers/registrationData.js) | Данные нового пользователя со случайным UUID в email |
| [fixtures/auth.fixture.js](fixtures/auth.fixture.js) | Сессия authSession и подготовка authedPage; страницу и контекст закрывают встроенные фикстуры Playwright |
| [configs/environment.js](configs/environment.js) | Загрузка .env, адрес стенда и проверка наличия учётных данных |

Модули лабораторной:

| Модуль | Назначение |
| --- | --- |
| [pages/createAdvertisementPage.js](pages/createAdvertisementPage.js) | Форма публикации, поля, сообщения ошибок и загрузка фото |
| [pages/myAdvertisementsPage.js](pages/myAdvertisementsPage.js) | Поиск своего объявления по ID |
| [pages/advertisementPage.js](pages/advertisementPage.js) | Поля и фото страницы объявления |
| [pages/favoritesPage.js](pages/favoritesPage.js) | Поиск и карточки избранного |
| [pages/loginPage.js](pages/loginPage.js) | Заголовок страницы входа после гостевого редиректа |
| [components/advertisementCard.js](components/advertisementCard.js) | Поиск карточки по ID, ссылка, название и сердечко в каталоге и избранном |
| [helpers/advertisements.js](helpers/advertisements.js) | API-создание, получение и удаление объявления |
| [helpers/advertisementData.js](helpers/advertisementData.js) | Случайное название, данные объявления и путь к assets/test-photo.png |
| [fixtures/advertisements.fixture.js](fixtures/advertisements.fixture.js) | Подготовка объявлений, учёт запросов создания и очистка по ID |
| [fixtures/favorites.fixture.js](fixtures/favorites.fixture.js) | Подготовка гостевого избранного для F3–F5 через каталог |

Page Object содержит локаторы и действия; проверки результата - в тестах. Вместо фиксированных пауз - ожидания Playwright / expect

## Отчёт и диагностика

```bash
npm run report
```

Открывает HTML отчёт последнего запуска. При падении в `test-results` сохраняются скрин и трейс, доступный из HTML-отчёта; отдельно его можно открыть командой ниже, заменив путь:

```bash
npx playwright show-trace path/to/trace.zip
```

Материалы курса: [первая практика](docs/01-first-test.md), [архитектура](docs/02-architecture.md), [лабораторная](docs/03-laboratory.md).
