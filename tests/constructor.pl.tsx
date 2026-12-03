import { test, expect } from '@playwright/test';

const BUN_NAME = 'Краторная булка N-200i';
const MAIN_NAME = 'Говяжий метеорит (отбивная)';

test.describe('Страница конструктора бургера', () => {
    test.beforeEach(async ({ page }) => {
        await page.routeFromHAR('tests/mocks/ingredients.har', {
            url: '**/api/ingredients',
            update: false,
        });
        await page.goto('/');
    });
    test('добавление булки из списка в конструктор', async ({ page }) => {
        await expect(page.getByText('Соберите бургер')).toBeVisible();
        
        const bunCard = page.locator('li', { hasText: BUN_NAME });
        await bunCard.getByRole('button', { name: 'Добавить' }).click();

        await expect(page.getByText(`${BUN_NAME} (верх)`)).toBeVisible();
        await expect(page.getByText(`${BUN_NAME} (низ)`)).toBeVisible();
    });
    test('добавление начинки из списка в конструктор', async ({ page }) => {
        const mainCard = page.locator('li', { hasText: MAIN_NAME });
        await mainCard.getByRole('button', { name: 'Добавить' }).click();

        const constructorSection = page.locator('section').nth(1);

        await expect(constructorSection.getByText(MAIN_NAME)).toBeVisible();
    });
    test('открытие модального окна ингредиента', async ({ page }) => {
        await page.getByText(BUN_NAME).click();

        const modal = page.locator('#modals');

        await expect(modal.getByText('Детали ингредиента')).toBeVisible();
        await expect(modal.getByText(BUN_NAME)).toBeVisible();
    });
    test('закрытие модального окна по клику на крестик', async ({ page }) => {
        await page.getByText(BUN_NAME).click();
        const modal = page.locator('#modals');
        await expect(modal.getByText('Детали ингредиента')).toBeVisible();

        await modal.locator('button').click();

        await expect(modal.getByText('Детали ингредиента')).not.toBeVisible();
    });
    test('закрытие модального окна по клику на оверлей', async ({ page }) => {
        await page.getByText(BUN_NAME).click();
        const modal = page.locator('#modals');
        await expect(modal.getByText('Детали ингредиента')).toBeVisible();

        await page.mouse.click(10, 10);

        await expect(modal.getByText('Детали ингредиента')).not.toBeVisible();
    });

    test('создание заказа авторизованным пользователем', async ({ page, context }) => {
        await page.route('**/api/auth/user', async (route) => {
        await route.fulfill({
            status: 200,
            contentType: 'application/json',
            body: JSON.stringify({
            success: true,
            user: {
                email: 'test@yandex.ru',
                name: 'Тестовый Пользователь',
            },
            }),
        });
        });

        await page.route('**/api/orders', async (route) => {
        await route.fulfill({
            status: 200,
            contentType: 'application/json',
            body: JSON.stringify({
            success: true,
            name: 'Краторный метеоритный бургер',
            order: {
                number: 77777,
            },
            }),
        });
        });

        await context.addCookies([
        {
            name: 'accessToken',
            value: 'Bearer mock-access-token',
            domain: 'localhost',
            path: '/',
        },
        ]);
        await page.evaluate(() => {
        localStorage.setItem('refreshToken', 'mock-refresh-token');
        });

        await page.reload();

        await page.locator('li', { hasText: BUN_NAME }).getByRole('button', { name: 'Добавить' }).click();
        await page.locator('li', { hasText: MAIN_NAME }).getByRole('button', { name: 'Добавить' }).click();

        await page.getByRole('button', { name: 'Оформить заказ' }).click();

        const modal = page.locator('#modals');
        await expect(modal.getByText('77777')).toBeVisible();

        await expect(page.getByText('Выберите булки').first()).toBeVisible();
        await expect(page.getByText('Выберите начинку').last()).toBeVisible();

        await modal.locator('button').click();
        await expect(modal.getByText('77777')).not.toBeVisible();
    });
});

