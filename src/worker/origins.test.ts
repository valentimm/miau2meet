import assert from "node:assert/strict";
import test from "node:test";
import { CANONICAL_ORIGIN, VERCEL_ORIGIN, isTrustedHost, publicOrigin, trustedOrigins } from "./origins.ts";

test("trusts the canonical, Vercel and workers.dev hosts only", () => {
  assert.equal(isTrustedHost("miau2meet.mvalentim.dev"), true);
  assert.equal(isTrustedHost("miau2meet.vercel.app"), true);
  assert.equal(isTrustedHost("miau2meet.valentimm.workers.dev"), true);
  assert.equal(isTrustedHost("localhost"), true);
  assert.equal(isTrustedHost("evil.vercel.app"), false);
  assert.equal(isTrustedHost("miau2meet.vercel.app.attacker.com"), false);
});

test("uses X-Forwarded-Host when Vercel proxies to the Worker", () => {
  const request = new Request("https://miau2meet.valentimm.workers.dev/api/auth/sign-up/email", {
    headers: {
      "x-forwarded-host": "miau2meet.vercel.app",
      "x-forwarded-proto": "https",
    },
  });
  assert.equal(publicOrigin(request), VERCEL_ORIGIN);
  const origins = trustedOrigins(request, { BETTER_AUTH_URL: CANONICAL_ORIGIN });
  assert.ok(origins.includes(VERCEL_ORIGIN));
  assert.ok(origins.includes(CANONICAL_ORIGIN));
  assert.ok(origins.includes("https://miau2meet.valentimm.workers.dev"));
});

test("falls back to the request URL when the forwarded host is unknown", () => {
  const request = new Request("https://miau2meet.valentimm.workers.dev/api/auth/sign-up/email", {
    headers: {
      "x-forwarded-host": "evil.vercel.app",
      "x-forwarded-proto": "https",
    },
  });
  assert.equal(publicOrigin(request), "https://miau2meet.valentimm.workers.dev");
});
