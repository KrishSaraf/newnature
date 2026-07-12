import assert from "node:assert/strict";
import { access, readFile } from "node:fs/promises";
import test from "node:test";

const root = new URL("../", import.meta.url);

async function render() {
  const workerUrl = new URL("../dist/server/index.js", import.meta.url);
  workerUrl.searchParams.set("test", `${process.pid}-${Date.now()}`);
  const { default: worker } = await import(workerUrl.href);

  return worker.fetch(
    new Request("http://localhost/", { headers: { accept: "text/html" } }),
    {
      ASSETS: {
        fetch: async () => new Response("Not found", { status: 404 }),
      },
    },
    {
      waitUntil() {},
      passThroughOnException() {},
    },
  );
}

test("server-renders the New Nature Spa website", async () => {
  const response = await render();
  assert.equal(response.status, 200);
  assert.match(response.headers.get("content-type") ?? "", /^text\/html\b/i);

  const html = await response.text();
  assert.match(html, /<title>New Nature Spa \| Traditional Massage/i);
  assert.match(html, /NEW NATURE SPA/);
  assert.match(html, /Pandan Gardens/);
  assert.match(html, /Book an appointment/);
  assert.match(html, /Foot Massage/);
  assert.match(html, /Blk 415 Pandan Gardens/);
  assert.doesNotMatch(html, /codex-preview|react-loading-skeleton|Lumera Wellness/i);
});

test("keeps the site self-contained and launch-ready", async () => {
  const [page, layout, data, packageJson] = await Promise.all([
    readFile(new URL("../app/wellness-site.tsx", import.meta.url), "utf8"),
    readFile(new URL("../app/layout.tsx", import.meta.url), "utf8"),
    readFile(new URL("../lib/site-data.ts", import.meta.url), "utf8"),
    readFile(new URL("../package.json", import.meta.url), "utf8"),
  ]);

  assert.match(page, /Call \+65 6262 1006/);
  assert.match(page, /aria-modal="true"/);
  assert.match(page, /prefill|whatsappBookingHref/i);
  assert.match(layout, /New Nature Spa/);
  assert.match(data, /\+65 6262 1006/);
  assert.match(data, /10:00 am - 10:30 pm/);
  assert.doesNotMatch(packageJson, /react-loading-skeleton/);

  await Promise.all([
    access(new URL("../public/images/new-nature-storefront.png", import.meta.url)),
    access(new URL("../public/og.png", import.meta.url)),
    access(new URL("../public/icon.png", import.meta.url)),
    access(new URL("../.openai/hosting.json", import.meta.url)),
  ]);

  assert.equal(root.protocol, "file:");
});
