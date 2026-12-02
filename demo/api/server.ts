/**
 * 独立转换服务。pnpm demo 也会在同一个路径挂上这份处理，
 * 不跑 Vite 时用这一支：pnpm demo:api
 *
 *   POST /api/render
 *   {"markdown":"# Hello","dark":false}
 *   → {"html":"<h1 id=\"Hello\">Hello</h1>\n"}
 *
 * 默认只听 127.0.0.1:8787。要给别的机器用再设 HOST。
 */

import { createServer } from "node:http";
import { renderApiMiddleware } from "./middleware.js";

function listenPort(): number {
  const raw = process.env.PORT;
  if (!raw) return 8787;
  const port = Number(raw);
  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error(`invalid PORT: ${raw}`);
  }
  return port;
}

const host = process.env.HOST || "127.0.0.1";
const port = listenPort();

createServer((req, res) => {
  renderApiMiddleware(req, res, () => {
    res.statusCode = 404;
    res.setHeader("content-type", "application/json; charset=utf-8");
    res.end(JSON.stringify({ error: "not found" }));
  });
}).listen(port, host, () => {
  console.log(`penna render api  http://${host}:${port}/api/render`);
});
