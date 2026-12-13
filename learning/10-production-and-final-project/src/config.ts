import 'dotenv/config';

export interface AppConfig {
  databaseUrl: string;
  port: number;
  nodeEnv: string;
}

export function getAppConfig(): AppConfig {
  const databaseUrl = process.env['DATABASE_URL'];
  if (!databaseUrl) {
    throw new Error('DATABASE_URL environment variable is missing');
  }

  const parsedPort = Number(process.env['PORT'] ?? '4600');
  const port = Number.isInteger(parsedPort) && parsedPort > 0 ? parsedPort : 4600;
  const nodeEnv = process.env['NODE_ENV'] ?? 'development';

  return {
    databaseUrl,
    port,
    nodeEnv,
  };
}
