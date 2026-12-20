import * as dotenv from 'dotenv';

// Loads Nest/.env (npm scripts and Jest run with Nest/ as the working directory).
// Import this module before anything that reads the values below.
dotenv.config();

function requireEnv(name: string): string {
  const value = process.env[name];
  if (!value) {
    throw new Error(
      `Missing environment variable ${name}. Copy Nest/.env.example to Nest/.env and fill it in.`,
    );
  }
  return value;
}

// Getters, so a missing value fails only when it is actually used
// (unit tests that mock everything don't need a .env file).
export const config = {
  get mongoUri() {
    return process.env.MONGO_URI ?? 'mongodb://localhost/nest';
  },
  get jwtSecret() {
    return requireEnv('JWT_SECRET');
  },
  get emailUser() {
    return requireEnv('EMAIL_USER');
  },
  get emailPass() {
    return requireEnv('EMAIL_PASS');
  },
};
