/**
 * Validates environment variables and applies development-safe defaults.
 */
export function validateEnvironment(
  environment: Record<string, unknown>,
): Record<string, unknown> {
  const port = Number(environment.PORT ?? 3000);
  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error("PORT must be an integer between 1 and 65535");
  }

  const nodeEnv = environment.NODE_ENV ?? "development";
  if (!["development", "production", "test"].includes(String(nodeEnv))) {
    throw new Error("NODE_ENV must be development, production, or test");
  }

  return {
    ...environment,
    PORT: port,
    DATABASE_URL: environment.DATABASE_URL ?? "file:./dev.db",
    CORS_ORIGINS: environment.CORS_ORIGINS ?? "http://localhost:3000",
    NODE_ENV: nodeEnv,
  };
}
