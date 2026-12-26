import { test, expect } from '@playwright/test';

// Кожен тест отримує власний масив і може запускатися окремо.
function createTestEmails() {
  return ['user@example.com', '', 'userexample.com', 'user@', 'qa@example.org'];
}

test('тестові дані для перевірки логіну', async () => {
  const testEmails = createTestEmails();

  // Лічильник оголошено через let, бо він зростає після кожної успішної перевірки.
  let checksPassed = 0;

  expect(testEmails).toHaveLength(5);
  checksPassed++;

  console.log('До push:', testEmails);

  testEmails.push('another@example.com');

  console.log('Після push:', testEmails);

  expect(testEmails).toHaveLength(6);
  expect(testEmails[5]).toBe('another@example.com');

  checksPassed++;

  console.log('Успішних перевірок масиву:', checksPassed);
});

test('перевірка кількості знайдених рецептів', async () => {
  const recipesFoundText = '12';
  const recipesFound = Number(recipesFoundText);

  expect(Number.isInteger(recipesFound)).toBe(true);
  expect(recipesFound).toBeGreaterThanOrEqual(0);

  if (recipesFound === 0) {
    console.log('Рецептів не знайдено');
  } else if (recipesFound === 12) {
    console.log('Знайдено очікувану кількість рецептів:', recipesFound);
  } else {
    console.log('Знайдено іншу кількість рецептів:', recipesFound);
  }

  const recipeAuthor = null;
  const author = recipeAuthor || 'Автор невідомий';

  console.log(author);

  expect(author).toBe('Автор невідомий');
});

test('перебір email через continue і break', async () => {
  const testEmails = createTestEmails();

  testEmails.push('another@example.com', 'after@example.com');

  // Використовуємо let, бо на кожній перевірці значення лічильника змінюється.
  let checksPassed = 0;

  for (const email of testEmails) {
    if (email === '') {
      console.log('Пропускаємо порожній email');
      continue;
    }

    checksPassed++;

    console.log(checksPassed, email);

    if (email === 'another@example.com') {
      console.log('Знайдено потрібний email, завершуємо перебір');
      break;
    }
  }

  console.log('checksPassed:', checksPassed);

  expect(checksPassed).toBe(5);

  // Додатковий сценарій для адрес без @ або без домену.
  let invalidEmail = '';

  for (const email of testEmails) {
    if (email === '') continue;

    if (!email.includes('@') || email.endsWith('@')) {
      invalidEmail = email;
      console.log('Перший некоректний email:', email);
      break;
    }
  }

  expect(invalidEmail).toBe('userexample.com');
});

test('зменшення часу приготування через цикли', async () => {
  let cookingTime = 90;

  console.log('while:', cookingTime);

  while (cookingTime >= 30) {
    cookingTime -= 10;
    console.log('while:', cookingTime);
  }

  expect(cookingTime).toBe(20);

  // Якщо почати з часу менше 30 хв, while не виконається, а do...while виконається один раз.
  cookingTime = 90;

  console.log('do...while:', cookingTime);

  do {
    cookingTime -= 10;
    console.log('do...while:', cookingTime);
  } while (cookingTime >= 30);

  expect(cookingTime).toBe(20);
});