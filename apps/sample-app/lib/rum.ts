import { datadogRum, type RumInitConfiguration } from '@datadog/browser-rum';

const applicationId = process.env.NEXT_PUBLIC_DD_RUM_APPLICATION_ID;
const clientToken = process.env.NEXT_PUBLIC_DD_RUM_CLIENT_TOKEN;

/** False until both Datadog values are set. The app works the same either way. */
export const rumEnabled = Boolean(applicationId && clientToken);

// Runs once, when the browser first loads this module, so it is ready before any request can fail.
if (typeof window !== 'undefined' && applicationId && clientToken) {
  datadogRum.init({
    applicationId,
    clientToken,
    site: (process.env.NEXT_PUBLIC_DD_SITE || 'datadoghq.com') as RumInitConfiguration['site'],
    service: 'sample-app',
    env: process.env.NEXT_PUBLIC_DD_ENV || 'demo',
    version: '0.1.0',
    sessionSampleRate: 100,
    sessionReplaySampleRate: 0,
    trackUserInteractions: true,
    trackResources: true,
    defaultPrivacyLevel: 'mask-user-input',
  });
}

/** Sends a handled error to Datadog. `context` becomes searchable, for example @context.error_id. */
export function reportError(error: Error, context: Record<string, string | number>) {
  if (rumEnabled) datadogRum.addError(error, context);
}
