export const enableMocking = process.env.NEXT_PUBLIC_ENABLE_MOCK === '1';

const DEFAULT_GRAPHQL_URI = 'http://localhost:8000/index.php?graphql';

/** Public GraphQL URL (browser + NEXT_PUBLIC_* baked at build). */
export const WPGRAPHQL_URL =
  process.env.NEXT_PUBLIC_CLIENT_URI || DEFAULT_GRAPHQL_URI;

/**
 * Server-side GraphQL URL. Prefer internal Docker hostname so Next can reach
 * WordPress without going through public DNS/TLS.
 * Example prod: http://wordpress/index.php?graphql
 */
export const WPGRAPHQL_SERVER_URL =
  process.env.GRAPHQL_SERVER_URI || WPGRAPHQL_URL;
