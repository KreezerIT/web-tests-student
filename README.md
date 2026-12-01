[ПР-1](https://github.com/KreezerIT/web-tests-student/pull/1) с UI тестом авторизации (практика) - описал TL;DR   
[ПР-2](https://github.com/KreezerIT/web-tests-student/pull/2) с архитектурой UI тестов

---

# UI тесты TestBoard

Практика по архитектуре UI-тестов на JS и Playwright Test *(Условие — [docs/02-architecture.md](docs/02-architecture.md))*

## Сценарии

Все три теста находятся в [tests/practice/login.spec.js](tests/practice/login.spec.js) и разделены по Arrange/Act/Assert

| Тест | Подготовка и проверка |
| --- | --- |
| Пустая форма | Гостевая страница; отправка пустой формы показывает `Email обязателен` и `Пароль обязателен` |
| Вход через API | Фикстура authedPage получает сессию через API; тест открывает профиль через меню и сверяет видимый email с настройками аккаунта |
| Регистрация ★ | Гостевая страница; переход из попапа входа, заполнение формы новым пользователем, проверка email и имени в созданном профиле |

У каждого теста свой контекст браузера. API вход только для теста, запросившего authedPage. Гостевые сценарии запускаются без учётных данных

Регистрация создаёт пользователя с новым email при каждом запуске. Созданные аккаунты остаются в памяти *(нет прав на удаление, согласовали на практике)*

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

# Три повторения каждого теста
npm test -- tests/practice --repeat-each=3

# Каждый сценарий отдельно
npm test -- tests/practice -g "пустая форма показывает ошибки email и пароля"
npm test -- tests/practice -g "вход через API показывает email учебного аккаунта в профиле"
npm test -- tests/practice -g "регистрация создаёт профиль с введёнными данными"

# Видимый браузер / пошаговая отладка
npm test -- --headed
npm test -- --debug
```

В конфигурации - Chromium, один воркер и 0 ретраев. Флаг `repeat-each` повторяет каждый сценарий независимо от его результата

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
| [fixtures/auth.fixture.js](fixtures/auth.fixture.js) | Подготовка authedPage; закрытие страницы и контекста выполняют встроенные фикстуры Playwright |
| [configs/environment.js](configs/environment.js) | Загрузка .env, адрес стенда и проверка наличия учётных данных |

Page Object содержит локаторы и действия; проверки результата - в тестах. Вместо фиксированных пауз - ожидания Playwright / expect

## Отчёт и диагностика

```bash
npm run report
```

Открывает HTML отчёт последнего запуска. При падении в `test-results` сохраняются скрин и трейс, доступный из HTML-отчёта; отдельно его можно открыть командой ниже, заменив путь:

```bash
npx playwright show-trace path/to/trace.zip
```

Материалы курса: [первая практика](docs/01-first-test.md), [архитектура](docs/02-architecture.md), [следующая лабораторная](docs/03-laboratory.md).
