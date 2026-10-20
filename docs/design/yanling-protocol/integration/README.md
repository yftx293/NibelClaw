# 第六阶段：正式素材、响应式与桌面整合

完成日期：2026-10-20。对应开发计划的**阶段 5**，BASE `001c5db`，分支 `codex/yanling-protocol-redesign`。延续 skin-craft 原生 React 路线及已认可的 B 工作台 / A 近景登录构图。

## 本次结果

雨夜哥特城市、透明楚子航人物和金色龙焰标志分别成为独立资源。工作台保留左侧文字保护区，右侧人物与环境分层；有消息时进入稳定阅读面。窄屏及内容容器不足 760px 时隐藏人物，使用独立手机环境裁切。登录沿用上一阶段近景人物，新增较小手机资源。人物不拉伸，表单、文字和点击区域仍是 DOM。

Web、PWA、加载标志、Apple、Windows ICO 和 macOS ICNS 使用同一龙焰源图。Electron 显示名称、菜单和断线页改为言灵序列；安装身份 `cc.miniclaw.desktop`、历史 `Miniclaw` 数据目录、IPC、环境变量及 `window.miniclawDesktop` 保持。用户保存的站点名、Agent 名和头像不覆盖，所以截图中的主智能体仍可名为 Miniclaw。

![真实隔离服务工作台，1440×768](screenshots/workbench-1440.png)

![真实原生 Electron 登录窗口](screenshots/native-login.png)

## 素材与来源

沿用用户已经选择的内置 `image_gen.imagegen`，本次生成三张无 UI 原图。完整提示词、透明参数、输出文件名及来源选择见 [generation.json](assets/generation.json)。服务未提供的模型版本或请求 ID 不编造；输出名是工具文件名。登录源图来自[上一阶段回执](../pages/assets/generation.md)，没有从概念稿截出控件。

| 源图                                                 | 实际规格                              | 运行消费者与处理                                                        |
| ---------------------------------------------------- | ------------------------------------- | ----------------------------------------------------------------------- |
| [雨夜环境](assets/rain-environment.png)              | 1536×1024 RGB                         | SceneLayer、ArchiveMasthead；桌面 1536×1024、手机 640×960 右侧裁切 WebP |
| [楚子航人物](assets/chu-figure.png)                  | 1024×1536 RGBA，alpha 0–254，角点透明 | SceneLayer 独立层，等比编码 1152/576px 高；窄阅读区隐藏                 |
| [龙焰标志](assets/dragon-mark.png)                   | 1254×1254 RGBA，alpha 0–255，角点透明 | BrandMark、Web/PWA/Desktop 同源；24/32/48px 实际尺寸检查                |
| [近景人物](../pages/assets/auth-portrait-source.png) | 1024×1536                             | AuthShell；既有桌面 WebP，新手机 480×720 WebP                           |

[assets.json](assets.json)记录 23 项衍生资源的源图/运行图 SHA-256、尺寸、字节与版本。[严格审计清单](audit-manifest.json)只包含 skill 审计器接受的字段，[审计结果](asset-audit.json)为 23/23 通过。透明人物与标志有实际 alpha，并非棋盘格。ICO 包含 16/24/32/48/64/128/256px，ICNS 包含 128/256/512/1024px；这些格式可解码不等于已通过各平台安装测试。

```powershell
npm --prefix web run generate-icons
python C:/Users/gyagk/.codex/skills/skin-craft/scripts/audit_assets.py --root D:/miniclaw --manifest D:/miniclaw/docs/design/yanling-protocol/integration/audit-manifest.json
```

生成器只使用本地原图与已有 Sharp，普通 build 不改写素材。SVG 是同源标志的容器，品牌文字由 SVG text/DOM 呈现，没有另画替代标志。普通图标占边长 72%，maskable 占 60%，留出系统裁切空间。资源版本为 `yanling-20261020`。

历史工作台中缺少生成回执的候选图保留作历史记录，已退出当前运行映射。新图属于 AI 生成的本地主题实现，龙族/楚子航为非官方同人表达，第三方角色公开分发权利尚未核验。代码 MIT License、AI 生成回执及审计通过均不等于角色权利许可；本阶段没有公开发布。

## 响应式与交互证据

[响应式报告](responsive-report.json)包含 16 张真实页面截图，另有 1 张同源图标尺寸展示。使用隔离账号连接真实后端，不模拟写入成功；报告无 pageerror、可见图片解码失败或横向溢出。此前[全站页面矩阵](../pages/README.md)继续有效，本次没有重新声称逐页人工审阅所有滚动位置。

| 场景                         | 文件 / 验证                                                                                                                                                          |
| ---------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1440/1280/1024/768/390/320px | 每种宽度各一张 `workbench-{width}.png` 与 `login-{width}.png`；1024×768 单独覆盖；发送操作可达                                                                       |
| 浅色                         | [workbench-light.png](screenshots/workbench-light.png)                                                                                                               |
| 两倍根字号                   | [settings-768-large.png](screenshots/settings-768-large.png)、[workbench-1024-large.png](screenshots/workbench-1024-large.png)；用于文字放大布局，区别于原生页面缩放 |
| 短视口模拟键盘               | [login-390-keyboard.png](screenshots/login-390-keyboard.png)，390×420；六档宽度 E2E 保留草稿和发送入口                                                               |
| 实际 200% 页面缩放           | [native-zoom-200.png](screenshots/native-zoom-200.png)，Electron `setZoomFactor(2)` 后滚到登录按钮并采集合成帧                                                       |
| Logo 实际尺寸                | [icons-actual-size.png](screenshots/icons-actual-size.png)，24/32/48/128/192px；这是尺寸展示页，不是产品界面                                                         |

保留既有 safe-area 与键盘高度处理，viewport 添加 `interactive-widget=resizes-content`。Windows 自动化中的短视口不能替代 Android/iOS 实体软键盘、刘海安全区或浏览器安装测试，这些仍列为未验证。

全套 60 项浏览器回归通过，含原有 51 项及本次新增 9 项：图片失败可继续填表/处理错误、PWA 元数据和旧缓存清理、明暗/动效跨刷新及六档短视口。既有测试覆盖系统主题、后台暂停、流式阅读、关闭动效、抽屉/预览嵌套焦点与 Escape。未通过增加全局 z-index 修补层级；工作台增加命名容器查询保护阅读区。认证雨线改用独立 keyframe，避免覆盖工作台同名动画。

## Electron 与 PWA

[原生报告](native-report.json)为 **6 项检查、3 张截图**。实际运行项目 Electron 39.8.10，加载未替换的生产 Main/Preload；测试适配器只设置隔离 appData、阻止窗口 show，并允许隐藏窗口合成截图。它不模拟 Electron API 或业务响应。旧 Main 从本阶段 BASE `001c5db` 自动编译，分别由旧、新 Main 自行推导 userData；锁前守卫禁止路径越出隔离 appData，没有预注入 Miniclaw profile。

旧版 `Miniclaw` 与新版 `言灵序列` 均使用 `data/yanling-phase0-runtime/native/appdata/Miniclaw`。既有 window-state 恢复，serverUrl/rendererUrl 相同；第二进程退出且第一进程收到一次 second-instance；contextIsolation、sandbox 保持启用，nodeIntegration 保持关闭。真实断线页的重试桥可恢复登录，窗口状态退出后仍保存。

这是 Windows 隐藏原生窗口验收，未安装、签名、打包或验证 macOS/Linux，不能代表安装升级和操作系统启动器图标验收。`--user-data-dir` 显式覆盖由单元测试覆盖，原生测试使用默认目录推导。

[生产 Web 报告](production-report.json)使用真实后端 3107 提供的 `web/dist`，**4 项检查、2 张截图**：manifest no-cache、三项图标实际 PNG、刷新后品牌/路由、已打开页面断网保留未发送草稿及恢复。manifest 的 `id='./'`、`scope='./'`、`start_url='./chat'` 保持；origin 没有迁移。

现有项目已经主动停用 Service Worker，并清理旧 API cache。本次沿用退休策略，仅更新图标 URL 版本，不恢复认证页面/API 的离线缓存。新上下文完全离线启动实际返回 `ERR_INTERNET_DISCONNECTED`，**不支持冷启动离线，也没有执行 PWA 安装**。Electron 则有独立的 DOM 断线后备页：[native-offline.png](screenshots/native-offline.png)。

## 复现与检查

按[隔离环境说明](../baseline/environment.md)启动后端 3107 和前端 5173；后端 cwd 必须为 `data/yanling-phase0-runtime`。不能仅设置一个 DATA_DIR 环境变量后从仓库根启动。采集所需 admin-state.json 只保存在忽略目录，不提交 Cookie 或密码。

```powershell
node docs/design/yanling-protocol/integration/capture-responsive.mjs
npm run desktop:build
node docs/design/yanling-protocol/integration/verify-native.mjs
```

原生脚本通过 `git show 001c5db:electron/src/main/index.ts` 与已有 esbuild 自动生成忽略目录中的 `main-baseline.cjs`，普通 desktop:build 只生成当前版本。需要完整本地 Git 历史和项目 Electron 二进制。首次缺失二进制时执行过既有 Electron 安装脚本，缓存指定 D: 隔离目录，没有改依赖版本或全局配置。

生产 Web 验证先构建，再将 `web/dist` 复制到隔离 cwd 的 `web/dist`，由后端既有静态资源逻辑提供；目标目录必须核对位于隔离 runtime 下，不替换真实部署目录。随后执行：

```powershell
node docs/design/yanling-protocol/integration/verify-production-web.mjs
npm run desktop:typecheck
npm --prefix web run build
$env:PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH='C:/Program Files/Google/Chrome/Application/chrome.exe'
npm --prefix web run test:e2e
npx vitest run tests/desktop-branding.test.ts tests/electron-shell-contract.test.ts tests/frontend-pwa-retirement.test.ts tests/appearance-preferences.test.ts tests/runtime-appearance-config.test.ts tests/follow-up-web-product-contract.test.ts tests/agent-profiles-page-dom.test.tsx web/src/stores/chat-source.test.ts
npm run docs:check
```

实际结果：Web 构建、desktop:typecheck、desktop:build 通过；8 个相关 Vitest 文件 **35/35**，完整浏览器回归 **60/60**，素材审计 **23/23**。另有 native 6 项和 production 4 项实际运行检查，共保存 **22 张分类截图**。Web 构建保留既有大于 500kB 的 chunk 警告。

独立最终审查未发现 Critical/Important 产品回归，23 项源图/运行图哈希复核一致。三项证据意见已处理：原生 profile 改为仅注入 appData 后由 Main 推导，200% 截图等待合成帧，基线自动从固定提交编译。详见[实现记录](implementation-log.md)。

完整运行验收与视觉反馈修正（计划阶段 6）、GitHub 更名交付（阶段 7）仍待后续执行。模型、外部渠道、Docker Runner、实体手机、PWA 安装和跨平台安装包未在本阶段验证；本地提交不代表远端推送、发布或用户已接受最终审美。
