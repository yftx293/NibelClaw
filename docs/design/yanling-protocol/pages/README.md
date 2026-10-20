# 第五阶段：认证、设置与全部业务页面

完成日期：2026-10-20。对应开发计划的**阶段 4**（计划从阶段 0 起算），在 `codex/yanling-protocol-redesign` 延续已认可的 B 工作台 / A 近景登录构图。沿用 skin-craft 的原生 React 路线。

## 本次落地

- 登录、注册、创建管理员、模型和渠道引导共用 `AuthShell`：独立人物影像、雨线、衬线标题、档案表单与真实错误状态。人物和控件分别渲染，手机调整裁切；后台暂停环境效果，减少/关闭动态沿用全站偏好。
- 智能体、能力库、记忆、任务、用量、账单、监控、用户及设置共用执行档案页眉、金属分栏和哑光阅读面。页眉 01–09 是页面索引，不是运行指标。列表、表格、价格字段、筛选和操作未为装饰删减。
- 设置的全部现有标签、能力安装/配置弹窗、任务表单及计费组件接入同一材料体系。计费组件的普通灰色改为主题语义变量，保留成功、警告与错误语义。
- 关闭注册时，直接注册链接呈现“当前暂未开放注册”；登录 401 以中文提示呈现。任务弹窗复用现有 Dialog，支持焦点约束、Escape 和返回入口。
- 保留认证 API、权限、设置重定向、旧路由、Hash 路由、真实执行链路、用户保存的站点名称及智能体身份。关于页更新产品品牌；仓库入口仍指向实际存在的 Miniclaw 地址，远端改名属于后续阶段。

## 运行截图

以下均为真实前端渲染；带 `fixture-` 的文件使用隔离 GET 状态响应，**不能证明对应外部服务、模型或真实用量**。其余截图访问真实隔离后端。图像不是生成概念稿。

![登录深色](screenshots/login-dark.png)

![设置](screenshots/settings-preferences.png)

完整截图与来源见[截图索引](screenshots.md)。本阶段共 82 张唯一截图；[基本页面报告](capture-report.json)、[业务状态报告](states-report.json)、[窄屏与详情报告](matrix-report.json)、[补充操作报告](extras-report.json)分别记录实际地址、视口、异常及来源。采集无 `pageerror`、页面横向溢出或图片解码失败；这些指标不代表每个长页面的所有位置均已人工审阅。

## 页面与状态覆盖

| 页面族                 | 本阶段证据                                                                                                                                                                | 保留的流程与验证范围                                                                                                                                             |
| ---------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 登录、注册             | `login-dark/light/390/320`、`register`、`register-320-scrolled`、`login-error`、`fixture-registration-closed`                                                             | 真实表单登录；校验、忙碌、防重复、错误与邀请/关闭状态由浏览器回归覆盖。320px 滚到提交操作，矮屏登录可滚动。                                                      |
| 初始化、模型与渠道引导 | `fixture-initialization`、`providers-missing-model`、`channels-onboarding`、`channels-320`                                                                                | 已有数据库没有重建管理员。首次创建界面使用只读状态样例；缺模型在真实隔离环境切换 skip 标记并恢复。渠道添加与跳过入口保留，无渠道凭据联调。                       |
| 聊天                   | 上一阶段[工作台验收](../workbench/README.md)及本次相关 E2E                                                                                                                | 空白、长内容、工具/流式事件、断线、面板、权限与草稿隔离维持；不宣称真实模型执行成功。                                                                            |
| 智能体                 | `agents`、`agents-create`、`agents-blank-draft`、`agent-configured-identity/capabilities`、`agents-320`                                                                   | 真实创建配置、列表选择、提示词/能力/模型和工作区治理；既有 DOM/路由回归。当前源码无独立智能体搜索框，未添加虚构功能。                                            |
| Skills、MCP、Plugins   | `capabilities-*`、`skills-install`、`mcp-configure`、`fixture-skill-detail-disabled`、`fixture-mcp-authorization`、`fixture-plugin-warning`及各 320px 图                  | 原安装、来源、配置、禁用与权限逻辑保留；详情/长内容/授权/缺文件示例通过 GET fixture 展示，无真实安装或外部服务器连接。能力库状态不等于 Agent 已启用。            |
| 记忆                   | `memory`、`memory-edit-history`、`memory-conflict`、`memory-forget-confirm`、`memory-forgotten`、`fixture-memory-readonly`、`memory-320`                                  | 真实创建、并发修改产生 409、保留草稿、修订记录、遗忘确认与成功；现有测试覆盖工作区切换、搜索和异步隔离。只读样例不修改数据。                                     |
| 任务                   | `tasks`、`task-create-manual`、`task-paused-detail`、`task-trash`、`task-form-320`                                                                                        | 真实创建未来七日的一次性任务并立即暂停，随后移回收站，未执行；详情、时区、下一次运行、空日志与编辑入口保留。运行失败状态沿用现有任务契约测试，未生成假运行结果。 |
| 用量、账单             | `usage`、`fixture-usage-error/chart`、`billing-overview-enabled`、`billing-pricing-empty`、`billing-plan-form`、`billing-*`                                               | 真实无数据和管理子页、完整价格表单；图表/错误为已标明样例。隔离计费开关临时启用后恢复；没有购买、充值或新增支付业务。                                            |
| 监控                   | `monitor`、普通成员真实 403                                                                                                                                               | 展示当前真实服务状态与 Docker 未就绪提示，不拉取镜像或启动容器；管理权限保持。                                                                                   |
| 用户、邀请、审计       | `users`、`users-invites/audit`、`member-restricted-users`、`password-restricted-users`、`users-320`                                                                       | 管理标签与实际用户数据；新建无管理权限的隔离成员并真实登录，管理页回聊天、管理 API 返回 403；强制改密账号进入安全页。                                            |
| 设置                   | `settings-claude/registration/appearance/system/main-agent/host-integration/billing/profile/preferences/my-channels/security/about`、`settings-390/light/1024-large-text` | 全部现有设置标签与按权限分流。自定义名称、智能体身份、保存操作、偏好持久化和危险确认保留。                                                                       |
| 兼容入口               | `yanling-pages.spec.ts`                                                                                                                                                   | `/groups`、`/skills`、`/mcp-servers`、`/plugins`、旧设置标签及 iOS 独立模式 Hash 跳转回归。没有复制第二套页面。                                                  |

## 检查与审查

- 11 个相关 Vitest 文件，101 项通过：记忆模型/DOM、智能体路由/DOM、设置结构、模型配置、用量、任务状态及外观兼容。
- 浏览器整组回归 51/51 通过，含本次 8 项页面回归及既有 43 项工作台/外观/移动预览回归。前端 TypeScript 与生产构建通过；仍有既有大于 500kB 的 chunk 警告。文档、格式和 diff 检查通过。
- 独立审查发现认证壳缺少滚动容器：全局 body 锁滚动后，手机注册按钮落到屏外。已先复现失败，再建立 `100dvh` 独立滚动壳；登录、注册和渠道引导的滚动/按钮可达用例 RED→GREEN。采集器同步增加认证页底部可达断言。
- Windows 路由测试原本未关闭 SQLite，清理临时目录发生 EPERM。只修正测试 teardown，在删除它创建的临时目录前关闭数据库，没有改业务数据库。
- 早期采集中的任务 2099 年时间超出既有 Schema 范围，以及计费开关误用一般配置入口，均被真实接口返回 400；采集脚本已按真实 Schema 和独立计费权限接口修正。当前报告为成功重采，旧尝试不能计为通过。

```powershell
npx vitest run web/src/features/workspace-memory/model.test.ts web/src/pages/MemoryPage.test.tsx tests/routes-agent-profiles.test.ts tests/frontend-settings-information-architecture.test.ts tests/provider-model-settings.test.ts tests/frontend-usage-experience.test.ts tests/agent-profiles-page-dom.test.tsx tests/frontend-task-run-status.test.ts tests/appearance-preferences.test.ts tests/runtime-appearance-config.test.ts tests/follow-up-web-product-contract.test.ts
$env:PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH='C:/Program Files/Google/Chrome/Application/chrome.exe'
npm --prefix web run test:e2e -- yanling-pages.spec.ts appearance.spec.ts mobile-chat.spec.ts yanling-workbench.spec.ts
npm --prefix web run build
npm run docs:check
```

启动方式沿用[隔离环境记录](../baseline/environment.md)。采集器先验证后端进程标记的 cwd 与端口；会话文件只存忽略的 `data/yanling-phase0-runtime`，不提交账号密码或 Cookie。

```powershell
node docs/design/yanling-protocol/pages/capture.mjs
node docs/design/yanling-protocol/pages/capture.mjs --states
node docs/design/yanling-protocol/pages/capture.mjs --matrix
node docs/design/yanling-protocol/pages/capture.mjs --extras
```

后面三项会在已验证的隔离环境创建测试记录，或暂时修改并恢复配置；不能用于真实部署。不同采集模式顺序执行，避免临时配置相互干扰。

## 素材与边界

新增认证源图见 [assets/generation.md](assets/generation.md)，包含内置服务、实际输出名与完整提示词；[asset.json](asset.json)记录源图和运行 WebP 的 SHA-256、尺寸及用途。运行文件为 `web/public/assets/yanling/auth-portrait.webp`，1024×1536、231602 字节，由独立无 UI 源图等比编码而来。没有把概念稿中的控件烘焙到页面。

这是龙族/楚子航主题的 AI 生成候选，第三方角色公开分发权利尚未核验，当前为本地实现。正式资产、Electron/PWA、性能及公开来源检查仍在后续计划阶段；没有在本阶段推送、更改 GitHub 仓库名或部署。模型、Docker Runner 和外部消息渠道未完成真实联调。
