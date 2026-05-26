export const CACHE_KEYS = {
  PRODUCTS_ALL: "products:all",
  PRODUCT_BY_ID: (id) => `product:${id}`,
  CATEGORIES_ALL: "categories:all",

  PRODUCTS_PREFIX: "products:",
  PRODUCT_PREFIX: "product:",
};

export const CACHE_TTL = {
  PRODUCTS_ALL: 60 * 60,      // 1 hour
  PRODUCT_BY_ID: 30 * 60,     // 30 min
  CATEGORIES_ALL: 60 * 60,
};