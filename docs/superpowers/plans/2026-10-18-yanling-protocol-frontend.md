# NibelClaw 前端定制分阶段开发计划

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

> 2026-10-21 最终命名更新：用户指定产品和仓库名为 **NibelClaw**，目标仓库 `yftx293/NibelClaw`。下文阶段 0–6 的旧名与证据保留历史语境；阶段 7（用户第八阶段）以新命名交付。

**Goal:** 将 Miniclaw 原生前端重构为「NibelClaw」，落实龙族执行档案与雨夜电影场景，保持个人长期使用的效率，并以真实运行截图和操作验证交付完整界面。

**Architecture:** 保留现有 React 页面、Radix 控件、Zustand、认证和 REST/WebSocket 业务链路。以共享品牌常量、外观偏好、场景层和公共组件建立新视觉，再依次接入聊天、配置及管理页面。生成设计稿和素材与生产 DOM 分开，所有数据、按钮、表单与执行状态继续由真实业务提供。

**Tech Stack:** React 19、TypeScript、Vite 6、Tailwind 4、Zustand、Radix、Node.js/Hono、Electron、Vitest、Playwright；默认不新增 UI 框架或动效依赖。

**Spec:** [已认可的设计方案](../../design/yanling-protocol/design-proposal.md)。主流程采用用户指定的 `skin-craft`；既有方向与授权直接复用，不重新进行方向投票。

## 1. 全局约束与当前状态

- 用途已确认：个人长期使用的 AI 工作台，兼顾开源展示。
- 方向已确认：卡塞尔执行档案结构 + 雨夜尼伯龙根场景；楚子航为推荐主视觉，群像扩展遵循已认可方案。
- 名称：NibelClaw；分支 `codex/yanling-protocol-redesign`；仓库 `yftx293/NibelClaw`。
- 无用户上传参考图；此前指定的 midnight-contract 仓库继续作为艺术与交互参考，不能把其概念稿或受限制背景直接当成交付素材。
- 用户明确要求生图来源由其选择。第一次生成前呈现实际可用来源；选择前不调用绘图服务，不能用 CSS、手画 SVG 或未执行提示词替代已要求的生图。
- 新用户推荐深色，提供浅色与跟随系统；已有明确明暗选择继续生效。动效具有完整、轻量、关闭档位，尊重系统减少动态。
- 既有 API、认证、权限、路由、快捷键、消息和工具行为保持；不迁移技术栈，不扩大到 Agent Runtime 重构。
- 保留 `data/`、用户自定义品牌与智能体身份、环境变量、IPC、工具名和历史持久化键的兼容。
- 执行进度：阶段 0 已完成（2026-10-18），[验收记录](../../design/yanling-protocol/baseline/environment.md)；阶段 1 已完成（2026-10-19），用户选择内置生图及 B 工作台/A 登录人物表现，见[概念记录](../../design/yanling-protocol/concept-review.md)。阶段 2 已完成，见[基础体系验收](../../design/yanling-protocol/foundation/README.md)。阶段 3 已完成（2026-10-19），依据用户对第三阶段的审美反馈落实场景、档案工作台、真实状态与动效，见[工作台验收](../../design/yanling-protocol/workbench/README.md)。阶段 4 已完成（2026-10-20），认证、设置与全部业务页面及状态证据见[全站页面验收](../../design/yanling-protocol/pages/README.md)。阶段 5 已完成（2026-10-20），正式素材、多端及 Electron/PWA 兼容见[集成验收](../../design/yanling-protocol/integration/README.md)。阶段 6 已完成（2026-10-20），全站运行、回归与终审修复见[运行验收](../../design/yanling-protocol/runtime/README.md)。阶段 7 已完成（2026-10-21，用户第八阶段），最终名称 NibelClaw，见[最终交付](../../design/yanling-protocol/delivery/README.md)。
- 下一轮推荐在当前会话逐阶段原生执行；需要并行代理时再按适用技能与用户选择组织，不为写计划启动代理。

## 2. 源码理解与关键流程

| 流程                 | 已核对源码                                                                                                         | 改造必须保留的结果                                                                           |
| -------------------- | ------------------------------------------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------- |
| 入口、认证与首次配置 | `web/src/App.tsx`、`components/auth/AuthGuard.tsx`、`stores/auth.ts`                                               | 未初始化转 setup，未登录转 login，强制改密与管理员模型配置优先，权限受限入口不能绕过         |
| 智能体与工作区导航   | `pages/ChatPage.tsx`、`pages/AgentProfilesPage.tsx`、`stores/agent-profiles.ts`、`stores/groups.ts`                | Agent Profile → Workspace → Session 的关系清楚；现有新建、重命名和危险操作语义保持           |
| 对话、运行与恢复     | `components/chat/ChatView.tsx`、`MessageInput.tsx`、`MessageList.tsx`、`stores/chat.ts`、`stores/run-lifecycle.ts` | 发送、停止、队列、历史、未读、切换、滚动和重连恢复保持；`/api/messages` 与 WS 为真实业务入口 |
| 执行状态             | `components/layout/AppLayout.tsx`、`api/ws.ts`、`shared/stream-event.ts`                                           | `run_started`、`run_finished`、`active_run_snapshot` 驱动显示；不能根据动画时长假定完成      |
| 文件、终端与工具     | `FilePanel.tsx`、`PreviewDialog.tsx`、`TerminalPanel.tsx`、`ToolActivityCard.tsx`、`stores/files.ts`               | 上传、预览、编辑、下载及终端由既有接口完成；文件操作仍受权限与工作区约束                     |
| 能力、记忆和任务     | 对应 pages/stores、`features/workspace-memory/`、`src/routes/`                                                     | 能力安装与 Agent 启用不同；记忆修订/遗忘、任务触发/历史/取消与权限保持                       |
| 设置与品牌           | `pages/SettingsPage.tsx`、`components/settings/`、`src/runtime-config.ts`                                          | 保留模型、渠道、个人与系统设置；品牌 `appName` 和智能体 `aiName` 分别处理                    |
| Web 与桌面入口       | `web/src/utils/url.ts`、`web/public/manifest.webmanifest`、`electron/src/main/index.ts`                            | base path、Hash/Browser Router、PWA 和桌面数据位置连续可用                                   |

重要发现：`src/runtime-config.ts` 当前用 `ASSISTANT_NAME` 同时初始化站点名和智能体名；`electron/src/main/index.ts` 用 `app.setName(APP_NAME)`，窗口状态读取 `app.getPath('userData')`。更名需要分别处理这两处耦合。

已有测试包括 `web/tests/e2e/appearance.spec.ts`、`mobile-chat.spec.ts`、`web/src/stores/chat-source.test.ts`、`web/src/features/workspace-memory/model.test.ts`、`web/src/pages/MemoryPage.test.tsx` 和 `tests/runtime-appearance-config.test.ts`。沿用其行为契约，更新已批准变更的颜色/名称断言，不能通过删除断言掩盖回归。

## 3. 阶段总览

| 阶段                                | 依赖                  | 主要成果                                     | 完成条件                                                     |
| ----------------------------------- | --------------------- | -------------------------------------------- | ------------------------------------------------------------ |
| 0．成果保存与运行基线（已完成）     | 本计划进入执行        | 原分支检查点、新分支、隔离运行办法、基线记录 | 旧成果可恢复，真实后端基线与缺失项分明                       |
| 1．概念、来源与视觉契约（已完成）   | 0；生成前取得来源选择 | 关键页面设计稿、素材表、组件映射             | 用户已选核心组合；六张图与衍生状态交付，不冒称每图都单独获批 |
| 2．品牌与公共视觉体系（已完成）     | 1                     | 品牌、主题、基础组件、首屏同步               | 明暗/系统/偏好兼容与键盘操作通过                             |
| 3．聊天工作台与执行动效（已完成）   | 2                     | 页面壳、导航、对话、文件和工具面板           | 长内容可读，真实执行与重连状态准确                           |
| 4．认证与全站页面（已完成）         | 2；共用 3 的布局      | 初始化、管理、能力、记忆、任务、设置等       | 页面/状态矩阵逐项交付                                        |
| 5．素材、响应式与桌面整合（已完成） | 3、4                  | 正式资源、多端和 Electron 显示品牌           | 裁切/图标/动效/数据路径符合契约                              |
| 6．运行验收与反馈修正（已完成）     | 5                     | 真实截图、隔离示例、回归报告                 | 已执行证据可复现，缺凭据范围明确                             |
| 7．GitHub 更名与交付                | 6；目标名称可用       | 新仓库名、origin、链接与交付说明             | 远端身份核对成功，数据及历史保留                             |

不预填完成日期与测试通过数量。每阶段完成后更新清单、改动提交、实际证据与遗留项；不因首页看起来完成而跳过后续页面。

## 4. 阶段 0：成果保存与真实基线

**文件与产物：** 既有未提交清单、`docs/design/cobalt/`、`docs/design/yanling-protocol/baseline/`；新增 `baseline/environment.md` 记录版本、启动、权限与已验证路径，不记录秘密。

- [x] 重新执行 `git status --short --branch` 与 `git diff --stat`，逐项保存当前工作；仅按明确清单暂存源码、设计文档和测试，不使用 `git add -A` 混入运行数据。
- [x] 在原 `codex/frontend-cobalt` 创建本地检查点，再从检查点创建 `codex/yanling-protocol-redesign`；记录两个提交 ID，确认无文件被删除或遗漏。
- [x] 先核对后端初始化、数据库和渠道启动副作用，选用隔离运行目录或现有获准测试环境。当前 `DATA_DIR` 取决于 `process.cwd()`，不能假设存在可直接设置的 `DATA_DIR` 环境变量。
- [x] 隔离目录启动必须核对 Runner、容器资源、静态资源与配置的相对路径；使用显式入口、独立端口及独立空数据路径，不重置 `D:\miniclaw\data`，不复制真实密钥与渠道配置。
- [x] 启动真实后端与前端，使用测试账号补采工作台、设置、智能体、任务和权限基线；不具备运行条件的入口记为未覆盖。
- [x] 记录现有构建/测试问题及端口冲突；仅停止本任务启动的服务，保留用户已有进程。

**现有证据：** [本次基线记录](../../design/yanling-protocol/baseline/README.md) 包含最初 3 张截图及新补采的 24 张真实隔离后端运行截图；管理员初始化、未配模型、成员登录与权限拒绝均有记录。构建、15 项相关单测通过；浏览器首次 24/25，通过定向复跑的 1 项保留为时序敏感问题，未宣称全套绿色。

**验收：** 新分支来源清楚、旧成果可回看；环境与基线不足有记录。建议提交：`chore: preserve cobalt baseline before yanling redesign`。

## 5. 阶段 1：完整概念、生图来源与素材表

**文件与产物：** 在 `docs/design/yanling-protocol/` 新增 `visual-contract.md`、`assets.json`、`concepts/`、`sources/`；运行资源后续进入 `web/public/themes/yanling/`。

- [x] 首次需要生图时提供来源选择：当前内置生图（当前工具已提供该能力）、用户指定且实际可连接的服务、用户在外部生成后提供图片。只承诺实际能力；不要求为内置能力配置额外 API key。
- [x] 等待用户来源选择，期间继续梳理页面、构图与素材规格；不默认提交生图、不暗中切服务、不安装新付费服务。用户选定后沿用，不逐图重问。用户于 2026-10-19 选择内置生图。
- [x] 在已选 A+B 世界观内比较两种工作台构图：角色在右侧／角色在背景边缘，使用相同真实功能密度；不重开已认可的视觉方向。用户选择 B 作为工作台、A 的近景人物表现用于登录。
- [x] 制作登录、空白会话、长对话三种代表页面，并补浅色与手机构图。聊天稿包含真实存在的附件、停止、工具、文件入口；设计数据标明示例。生成稿额外出现的手机评价图标明确不进入实现范围。
- [x] 将认可稿固定为视觉契约：1440px 下主导航 72px、档案栏 248px、内容工具栏约 56px、右侧面板约 320px；窄于可读宽度改用覆盖抽屉。允许随实际稿调整的数值须记录变更理由。
- [x] 记录角色身份与出场位置、构图保护区域、材质、标题/正文层级、配色、裁切和允许变换；没有角色参考图片时不编造已看过的外貌细节。
- [x] 建立素材表：独立 Logo、桌面雨夜场景、手机裁切、按需透明角色、少量纹理；每项记录来源、参考、源/运行尺寸、alpha 要求、状态与使用组件。正式运行素材的未产出尺寸保留为空，不把概念稿当作运行素材。
- [x] 保存真实服务、提示词、输出文件、实际尺寸和返回的可分享回执；服务未提供的模型/请求 ID 记为未提供，不编造。生成的中文按钮文字仅作构图参考。

**验收：** 概念能够容纳长内容、表单和关键操作；用户选定来源与完整概念后才拆正式素材。许可不明的参考不进入公开运行资源。建议提交：`docs: define yanling visual contract and asset sources`。

## 6. 阶段 2：品牌、偏好与公共组件

**新建：** `src/product-brand.ts`、`web/src/config/brand.ts`、`web/src/features/appearance/preferences.ts`、`web/src/hooks/useMotionPreference.ts`、`web/src/components/brand/BrandMark.tsx`、`web/src/styles/yanling.css`、`web/src/styles/motion.css`。

**修改：** `src/runtime-config.ts`、`web/index.html`、`web/src/hooks/useTheme.ts`、`styles/globals.css`、`styles/appearance.css`、`components/common/{LogoLoading,PageHeader,EmptyState}.tsx`、`components/ui/`、`components/settings/PreferencesSection.tsx`、`web/src/components/layout/AppLayout.tsx`。

**接口决定：**

- `PRODUCT_BRAND` 为不依赖 Node/DOM 的只读对象：`name: '言灵序列'`、`englishName: 'Yanling Protocol'`、`repositorySlug: 'yftx293/yanling-protocol'`、`repositoryUrl`、`legacyName: 'Miniclaw'`；Web 与 Electron 通过适配文件引用，兼容各自 TypeScript 构建边界。
- `MotionLevel = 'full' | 'reduced' | 'off'`；`useMotionPreference()` 返回 `{ level, effectiveLevel, setLevel }`，系统减少动态限制实际强度，后台暂停另由场景层负责。
- `resolveColorScheme(stored: string | null): 'yanling'` 统一新品牌配色，不删除或重写历史配色存储；现有明暗/字体偏好继续读取。颜色选择 UI 改为新品牌方案，旧值保留供回退，不能产生两套主题类并存。
- 站点默认 `appName` 改为品牌常量；`aiName` 仍按原 `ASSISTANT_NAME` 和已有配置处理。无法区分来源的已保存 `appName` 保留，由外观设置手动更新。

- [x] 为外观纯函数及持久化行为补充测试：全新用户推荐深色；明确 light/dark/system 保留；历史/未知配色键不被删除；存储不可访问仍能操作；首屏脚本与 Hook 解析一致。
- [x] 扩展 `tests/runtime-appearance-config.test.ts`：新站点默认名为「言灵序列」、旧自定义站点名不变、修改站点名不改变 `aiName` 与头像。
- [x] 实现上述接口、品牌组件、语义变量、深浅主题及动效档位；`web/index.html` 预渲染同步，避免暖橙/白色闪屏。解析逻辑应保持单一行为契约，测试其首屏与运行一致。
- [x] 完成按钮/输入/选择/标签/菜单/弹窗/抽屉/提示/空态及焦点、禁用、忙碌、危险状态；保留事件、label、ARIA、test ID 和 Radix 行为。
- [x] 更新 `appearance.spec.ts` 的已批准视觉预期，保留系统主题监听、偏好刷新恢复、菜单和焦点行为断言。运行组件检查页的桌面与手机截图。

**验证：** `npm --prefix web run build`；`npx vitest run tests/runtime-appearance-config.test.ts tests/appearance-preferences.test.ts tests/follow-up-web-product-contract.test.ts`（偏好测试复用根测试入口）；`npm --prefix web run test:e2e -- appearance.spec.ts`。实际结果与边界见[本阶段验收](../../design/yanling-protocol/foundation/README.md)。

**验收：** 无首屏主题跳变，刷新后偏好不丢失，站点品牌与智能体身份分离。建议提交：`feat: add yanling brand and appearance system`。

## 7. 阶段 3：聊天工作台与真实执行动效

**修改：** `components/layout/{AppLayout,UnifiedSidebar,BottomTabBar,AgentWorkspaceGroup}.tsx`、`pages/ChatPage.tsx`、`components/chat/{ChatView,MessageInput,MessageList,MessageBubble,StreamingDisplay,ToolActivityCard,FilePanel,PreviewDialog,SessionSidebar,TerminalPanel}.tsx`。

**新建：** `components/scene/SceneLayer.tsx`、`components/scene/WorkspaceTransition.tsx`；`SceneLayer({ mode: 'welcome' | 'conversation', assetId: string })` 只负责装饰，不请求 API、不更改选中的 Agent；所有资源通过素材映射引用。

- [x] 为既有关键路径补浏览器断言：无工作区时新建/选择入口明确；快捷提示只填草稿；切换工作区不重复发送；流式消息滚动和停止维持既有语义。
- [x] 实现档案导航与会话布局，空白场景保护人物焦点；消息出现后使用稳定阅读面，背景不跟随每个 token 重绘。
- [x] 接入已有运行状态：等待、执行、工具、成功、失败和断线均有文字与静态标记；断线显示恢复中，不在未收到终态时演出成功。
- [x] 实现 220–320ms 工作区过渡、160–240ms 面板过渡和 100–160ms 操作反馈；关闭动效时内容立即显示，任何动画不阻止输入。
- [x] 检查文件树、代码块、图片/PDF 预览、终端、右键菜单、嵌套弹窗和滚动恢复；长文件名与长 URL 不挤掉主要操作。预览、终端权限入口与布局已检查，真实模型/终端执行未验证，详见本阶段验收边界。

**验证：** `npx vitest run web/src/stores/chat-source.test.ts`；`npm --prefix web run test:e2e -- mobile-chat.spec.ts`；新增 `web/tests/e2e/yanling-workbench.spec.ts` 验证切换/焦点/断线/动效契约。真实输出需要可用模型；无凭据时仅用标明来源的隔离事件验证布局和状态，不宣称模型联调通过。

**验收：** 空白与有内容均完整；右侧面板不遮发送/停止；真实重连与已完成运行准确区分。建议提交：`feat: redesign yanling conversation workbench`。

## 8. 阶段 4：认证与全站页面覆盖

**文件：** `web/src/pages/` 中下表页面，以及 `components/settings/`、任务/记忆/智能体对应组件。优先复用公共组件，不在大型 store 中夹带视觉配置。

| 路由族／页面                                    | 必须覆盖的状态与操作                                                         | 真实入口／权限                                             |
| ----------------------------------------------- | ---------------------------------------------------------------------------- | ---------------------------------------------------------- |
| `/login`、`/register`                           | 登录校验、提交中、错误、邀请及关闭注册                                       | `stores/auth.ts`、`src/routes/auth.ts`                     |
| `/setup`、`/setup/providers`、`/setup/channels` | 初始化、模型未配、渠道跳过/配置；不对现有后端重新创建管理员                  | 现有 setupStatus 与 AuthGuard                              |
| `/chat/:groupFolder?`                           | 无工作区、空白、有历史、流式、工具、长内容、离线、只读                       | chat/groups/files store 与 WS                              |
| `/agent-profiles`                               | 列表、搜索、新建/编辑、能力、模型、工作区关联与权限                          | agent-profiles store/routes                                |
| `/capabilities/{skills,mcp,plugins}`            | 三个子页的列表、详情、安装/配置、禁用、失败和授权                            | 各自 stores 与 routes；能力库不是 Agent 启用状态           |
| `/memory`                                       | 工作区切换、搜索、空白、编辑、版本冲突、遗忘与历史                           | `features/workspace-memory/`、`src/routes/memory.ts`       |
| `/tasks`                                        | 新建/编辑、时区、下一次运行、暂停/恢复、运行历史、失败与回收站               | tasks store/routes                                         |
| `/usage`、`/billing`                            | 加载、无数据、真实统计/价格字段、图表和权限                                  | usage/billing store/routes，不添加支付业务                 |
| `/monitor`                                      | 连接/运行状态、无数据、异常与系统配置权限                                    | `manage_system_config` 与 monitor store                    |
| `/users`                                        | 管理员、邀请、审计可见性与受限成员                                           | 任一现有 `manage_users/manage_invites/view_audit_log` 权限 |
| `/settings`                                     | 模型、注册、外观、系统、主智能体、Host、账单、个人、偏好、渠道、安全、关于   | 以当前 SettingsPage 的 tab 和权限分流为准                  |
| 兼容入口                                        | `/groups`、`/skills`、`/mcp-servers`、`/plugins`、旧 settings tab、Hash 路由 | 延续 App.tsx 与 SettingsPage 的重定向，不生成重复页面      |

- [x] 将表内每项落实到页面/状态记录与截图编号，复用现有真实数据入口；表格不为露出背景而删列。
- [x] 完成登录/注册/初始化的雨夜视觉，使用真实表单；宣传文字依当前能力核对，不保留未经核实的量化或单一模型承诺。
- [x] 按智能体 → 能力 → 记忆 → 任务 → 设置 → 统计/管理的顺序接入统一体系，保留搜索、筛选、校验、保存、权限与危险操作确认。
- [x] 在隔离环境验证管理员、普通成员、强制改密、尚未配置模型等真实分支；受限入口仍由业务授权决定，不能仅隐藏导航。
- [x] 运行现有记忆、路由与受影响配置测试；为修改过的表单/异步行为补回归。纯颜色与图片替换不写镜像样式测试。

**验证：** `npm --prefix web run build`；`npx vitest run web/src/features/workspace-memory/model.test.ts web/src/pages/MemoryPage.test.tsx tests/routes-agent-profiles.test.ts`；浏览器逐行执行页面矩阵。建议提交按页面族拆成 `feat: restyle yanling ...`，每个提交均可运行。

## 9. 阶段 5：正式素材、响应式与 Electron

**文件：** `web/public/themes/yanling/`、`web/public/icons/`、`web/public/manifest.webmanifest`、`web/public/sw.js`、`web/scripts/generate-icons.js`、`electron/src/main/brand.ts`、`electron/src/main/index.ts`、`electron/package.json`、`electron/electron-builder.yml`、`electron/assets/`。

- [x] 由认可概念生成最小正式素材集，保存原图，场景/人物/装饰/DOM 分层；透明素材验证真实 alpha，24/32/48px 检查 Logo 与图标。
- [x] 桌面/手机按保护区域裁切；不压扁人物、不把按钮和文字烘焙进图片。加载失败保留可用静态底色，场景图延迟加载。
- [x] 1440、1280、1024、768、390 和 320px 检查布局，包含 1024×768、短视口模拟键盘和原生 Electron 200% 缩放；保留安全区处理、原生滚动和可触控主要操作。实体手机键盘/刘海未验证，不能以缩短视口代替实体设备验收。
- [x] 统一深浅/系统主题、动效档位和页面后台暂停；表单焦点、Popover、Drawer、Dialog 分层不靠无限增加 z-index 修补。
- [x] Electron 更新显示名称与资源，显式保持原数据路径；保留 `cc.miniclaw.desktop` 安装身份、`window.miniclawDesktop`、IPC 与环境变量。新增显示名不能改变用户数据目录和升级识别。
- [x] PWA 保持现有 origin、scope/start URL 与身份语义，更新图标资源版本；验证生产刷新、已打开页面断网恢复及再次加载品牌。沿用既有 Service Worker 退休策略，冷启动离线仍不支持；不把静态 manifest 检查称为真实安装验证。
- [x] 实际启动 Windows Electron，对比旧/新 Main 的默认 `userData`、窗口状态、后端 URL 与单实例行为；隐藏原生窗口适配器的证据边界见集成记录，未执行安装升级。

**实际交付：** [集成验收](../../design/yanling-protocol/integration/README.md)：23 项素材审计、35 项相关 Vitest、60 项浏览器回归、6 项原生及 4 项生产 Web 检查通过，22 张分类截图。Web、桌面构建及类型检查通过。公开角色权利、实体手机与 PWA/桌面安装未在本阶段验证。

**验证：** `npm run desktop:typecheck`、`npm run desktop:build`、`npm --prefix web run build`；使用所选生图服务实际结果核对素材表；需要时执行 skin-craft 的 `scripts/audit_assets.py`（先检查 Python/Pillow 可用性，不为审计无故更改全局环境）。建议提交：`feat: integrate yanling assets and desktop branding`。

## 10. 阶段 6：运行截图、回归与反馈修正

**新增：** `docs/design/yanling-protocol/runtime/`、`fixtures/`、`verification.md`、必要的只读 `index.html` 图册。设计稿放 `concepts/`，三类图明确分开。

- [x] 使用实际服务与隔离账号采集登录、工作台空白/长对话/文件抽屉、智能体、能力三页、记忆、任务、设置、用量/账单/管理等截图；等待字体及必要图片加载。
- [x] 桌面深浅和手机覆盖代表状态；其他路由至少逐页查看并记录结果。固定视口、主题与状态后进行前后对照。
- [x] 标记证据：生成设计图只证明目标；真实截图证明当时渲染；隔离 GET fixture 证明受控状态布局；浏览器操作与网络记录证明实际行为。不得拦截写请求伪造保存成功。
- [x] 对比顺序为构图/比例 → 人物裁切/材质 → 字体层级 → 状态/交互；按具体问题批量修正，再复核受影响页面，避免无限全站抛光。
- [x] 验证键盘、焦点恢复、Escape、长内容、权限、离线/重连、减少动态、无横向溢出、图片解码/404/pageerror；日志不含凭据或私人会话。
- [x] 记录环境与测量结果，检查流式回复时场景层未重复重绘、后台动效停止、首次操作不依赖大图；不提前声称固定帧率。
- [x] 运行相关构建与测试，记录既有失败/新增失败/基础设施问题；缺少模型、外部渠道、Docker 或真实安装环境时列明未验证项目。
- [x] 已记录对应视觉版本和资源引用的回退办法，保留无关修复与用户编辑；本阶段没有收到回退请求，未执行回退或全仓库 hard reset。

**验证命令：** `npm run build:all`；`npm run desktop:typecheck`；`npm run desktop:build`；`npm --prefix web run test:e2e`；`npm run docs:check`。先执行阶段相关测试，最终再执行该组合；失败后只根据新改动或未决问题重跑必要范围。

**实际验收：** [第七阶段运行验收](../../design/yanling-protocol/runtime/README.md)：50 张当前运行截图、56 项分类图册；修复终审确认的两项 P2，17 个文件 127 项单测及完整浏览器 67 项通过。组合构建与桌面检查通过，未验证的外部集成与安装明确列出。README 产品图使用真实运行截图。源码/证据提交 `80dd572`，修复与最终记录在后续提交中。

## 11. 阶段 7：GitHub 更名和最终交付

**文件：** 根/Web/Electron/Runner 的包元数据与对应 lockfile、README、CLAUDE、文档链接、实际存在的自引用、必要的工作流标签。历史设计记录保留其历史名字，不机械覆盖所有 miniclaw 字符串。

- [x] 读取现有 origin 与 GitHub 仓库身份、权限、目标名字可用性；`yftx293` 账号不改。原请求已授权仓库更名，无需再次索取同一授权。
- [x] 前端结果可审阅且阶段 6 完成后执行仓库 rename，再更新本地 origin 为 `https://github.com/yftx293/NibelClaw.git`。仓库更名影响全部分支，不能用前端分支隔离。
- [x] 核对新地址的仓库 ID、历史、权限、默认分支、Git 读取及文档链接；失败则记录已经执行到哪一步，不宣称更名成功。
- [x] 分别检查自引用与兼容标识：旧 GHCR 镜像名、环境变量、工具前缀、备份文件名、App ID 和已有存储键不随仓库名盲改。镜像迁移如确有需要另列方案，不能让现有部署拉取失败。
- [x] 更新包名/仓库字段与对应 lockfile，保持版本和依赖不因更名漂移；重新执行有关构建及 `docs:check`。仓库介绍与可见素材声明一并核对。
- [x] 交付源图、运行素材、提示词/回执、视觉契约、组件映射、真实截图、启动说明与未验证范围；沿用软件许可证并分别声明美术素材来源。

**完成边界：** 本地改造完成、远端更名、分支推送、CI、默认分支合并、桌面打包/安装、部署是不同状态，逐项据实说明。当前任务不默认发布安装包、部署或合并默认分支；需要推送时明确目标分支，不能强推。

## 12. 重点审阅与风险归属

| 容易遗漏的条件                            | 预期行为                               | 负责阶段及验证                                        |
| ----------------------------------------- | -------------------------------------- | ----------------------------------------------------- |
| localStorage 不可用、未知旧值、首次与刷新 | 界面可操作、首屏无闪变、旧值保留       | 2；偏好单元测试 + 首屏/刷新浏览器断言                 |
| 已有自定义站点/智能体身份、桌面用户目录   | 品牌更新不覆盖身份、不打开空白配置     | 2、5；runtime-appearance 测试 + Electron 实际路径检查 |
| 流式长消息期间切换/断线与工具执行         | 不重复发送、不提前完成、恢复准确       | 3；workbench 行为测试 + 实际 WS/隔离事件分别标记      |
| 手机键盘、200% 缩放、嵌套预览与弹窗       | 操作可见、焦点可回、内容可滚动         | 3、5、6；mobile-chat 回归 + 同视口截图                |
| 普通成员、强制改密、缺模型和缺渠道凭据    | 权限不能绕过、明确配置入口、不伪造成功 | 4、6；认证/权限浏览器用例 + 未验证清单                |

## 13. 本轮文档交付检查

- [x] 复用已认可设计，读取 skin-craft 及相关参考，不重新询问用途与视觉方向。
- [x] 核对主要源码、路由、设置分流、运行事件、品牌耦合、测试入口与启动命令。
- [x] 启动前端并查看当前界面，保存 3 张明确分类的基线截图；未启动现有后端、提交表单或调用模型。
- [x] 给出阶段依赖、文件与接口、页面状态、素材来源选择、真实截图验收及更名兼容顺序。
- [x] 阶段 0 已完成，原分支检查点、新分支、隔离运行和基线证据已交付。
- [x] 阶段 1 已完成；用户已选内置生图与核心组合，六张概念和图册、来源、素材规格已交付。
- [x] 阶段 2 已完成；品牌、偏好与公共组件落地，测试及运行证据已交付。
- [x] 阶段 3 已完成；雨夜档案工作台、执行状态、交互及隔离/真实运行证据已交付。
- [x] 阶段 4 已完成；认证、全设置标签与业务页接入统一体系，101 项相关单元/路由测试、51 项浏览器回归及 82 张分类截图已交付。
- [x] 阶段 5 已完成（用户第六阶段），正式分层素材、六档响应式、PWA 资源与 Electron 显示品牌及兼容验证已交付。
- [x] 阶段 6 已完成（用户第七阶段），正式版本全站运行、分类截图图册、回归与两项 P2 修复已交付。
- [x] 阶段 7 已完成（用户第八阶段）：GitHub 仓库与本地产品更名为 NibelClaw，交付当前运行截图和兼容性记录。推送、合并与发布仍是独立动作。
