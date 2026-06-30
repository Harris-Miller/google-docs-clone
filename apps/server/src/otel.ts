import { OTLPLogExporter } from '@opentelemetry/exporter-logs-otlp-http';
import { OTLPMetricExporter } from '@opentelemetry/exporter-metrics-otlp-http';
import { OTLPTraceExporter } from '@opentelemetry/exporter-trace-otlp-http';
import { BatchLogRecordProcessor } from '@opentelemetry/sdk-logs';
import { PeriodicExportingMetricReader } from '@opentelemetry/sdk-metrics';
import { NodeSDK } from '@opentelemetry/sdk-node';

let sdk: NodeSDK | undefined;

export const isTelemetryEnabled = (): boolean => process.env.OTEL_EXPORTER_OTLP_ENDPOINT != null;

export const startTelemetry = (): void => {
  if (!isTelemetryEnabled()) {
    return;
  }

  sdk = new NodeSDK({
    logRecordProcessors: [new BatchLogRecordProcessor(new OTLPLogExporter())],
    metricReader: new PeriodicExportingMetricReader({
      exporter: new OTLPMetricExporter(),
    }),
    traceExporter: new OTLPTraceExporter(),
  });

  sdk.start();
};

export const shutdownTelemetry = async (): Promise<void> => {
  const activeSdk = sdk;
  if (activeSdk == null) {
    return;
  }

  sdk = undefined;
  await activeSdk.shutdown();
};
