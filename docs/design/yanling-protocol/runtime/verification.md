# 运行验收记录

日期：2026-10-20。执行开发计划阶段 6（用户第七阶段），不是远端更名阶段。相关源码与素材来自已完成的阶段 2–5；本次主要增加当前正式版本的全站证据、可复现检查及测试端口修正。

## 环境与证据边界

Windows x64，Node `24.14.0`、Chrome `155.0.8059.82`。隔离 backend cwd 为 `D:/miniclaw/data/yanling-phase0-runtime`，端口 3107，API/数据库与真实用户数据分离；沿用测试账号 `phase0_admin`、既有普通成员和强制改密成员会话。凭据仅保存在忽略目录，不写入报告。

生产页面从隔离 cwd 的 `web/dist` 提供；测试专用 Vite 使用 5180。启动前发现 5173 属于 `D:/Projects/wangxunshixun/day2/frontend`，没有停止它。Playwright base URL、精确源 API mocks 和 HMR clientPort 现在能一起选择测试端口，默认 5173 保持；显式测试源只接受无凭据的本地 HTTP 根 origin。

| 分类         | 当前证据                                    | 证明范围                                                                         |
| ------------ | ------------------------------------------- | -------------------------------------------------------------------------------- |
| 真实运行     | 44 张，含实际断网、装饰图尚未返回及存储拒绝 | 构建后 React、真实隔离 API、当时的路由和界面状态                                 |
| 只读隔离示例 | 6 张，名称以 fixture- 开头，页面有标记      | 完整生产页面中的受控长对话、文件和初始化布局；不证明真实模型输出或新建管理员成功 |
| 生成概念     | 图册单独列出 3 张既有概念                   | 用户认可的目标构图，不是产品执行证据                                             |
| 先前版本     | 图册单独列出 3 张既有 1440×960 截图         | 同视口构图对照；运行时间和素材不同，不作像素一致承诺                             |
| 既有原生验收 | 上一阶段 native-report.json                 | 实际 Windows Electron Main/Preload 的隐藏窗口验证；不是本次安装包验收            |

[页面报告](capture-report.json)有 47 张采集记录，另 2 张行为截图见[交互报告](interaction-report.json)，1 张存储拒绝截图见[生产修复报告](production-fixes-report.json)。[图册清单](gallery-manifest.json)共 56 项，[图册验证](gallery-report.json)确认全部解码、分类过滤、放大、Escape 与焦点返回。

## 页面与状态矩阵

| 页面族               | 本次实际证据                                                                                                                        | 补充范围 / 未验证                                                                                |
| -------------------- | ----------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------ |
| 登录、注册           | login-dark/light/390、register-dark                                                                                                 | 注册旧入口实际跳转 `/login?tab=register`，没有当成第二套页面；校验/忙碌/关闭注册由浏览器回归验证 |
| 初始化、缺模型、渠道 | fixture-initialization、providers-missing-model、channels-dark                                                                      | 初始化只覆盖 GET 状态；缺模型通过实际隔离配置临时关闭 skip，截图后恢复；不填写凭据或连接渠道     |
| 工作台               | workbench-dark/light/390                                                                                                            | 实际 Home 工作区、空白主会话；保存的 Agent 名仍为 Miniclaw，不覆盖用户身份                       |
| 长对话、文件和预览   | fixture-conversation/light/390、fixture-files、fixture-file-preview                                                                 | 生产 App 的 GET 消息/文件状态；没有拦截写请求伪造成功。代码、表格、长文本与文件为明确示例        |
| 智能体               | agents-dark/390                                                                                                                     | 真实配置页；自动 effective-capabilities POST 是既有能力预览，不是创建或模型执行                  |
| 能力三页             | skills-dark/390、mcp-dark、plugins-dark                                                                                             | 真实安装前/空白状态；详情、授权及失败仍参考上一阶段分类记录，未安装外部能力                      |
| 记忆                 | memory-dark/390                                                                                                                     | 真实隔离记忆记录；修订冲突、遗忘、异步与 DOM 行为由相关测试及上一阶段实际操作覆盖                |
| 定时任务             | tasks-dark/390                                                                                                                      | 当前任务 0、回收站记录；不创建新任务或触发 Runner。暂停/失败/回收站逻辑沿用已有测试              |
| 用量                 | usage-dark                                                                                                                          | 真实无数据，不填造 token/成本；上阶段只读图表/错误示例另列                                       |
| 账单                 | settings-billing、billing-enabled                                                                                                   | 实际隔离开关暂时开启后恢复，余额/记录来自测试数据库；没有充值、支付或创建套餐                    |
| 监控                 | monitor-dark                                                                                                                        | 真实运行状态和 Docker 未就绪；未启动 Docker 或拉取镜像                                           |
| 用户、邀请与审计     | users-dark、users-invites、users-audit                                                                                              | 管理员真实可见内容；不添加用户、邀请码或权限                                                     |
| 权限分流             | member-restricted-users、password-restricted-users                                                                                  | 真实成员 `/users`→`/chat`，强制改密→`/settings`；两类用户的管理 API 均真实返回 403               |
| 设置                 | settings-{claude,registration,appearance,system,main-agent,host-integration,billing,profile,preferences,my-channels,security,about} | 12 个现有标签逐一采集；preferences 另有 light/390。没有另造配置业务                              |
| 兼容入口             | 全套 E2E                                                                                                                            | 旧能力/设置入口及 iOS 独立模式 Hash 路由继续受原断言保护                                         |

本次 6 条非 2xx 记录全部分类保留：匿名认证 `/api/auth/me` 五次 401（含补采初始化），以及强制改密用户 `/api/billing/status` 一次 403。它们符合实际权限分支，不是隐去的图片错误。页面触发的 3 次 effective-capabilities POST 是原能力计算接口；另有真实隔离账单/skip 开关的更改与恢复，报告记录成功状态。没有消息发送、模型执行、支付或伪造保存成功。

## 视觉对照与操作

依次看构图与比例、人物裁切、字体和材料、真实状态。浏览了 4 张全站总览及登录、工作台、浅色、模型设置、手机任务/记忆、长对话、文件预览、模型/渠道引导的原尺寸截图。47 张页面每行都有自动指标与缩略审阅；长页面未冒称每个滚动位置都已逐像素审阅。

- 工作台与先前 `workbench/screenshots/runtime-empty-dark.png` 均为 1440×960：保留 72+248px 档案结构，正式环境与透明人物分层，文字和人物焦点没有互相覆盖。人物下部位于输入框后的裁切为该构图允许范围；手机隐藏站姿人物，保留环境和主要操作。
- 登录与先前 `pages/screenshots/login-dark.png` 均为 1440×960：近景人物和原生账号表单保持分开，正式龙焰标志替代候选标志。表单在独立滚动壳内，手机/短视口与注册底部可达由既有回归验证。
- 模型设置与先前同视口页面对照：正式雨夜页眉接入，表单继续使用稳定哑光面；长对话不在人物背景上直接排正文。金色定位和暗红动作保留，浅色使用冷灰纸面。
- 文件在 1024px 使用抽屉；嵌套预览的焦点约束、Escape、关闭后返回原控件、PDF/图片/媒体操作由整套浏览器回归覆盖。图册本身也实际验证 Escape 和焦点返回。

未发现需要再改变整套构图的明确遮挡问题，因此没有借验收重开设计方案。用户此前的审美反馈已由工作台/全站/正式素材阶段落实；本次结果仍需用户查看，不预写“用户已满意”。如需回退，按文件恢复对应视觉及映射，不清空用户数据或 hard reset 整个分支。

## 运行测量

| 检查             | 实测                                                                        | 限制                                                                                      |
| ---------------- | --------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------- |
| 大图未返回时输入 | 3 个装饰请求挂起，场景 naturalWidth=0，草稿可填写；513ms                    | 本机单次冷上下文的自动化墙钟时间，不是固定性能承诺                                        |
| 流式事件与场景   | 40 次受控增量，249ms，场景 DOM 变更 0，节点保持，工具状态 tools             | 既有生产 ChatView + store 事件；不是实际模型 token 速率、React render 次数或 GPU 绘制次数 |
| 脚本执行         | 上述窗口 CDP ScriptDuration 差值 0.088s                                     | 单次样本，仅供定位回归，不据此承诺 FPS                                                    |
| 后台处理         | 模拟 visibilitychange 后 data-paused=true，雨线 animation-play-state=paused | 显式模拟，不冒称验证操作系统实际后台调度                                                  |
| 断网恢复         | 实际生产页面保留未发送草稿，在线后仍在；刷新恢复 `/chat/main`               | 只承诺断网前后保留，未承诺刷新持久化草稿                                                  |

明暗/系统、存储失败、动效档位、媒体查询、短视口和长文本已有 E2E 完整覆盖。没有进行高频场景再生成，未新增视频或动效依赖。PWA 保持既有 Service Worker 退休策略；冷启动离线未支持，安装与实体手机仍未验证。

## 构建、回归与失败记录

- `npm run build:all`：Backend/Web/Agent Runner 通过。Web 仍有既有大于 500kB chunk 警告，没有通过提高警告阈值掩盖。
- `npm run desktop:typecheck` 与 `npm run desktop:build`：通过；没有重新声称打包、签名、安装或 macOS/Linux 验收。
- 17 个相关 Vitest 文件，127/127；含 origin/HMR 4 项 RED→GREEN 及已有 route-restore 行为回归。
- 最终全套浏览器回归 67/67（3 workers），包含终审修复的 7 项新回归。第一轮为 59/60，1 项导航时 Chrome Page crashed；该项单跑通过，中间一轮 60/60，终审后补边界用例并再次全套通过。原始失败不能改写为首次全绿。
- 运行交互 4 项、图册解码/分类/放大/键盘检查通过；构建、文档和格式/diff 检查作为独立证据，不等同于用户审美认可。

采集初次把 `/register` 当独立路径导致断言失败，已按源码保留跳转；强制改密 403 和能力预览 POST 也按实际接口分类。一次文件预览定位器误指向 dialog title，改为文件按钮；图册名称因图片 alt/标题重复而用稳定 data-label 定位。这些均是验证脚本问题，没有据此改动产品权限、保存或预览逻辑。

测试切到 5180 时，Vite HMR 原先硬编码 5173，实际错误栈指向 `@vite/client`。新增环境变量和测试服务器传递，观察失败后通过；没有忽略 pageerror。当前交互报告 errors=[]。

## 独立终审与修复

一次全量分支终审覆盖 `8e06060..80dd572`，当前阶段范围为 `3fa10da..80dd572`。无 Critical；两项 Important/P2 均为原有边界问题，通过单次修复完成，不再安排第二次审查。

1. **异步发送清空新草稿。** 回归实际观察到 A 发出后切 B，A 成功回调将 B 值改为空；同会话等待期间编辑也被清空，迟到的失败提示还会显示在 B。现按提交上下文、编辑版本及已保存快照归属清理；仅移除已发送附件，保留后来添加的图片、草稿和其他会话保存计时器。新增隔离组件回调用例覆盖成功、失败、离开/返回编辑和旧缓存替换，不模拟网络写成功。
2. **存储拒绝导致工作台不可用。** 完整工作台在 getItem/setItem 抛 SecurityError 时没有输入框，先复现失败。密度按用户使用会话内后备值，渠道横幅读写失败仍能关闭，路由恢复方法级读写异常安全返回。桌面 1440px 与手机 390px 的完整 App 回归通过；真实生产 3107 使用原隔离登录态、不 mock 响应也通过输入、切密度和关横幅检查。

独立审查的非 2xx 次数说明已同步补采初始化后的一次 401。没有剩余未处理的 Critical/Important 或 Deferred minor。审查不评价真实模型/渠道/Docker 成功、实体手机/安装兼容、用户最终审美和下一阶段远端操作；这些限制继续明确保留，不能推导为验收成功。

## 复现

沿用[隔离启动说明](../baseline/environment.md)。后端必须改变 cwd 进行隔离，不能从仓库根启动并假设 DATA_DIR 环境变量有效。先构建，将 Web 产物复制到验证过的隔离 runtime/web/dist 后启动实际服务。不要复制真实模型/渠道凭据。

```powershell
npm run build:all
npm run desktop:typecheck
npm run desktop:build
node docs/design/yanling-protocol/baseline/start-isolated-backend.mjs
# 另一个终端：
$env:VITE_API_PROXY_TARGET='http://127.0.0.1:3107'
$env:VITE_WS_PROXY_TARGET='ws://127.0.0.1:3107'
$env:VITE_HMR_CLIENT_PORT='5180'
npm --prefix web run dev -- --host 127.0.0.1 --port 5180 --strictPort
# 已有隔离账号会话后：
node docs/design/yanling-protocol/runtime/capture.mjs
node docs/design/yanling-protocol/runtime/capture.mjs --supplement
node docs/design/yanling-protocol/runtime/verify-runtime.mjs
node docs/design/yanling-protocol/runtime/verify-production-fixes.mjs
node docs/design/yanling-protocol/runtime/build-gallery.mjs
node docs/design/yanling-protocol/runtime/verify-gallery.mjs
$env:PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH='C:/Program Files/Google/Chrome/Application/chrome.exe'
$env:PLAYWRIGHT_BASE_URL='http://127.0.0.1:5180'
npm --prefix web run test:e2e -- --workers=3
npx vitest run tests/frontend-e2e-config.test.ts tests/desktop-branding.test.ts tests/electron-shell-contract.test.ts tests/frontend-pwa-retirement.test.ts tests/route-restore.test.ts web/src/features/workspace-memory/model.test.ts web/src/pages/MemoryPage.test.tsx tests/routes-agent-profiles.test.ts tests/frontend-settings-information-architecture.test.ts tests/provider-model-settings.test.ts tests/frontend-usage-experience.test.ts tests/agent-profiles-page-dom.test.tsx tests/frontend-task-run-status.test.ts tests/appearance-preferences.test.ts tests/runtime-appearance-config.test.ts tests/follow-up-web-product-contract.test.ts web/src/stores/chat-source.test.ts
npm run docs:check
```

capture 会在已核对的隔离环境临时更改并恢复账单/skip，不适用于真实部署。其他写请求不拦截为假成功；fixtures 只覆盖 GET。浏览器会话文件位于忽略的 runtime，不随源码提交。测试和截图完成后只关闭本任务服务，保留原先占用 5173 的其他项目。

下一阶段仍为 GitHub 更名与最终交付；本记录不证明远端已更名、CI 已执行或分支已推送。
