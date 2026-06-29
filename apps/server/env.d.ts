/* eslint-disable import-x/unambiguous */
declare namespace NodeJS {
  interface ProcessEnv {
    AUTOMERGE_DATA_DIR?: string;
    CORS_ORIGIN?: string;
    DATABASE_URL?: string;
    PORT?: string;
  }
}
