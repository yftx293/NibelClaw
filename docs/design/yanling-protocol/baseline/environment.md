# 第一阶段交付：成果保存、分支和运行基线

日期：2026-10-18。对应开发计划「阶段 0」，状态：已完成。本阶段未应用新美术、修改产品行为、调用模型、连接消息渠道或更名远端仓库。

## 分支与成果保存

| 项目         | 实际结果                                                             |
| ------------ | -------------------------------------------------------------------- |
| 先前基点     | `12300dbae96a7767a0726e490f515c1597d0536b`                           |
| 原分支保存点 | `codex/frontend-cobalt` → `5be804bef3fdeea872d6ab67f401efb100e9ecd8` |
| 保存内容     | 68 个既有前端、设计、测试文件，加 1 个清单文件；总计 69 个文件       |
| 新分支       | `codex/yanling-protocol-redesign`，从保存点创建                      |
| 原始文件校验 | 文档进度更新前复核 68/68 个文件的 SHA-256，与保存前清单一致          |
| 远端         | 仍为 `https://github.com/yftx293/miniclaw.git`；本阶段未推送         |

逐项路径、字节数和保存前哈希见 [checkpoint-files.json](checkpoint-files.json)。该清单记录文件原始字节；Git 的换行归一化与工作区原始字节是不同概念。仅对明确清单执行暂存，未使用 `git add -A`。

执行决策：用户要求先完成第一阶段，因此范围限定为计划第 0 阶段，后续概念/生图阶段尚未开始。沿用已认可的当前目录创建分支安排，没有额外建立 linked worktree；钴蓝分支保留检查点。本阶段进行基线验证，发现的既有样式测试问题先记录，不混入新设计或修改断言。

## 实际环境

Windows x64；Node.js `24.14.0`；npm `11.9.0`；Git `2.53.0.windows.2`；Vite `6.4.3`；Vitest `4.1.8`；Playwright `1.62.1`；系统 Chrome `155.0.8059.82`。

| 服务       | 实际位置／地址                            | 隔离方式                                        |
| ---------- | ----------------------------------------- | ----------------------------------------------- |
| 后端入口   | `D:\miniclaw\dist\index.js`；端口 `3107`  | 使用本次构建后的生产后端入口                    |
| 后端 cwd   | `D:\miniclaw\data\yanling-phase0-runtime` | 全新目录，不读取仓库根 `.env`                   |
| 测试数据库 | 上述 cwd 下的 `data/db/messages.db`       | 与根目录运行数据分离                            |
| 前端       | `http://127.0.0.1:5173`                   | API/WS 显式代理到本次后端 `3107`                |
| 浏览器     | 独立无头 Chrome Context                   | 与用户的浏览器登录、Cookie 和 localStorage 分离 |

启动检查确认：`load-env.ts` 从 cwd 读取 `.env`，`config.ts` 由 cwd 推导 `DATA_DIR`，`main()` 会迁移旧目录、恢复任务与渠道。故未直接在仓库根启动后端，也未假设存在 `DATA_DIR` 环境变量。

本次后端只继承进程路径、系统目录及临时目录等基础环境，没有继承 API key、模型或渠道环境变量；设置 `PLUGIN_AUTO_SCAN=false`，`EXTERNAL_CLAUDE_DIR` 指向隔离目录。启动日志显示工作区数为 0、跳过 Docker 检查、渠道恢复数为 0。

本次完成后停止本任务启动的 Vite 和隔离后端；测试数据与日志保留在被 Git 忽略的 `data/yanling-phase0-runtime/` 及 `data/yanling-phase0-*.log`，没有删除操作。保护路径检查见 [protected-paths.json](protected-paths.json)：仓库根 `.env`、`data/db`、`data/config`、`data/groups` 在核对前后均不存在，没有被隔离启动创建。该检查不声称扫描了所有磁盘位置。

## 可复现启动

在仓库根先执行构建，再分别使用终端启动后端和前端：

```powershell
npm run build:all
node docs/design/yanling-protocol/baseline/start-isolated-backend.mjs
```

```powershell
$env:VITE_API_PROXY_TARGET='http://127.0.0.1:3107'
$env:VITE_WS_PROXY_TARGET='ws://127.0.0.1:3107'
npm --prefix web run dev -- --host 127.0.0.1
```

新空环境第一次截图：

```powershell
node docs/design/yanling-protocol/baseline/capture-runtime.mjs --initialize-isolated
```

截图脚本会先检查 `/api/auth/status`，非空环境拒绝重新初始化。仅对本次已保存、仍有效的隔离管理员会话允许 `--resume`；它会创建新的隔离成员并重新采集。不能把本脚本指向真实部署。`--initialize-isolated` 是测试账号创建的显式执行开关，不是模型调用开关。

当前服务未把 `web/dist` 复制进隔离 cwd，因此产品入口使用 Vite 的 HTTP 地址；未验证独立后端静态托管。也未执行 Runner、Docker、外部模型或真实消息渠道；未宣称 `file://` 可启动产品。

## 真实运行验证

- 在空数据库中调用真实管理员初始化 API，采集初始化及未配置模型页面。
- 使用应用已有的「稍后设置」配置路径，写入测试环境 `providerSetupSkipped=true`。`claudeConfigured=false` 持续保持，没有伪造模型密钥或回复。
- 查看真实 Home 工作区、智能体、任务、记忆、Skills/MCP/Plugins、模型、偏好、用量、账单、监控和用户页；所有接口均访问真实隔离后端，没有拦截响应。
- 通过真实管理员 API 创建无管理权限成员，填写真实登录表单并获得 HTTP 200。访问 `/users` 回到 `/chat`，`/api/admin/users` 与 `/api/config/system` 返回 403。
- 主采集 20 张、补采 4 张，共 24 张实际运行截图；含桌面浅色/深色、390px 工作区列表和具体会话。补采用于完整展示实时登录页、手机会话和深色布局。
- 主采集未观察到 `pageerror`；24 张截图的尺寸、页面横向溢出和图像解码检查通过。匿名会话的 `/api/auth/me` 返回 401 是预期认证探测，保留在报告中；补采未单独监听页面异常，不扩大该部分证据范围。

完整地址、实际跳转、视口和接口断言见 [runtime/report.json](runtime/report.json)。20 张主采集与 4 张补采来自同一隔离数据库；保存的截图为当时可见区域，不代表整个长页面均已视觉审阅。

## 构建与测试结果

| 检查                        | 结果                   | 边界／已知问题                                               |
| --------------------------- | ---------------------- | ------------------------------------------------------------ |
| `npm run build:all`         | 通过                   | 后端、Web、Runner 均退出 0；Web 保留大于 500kB 的 chunk 警告 |
| `npm run desktop:typecheck` | 通过                   | 仅类型检查；没有启动 Electron 或安装桌面包                   |
| 4 个相关 Vitest 文件        | 15/15 通过             | 外观配置、chat source、workspace-memory model、MemoryPage    |
| 既有 Playwright 全套        | 首次 24/25 通过        | 1 个浅色公共组件边框断言失败，不能表述为全套通过             |
| 同一失败项定向复跑          | 1/1 通过               | 有时序敏感迹象，未确认根因，未改测试或产品代码               |
| 文档一致性                  | 通过，见本阶段最终检查 | 不是运行验证或视觉接受的替代                                 |

首次失败位置：`web/tests/e2e/appearance.spec.ts:183`，错误输入框边框与普通框边框均读到 `rgb(213, 220, 230)`，触发 `expect(errorBorder).not.toBe(metrics.border)`。定向命令：`npm --prefix web run test:e2e -- appearance.spec.ts --grep '钴蓝公共组件 light'`。后续第 2 阶段处理错误/焦点样式时复核，保留断言意图，不通过移除检查制造成功。

原始输出仅在忽略目录保留：`data/yanling-phase0-build.log`、`data/yanling-phase0-unit.log`、`data/yanling-phase0-e2e.log`、`data/yanling-phase0-e2e-recheck.log`、`data/yanling-phase0-desktop.log`、`data/yanling-phase0-capture.log`。认证状态与数据库没有进入本交付提交。

## 截图入口与下一阶段

桌面工作台：[浅色](runtime/workbench-1440.png)／[深色](runtime/workbench-dark-1440.png)；手机：[工作区列表](runtime/workbench-390.png)／[具体会话](runtime/workbench-session-390.png)；[模型配置](runtime/models-1440.png)；[任务](runtime/tasks-1440.png)；[受限成员跳转结果](runtime/member-restricted-1440.png)。这些都是改造前截图。

下一阶段为概念、来源与视觉契约。用户的生图来源选择尚未发生，首次生图前必须提供来源选项；本阶段没有代选、调用绘图服务或消耗生图配额。
