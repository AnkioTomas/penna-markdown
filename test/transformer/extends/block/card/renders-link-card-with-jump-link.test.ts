import { expect, it } from "vitest";
import { createEngine, renderMarkdown } from "../../../../helpers/engine.js";

it("renders link-card with jump link", () => {
  const md = `::: link-card 文档 link="https://example.com"

点击查看文档详情。
:::`;
  expect(renderMarkdown(createEngine(), md)).toBe(
    `<div class="penna-card penna-link-card">\n<p class="penna-card__title"><a class="penna-link-card__link" href="https://example.com" target="_blank" rel="noopener noreferrer">文档</a></p>\n<div class="penna-card__body"><p>点击查看文档详情。</p></div>\n</div>\n`,
  );
});
