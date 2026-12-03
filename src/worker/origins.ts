/** Public hostnames the app is actually served from. */
export const CANONICAL_ORIGIN = "https://miau2meet.mvalentim.dev";
export const VERCEL_ORIGIN = "https://miau2meet.vercel.app";

/**
 * Hosts we accept as the browser's origin / X-Forwarded-Host.
 * Do not trust a blanket `*.vercel.app` — that would let any Vercel
 * project pass the Better Auth CSRF check.
 */
export function isTrustedHost(host: string): boolean {
  const hostname = host.trim().toLowerCase().split(":")[0] ?? "";
  if (!hostname) return false;
  return (
    hostname === "miau2meet.mvalentim.dev" ||
    hostname === "miau2meet.vercel.app" ||
    hostname === "miau2meet.valentimm.workers.dev" ||
    hostname === "localhost" ||
    hostname === "127.0.0.1"
  );
}

function firstHeader(request: Request, name: string): string | undefined {
  return request.headers.get(name)?.split(",")[0]?.trim() || undefined;
}

/**
 * Origin the browser is on. When Vercel proxies to workers.dev, request.url
 * is the Worker host, and the public host arrives in X-Forwarded-Host.
 */
export function publicOrigin(request: Request): string {
  const url = new URL(request.url);
  const forwardedHost = firstHeader(request, "x-forwarded-host");
  if (forwardedHost && isTrustedHost(forwardedHost)) {
    const proto = (firstHeader(request, "x-forwarded-proto") || "https").replace(/:$/, "");
    return `${proto}://${forwardedHost}`;
  }
  return url.origin;
}

export function trustedOrigins(request: Request, env: { BETTER_AUTH_URL?: string }): string[] {
  const trusted = new Set(
    [publicOrigin(request), new URL(request.url).origin, CANONICAL_ORIGIN, VERCEL_ORIGIN, env.BETTER_AUTH_URL].filter(
      (value): value is string => Boolean(value),
    ),
  );
  return [...trusted];
}
