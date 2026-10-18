# 改造前运行基线

采集日期：2026-10-18；当前源码为 `codex/frontend-cobalt` 加未提交改动。

通过 `npm --prefix web run dev -- --host 127.0.0.1` 启动真实 Vite 服务，未启动后端、提交登录、创建管理员、调用模型或修改现有数据。

| 文件 | 地址与视口 | 证据分类 |
| --- | --- | --- |
| [login-1440.png](login-1440.png) | `/login`，1440×960 | 实际前端运行截图；后端不可用，不能证明认证成功 |
| [components-1440.png](components-1440.png) | `/tests/e2e/appearance-harness.html`，1440×960 | 隔离组件检查页；挂载真实公共组件，无认证/API/Runner |
| [components-390.png](components-390.png) | 同一组件检查页，390×844 | 隔离组件检查页的手机布局 |

已观察：登录使用暖橙视觉，公共组件使用钴蓝视觉；以上采样视口未观察到页面横向溢出，已等待本地字体加载，登录图标成功解码。截图仅覆盖当时可见区域，不代表全页检查完成。

已知运行问题：登录请求 `/api/auth/me`、`/api/auth/status`、`/api/auth/register/status` 因代理目标后端未启动返回 500；组件检查页请求 `/favicon.ico` 返回 404。这些是本次基线的实际观察，不是新设计的回归结论。

以上为规划阶段的最初采集记录。执行第一阶段后已补齐真实隔离后端、管理员/成员权限及桌面深浅/手机基线，共新增 24 张运行截图；详见[环境与验收记录](environment.md)及[运行报告](runtime/report.json)。模型输出、工具执行和 Electron 实际运行仍未验证。旧 `docs/design/cobalt/` 与 `docs/screenshots/` 的截图保留作历史参考，不能冒充本次重新采集的业务运行证据。

本目录不含账号、密钥或认证状态；后续基线截图使用隔离测试数据，不能直接公开含个人会话的截图。
