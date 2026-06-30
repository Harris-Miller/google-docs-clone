/* eslint-disable import-x/unambiguous */
declare namespace NodeJS {
  interface ProcessEnv {
    CORS_ORIGIN?: string;
    DATABASE_URL?: string;
    OTEL_EXPORTER_OTLP_ENDPOINT?: string;
    OTEL_EXPORTER_OTLP_PROTOCOL?: string;
    OTEL_RESOURCE_ATTRIBUTES?: string;
    OTEL_SERVICE_NAME?: string;
    PORT?: string;
    REDIS_URL?: string;
  }
}
