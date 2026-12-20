// Runs before every e2e test file, before AppModule is imported.
// Points the app at a separate database so e2e tests never touch the real
// "nest" data. dotenv does not override variables that are already set,
// so this wins over MONGO_URI in Nest/.env.
process.env.MONGO_URI =
  process.env.MONGO_URI_E2E ?? 'mongodb://localhost/nest_e2e';
