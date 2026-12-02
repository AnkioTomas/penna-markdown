/**
 * 给 demo 转换接口用的固定渲染。
 *
 * 选项对齐前台 Renderer 在不接本地图表库时的结果：标题锚点、增强代码块、
 * highlight.js。公式 / Mermaid / ECharts 保持远程图片。
 * 不传 sourceLineMap，那是编辑器行号同步，存下来的 HTML 不需要。
 *
 * 解析器实例是进程内单例，options 写在 parser 上。这里只建两个引擎，
 * 语法选项相同，差别只有 isDark，请求里不再改 options。
 */

import hljs from "highlight.js/lib/common";
import { TransformerEngine } from "@/transformer/TransformerEngine.js";

function highlightCode(code: string, lang: string): string {
  if (lang && hljs.getLanguage(lang)) {
    return hljs.highlight(code, { language: lang, ignoreIllegals: true })
      .value;
  }
  if (code) return hljs.highlightAuto(code).value;
  return "";
}

function createEngine(isDark: boolean): TransformerEngine {
  return new TransformerEngine({
    isDark,
    syntaxOptions: {
      atx_heading: { slug: true },
      code: { enhanced: true, highlightJs: highlightCode },
    },
  });
}

const light = createEngine(false);
const dark = createEngine(true);

export function renderToHtml(markdown: string, isDark = false): string {
  const engine = isDark ? dark : light;
  return engine.render(engine.parse(markdown));
}
