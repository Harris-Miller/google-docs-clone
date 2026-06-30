import { OTLPMetricExporter } from '@opentelemetry/exporter-metrics-otlp-http';
import { OTLPTraceExporter } from '@opentelemetry/exporter-trace-otlp-http';
import { PeriodicExportingMetricReader } from '@opentelemetry/sdk-metrics';
import { NodeSDK } from '@opentelemetry/sdk-node';

let sdk: NodeSDK | undefined;

export const isTelemetryEnabled = (): boolean => process.env.OTEL_EXPORTER_OTLP_ENDPOINT != null;

export const startTelemetry = (): void => {
  if (!isTelemetryEnabled()) {
    return;
  }

  sdk = new NodeSDK({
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
