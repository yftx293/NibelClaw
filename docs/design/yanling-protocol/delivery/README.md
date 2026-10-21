# 第八阶段：NibelClaw 更名与最终交付

2026-10-21；对应开发计划阶段 7。用户将最终产品名与仓库名指定为 **NibelClaw**，覆盖此前的「言灵序列 / Yanling Protocol」候选名称。代码继续在 `codex/yanling-protocol-redesign` 分支上交付；阶段起点为 `33b74f8`。

## 本次改动

- Web、登录、工作台、分享卡片、反馈入口、PWA 和 Electron 显示名称统一为 NibelClaw；保留龙族主题的场景与素材。
- 四个包名为 `nibelclaw`、`nibelclaw-web`、`nibelclaw-agent-runner`、`nibelclaw-desktop`。版本和依赖不随更名变化，三份 lockfile 的依赖图保持一致。
- 项目自引用使用 `https://github.com/yftx293/NibelClaw`；账号仍为 `yftx293`。
- 未修改的旧默认 Agent 名称升级为 NibelClaw；已编辑的默认名称、自定义身份、用户资料和历史消息不批量覆盖。受保护平台身份版本递增，旧模型会话可通过现有失效机制恢复新身份。

## 兼容性

| 项目                                    | 本轮处理                                                                                 |
| --------------------------------------- | ---------------------------------------------------------------------------------------- |
| 项目根目录、数据库、Provider 密钥和会话 | 保持 `D:\miniclaw` 与 `data/`，不新建空白用户配置                                        |
| Electron 安装与数据                     | 保留 `cc.miniclaw.desktop`、旧 `Miniclaw` userData 目录、IPC 和 `window.miniclawDesktop` |
| 环境变量、工具、Cookie、偏好存储        | 保留 `MINICLAW_*`、`mcp__miniclaw__*` 等既有契约                                         |
| 镜像及备份                              | 保留 `ghcr.io/yftx293/miniclaw-agent:latest` 和原备份文件匹配规则                        |
| 许可证、第三方来源                      | 保留 MIT 许可与 Miniclaw contributors 原有署名；第三方安装和下载地址不改成项目仓库       |
| 历史阶段记录、截图和素材回执            | 保留原名称与日期；本阶段截图单独归档                                                     |

## GitHub 更名

原仓库 `yftx293/miniclaw`；目标为 `yftx293/NibelClaw`。更名前确认当前账号具有 ADMIN 权限，目标尚不存在。仓库 ID 为 `1376961173`，默认分支为 `main`；更名前默认分支头为 `12300dbae96a7767a0726e490f515c1597d0536b`。

更名已完成，新地址为 [yftx293/NibelClaw](https://github.com/yftx293/NibelClaw)，本地 origin 已同步。仓库 ID、权限和默认分支头保持不变，见 [GitHub 复核记录](github-rename.json)。本轮没有推送分支、触发并验收远端 CI、合并默认分支、发布安装包或部署。

以上为第八阶段验收时的状态。用户随后明确授权开发分支推送及合并默认分支，后续检查见 [Main 合并记录](main-merge.md)，不改写原验收回执。

## 验证与审阅

独立终审确认默认名、平台身份 v2、自定义身份、桌面旧数据路径、GHCR 工作流和设置入口的相关测试通过；三份 lockfile 仅改变包自身名称。默认名称迁移及平台身份版本的回归均观察到修复前失败与修复后通过。Windows 测试数据库使用后显式关闭，避免文件句柄阻止临时目录清理。

最终检查结果：

- 13 个相关测试文件、123 项测试通过；覆盖默认名称迁移、自定义身份保留、平台身份版本、模型协议、桌面兼容和品牌入口。
- `npm run build:all`、`npm run desktop:typecheck`、`npm run desktop:build` 通过；平台身份版本最后调整后重新通过后端构建。
- `node audit-identity.mjs` 对照起点提交检查四个包及三份 lockfile，依赖图不变，既有存储、镜像和工具标识保留，见 [身份审计](identity-audit.json)。从项目根目录运行时使用完整的相对脚本路径。
- 正式服务在本机 `D:\miniclaw`、端口 3000 运行，使用既有账号和配置。真实 `kimi-k2.6` 对话返回「NibelClaw 本地运行正常。」，终态 `completed`，约 13.7 秒；没有模拟模型或拦截请求，见 [运行记录](live-report.json)。
- 登录、工作台、手机布局、外观设置、能力库与关于页共 7 张当前截图，浏览器页面错误为 0。可查看 [桌面工作台](screenshots/workbench-1440.png)、[手机工作台](screenshots/workbench-390.png) 和 [手机登录](screenshots/login-390.png)。
- 更名前的 11 条消息内容全部保留，6 个用户保留，加密模型配置文件未变化；验证对话新增 2 条消息，见 [数据保留检查](data-preservation.json)。
- 最后通过文档链接检查及直接调用 Prettier 的格式检查；Windows 的既有 `format:check` 启动器有 ENOENT 问题，因此使用相同 Prettier 的 JavaScript 入口核验。

独立终审提出的平台身份版本问题已修复，相关回归通过；没有未解决的 Critical/Important 项。历史模型接入与正式服务初始化过程见 [正式启动记录](../runtime/local-start.md)。

当前可访问 [本地工作台](http://127.0.0.1:3000/chat/main)，已有页面刷新后加载新名称。验证脚本从项目根目录运行：`node docs/design/yanling-protocol/delivery/verify-live.mjs`；显式添加 `--real-model` 才会再发送验证消息并调用当前模型。

## 可复用交付

- [开发计划](../../../superpowers/plans/2026-10-18-yanling-protocol-frontend.md)
- [设计方案与视觉依据](../design-proposal.md)
- [概念选择](../concept-review.md)
- [正式素材、组件映射和来源声明](../integration/README.md)
- [历史全站运行图册](../runtime/index.html)
- [本地启动与模型接入](../runtime/local-start.md)

现有美术来源与未核验的角色公开分发权利仍按集成记录声明；产品更名和软件许可证不改变这些素材的来源。此次没有重新生成图像。冷启动离线、实体设备及安装包升级等原有未验证项保持原边界。
