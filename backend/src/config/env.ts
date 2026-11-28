import 'dotenv/config';

function required(name: string, fallback?: string): string {
  const value = process.env[name] ?? fallback;
  if (value === undefined) {
    throw new Error(`Variable d'environnement manquante : ${name}`);
  }
  return value;
}

export const env = {
  port: Number(process.env.PORT ?? 4000),
  nodeEnv: process.env.NODE_ENV ?? 'development',
  mongodbUri: required('MONGODB_URI', 'mongodb://localhost:27017/diylink'),
  jwtSecret: required('JWT_SECRET', 'dev-secret-change-me'),
  jwtExpiresIn: process.env.JWT_EXPIRES_IN ?? '7d',
  cookieName: process.env.COOKIE_NAME ?? 'diylink_token',
  clientOrigin: process.env.CLIENT_ORIGIN ?? 'http://localhost:3000',
  seedAdminEmail: process.env.SEED_ADMIN_EMAIL ?? 'admin@diylink.tn',
  seedAdminPassword: process.env.SEED_ADMIN_PASSWORD ?? 'change-me-admin',
};

export const isProd = env.nodeEnv === 'production';
