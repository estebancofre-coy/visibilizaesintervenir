export type AppsScriptPortal = 'estudiantes' | 'docentes';

export function appsScriptPortalUrl(portal: AppsScriptPortal): string | undefined {
  const configuredUrl = import.meta.env.VITE_APPS_SCRIPT_URL?.trim();
  if (!configuredUrl || !URL.canParse(configuredUrl)) return undefined;
  const url = new URL(configuredUrl);
  if (url.protocol !== 'https:' || url.hostname !== 'script.google.com' || !url.pathname.endsWith('/exec')) return undefined;
  url.searchParams.set('portal', portal);
  return url.toString();
}
