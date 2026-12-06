import { expect, it } from "vitest";
import { createEngine, renderMarkdown } from "../../../../helpers/engine.js";

it("renders link-card with left icon image", () => {
  const md = `::: link-card 文档 link="https://example.com" icon="https://example.com/icon.png"

点击查看文档详情。
:::`;
  const html = renderMarkdown(createEngine(), md);
  expect(html).toBe(
    `<div class="penna-card penna-link-card penna-link-card--has-icon">\n<img class="penna-link-card__icon" src="https://example.com/icon.png" alt="" loading="lazy">\n<div class="penna-link-card__main">\n<p class="penna-card__title"><a class="penna-link-card__link" href="https://example.com" target="_blank" rel="noopener noreferrer">文档</a></p>\n<div class="penna-card__body"><p>点击查看文档详情。</p></div>\n</div>\n</div>\n`,
  );
});
