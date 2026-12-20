import { config } from '../config';

// The secret comes from JWT_SECRET in Nest/.env; it is read on each access.
export const jwtConstants = {
  get secret() {
    return config.jwtSecret;
  },
};
