import { type APIRequestContext, type APIResponse } from '@playwright/test';
import { BOOKSTORE_PATHS } from '../config/constants';

export interface BookstoreCredentials {
  email: string;
  password: string;
  username?: string;
}

export interface AuthStatus {
  authenticated: boolean;
  cartHasItems: boolean;
}

/**
 * API layer for the ExpandTesting Bookstore backend (session + CSRF).
 * Uses Playwright's APIRequestContext to authenticate and manage cart state
 * without driving the browser — ideal for hybrid UI/API tests.
 */
export class CartController {
  private readonly baseURL: string;

  constructor(
    private readonly request: APIRequestContext,
    baseURL = 'https://practice.expandtesting.com',
  ) {
    this.baseURL = baseURL.replace(/\/$/, '');
  }

  private url(path: string): string {
    return `${this.baseURL}${path}`;
  }

  /** Extracts CSRF token from a server-rendered form page. */
  private async extractCsrf(pagePath: string): Promise<string> {
    const response = await this.request.get(this.url(pagePath));
    const html = await response.text();
    const match = html.match(/name="_csrf"\s+value="([^"]+)"/);
    if (!match?.[1]) {
      throw new Error(`CSRF token not found on ${pagePath}`);
    }
    return match[1];
  }

  private async expectSuccess(response: APIResponse, action: string): Promise<void> {
    if (!response.ok() && response.status() !== 302) {
      throw new Error(`${action} failed with status ${response.status()}: ${await response.text()}`);
    }
  }

  /**
   * Registers a new bookstore user (creates server session cookies on the request context).
   */
  async register(credentials: BookstoreCredentials): Promise<void> {
    const csrf = await this.extractCsrf(BOOKSTORE_PATHS.signUp);
    const username =
      credentials.username ?? credentials.email.split('@')[0] ?? `user_${Date.now()}`;

    const response = await this.request.post(this.url(BOOKSTORE_PATHS.signUp), {
      form: {
        username,
        email: credentials.email,
        password: credentials.password,
        password2: credentials.password,
        _csrf: csrf,
      },
      maxRedirects: 0,
    });

    await this.expectSuccess(response, 'Bookstore registration');
  }

  /**
   * Signs in via POST /bookstore/user/signin and persists session cookies on the context.
   */
  async signIn(credentials: BookstoreCredentials): Promise<void> {
    const csrf = await this.extractCsrf(BOOKSTORE_PATHS.signIn);

    const response = await this.request.post(this.url(BOOKSTORE_PATHS.signIn), {
      form: {
        email: credentials.email,
        password: credentials.password,
        _csrf: csrf,
      },
      maxRedirects: 0,
    });

    await this.expectSuccess(response, 'Bookstore sign-in');
  }

  /**
   * Adds a book to the cart through the backend route (no UI interaction).
   */
  async addToCart(bookId: string): Promise<void> {
    const response = await this.request.get(this.url(BOOKSTORE_PATHS.addToCart(bookId)), {
      maxRedirects: 0,
    });
    await this.expectSuccess(response, `Add to cart (${bookId})`);
  }

  /**
   * Checks authentication by inspecting the cart page HTML (session-aware).
   */
  async getAuthStatus(): Promise<AuthStatus> {
    const response = await this.request.get(this.url(BOOKSTORE_PATHS.cart));
    const html = await response.text();

    const onSignInPage = html.includes('data-testid="goto-signin"') && /sign in/i.test(html);
    const cartEmpty = /no items in carts/i.test(html);
    const authenticated = response.ok() && !onSignInPage;

    return {
      authenticated,
      cartHasItems: authenticated && !cartEmpty,
    };
  }

  /** Persists cookies/local storage for reuse in a browser context (hybrid tests). */
  async saveStorageState(path: string): Promise<void> {
    await this.request.storageState({ path });
  }
}
