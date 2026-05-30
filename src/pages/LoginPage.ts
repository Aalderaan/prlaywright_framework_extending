import { type Locator, type Page, expect } from '@playwright/test';
import { BOOKSTORE_PATHS } from '../config/constants';

/**
 * Page Object for the ExpandTesting Bookstore sign-in flow.
 * Uses form-based session authentication (email + password + CSRF).
 */
export class LoginPage {
  readonly page: Page;
  readonly emailInput: Locator;
  readonly passwordInput: Locator;
  readonly signInButton: Locator;
  readonly signUpLink: Locator;

  constructor(page: Page) {
    this.page = page;
    this.emailInput = page.locator('#email');
    this.passwordInput = page.locator('#password');
    this.signInButton = page.getByRole('button', { name: /sign in/i });
    this.signUpLink = page.getByRole('link', { name: /sign up/i });
  }

  /** Opens the bookstore sign-in page. */
  async open(): Promise<void> {
    await this.page.goto(BOOKSTORE_PATHS.signIn);
    await expect(this.emailInput).toBeVisible();
  }

  /** Submits credentials and waits for navigation away from the sign-in form. */
  async signIn(email: string, password: string): Promise<void> {
    await this.emailInput.fill(email);
    await this.passwordInput.fill(password);
    await this.signInButton.click();
    await expect(this.page).not.toHaveURL(/\/bookstore\/user\/signin$/);
  }

  /** Asserts the user is redirected to the bookstore catalog after login. */
  async expectSignedIn(): Promise<void> {
    await expect(this.page).toHaveURL(/\/bookstore/);
    await expect(this.page.getByTestId('goto-signin')).toBeHidden();
  }
}
