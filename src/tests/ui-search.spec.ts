import { test, expect } from '@playwright/test';
import { BOOK_IDS, BOOK_TITLES } from '../config/constants';
import { BooksPage } from '../pages/BooksPage';

test.describe('Bookstore UI — Search', () => {
  test('should find a book via search bar and display the correct title', async ({ page }) => {
    const booksPage = new BooksPage(page);

    await booksPage.open();
    await booksPage.search('JavaScript');

    await booksPage.expectBookTitleVisible(BOOK_TITLES.javascriptForWebDevelopers);
    await expect(booksPage.bookTitle(BOOK_IDS.javascriptForWebDevelopers)).toHaveText(
      BOOK_TITLES.javascriptForWebDevelopers,
    );
  });
});
