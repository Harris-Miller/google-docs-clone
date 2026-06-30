/* eslint-disable import-x/unambiguous */
declare namespace NodeJS {
  interface ProcessEnv {
    CORS_ORIGIN?: string;
    DATABASE_URL?: string;
    PORT?: string;
  }
}
