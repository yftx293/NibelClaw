import fs from 'node:fs/promises';
import path from 'node:path';
const directory = path.join(
  process.cwd(),
  'docs/design/yanling-protocol/runtime',
);
const report = JSON.parse(
  await fs.readFile(path.join(directory, 'capture-report.json'), 'utf8'),
);
if (!report.ok) throw new Error('Gallery requires a successful capture report');
const escape = (text) =>
  String(text).replace(
    /[&<>"']/g,
    (char) =>
      ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[
        char
      ],
  );
const items = report.screenshots.map((row) => ({
  name: row.name,
  src: `screenshots/${row.name}.png`,
  kind: row.name.startsWith('fixture-') ? 'fixture' : 'runtime',
  caption: `${row.source} · ${row.width}×${row.height} · ${row.theme} · ${row.actualRoute}`,
}));
items.push(
  {
    name: 'production-images-pending',
    src: 'screenshots/production-images-pending.png',
    kind: 'runtime',
    caption:
      '真实生产页面，装饰图请求暂缓时已能填写草稿；不是图片加载成功截图。',
  },
  {
    name: 'production-offline',
    src: 'screenshots/production-offline.png',
    kind: 'runtime',
    caption: '真实生产页面断网状态；草稿未发送，未调用模型。',
  },
  {
    name: 'production-storage-denied',
    src: 'screenshots/production-storage-denied.png',
    kind: 'runtime',
    caption:
      '修复后真实生产工作台，存储策略拒绝所有读写；仍可输入、切换密度和关闭横幅。',
  },
  {
    name: '概念：B 工作台',
    src: '../concepts/workbench-b.png',
    kind: 'concept',
    caption: 'AI 生成概念，仅证明视觉方向，不能证明功能运行。',
  },
  {
    name: '概念：登录近景',
    src: '../concepts/login.png',
    kind: 'concept',
    caption: 'AI 生成概念；最终表单由真实 DOM 实现。',
  },
  {
    name: '概念：长对话',
    src: '../concepts/conversation.png',
    kind: 'concept',
    caption: 'AI 生成概念，不是模型联调或真实消息证据。',
  },
  {
    name: '先前版本：工作台',
    src: '../workbench/screenshots/runtime-empty-dark.png',
    kind: 'before',
    caption:
      '前一工作台阶段，1440×960；与 workbench-dark 比较构图，运行时间和资源不同。',
  },
  {
    name: '先前版本：登录',
    src: '../pages/screenshots/login-dark.png',
    kind: 'before',
    caption: '前一全站页面阶段，1440×960；与 login-dark 比较正式标志接入。',
  },
  {
    name: '先前版本：模型设置',
    src: '../pages/screenshots/settings-claude.png',
    kind: 'before',
    caption:
      '前一全站页面阶段，1440×960；与 settings-claude 比较正式场景接入。',
  },
);
for (const item of items) await fs.access(path.join(directory, item.src));
const cards = items
  .map(
    (item) =>
      `<article data-kind="${item.kind}"><button class="preview" aria-label="${escape(item.name)}" data-src="${escape(item.src)}" data-label="${escape(item.name)}"><img src="${escape(item.src)}" alt="${escape(item.name)}" decoding="async"><span>${escape(item.name)}</span></button><p>${escape(item.caption)}</p></article>`,
  )
  .join('\n');
const html = `<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>言灵序列 · 第七阶段运行图册</title><style>
:root{color-scheme:dark;font-family:system-ui,sans-serif;background:#101418;color:#e4e8e9}*{box-sizing:border-box}body{margin:0;padding:32px}header{max-width:1100px;margin:0 auto 28px;border-bottom:1px solid #697b87;padding-bottom:24px}small{color:#c4a46a;letter-spacing:.2em}h1{font:normal 36px/1.4 serif;margin:14px 0}p{color:#b7c0c7;font-size:13px;line-height:1.7}nav{display:flex;gap:8px;flex-wrap:wrap;margin-top:20px}button{font:inherit;cursor:pointer;color:inherit;border:1px solid #697b87;background:#1b232a;padding:10px 16px;min-height:44px;border-radius:3px}button[aria-pressed=true]{background:#c4a46a;color:#101418;border-color:#c4a46a}button:focus-visible{outline:2px solid #c4a46a;outline-offset:4px}main{max-width:1400px;margin:auto;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:24px}article{min-width:0;background:#151c21;padding:8px}article[hidden]{display:none}.preview{padding:0;width:100%;border:0;text-align:left;background:transparent}.preview img{width:100%;height:240px;object-fit:contain;object-position:top;background:#0a0d10}.preview span{display:block;padding:12px 4px;color:#c4a46a}article p{margin:0 4px 8px}dialog{padding:12px;width:min(96vw,1600px);max-height:96dvh;border:1px solid #c4a46a;background:#101418;color:inherit}dialog::backdrop{background:#000c}dialog header{display:flex;gap:24px;align-items:center;justify-content:space-between;margin:0;padding:4px 4px 12px;max-width:none}dialog h2{font-size:16px}dialog img{display:block;max-width:100%;max-height:80dvh;margin:auto;object-fit:contain}@media(max-width:1000px){main{grid-template-columns:repeat(2,minmax(0,1fr))}}@media(max-width:640px){body{padding:20px}main{grid-template-columns:1fr}h1{font-size:28px}}
</style></head><body><header><small>YANLING PROTOCOL / RUNTIME ACCEPTANCE</small><h1>运行档案 · 第七阶段</h1><p>真实生产页面、只读隔离示例、生成概念与先前版本分别标注。这是本地只读图册；模型、渠道和 Docker 联调不由截图证明。点图放大，Escape 关闭。</p><nav aria-label="证据分类">${[
  ['all', '全部'],
  ['runtime', '真实运行'],
  ['fixture', '隔离示例'],
  ['concept', '生成概念'],
  ['before', '先前版本'],
]
  .map(
    ([value, label]) =>
      `<button data-filter="${value}" aria-pressed="${value === 'all'}">${label}</button>`,
  )
  .join(
    '',
  )}</nav></header><main>${cards}</main><dialog aria-labelledby="detail-title"><header><h2 id="detail-title"></h2><button id="close">关闭</button></header><img id="detail" alt=""></dialog><script>
const dialog=document.querySelector('dialog'),detail=document.querySelector('#detail');
document.querySelectorAll('[data-filter]').forEach(button=>button.addEventListener('click',()=>{document.querySelectorAll('[data-filter]').forEach(node=>node.setAttribute('aria-pressed',String(node===button)));document.querySelectorAll('article').forEach(node=>node.hidden=button.dataset.filter!=='all'&&node.dataset.kind!==button.dataset.filter)}));
document.querySelectorAll('.preview').forEach(button=>button.addEventListener('click',()=>{detail.src=button.dataset.src;detail.alt=button.dataset.label;document.querySelector('#detail-title').textContent=button.dataset.label;dialog.showModal()}));document.querySelector('#close').addEventListener('click',()=>dialog.close());
</script></body></html>`;
await fs.writeFile(path.join(directory, 'index.html'), html);
await fs.writeFile(
  path.join(directory, 'gallery-manifest.json'),
  JSON.stringify({ items }, null, 2) + '\n',
);
console.log(`Gallery: ${items.length} labelled items.`);
