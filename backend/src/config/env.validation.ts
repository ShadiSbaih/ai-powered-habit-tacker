export function validateEnvironment(
  values: Record<string, unknown>,
): Record<string, unknown> {
  const mongoUri = String(values.MONGO_URI ?? '').trim();
  const jwtSecret = String(values.JWT_SECRET ?? '').trim();
  const port = Number(values.PORT ?? 8000);

  if (!mongoUri) throw new Error('MONGO_URI is required');
  if (!jwtSecret) throw new Error('JWT_SECRET is required');
  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error('PORT must be an integer between 1 and 65535');
  }

  return {
    ...values,
    MONGO_URI: mongoUri,
    JWT_SECRET: jwtSecret,
    PORT: port,
    JWT_EXPIRES_IN: values.JWT_EXPIRES_IN ?? '30d',
    GEMINI_MODEL: values.GEMINI_MODEL ?? 'gemini-2.5-flash',
  };
}
