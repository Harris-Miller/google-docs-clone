import { openTelemetryPlugin } from '@loglayer/plugin-opentelemetry';
import { OpenTelemetryTransport } from '@loglayer/transport-opentelemetry';
import { PinoTransport } from '@loglayer/transport-pino';
import { LogLayer } from 'loglayer';
import { pino } from 'pino';
import { serializeError } from 'serialize-error';

import './telemetry-init.ts';
import { isTelemetryEnabled } from './otel.ts';

const telemetryEnabled = isTelemetryEnabled();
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
  plugins: [openTelemetryPlugin()],
  transport: [new PinoTransport({ logger: pinoLogger }), new OpenTelemetryTransport({ enabled: telemetryEnabled })],
});
