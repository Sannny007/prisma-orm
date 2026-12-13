import 'dotenv/config';

export interface EnvConfig {
  databaseUrl: string;
  port: number;
}

export function loadEnvConfig(): EnvConfig {
  const databaseUrl = process.env['DATABASE_URL'];
  if (!databaseUrl) {
    throw new Error('DATABASE_URL is required');
  }

  const rawPort = Number(process.env['PORT'] ?? '4600');
  const port = Number.isInteger(rawPort) && rawPort > 0 ? rawPort : 4600;

  return {
    databaseUrl,
    port,
  };
}
