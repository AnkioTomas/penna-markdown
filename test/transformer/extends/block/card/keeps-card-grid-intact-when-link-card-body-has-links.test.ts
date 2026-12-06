/**
 * @vitest-environment jsdom
 */
import { expect, it } from "vitest";
import { createEngine, renderMarkdown } from "../../../../helpers/engine.js";

it("keeps card-grid intact when link-card body has links", () => {
  const md = `:::: card-grid cols="{ sm: 1, md: 2 }"

::: link-card 插件目录 link="https://moon-store.ankio.net/"
搜书源、游戏、美化等扩展；设备上装优先走下面的「插件市场」。
:::

::: link-card Kindle 越狱向导 link="https://moon-store.ankio.net/jailbreak"
还没越狱就从头做；已经越狱了就直接装月读。站内文档见[越狱](/jailbreak)。
:::

::: link-card 在线字体 link="https://moon-store.ankio.net/fonts"
网站下载，或在阅读器 **设置 → 外观 → 主题与字体 → 在线字体** 里下。
:::

::: link-card 月华主题包 link="https://moon-store.ankio.net/themes"
下载后在 **外观 → 月华美化 → 主题** 导入。见[月华美化](/manual/appearance/beautify)。
:::

::::
`;
  const html = renderMarkdown(createEngine(), md);

  // 外层不能是 <a>，否则正文 Markdown 链接会形成非法嵌套 <a>。
  expect(html).not.toMatch(/<a class="penna-card penna-link-card/);
  expect(html).toContain('class="penna-card-grid"');
  expect(html.match(/class="penna-card penna-link-card"/g)?.length).toBe(4);
  expect(html).toContain(
    '<a class="penna-link-card__link" href="https://moon-store.ankio.net/jailbreak"',
  );
  expect(html).toContain('<a href="/jailbreak">越狱</a>');
  expect(html).toContain(
    '<a href="/manual/appearance/beautify">月华美化</a>',
  );

  // 浏览器 HTML 修复后，卡片仍是完整节点，正文内链仍在卡片内部。
  const doc = new DOMParser().parseFromString(html, "text/html");
  const cards = [...doc.querySelectorAll(".penna-link-card")];
  expect(cards).toHaveLength(4);

  const jailbreak = cards.find((card) =>
    card
      .querySelector(".penna-link-card__link")
      ?.getAttribute("href")
      ?.includes("/jailbreak"),
  );
  expect(jailbreak).toBeTruthy();
  expect(
    jailbreak?.querySelector('.penna-card__body a[href="/jailbreak"]'),
  ).toBeTruthy();
  expect(jailbreak?.querySelectorAll("a").length).toBe(2);

  const theme = cards.find((card) =>
    card
      .querySelector(".penna-link-card__link")
      ?.getAttribute("href")
      ?.includes("/themes"),
  );
  expect(theme).toBeTruthy();
  expect(
    theme?.querySelector(
      '.penna-card__body a[href="/manual/appearance/beautify"]',
    ),
  ).toBeTruthy();
});
