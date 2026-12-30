# Аудит локаторів і DOM Tasteorama

Модуль 3 · Ручна перевірка в Chrome DevTools · Windows

Застосунок працював на `http://localhost:5173`, API — на `http://localhost:4040`. Кількість збігів у таблицях стосується зазначеного стану сторінки. У Console вираз `$$('селектор').length` повертає кількість знайдених елементів.

## Крок 2. Пріоритет атрибутів: форма входу

На `/auth/login` команда `$$('input')` повернула два поля. У жодного з трьох перевірених елементів немає `data-testid`.

| Елемент | Доступні атрибути | Пріоритет (1–5) | Обраний локатор | Збіги | Обґрунтування |
| --- | --- | --- | --- | ---: | --- |
| Email | `id="email"`, `name="email"`, `type="email"`, `placeholder="email@gmail.com"`, `value`, `class` | 2 — id | `#email` | 1 | За відсутності data-testid унікальний id прямо вказує на поле й не залежить від підказки. |
| Пароль | `id="password"`, `name="password"`, `type="password"`, `placeholder`, `value`, `class` | 2 — id | `#password` | 1 | За відсутності data-testid унікальний id дозволяє знайти поле навіть після зміни типу під час показу пароля. |
| Login | `type="submit"`, `class` | 4 — атрибут type | `button[type="submit"]` | 1 | Кнопка не має data-testid, id чи aria-label, а type однозначно визначає кнопку надсилання на цій сторінці. |

Додаткова перевірка за типом дала по одному збігу для `input[type="email"]` та `input[type="password"]`. На сторінці реєстрації той самий селектор пароля знаходить два поля.

## Крок 3. DOM-дерево карток рецептів: три питання і комбінатор

На головній сторінці знайдено 12 елементів `article` і 24 кнопки всередині них. У першій картці **Tunisian Orange Cake** команда `$('article').children` показала двох прямих дітей — `img` і `div`.

1. **Скільки однакових кнопок?** На сторінці 12 кнопок збереження. У першій картці є одна така кнопка, а поруч із нею розміщена кнопка Learn more.
2. **Який предок дозволяє вибрати конкретний рецепт?** Найближчий контейнер, що об’єднує назву й кнопку, — `article`. Сам тег повторюється 12 разів, тому спочатку потрібно знайти картку за назвою рецепта, а потім шукати кнопку всередині неї. Перевірка `$('article').querySelectorAll('button[data-testid="Save recipe button"]').length` дала 1 для першої картки.
3. **Чи є кнопка прямою дитиною?** Ні. У першій картці шлях до кнопки проходить через два контейнери — `article > div > div > button`. Заголовок теж вкладений у два контейнери.

| Пара | Комбінатор | Перевірка в Console | Збіги |
| --- | --- | --- | ---: |
| Картка → назва | `>` | `document.querySelectorAll('article > p[data-testid="Recipe title"]').length` | 0 |
| Картка → назва | Пробіл | `document.querySelectorAll('article p[data-testid="Recipe title"]').length` | 12 |
| Картка → збереження | `>` | `document.querySelectorAll('article > button[data-testid="Save recipe button"]').length` | 0 |
| Картка → збереження | Пробіл | `document.querySelectorAll('article button[data-testid="Save recipe button"]').length` | 12 |

Для обох пар підходить пробіл. Атрибут `data-testid` описує призначення кнопки, а `data-action="un-selected"` відображає її поточний стан.

## Крок 4. DevTools-діагностика: сценарій «неправильний пароль»

На `/auth/login` введено `goit@gmail.com` і свідомо неправильний пароль. Після натискання Login у правому верхньому куті з’явилося сповіщення **UnauthorizedError**.

| Перевірка | Фактичний результат |
| --- | --- |
| Network → Fetch/XHR | `POST http://localhost:4040/api/auth/login` |
| Статус і час зафіксованого запиту | `401 Unauthorized`, 294 мс |
| Console, червоний запис | `POST http://localhost:4040/api/auth/login 401 (Unauthorized)` у `operations.js:10` |
| Console, жовтий запис | Браузер вказав на відсутність autocomplete у поля пароля й запропонував `current-password`. Запис був видимий ще до спроби входу. |
| Розмітка сповіщення | `$('[role="alert"]')?.outerHTML` показала `div` з `role="alert"` і текстом `UnauthorizedError`. |
| Поки сповіщення видно | `$$('[role="alert"]').length` → 1 |
| Після зникнення | `$$('[role="alert"]').length` → 0 |

Сервер відхилив спробу входу, як і очікувалося. Селектор за роллю однозначно знаходить сповіщення, доки воно присутнє в DOM. Перевірку потрібно виконувати одразу після відповіді сервера.

## Крок 5. CSS-селектори реєстрації: атрибути, комбінатори, псевдокласи

### Реєстрація — `/auth/register`

| Перевірка | Команда в Console | Збіги |
| --- | --- | ---: |
| Обидва поля пароля | `$$('input[type="password"]').length` | 2 |
| Основний пароль | `$$('input#password').length` | 1 |
| Підтвердження | `$$('input#repeatPassword').length` | 1 |
| Чекбокс згоди | `$$('input[type="checkbox"]').length` | 1 |
| Пряма дитина label | `$$('label > input[type="checkbox"]').length` | 1 |
| Наступний елемент після чекбокса | `$$('input[type="checkbox"] + span').length` | 1 |
| До кліку | `$$('input[type="checkbox"]:checked').length` | 0 |
| Після кліку | `$$('input[type="checkbox"]:checked').length` | 1 |

Усередині `label[for="terms"]` розташовані `input#terms` та одразу за ним `span` з іконкою. Комбінатор `>` перевіряє пряме вкладення, а `+` знаходить найближчий наступний елемент на тому самому рівні. Псевдоклас `:checked` відображає зміну стану після кліку.

### Головна сторінка — перша сторінка пагінації

| Команда в Console | Панель Filters закрита | Панель Filters відкрита, фільтри не вибрано |
| --- | ---: | ---: |
| `$$('button:disabled').length` | 1 | 2 |
| `$$('button[aria-label="previous page"]:disabled').length` | 1 | 1 |

До відкриття Filters серед 35 кнопок була неактивною лише стрілка попередньої сторінки. Після відкриття панелі команда `$$('button:disabled').map(el => el.outerHTML)` показала також Reset filters. Ознака `aria-label` дозволила відрізнити стрілку від кнопки скидання в обох станах.

## Додаткова перевірка на сторінці рецепта

На сторінці `/recipes/272` відкрито **Lamb and Lemon Souvlaki**. Запит `$$('[data-testid]')` дав порожню вибірку. Для пошуку заголовків використано семантичні теги.

| Пара | Пряма дитина | Збіги | Нащадок будь-якої глибини | Збіги |
| --- | --- | ---: | --- | ---: |
| Контейнер → назва | `document.querySelectorAll('main > h1').length` | 0 | `document.querySelectorAll('main h1').length` | 1 |
| Контейнер → підзаголовки | `document.querySelectorAll('main > h3').length` | 0 | `document.querySelectorAll('main h3').length` | 4 |

Команда `$('h1').parentElement.tagName` повернула `DIV`. Тому `main > h1` пропускає назву, а `main h1` знаходить її один раз. Селектор `main h3` охоплює чотири розділи — General information, About recipe, Ingredients і Preparation steps. Для вибору одного розділу варто додатково вказати його текст.

## Підсумкова таблиця

| Елемент | Сторінка | Обраний CSS-селектор | Чому саме він |
| --- | --- | --- | --- |
| Email | `/auth/login` | `#email` | Унікальний id поля. |
| Пароль для входу | `/auth/login` | `#password` | Один збіг за id. |
| Login | `/auth/login` | `button[type="submit"]` | Єдина кнопка надсилання. |
| Назви рецептів | `/` | `article p[data-testid="Recipe title"]` | Знаходить усі 12 вкладених назв. |
| Збереження рецепта | `/` | `article button[data-testid="Save recipe button"]` | Для однієї кнопки слід обмежити пошук потрібною карткою. |
| Помилка входу | `/auth/login` | `[role="alert"]` | Один збіг під час показу повідомлення. |
| Новий пароль | `/auth/register` | `input#password` | Відрізняє основне поле від підтвердження. |
| Підтвердження пароля | `/auth/register` | `input#repeatPassword` | Унікальний id другого поля. |
| Згода з умовами | `/auth/register` | `label > input[type="checkbox"]` | Перевіряє пряме вкладення в label. |
| Візуальний індикатор згоди | `/auth/register` | `input[type="checkbox"] + span` | Знаходить span одразу після поля. |
| Вибраний чекбокс | `/auth/register` | `input[type="checkbox"]:checked` | Збіг з’являється після кліку. |
| Неактивна стрілка назад | `/` | `button[aria-label="previous page"]:disabled` | Один збіг незалежно від стану панелі Filters. |
| Назва рецепта | `/recipes/272` | `main h1` | Враховує проміжний div. |
| Підзаголовки рецепта | `/recipes/272` | `main h3` | Знаходить усі чотири заголовки розділів. |
