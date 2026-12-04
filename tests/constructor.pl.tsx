import { test, expect } from '@playwright/test';

const BUN_NAME = 'Краторная булка N-200i';
const MAIN_NAME = 'Говяжий метеорит (отбивная)';
const SAUCE_NAME = 'Соус фирменный Space Sauce';

test.describe('Burger constructor page', () => {
  test.beforeEach(async ({ page }) => {
    await page.routeFromHAR('tests/mocks/ingredients.har', {
      url: '**/api/ingredients',
      update: false,
    });
    await page.routeFromHAR('tests/mocks/user-unauthorized.har', {
      url: '**/api/auth/user',
      update: false,
    });
    await page.goto('/');
  });

  test('should add bun to constructor', async ({ page }) => {
    const bunCard = page.locator('li', { hasText: BUN_NAME });

    await expect(page.getByText('Соберите бургер')).toBeVisible();
    await bunCard.getByRole('button', { name: 'Добавить' }).click();
    await expect(page.getByText(`${BUN_NAME} (верх)`)).toBeVisible();
    await expect(page.getByText(`${BUN_NAME} (низ)`)).toBeVisible();
  });
  test('should add main to constructor', async ({ page }) => {
    const mainCard = page.locator('li', { hasText: MAIN_NAME });
    const constructorSection = page.getByTestId('burger-constructor');

    await mainCard.getByRole('button', { name: 'Добавить' }).click();
    await expect(constructorSection.getByText(MAIN_NAME)).toBeVisible();
  });
  test('should open ingredient details modal', async ({ page }) => {
    const modal = page.locator('#modals');

    await page.getByText(SAUCE_NAME).click();
    await expect(modal.getByText('Детали ингредиента')).toBeVisible();
    await expect(modal.getByText(SAUCE_NAME)).toBeVisible();
  });
  test('should close modal on close button click', async ({ page }) => {
    const modal = page.locator('#modals');

    await page.getByText(BUN_NAME).click();
    await expect(modal.getByText('Детали ингредиента')).toBeVisible();
    await modal.locator('button').click();
    await expect(modal.getByText('Детали ингредиента')).not.toBeVisible();
  });
  test('should close modal on overlay click', async ({ page }) => {
    const modal = page.locator('#modals');

    await page.getByText(BUN_NAME).click();
    await expect(modal.getByText('Детали ингредиента')).toBeVisible();
    await page.getByTestId('modal-overlay').click({ position: { x: 10, y: 10 } });
    await expect(modal.locator('> *')).toHaveCount(0);
  });
});

test.describe('Order creation by authorized user', () => {
  test.beforeEach(async ({ page, context }) => {
    await context.addCookies([
      {
        name: 'accessToken',
        value: 'Bearer mock-token',
        domain: 'localhost',
        path: '/',
      },
    ]);
    await page.addInitScript(() => {
      window.localStorage.setItem('refreshToken', 'mock-refresh-token');
    });
    await page.routeFromHAR('tests/mocks/ingredients.har', {
      url: '**/api/ingredients',
      update: false,
    });
    await page.routeFromHAR('tests/mocks/user.har', {
      url: '**/api/auth/user',
      update: false,
    });
    await page.routeFromHAR('tests/mocks/orders.har', {
      url: '**/api/orders',
      update: false,
    });
    await page.goto('/');
  });

  test('should create an order successfully', async ({ page }) => {
    const modal = page.locator('#modals');
    const constructorSection = page.getByTestId('burger-constructor');

    await page
      .locator('li', { hasText: BUN_NAME })
      .getByRole('button', { name: 'Добавить' })
      .click();
    await page
      .locator('li', { hasText: MAIN_NAME })
      .getByRole('button', { name: 'Добавить' })
      .click();
    await page.getByRole('button', { name: 'Оформить заказ' }).click();

    await expect(
      modal.getByRole('heading', { name: '77777', exact: true })
    ).toBeVisible();

    await expect(constructorSection.getByText('Выберите булки').first()).toBeVisible();
    await expect(constructorSection.getByText('Выберите булки').last()).toBeVisible();
    await expect(constructorSection.getByText('Выберите начинку')).toBeVisible();

    await modal.locator('button').click();
    await expect(modal.locator('> *')).toHaveCount(0);
  });
});
