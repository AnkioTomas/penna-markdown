/**
 * POST /api/render
 *
 * {"markdown":"...","dark":false}  →  {"html":"..."}
 *
 * dark 省略等于 false。正文上限 1 MiB。
 */

import type { IncomingMessage, ServerResponse } from "node:http";
import { renderToHtml } from "./render.js";

export const RENDER_PATH = "/api/render";
export const MAX_BODY = 1024 * 1024;

class BodyTooLarge extends Error {}

type JsonBody = { html: string } | { error: string };

export function renderApiMiddleware(
  req: IncomingMessage,
  res: ServerResponse,
  next: (err?: unknown) => void,
): void {
  const pathname = (req.url ?? "").split("?")[0];
  if (pathname !== RENDER_PATH) {
    next();
    return;
  }
  void handle(req, res).catch((err: unknown) => {
    if (res.headersSent) return;
    const message = err instanceof Error ? err.message : "render failed";
    send(res, 500, { error: message });
  });
}

async function handle(
  req: IncomingMessage,
  res: ServerResponse,
): Promise<void> {
  if (req.method !== "POST") {
    send(res, 405, { error: "POST only" });
    return;
  }

  const type = String(req.headers["content-type"] ?? "");
  if (!type.startsWith("application/json")) {
    send(res, 415, { error: "Content-Type must be application/json" });
    return;
  }

  let raw: string;
  try {
    raw = await readBody(req, MAX_BODY);
  } catch (err) {
    if (err instanceof BodyTooLarge) {
      send(res, 413, { error: "body too large" });
      return;
    }
    throw err;
  }

  let data: unknown;
  try {
    data = raw === "" ? null : JSON.parse(raw);
  } catch {
    send(res, 400, { error: "invalid json" });
    return;
  }

  if (!data || typeof data !== "object" || Array.isArray(data)) {
    send(res, 400, { error: "body must be an object" });
    return;
  }

  const markdown = (data as { markdown?: unknown }).markdown;
  const dark = (data as { dark?: unknown }).dark;
  if (typeof markdown !== "string") {
    send(res, 400, { error: "markdown must be a string" });
    return;
  }
  if (dark !== undefined && typeof dark !== "boolean") {
    send(res, 400, { error: "dark must be a boolean" });
    return;
  }

  const html = renderToHtml(markdown, dark === true);
  send(res, 200, { html });
}

function send(res: ServerResponse, status: number, body: JsonBody): void {
  const payload = JSON.stringify(body);
  res.statusCode = status;
  res.setHeader("content-type", "application/json; charset=utf-8");
  res.setHeader("content-length", Buffer.byteLength(payload));
  res.end(payload);
}

function readBody(req: IncomingMessage, max: number): Promise<string> {
  const declared = Number(req.headers["content-length"] ?? "");
  if (Number.isFinite(declared) && declared > max) {
    req.resume();
    return Promise.reject(new BodyTooLarge());
  }

  return new Promise((resolve, reject) => {
    const chunks: Buffer[] = [];
    let size = 0;
    let settled = false;

    const fail = (err: Error) => {
      if (settled) return;
      settled = true;
      reject(err);
    };
    const ok = (value: string) => {
      if (settled) return;
      settled = true;
      resolve(value);
    };

    req.on("data", (chunk: Buffer) => {
      if (settled) return;
      size += chunk.length;
      if (size > max) {
        fail(new BodyTooLarge());
        return;
      }
      chunks.push(chunk);
    });
    req.on("end", () => ok(Buffer.concat(chunks).toString("utf8")));
    req.on("error", (err) => fail(err));
  });
}
