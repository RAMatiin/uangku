import { Platform } from 'react-native';

/**
 * Absolute URL of the deployed web app, including any `experiments.baseUrl`
 * subpath. Returns `undefined` on native where email links are not used.
 */
export function getWebAppUrl(): string | undefined {
  if (Platform.OS !== 'web' || typeof window === 'undefined') return undefined;

  const basePath = (process.env.EXPO_BASE_URL ?? '').replace(/^\/+/, '').replace(/\/+$/, '');
  return `${window.location.origin}${basePath ? `/${basePath}` : ''}/`;
}
