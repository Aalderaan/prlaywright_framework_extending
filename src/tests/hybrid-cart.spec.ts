import { test, expect } from '@playwright/test';
import * as fs from 'fs';
import * as path from 'path';
import { CartController } from '../api/CartController';
import { BOOK_IDS, BOOK_TITLES } from '../config/constants';
import { BooksPage } from '../pages/BooksPage';

const AUTH_STATE_DIR = path.join(process.cwd(), 'playwright', '.auth');
const AUTH_STATE_FILE = path.join(AUTH_STATE_DIR, 'bookstore-user.json');

test.describe('Bookstore Hybrid — API cart setup + UI verification', () => {
  test('should show API-added item in the shopping cart UI', async ({ browser, request }) => {
    const uniqueId = Date.now();
    const email = process.env.BOOKSTORE_EMAIL ?? `pw.user.${uniqueId}@expandtesting.com`;
    const password = process.env.BOOKSTORE_PASSWORD ?? `PwTest!${uniqueId}`;

    const cartApi = new CartController(request);

    // API layer: register a disposable user (or sign in via .env), then seed the cart
    if (process.env.BOOKSTORE_EMAIL && process.env.BOOKSTORE_PASSWORD) {
      await cartApi.signIn({ email, password });
    } else {
      await cartApi.register({ email, password });
      await cartApi.signIn({ email, password });
    }

    const authBefore = await cartApi.getAuthStatus();
    expect(authBefore.authenticated).toBe(true);

    await cartApi.addToCart(BOOK_IDS.javascriptForWebDevelopers);

    const authAfter = await cartApi.getAuthStatus();
    expect(authAfter.authenticated).toBe(true);
    expect(authAfter.cartHasItems).toBe(true);

    fs.mkdirSync(AUTH_STATE_DIR, { recursive: true });
    await cartApi.saveStorageState(AUTH_STATE_FILE);

    // UI layer: load persisted session and assert cart contents
    const context = await browser.newContext({ storageState: AUTH_STATE_FILE });
    const page = await context.newPage();
    const booksPage = new BooksPage(page);

    await booksPage.openCart();
    await booksPage.expectBookInCart(BOOK_TITLES.javascriptForWebDevelopers);

    await context.close();
  });
});
