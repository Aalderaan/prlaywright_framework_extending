import { type Locator, type Page, expect } from '@playwright/test';
import { BOOKSTORE_PATHS } from '../config/constants';

/**
 * Page Object for the ExpandTesting E-commerce Bookstore catalog and cart UI.
 */
export class BooksPage {
  readonly page: Page;
  readonly searchInput: Locator;
  readonly searchButton: Locator;
  readonly cartLink: Locator;
  readonly booksHeading: Locator;

  constructor(page: Page) {
    this.page = page;
    this.searchInput = page.locator('#search-input');
    this.searchButton = page.locator('#search-btn');
    this.cartLink = page.locator('a[href="/bookstore/cart"]');
    this.booksHeading = page.getByRole('heading', { name: /books list/i });
  }

  /** Navigates to the bookstore home/catalog. */
  async open(): Promise<void> {
    await this.page.goto(BOOKSTORE_PATHS.home);
    await expect(this.booksHeading).toBeVisible();
  }

  /**
   * Searches for books via the catalog search bar (GET ?search=).
   */
  async search(query: string): Promise<void> {
    await this.searchInput.fill(query);
    await this.searchButton.click();
    await expect(this.page).toHaveURL(new RegExp(`search=${encodeURIComponent(query)}`, 'i'));
  }

  /** Locator for a book card title by backend book id (data-testid). */
  bookTitle(bookId: string): Locator {
    return this.page.getByTestId(`title-${bookId}`);
  }

  /** Verifies a book title is visible in the current results grid. */
  async expectBookTitleVisible(title: string): Promise<void> {
    await expect(this.page.getByRole('heading', { name: title, level: 5 })).toBeVisible();
  }

  /** Opens the shopping cart page (direct navigation — works after API session injection). */
  async openCart(): Promise<void> {
    await this.page.goto(BOOKSTORE_PATHS.cart);
    await expect(this.page).toHaveURL(/\/bookstore\/cart/);
    await expect(this.page.getByRole('heading', { name: /shopping cart/i })).toBeVisible();
  }

  /**
   * Asserts a book appears in the cart UI (post API setup or UI add-to-cart).
   */
  async expectBookInCart(title: string): Promise<void> {
    await expect(this.page.getByText(title, { exact: false })).toBeVisible();
    await expect(this.page.getByText(/no items in carts/i)).toBeHidden();
  }
}
