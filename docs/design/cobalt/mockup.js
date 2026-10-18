/* Static mockup data and markup only. No API, storage, or application imports. */
const paths = {
  chat: '<path d="M21 11.5a8.5 8.5 0 0 1-8.5 8.5H4l-2 2v-8.5A8.5 8.5 0 0 1 10.5 5H13a8 8 0 0 1 8 6.5Z"/>',
  bot: '<rect x="4" y="7" width="16" height="13" rx="3"/><path d="M12 3v4M8 12v2m8-2v2M9 17h6M1 12h3m16 0h3"/>',
  puzzle:
    '<path d="M4 4h5a3 3 0 1 1 6 0h5v5a3 3 0 1 0 0 6v5h-5a3 3 0 1 1-6 0H4v-5a3 3 0 1 0 0-6Z"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l4 2"/>',
  chart: '<path d="M4 3v17h17M9 16v-6m5 6V5m5 11V8"/>',
  wallet:
    '<rect x="3" y="5" width="18" height="15" rx="2"/><path d="M3 8h18m0 5h-6v4h6M5 5V3h13"/>',
  settings:
    '<path d="m9 3 1 2h4l1-2 3 2-1 2 2 3h2v4h-2l-2 3 1 2-3 2-1-2h-4l-1 2-3-2 1-2-2-3H3v-4h2l2-3-1-2Z"/><circle cx="12" cy="12" r="3"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  chevron: '<path d="m9 6 6 6-6 6"/>',
  down: '<path d="m6 9 6 6 6-6"/>',
  left: '<path d="m14 6-6 6 6 6"/>',
  collapse:
    '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M9 4v16m7-11-3 3 3 3"/>',
  sliders:
    '<path d="M4 7h4m4 0h8M4 17h8m4 0h4"/><circle cx="10" cy="7" r="2"/><circle cx="14" cy="17" r="2"/>',
  link: '<path d="m10 13 4-4m-7 6-2 2a4 4 0 0 0 6 6l4-4m2-10 2-2a4 4 0 0 0-6-6L9 5"/>',
  moon: '<path d="M20 14A9 9 0 0 1 10 3a9 9 0 1 0 10 11Z"/>',
  paperclip:
    '<path d="m9 15 8-8a3 3 0 0 0-4-4L3 13a5 5 0 0 0 7 7l10-10a2 2 0 0 0-3-3l-9 9a1 1 0 0 0 2 2l6-6"/>',
  eraser:
    '<path d="m4 14 9-10a2 2 0 0 1 3 0l5 5a2 2 0 0 1 0 3l-8 8H8l-4-4a2 2 0 0 1 0-2Zm5-5 8 8M13 20h8"/>',
  terminal: '<path d="m5 6 6 6-6 6m8 0h6"/>',
  up: '<path d="M12 20V4m-6 6 6-6 6 6"/>',
  check: '<path d="m5 12 4 4L19 6"/>',
  copy: '<rect x="8" y="8" width="12" height="13" rx="2"/><path d="M16 8V3H3v13h5"/>',
  refresh:
    '<path d="M20 8a9 9 0 0 0-15-3L2 8m0-5v5h5m-3 8a9 9 0 0 0 15 3l3-3m0 5v-5h-5"/>',
  code: '<path d="m7 6-5 6 5 6m10-12 5 6-5 6M14 3l-4 18"/>',
  book: '<path d="M12 5c-3-2-6-2-10 0v15c4-2 7-2 10 0 3-2 6-2 10 0V5c-4-2-7-2-10 0Zm0 0v15"/>',
  bolt: '<path d="m13 2-9 12h7l-1 8 10-13h-7Z"/>',
  wrench:
    '<path d="M14 3a6 6 0 0 0-7 7L3 16a3 3 0 0 0 5 5l6-5a6 6 0 0 0 7-7l-5 3-4-4Z"/>',
  user: '<circle cx="12" cy="7" r="4"/><path d="M4 21v-2a8 8 0 0 1 16 0v2"/>',
  shield: '<path d="m12 2 9 4v7c0 5-9 9-9 9S3 18 3 13V6Z"/>',
  server:
    '<rect x="3" y="3" width="18" height="7" rx="2"/><rect x="3" y="14" width="18" height="7" rx="2"/><path d="M7 6h.01M7 17h.01"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v6m0-10h.01"/>',
  edit: '<path d="m15 4 5 5M4 20l5-1L21 7l-5-5L4 15Z"/>',
  star: '<path d="m12 2 3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1Z"/>',
  trash: '<path d="M3 6h18M9 6V3h6v3M5 6l1 15h12l1-15M10 10v7m4-7v7"/>',
  bug: '<rect x="6" y="7" width="12" height="14" rx="6"/><path d="M9 7V3m6 4V3M2 11h4m12 0h4M2 17h4m12 0h4M12 9v12"/>',
};
const icon = (name) =>
  `<svg class="icon" viewBox="0 0 24 24" aria-hidden="true">${paths[name] || paths.info}</svg>`;
const logo = '../../../web/public/icons/icon-192.png';
const button = (label, kind = '', glyph = '') =>
  `<button type="button" class="btn ${kind}" aria-label="${label}">${glyph ? icon(glyph) : ''}<span>${label}</span></button>`;
const iconButton = (name, label, extra = '') =>
  `<button type="button" class="icon-btn ${extra}" aria-label="${label}">${icon(name)}</button>`;
const navItems = [
  ['chat', '工作台'],
  ['bot', '智能体'],
  ['puzzle', '能力库'],
  ['clock', '任务'],
  ['chart', '用量'],
  ['wallet', '账单'],
  ['settings', '设置'],
];
function nav(active, mobile = false) {
  return navItems
    .filter(([name]) => !mobile || name !== 'chart')
    .map(
      ([name, label]) =>
        `<button type="button" class="rail-item ${name === active ? 'selected' : ''}" ${name === active ? 'aria-current="page"' : ''}>${icon(name)}<span>${label}</span></button>`,
    )
    .join('');
}
function rail(active) {
  return `<nav class="rail" aria-label="主导航"><img class="brand-icon" src="${logo}" alt="Miniclaw" />${nav(active)}<div class="rail-space"></div>${iconButton('bug', '报告问题')}<button type="button" class="avatar" aria-label="个人设置">Y</button></nav>`;
}
const bottomNav = (active) =>
  `<nav class="bottom-nav" aria-label="移动端主导航">${nav(active, true)}</nav>`;
function workspace() {
  return `<aside class="workspace"><div class="spread"><span class="wordmark">Miniclaw</span>${iconButton('collapse', '收起智能体工作台')}</div>${button('新建工作区', '', 'plus')}<div class="section-label">主智能体 · Miniclaw</div><button type="button" class="workspace-item selected">${icon('chat')}<span>Miniclaw</span></button><div class="section-label">自定义智能体</div><button type="button" class="workspace-item"><span class="profile-symbol">${icon('code')}</span><span>开发助手<small>项目工作区</small></span></button><button type="button" class="workspace-item"><span class="profile-symbol">${icon('book')}</span><span>资料助手<small>文档工作区</small></span></button></aside>`;
}
function sessions(empty = false) {
  return `<aside class="sessions"><div class="sessions-head spread"><h2>直接对话 <span class="badge">${empty ? '1' : '2'}</span></h2>${iconButton('plus', '新建对话')}</div><div class="session-list"><button type="button" class="session selected"><strong>Miniclaw 对话</strong><small>${empty ? '暂无消息' : '前端换皮开发计划'}</small></button>${empty ? '<p class="muted" style="text-align:center;font-size:12px;margin-top:28px">暂无其他会话</p>' : '<button type="button" class="session"><strong>项目梳理</strong><small>查看目录和现有功能</small></button>'}</div></aside>`;
}
function chatHead() {
  return `<header class="chat-head spread"><div class="row">${iconButton('left', '返回会话列表', 'mobile-back')}<div><h1>Miniclaw</h1><div class="row meta"><span>直接对话</span><span class="badge">宿主机</span><span class="badge">Assistant</span></div></div></div><div class="row chat-actions">${button('工作区设置', 'ghost', 'sliders')}${button('渠道绑定', 'ghost', 'link')}${iconButton('moon', '切换主题', 'theme-control')}${iconButton('collapse', '展开上下文面板', 'context-control')}</div></header>`;
}
function messages() {
  return `<div class="message-width"><div class="date">今天 14:32</div><div class="user-message"><div class="text">帮我梳理一下前端换皮的开发步骤，保留现有功能。</div><div class="avatar">Y</div></div><div class="assistant-message"><img class="assistant-avatar" src="${logo}" alt="" /><div class="assistant-body"><div class="message-author">Miniclaw</div><p>我会先检查页面和公共组件，再按阶段整理视觉改造范围。</p><div class="tool-card"><div class="spread"><span class="row">${icon('chevron')}<strong>读取文件</strong></span><span class="badge success">${icon('check')}已完成</span></div><div class="mono">web/src/styles/globals.css</div></div><h2>先建立统一的视觉基础</h2><p>现有页面已经具备工作区、会话和设置导航。可以沿用这些结构，统一颜色、字体层级和控件状态。</p><ul><li>整理公共按钮、表单、弹窗和列表。</li><li>优先完成聊天工作台，再覆盖管理与设置页面。</li><li>逐阶段检查浅深主题和移动端表现。</li></ul><div class="code"><div class="code-head"><span>bash</span>${iconButton('copy', '复制代码')}</div><pre><span class="command">npm run build:web</span>\n<span class="command">npm --prefix web run test:e2e</span></pre></div><p>每阶段保留对比截图，便于检查视觉一致性和实际操作。</p><div class="message-tools">${iconButton('copy', '复制消息')}${iconButton('refresh', '重新生成')}${iconButton('edit', '编辑消息')}</div></div></div></div>`;
}
function emptyChat() {
  const starters = [
    ['code', '分析代码', '帮我阅读和分析一段代码的逻辑'],
    ['bolt', '自动化脚本', '编写一个自动化处理任务的脚本'],
    ['book', '技术概念', '用简单的语言解释一个技术概念'],
    ['wrench', '调试问题', '帮我定位和修复一个 Bug'],
  ];
  return `<div class="empty-chat"><div class="row" style="gap:16px"><img src="${logo}" alt="" width="42" height="42" style="border-radius:8px" /><h1>开始主会话</h1></div><p>我是 Miniclaw。直接输入你的问题，或从下面选择一个常用起点。</p><div class="starter-grid">${starters.map(([glyph, title, description]) => `<button type="button" class="starter">${icon(glyph)}<span><strong>${title}</strong><small>${description}</small></span></button>`).join('')}</div></div>`;
}
function composer() {
  return `<div class="composer-wrap"><div class="composer"><textarea aria-label="消息" placeholder="输入消息..."></textarea><div class="composer-bottom spread"><div class="row" style="gap:1px">${iconButton('paperclip', '添加文件')}${iconButton('eraser', '清除上下文')}${iconButton('terminal', '终端')}<span class="composer-target">发送到：Miniclaw</span></div><button type="button" class="send" aria-label="发送消息">${icon('up')}</button></div></div></div>`;
}
function chat(empty = false) {
  return `<div class="app">${rail('chat')}${workspace()}${sessions(empty)}<main class="chat">${chatHead()}<div class="messages">${empty ? emptyChat() : messages()}</div>${composer()}</main></div>${bottomNav('chat')}`;
}
function field(label, value, help = '', select = false) {
  return `<div class="field"><label>${label}</label>${select ? `<div class="select" role="img" aria-label="${label}：${value}"><span>${value}</span>${icon('down')}</div>` : `<input class="input" aria-label="${label}" value="${value}" readonly />`}${help ? `<small>${help}</small>` : ''}</div>`;
}
function promptEditor() {
  const sections = [
    ['IDENTITY', '身份定位'],
    ['SOUL', '人格与表达'],
    ['AGENTS', '行为规则'],
    ['TOOLS', '工具说明'],
  ];
  return `<section class="panel"><header class="panel-head prompt-head"><div><h3>提示词</h3><p>分别定义智能体的身份、人格、行为与工具规则，运行时按固定顺序组合。</p></div><div class="prompt-actions">${button('查看最终提示词')}${button('一键填入推荐模板', 'ghost')}</div></header><div class="panel-body"><h3 style="font-size:12px;color:var(--muted)">Claude Code 默认提示词</h3><div class="prompt-modes"><button type="button" class="prompt-mode selected"><strong>保留并追加（推荐）</strong><small>Assistant 模式保留 Claude Code 默认提示词，再追加下面四部分。</small></button><button type="button" class="prompt-mode"><strong>完全替换</strong><small>仅使用下面四部分和 Miniclaw 必需的运行指令。</small></button></div><div class="prompt-layout"><div class="prompt-tabs">${sections.map(([key, title], i) => `<div class="prompt-tab ${i === 0 ? 'selected' : ''}"><span class="mono">${key}</span><strong>${title}</strong></div>`).join('')}</div><div><div class="spread"><strong>身份定位</strong>${button('用 AI 优化这一段', 'ghost')}</div><textarea class="prompt-text" aria-label="身份提示词" readonly>你是开发助手，协助阅读代码、分析问题和整理开发步骤。</textarea></div></div></div></section>`;
}
function agents() {
  return `<div class="app management">${rail('bot')}<aside class="subnav"><div class="subnav-title"><div class="spread"><h1>自定义智能体</h1>${iconButton('refresh', '刷新智能体列表')}</div><small>2 个智能体</small></div>${button('新建', 'primary', 'plus')}<div class="profile-items" style="margin-top:20px"><button type="button" class="profile-item selected"><span class="profile-symbol">${icon('code')}</span><span><strong>开发助手</strong><small>项目开发与代码分析</small></span></button><button type="button" class="profile-item"><span class="profile-symbol">${icon('book')}</span><span><strong>资料助手</strong><small>文档整理与资料检索</small></span></button></div></aside><main class="detail"><div class="detail-inner"><div class="row"><h1>开发助手</h1><span class="badge">有未保存修改</span></div><p class="page-description">管理智能体的身份和能力，以及所属工作区和消息渠道。</p><section class="panel"><header class="panel-head"><h3>身份</h3><p>定义这个智能体如何称呼自己，以及它处理任务时遵循的角色设定。</p></header><div class="panel-body">${field('名称', '开发助手')}${field('模型配置', '跟随系统默认', '该智能体所属的所有工作区、会话和定时任务都会使用这里解析出的完整模型网关环境。', true)}${field('推理努力档位', '跟随模型配置', '', true)}<div class="row" style="border-top:1px solid var(--border);padding-top:18px"><span class="profile-symbol" style="width:48px;height:48px">${icon('code')}</span><div class="grow"><strong style="font-size:13px">智能体头像</strong><p class="muted" style="font-size:12px;margin-top:4px">未单独设置，自动继承主 Miniclaw 头像。</p></div>${button('上传头像', '', 'up')}</div></div></section>${promptEditor()}<div class="form-actions"><span class="muted" style="font-size:12px">有未保存的修改</span><div class="row">${button('保存', 'primary', 'check')}${button('删除', 'danger', 'trash')}</div></div></div></main></div>${bottomNav('bot')}`;
}
function settingsNav(preferences = false) {
  const sections = [
    [
      '账户设置',
      [
        ['user', '个人资料'],
        ['settings', '常规'],
        ['chat', '消息渠道'],
        ['shield', '安全与设备'],
      ],
    ],
    [
      '系统配置',
      [
        ['sliders', '常规与品牌'],
        ['shield', '模型配置'],
        ['bot', '主 Miniclaw'],
        ['sliders', '执行与容量'],
        ['server', '宿主机集成'],
        ['wallet', '计费管理'],
      ],
    ],
    [
      '管理后台',
      [
        ['user', '注册策略'],
        ['user', '用户与访问'],
        ['chart', '运行状态'],
      ],
    ],
  ];
  const selected = preferences ? '常规' : '模型配置';
  return `<aside class="subnav">${sections.map(([heading, items]) => `<div class="nav-section"><h2>${heading}</h2>${items.map(([glyph, label]) => `<button type="button" class="settings-item ${selected === label ? 'selected' : ''}">${icon(glyph)}<span>${label}</span></button>`).join('')}</div>`).join('')}<div style="border-top:1px solid var(--border);padding-top:15px"><button type="button" class="settings-item">${icon('info')}关于 Miniclaw</button></div></aside>`;
}
function model(name, modelName, defaultModel = false) {
  return `<div class="model-item"><div class="spread"><div class="model-title"><strong>${name}</strong><span class="badge">${defaultModel ? '官方' : '第三方'}</span>${defaultModel ? '<span class="badge blue">系统默认</span>' : ''}</div><div class="model-actions"><span class="switch on ${defaultModel ? 'locked' : ''}" role="img" aria-label="${defaultModel ? '系统默认，不能禁用' : '已启用'}"><span></span></span>${defaultModel ? '' : button('设为默认', 'ghost', 'star')}${button('编辑', 'ghost', 'edit')}${defaultModel ? '' : button('复制', 'ghost', 'copy')}<button type="button" class="icon-btn" aria-label="删除配置" ${defaultModel ? 'disabled' : ''}>${icon('trash')}</button></div></div><div class="row" style="margin-top:10px"><span class="mono muted">${modelName}</span><span class="badge success">API Key</span></div></div>`;
}
function preferencesContent() {
  const schemes = [
    ['钴蓝', '#f3f5f8', '#2454e6'],
    ['经典绿', '#f8fafc', '#0d9488'],
    ['暖橙', '#faf9f5', '#f97316'],
    ['素白', '#fafafa', '#52525b'],
  ];
  return `<h1>常规</h1><div class="panel" style="margin-top:26px"><div class="panel-head"><h3>界面外观</h3><p>当前设备：主题、配色和字体不会同步到其他浏览器</p></div><div class="panel-body"><h3 style="margin-bottom:12px">主题</h3><div class="state-line">${button('浅色', 'primary')}${button('深色')}${button('跟随系统')}</div><h3 style="margin:24px 0 12px">配色方案</h3><div class="scheme-options">${schemes.map(([name, bg, accent], i) => `<div class="scheme ${i === 0 ? 'selected' : ''}"><div class="scheme-preview" style="background:${bg}"><i style="background:${accent}"></i><span style="background:${accent}"></span></div>${name}</div>`).join('')}</div><h3 style="margin:24px 0 12px">字体风格</h3><div class="state-line">${button('Miniclaw', 'primary')}${button('Anthropic')}</div></div></div><div class="info-row">${icon('info')}<span>配色兼容提案：新增钴蓝，保留经典绿、暖橙、素白及现有字体选项。此说明属于设计稿标注，实际应用不会新增这段提示。</span></div>`;
}
function settings(preferences = false) {
  const content = preferences
    ? preferencesContent()
    : `<h1>模型配置</h1><section class="panel" style="margin-top:26px"><header class="panel-head spread"><h3>模型配置列表</h3><small style="font-size:12px">2 个模型配置</small></header>${model('主模型配置', '模型标识（示例）', true)}${model('备用模型配置', '模型标识（示例）')}</section>${button('添加模型配置', 'primary', 'plus')}`;
  return `<div class="app management">${rail('settings')}${settingsNav(preferences)}<main class="detail"><div class="detail-inner">${content}</div></main></div>${bottomNav('settings')}`;
}
function components() {
  return `<div class="app"><main class="component-content"><div class="detail-inner"><div class="spread"><h1>公共组件与视觉状态</h1><span class="badge blue">设计规范 · 非应用页面</span></div><p class="page-description">同一套轮廓覆盖表单、操作和反馈，重点检查层级、焦点与语义。</p><div class="component-grid"><section class="panel"><div class="panel-head"><h3>操作与键盘焦点</h3></div><div class="panel-body"><div class="state-line">${button('保存', 'primary', 'check')}${button('取消')}${button('删除', 'danger')}</div><div class="state-line"><button type="button" class="btn primary focus-demo">焦点状态</button><button type="button" class="btn" disabled>不可操作</button>${button('保存中…', 'primary', 'refresh')}</div></div></section><section class="panel"><div class="panel-head"><h3>表单与校验</h3></div><div class="panel-body"><div class="form-grid"><div>${field('名称', '开发助手')}</div><div><label style="display:block;margin-bottom:8px;font-size:13px">必填字段</label><input class="input error-input" aria-label="必填字段" aria-invalid="true" placeholder="请输入名称" /><p class="error-help">请填写名称</p></div></div></div></section><section class="panel"><div class="panel-head"><h3>反馈与选择</h3></div><div class="panel-body"><div class="state-line"><span class="badge blue">选中</span><span class="badge success">${icon('check')}已完成</span><span class="badge warning">待处理</span><span class="badge error">加载失败</span></div><div class="state-line" style="margin-top:24px"><span class="switch on" role="img" aria-label="已开启"><span></span></span><span>已开启</span><span class="switch" role="img" aria-label="已关闭"><span></span></span><span>已关闭</span></div></div></section><section class="panel"><div class="panel-head"><h3>基础色与边界</h3></div><div class="panel-body"><div class="swatches">${[
    ['钴蓝', '#2454E6'],
    ['雾白', '#F3F5F8'],
    ['瓷白', '#FFFFFF'],
    ['石墨', '#202733'],
    ['冷灰', '#D5DCE6'],
  ]
    .map(
      ([name, color]) =>
        `<div class="swatch"><div class="swatch-color" style="background:${color}"></div><div style="font-size:12px">${name}</div><small>${color}</small></div>`,
    )
    .join(
      '',
    )}</div></div></section><section class="panel"><div class="panel-head"><h3>空状态</h3></div><div class="panel-body"><div class="state-empty"><h3>还没有自定义智能体</h3><small>创建一个专门处理特定任务的智能体。</small><div>${button('新建', 'primary', 'plus')}</div></div></div></section><section class="panel"><div class="panel-head"><h3>加载与提示</h3></div><div class="panel-body"><div class="loading-bars" aria-label="加载占位"><span></span><span></span><span></span></div><div class="info-row" style="margin-top:22px">${icon('info')}这里展示反馈组件的视觉层级。</div></div></section></div></div></main></div>`;
}
const parameters = new URLSearchParams(location.search);
const page = parameters.get('page') || 'chat';
document.documentElement.classList.toggle(
  'dark',
  parameters.get('theme') === 'dark',
);
const renderers = {
  chat: () => chat(),
  empty: () => chat(true),
  agents,
  settings: () => settings(),
  preferences: () => settings(true),
  components,
};
document.getElementById('prototype').innerHTML = (
  renderers[page] || renderers.chat
)();
document.title = `Miniclaw · ${{ chat: '聊天工作台', empty: '开始主会话', agents: '智能体', settings: '模型配置', preferences: '配色兼容提案', components: '组件状态' }[page] || '聊天工作台'} · 钴蓝仪器室效果稿`;
