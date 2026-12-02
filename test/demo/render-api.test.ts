import { createServer } from "node:http";
import type { AddressInfo } from "node:net";
import { afterAll, expect, it } from "vitest";
import { renderToHtml } from "../../demo/api/render.js";
import {
  MAX_BODY,
  renderApiMiddleware,
} from "../../demo/api/middleware.js";

it("renders slug headings, alerts, highlighted code, and drops frontmatter", () => {
  const html = renderToHtml(`---
title: 隐藏
---

# Hello

> [!NOTE]
> 正文

\`\`\`js
const n = 1;
\`\`\`
`);

  expect(html).toContain('<h1 id="Hello">Hello</h1>');
  expect(html).toContain("penna-alert--note");
  expect(html).toContain("hljs");
  expect(html).not.toContain("隐藏");
});

it("paints math images white only in dark mode", () => {
  const md = "$$\nE=mc^2\n$$";
  expect(renderToHtml(md, false)).not.toContain("color=white");
  expect(renderToHtml(md, true)).toContain("color=white");
});

it("strips raw script tags", () => {
  const html = renderToHtml("# T\n\n<script>alert(1)</script>\n");
  expect(html).not.toContain("<script");
  expect(html).not.toContain("alert(1)");
});

const server = createServer((req, res) => {
  renderApiMiddleware(req, res, () => {
    res.statusCode = 404;
    res.end("missing");
  });
});

const base = await new Promise<string>((resolve) => {
  server.listen(0, "127.0.0.1", () => {
    const { port } = server.address() as AddressInfo;
    resolve(`http://127.0.0.1:${port}`);
  });
});

afterAll(() => new Promise<void>((resolve) => server.close(() => resolve())));

async function post(
  path: string,
  body: string,
  headers: Record<string, string> = { "content-type": "application/json" },
): Promise<{ status: number; json: { html?: string; error?: string } }> {
  const res = await fetch(base + path, { method: "POST", headers, body });
  const text = await res.text();
  return { status: res.status, json: text ? JSON.parse(text) : {} };
}

it("returns html for a json body", async () => {
  const { status, json } = await post(
    "/api/render",
    JSON.stringify({ markdown: "# Hello" }),
  );
  expect(status).toBe(200);
  expect(json.html).toContain('<h1 id="Hello">Hello</h1>');
});

it("rejects the wrong method, path, type, and shape", async () => {
  const get = await fetch(base + "/api/render");
  expect(get.status).toBe(405);

  const other = await fetch(base + "/nope", { method: "POST" });
  expect(other.status).toBe(404);

  const type = await post("/api/render", "markdown", {
    "content-type": "text/plain",
  });
  expect(type.status).toBe(415);

  const bad = await post("/api/render", "{");
  expect(bad.status).toBe(400);

  const shape = await post(
    "/api/render",
    JSON.stringify({ markdown: 1 }),
  );
  expect(shape.status).toBe(400);
  expect(shape.json.error).toContain("markdown");
});

it("rejects a body over the limit", async () => {
  const body = JSON.stringify({ markdown: "a".repeat(MAX_BODY) });
  expect(Buffer.byteLength(body)).toBeGreaterThan(MAX_BODY);
  const { status, json } = await post("/api/render", body);
  expect(status).toBe(413);
  expect(json.error).toContain("large");
});
