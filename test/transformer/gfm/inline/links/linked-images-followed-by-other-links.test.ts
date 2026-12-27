import { expect, it } from "vitest";
import { createEngine, renderMarkdown } from "../../../../helpers/engine.js";

const A = '<a href="/a"><img src="/1.svg" alt="A" /></a>';
const B = '<a href="/b"><img src="/2.svg" alt="B" /></a>';

it.each([
  ["[![A](/1.svg)](/a)\n[![B](/2.svg)](/b)", `${A}\n${B}`],
  ["[![A](/1.svg)](/a) [![B](/2.svg)](/b)", `${A} ${B}`],
  ["[![A](/1.svg)](/a) [text](/t)", `${A} <a href="/t">text</a>`],
  [
    "[foo [bar](/u)](/v) [text](/t)",
    '[foo <a href="/u">bar</a>](/v) <a href="/t">text</a>',
  ],
])("linked image keeps its link when more links follow: %s", (md, html) => {
  expect(renderMarkdown(createEngine(), md)).toContain(`<p>${html}</p>`);
});
