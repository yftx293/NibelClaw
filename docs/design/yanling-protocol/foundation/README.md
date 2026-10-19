# 第三阶段交付：品牌、偏好与公共组件

2026-10-19 完成；对应总计划的阶段 2（计划从阶段 0 起编号）。分支：`codex/yanling-protocol-redesign`。

## 已实现

- 站点默认名为「言灵序列 / Yanling Protocol」，Node 与 Web 共用纯品牌常量。保留已有自定义站点名、`ASSISTANT_NAME`、智能体名字和头像；测试中独立确认默认站点名改变而 `aiName` 仍为 Miniclaw。
- 黑曜石、铁灰、旧金与暗红的深浅语义主题。旧金用于链接、选中与焦点，暗红用于主操作；危险、警告、成功具有各自语义色。公共控件、通知、空态、页头、弹窗、抽屉使用同一套变量。
- 类型字标 `BrandMark` 接入导航、设置与加载状态；名称用 DOM 排版。此时的「言」方框是基础字标，正式图形 Logo 与场景素材属于阶段 5，未裁切概念图冒充素材。
- 设置中保留明暗与字体选择，增加完整／减少／关闭动效。系统减少动态限制实际强度，不改写用户选择；关闭时动画和过渡立即结束，操作、错误与忙碌语义仍在。
- 同步首屏脚本和 React 共用解析、应用函数；在入口模块加载前设置主题类、画布背景与浏览器颜色，防止默认白色画布。根 App 订阅，登录与已登录页面使用同一偏好。
- 修正全局未分层的边框声明，避免它覆盖控件错误、选中和焦点颜色。禁止存储时，“后续消息”偏好使用会话回退，外观设置不再被连带渲染失败。
- 移除 viewport、根 `touch-action` 与 Safari gesture 监听器的缩放禁令，允许浏览器缩放；未将桌面 Chromium 检查当作 iOS 手势验收。

## 偏好兼容规则

| 情况                                        | 行为                                               |
| ------------------------------------------- | -------------------------------------------------- |
| 全新设备                                    | 深色；默认字体；完整动效受系统减少动态限制         |
| 明确保存 light / dark / system              | 保留；system 随系统实时变化                        |
| 没有 theme，但有已知旧配色或 Anthropic 字体 | 按旧版“无 theme 等于浅色”语义保持浅色              |
| 无任何可识别旧记录                          | 无法区分旧版未操作用户与新用户，按新默认深色处理   |
| 旧配色或未知配色记录                        | 使用言灵配色，原记录不删除、不覆盖；不叠加旧主题类 |
| 未知明暗、字体或动效值                      | 安全回落，读取时不重写记录                         |
| 存储被禁止或写入失败                        | 当前会话仍可切换，刷新后无法保证持久化             |
| 其他标签页变更                              | 监听 storage 并同步；系统偏好共用一组媒体监听器    |

沿用 `miniclaw-theme`、`miniclaw-color-scheme`、`miniclaw-font-style`；新增 `yanling-motion`。显式选择浅色会保存 `light`，默认字体也明确保存，避免刷新后重新落入旧版推断。

## 运行截图

以下 4 张来自真实前端和真实隔离后端，使用阶段 0 创建的合成账号；没有响应拦截。后端 cwd 为 `data/yanling-phase0-runtime`，端口 3107，前端 5173。

![桌面深色设置](screenshots/settings-dark.png)

![桌面浅色设置](screenshots/settings-light.png)

[手机设置首屏](screenshots/settings-mobile.png) · [手机动效设置](screenshots/settings-mobile-motion.png)

以下 6 张使用真实公共组件的独立检查页，验证受控布局和交互，未连接认证、API 或模型；不证明真实模型执行：

![深色公共组件](screenshots/components-dark.png)

[浅色组件](screenshots/components-light.png) · [手机组件](screenshots/components-mobile.png) · [32px 根字体与焦点](screenshots/components-large-text.png) · [深色弹窗](screenshots/components-dialog.png) · [浅色抽屉](screenshots/components-sheet.png)

10 张均已查看。深浅层次、错误色、选中、禁用和焦点可区分；手机内容可纵向滚动。检查浅色导航时发现字标金色在深色轨道上偏暗，已单独调整为与轨道匹配的旧金。

## 验证与证据

| 检查                                                                                                                                       | 结果与边界                                                                                                                                                                |
| ------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `npm run build`                                                                                                                            | 通过；Node TypeScript 编译                                                                                                                                                |
| `npm --prefix web run build`                                                                                                               | 通过；已有大于 500kB 分块提示仍在，本阶段未更换依赖或拆包策略                                                                                                             |
| `npx vitest run tests/appearance-preferences.test.ts tests/runtime-appearance-config.test.ts tests/follow-up-web-product-contract.test.ts` | 3 个文件，18 项通过                                                                                                                                                       |
| `npm --prefix web run test:e2e -- appearance.spec.ts`                                                                                      | 系统 Chrome，19 项通过；旧配色 × 明暗、入口模块阻断、刷新、字体、系统监听、动效、跨标签页、禁用存储、手机导航、桌面折叠、键盘表单、菜单、Escape、焦点恢复、通知、错误边框 |
| 截图脚本                                                                                                                                   | 10 张；0 pageerror、0 失败响应、0 图片损坏、0 API 写入，无模型调用                                                                                                        |
| 桌面 / 手机 / 放大文字                                                                                                                     | 1440×960、390×844、1024×768；组件检查页根字体由 16px 改为 32px，无根横向溢出。后者是文字布局检查，不等同于浏览器 200% 缩放或原生手机键盘验收                              |
| DOM 实测对比度                                                                                                                             | 正文深色 14.99、浅色 12.52；输入边框深色 3.62、浅色 3.45；错误边框 8.13 / 6.03；主按钮文字 6.87。只覆盖报告所列状态，不宣称全站可访问性审计完成                           |

另外核对生产构建 HTML 中的同步脚本：全新、light、dark、system 共 4 种初始状态通过；`docs:check`、本阶段文件 Prettier 检查和 `git diff --check` 通过。Windows 上直接使用 `node node_modules/prettier/bin/prettier.cjs` 检查本阶段文件，未修改仓库格式脚本。

机器记录见 [capture-report.json](capture-report.json)，复现脚本为 [capture.mjs](capture.mjs)。复用阶段 0 的隔离启动器与私有 `admin-state.json`；会话状态不提交。生产数据与密钥没有复制进隔离环境。

测试中曾暴露旧边框覆盖与禁用存储导致的设置渲染失败，修复后重跑通过。Radix 下拉键盘测试增加“选项已获得焦点”断言再按 Enter，保留真实键盘选择行为，避免异步聚焦尚未完成时误按。

## 文件与后续阶段

偏好测试放在根 `tests/appearance-preferences.test.ts`，复用仓库既有 Vitest 入口；额外拆出 `bootstrap.ts` 和 `store.ts`，分别负责首屏与共享订阅，避免 Hook、HTML 各维护一套规则。导航仅接入品牌字标，聊天布局尚未调整。

本阶段没有生成新图片、改消息发送链路、启动模型、连接渠道、验证 Electron 安装、推送分支或更名远端。现有页面中的旧品牌文案、登录视觉、favicon、PWA、桌面图标和包名按阶段 4、5、7 继续处理；不可机械替换智能体名字及兼容标识。下一阶段为总计划阶段 3：聊天工作台、对话与真实执行动效。
