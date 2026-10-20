import path from 'node:path';
import { PRODUCT_BRAND } from '../../../src/product-brand.js';

export const DESKTOP_BRAND = PRODUCT_BRAND;

/** Display names must never relocate existing profiles or window-state files. */
export function resolveDesktopUserDataPath(
  appData: string,
  override?: string,
): string {
  return override
    ? path.resolve(override)
    : path.join(appData, PRODUCT_BRAND.legacyName);
}

export function desktopErrorPageHtml(failedUrl: string): string {
  const safeUrl = failedUrl.replace(
    /[&<>"']/g,
    (character) =>
      ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[
        character
      ]!,
  );
  return `<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${DESKTOP_BRAND.name} · 服务未连接</title>
<style>:root{color-scheme:dark}*{box-sizing:border-box}body{margin:0;min-height:100vh;display:grid;place-items:center;background:#101418;color:#e4e8e9;font:15px/1.8 system-ui,sans-serif;padding:24px}main{max-width:640px;padding:36px;border:1px solid #697b87;border-top:2px solid #c4a46a;background:#1b232a}small{color:#c4a46a;letter-spacing:.2em}h1{font-family:serif;font-size:30px;font-weight:500;letter-spacing:.1em}p{color:#b7c0c7}code{display:block;color:#e4e8e9;overflow-wrap:anywhere;padding:12px;background:#101418;border:1px solid #697b87}button{min-height:44px;padding:10px 24px;border:1px solid #943f45;border-radius:3px;background:#943f45;color:white;font:inherit;cursor:pointer}button:hover{background:#7e343a}button:focus-visible{outline:2px solid #c4a46a;outline-offset:4px}@media(prefers-color-scheme:light){:root{color-scheme:light}body{background:#eef1f2;color:#222c34}main{background:#fff}p{color:#53616d}code{background:#eef1f2;color:#222c34}small{color:#806137}}@media(prefers-reduced-motion:reduce){*{animation:none;transition:none}}</style></head><body><main><small>YANLING PROTOCOL / DESKTOP</small><h1>服务未连接</h1><p>请启动后端服务，或检查当前配置的服务地址。重新连接会返回你的工作台。</p><p><code>${safeUrl}</code></p><button id="retry">重试连接</button></main><script>document.getElementById('retry').addEventListener('click',()=>window.miniclawDesktop?.retry())</script></body></html>`;
}
