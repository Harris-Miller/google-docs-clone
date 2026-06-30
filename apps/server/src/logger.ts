import { OpenTelemetryTransport } from '@loglayer/transport-opentelemetry';
import { PinoTransport } from '@loglayer/transport-pino';
import { LogLayer } from 'loglayer';
import { pino } from 'pino';
import { serializeError } from 'serialize-error';

import './telemetry-init.ts';

const isProd = process.env.NODE_ENV === 'production';

const level = process.env.LOG_LEVEL ?? (isProd ? 'info' : 'debug');

const pinoLogger = pino({
  level,
  transport: { target: 'pino-pretty' },
});

export const logger = new LogLayer({
  contextFieldName: 'context',
  errorSerializer: serializeError,
  metadataFieldName: 'metadata',
  transport: [new PinoTransport({ logger: pinoLogger }), new OpenTelemetryTransport({ enabled: isProd })],
});
