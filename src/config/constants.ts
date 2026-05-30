/** ExpandTesting E-commerce Bookstore — stable product used across UI and hybrid tests. */
export const BOOK_IDS = {
  javascriptForWebDevelopers: '674108466cb6226060a20d44',
} as const;

export const BOOK_TITLES = {
  javascriptForWebDevelopers: 'JavaScript for Web Developers',
} as const;

export const BOOKSTORE_PATHS = {
  home: '/bookstore',
  cart: '/bookstore/cart',
  signIn: '/bookstore/user/signin',
  signUp: '/bookstore/user/signup',
  addToCart: (bookId: string) => `/bookstore/add-to-cart/${bookId}`,
} as const;
