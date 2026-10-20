# 第五阶段运行截图索引

生成稿、真实运行与隔离状态样例严格区分。以下图片均为前端实际渲染；fixture 行仅证明受控布局状态。主要截图为1440×960，窄屏/大字另列。完整操作边界见 [验收记录](README.md)。

## 基本页面

采集时间：`2026-10-20T02:13:24.661Z`。来源：[机器报告](capture-report.json)。

| 截图                                                                   | 实际地址                         | 视口     | 来源               |
| ---------------------------------------------------------------------- | -------------------------------- | -------- | ------------------ |
| [login-dark](screenshots/login-dark.png)                               | `/login`                         | 1440×960 | 真实前端＋隔离后端 |
| [login-light](screenshots/login-light.png)                             | `/login`                         | 1440×960 | 真实前端＋隔离后端 |
| [login-390](screenshots/login-390.png)                                 | `/login`                         | 390×844  | 真实前端＋隔离后端 |
| [register](screenshots/register.png)                                   | `/login?tab=register`            | 1440×960 | 真实前端＋隔离后端 |
| [agents](screenshots/agents.png)                                       | `/agent-profiles`                | 1440×960 | 真实前端＋隔离后端 |
| [tasks](screenshots/tasks.png)                                         | `/tasks`                         | 1440×960 | 真实前端＋隔离后端 |
| [memory](screenshots/memory.png)                                       | `/memory?workspace=web%3Amain`   | 1440×960 | 真实前端＋隔离后端 |
| [capabilities-skills](screenshots/capabilities-skills.png)             | `/capabilities/skills`           | 1440×960 | 真实前端＋隔离后端 |
| [capabilities-mcp](screenshots/capabilities-mcp.png)                   | `/capabilities/mcp`              | 1440×960 | 真实前端＋隔离后端 |
| [capabilities-plugins](screenshots/capabilities-plugins.png)           | `/capabilities/plugins`          | 1440×960 | 真实前端＋隔离后端 |
| [settings-claude](screenshots/settings-claude.png)                     | `/settings?tab=claude`           | 1440×960 | 真实前端＋隔离后端 |
| [settings-registration](screenshots/settings-registration.png)         | `/settings?tab=registration`     | 1440×960 | 真实前端＋隔离后端 |
| [settings-appearance](screenshots/settings-appearance.png)             | `/settings?tab=appearance`       | 1440×960 | 真实前端＋隔离后端 |
| [settings-system](screenshots/settings-system.png)                     | `/settings?tab=system`           | 1440×960 | 真实前端＋隔离后端 |
| [settings-main-agent](screenshots/settings-main-agent.png)             | `/settings?tab=main-agent`       | 1440×960 | 真实前端＋隔离后端 |
| [settings-host-integration](screenshots/settings-host-integration.png) | `/settings?tab=host-integration` | 1440×960 | 真实前端＋隔离后端 |
| [settings-billing](screenshots/settings-billing.png)                   | `/settings?tab=billing`          | 1440×960 | 真实前端＋隔离后端 |
| [settings-profile](screenshots/settings-profile.png)                   | `/settings?tab=profile`          | 1440×960 | 真实前端＋隔离后端 |
| [settings-preferences](screenshots/settings-preferences.png)           | `/settings?tab=preferences`      | 1440×960 | 真实前端＋隔离后端 |
| [settings-my-channels](screenshots/settings-my-channels.png)           | `/settings?tab=my-channels`      | 1440×960 | 真实前端＋隔离后端 |
| [settings-security](screenshots/settings-security.png)                 | `/settings?tab=security`         | 1440×960 | 真实前端＋隔离后端 |
| [settings-about](screenshots/settings-about.png)                       | `/settings?tab=about`            | 1440×960 | 真实前端＋隔离后端 |
| [usage](screenshots/usage.png)                                         | `/usage`                         | 1440×960 | 真实前端＋隔离后端 |
| [billing](screenshots/billing.png)                                     | `/settings?tab=billing`          | 1440×960 | 真实前端＋隔离后端 |
| [monitor](screenshots/monitor.png)                                     | `/monitor`                       | 1440×960 | 真实前端＋隔离后端 |
| [users](screenshots/users.png)                                         | `/users`                         | 1440×960 | 真实前端＋隔离后端 |
| [providers-onboarding](screenshots/providers-onboarding.png)           | `/settings?tab=claude`           | 1440×960 | 真实前端＋隔离后端 |
| [channels-onboarding](screenshots/channels-onboarding.png)             | `/setup/channels`                | 1440×960 | 真实前端＋隔离后端 |
| [settings-390](screenshots/settings-390.png)                           | `/settings?tab=preferences`      | 390×844  | 真实前端＋隔离后端 |
| [settings-light](screenshots/settings-light.png)                       | `/settings?tab=preferences`      | 1440×960 | 真实前端＋隔离后端 |
| [tasks-320](screenshots/tasks-320.png)                                 | `/tasks`                         | 320×740  | 真实前端＋隔离后端 |
| [settings-1024-large-text](screenshots/settings-1024-large-text.png)   | `/settings?tab=preferences`      | 1024×768 | 真实前端＋隔离后端 |

## 状态与权限

采集时间：`2026-10-20T02:12:38.132Z`。来源：[机器报告](states-report.json)。

| 截图                                                                       | 实际地址                       | 视口     | 来源               |
| -------------------------------------------------------------------------- | ------------------------------ | -------- | ------------------ |
| [fixture-registration-closed](screenshots/fixture-registration-closed.png) | `/login?tab=register`          | 1440×960 | 隔离 GET 状态示例  |
| [fixture-initialization](screenshots/fixture-initialization.png)           | `/setup`                       | 1440×960 | 隔离 GET 状态示例  |
| [login-error](screenshots/login-error.png)                                 | `/login`                       | 1440×960 | 真实前端＋隔离后端 |
| [providers-missing-model](screenshots/providers-missing-model.png)         | `/setup/providers`             | 1440×960 | 真实前端＋隔离后端 |
| [task-create-manual](screenshots/task-create-manual.png)                   | `/tasks`                       | 1440×960 | 真实前端＋隔离后端 |
| [agents-create](screenshots/agents-create.png)                             | `/agent-profiles`              | 1440×960 | 真实前端＋隔离后端 |
| [agents-blank-draft](screenshots/agents-blank-draft.png)                   | `/agent-profiles`              | 1440×960 | 真实前端＋隔离后端 |
| [skills-install](screenshots/skills-install.png)                           | `/capabilities/skills`         | 1440×960 | 真实前端＋隔离后端 |
| [mcp-configure](screenshots/mcp-configure.png)                             | `/capabilities/mcp`            | 1440×960 | 真实前端＋隔离后端 |
| [fixture-usage-error](screenshots/fixture-usage-error.png)                 | `/usage`                       | 1440×960 | 隔离 GET 状态示例  |
| [users-invites](screenshots/users-invites.png)                             | `/users`                       | 1440×960 | 真实前端＋隔离后端 |
| [users-audit](screenshots/users-audit.png)                                 | `/users`                       | 1440×960 | 真实前端＋隔离后端 |
| [billing-dashboard](screenshots/billing-dashboard.png)                     | `/settings?tab=billing`        | 1440×960 | 真实前端＋隔离后端 |
| [billing-plans](screenshots/billing-plans.png)                             | `/settings?tab=billing`        | 1440×960 | 真实前端＋隔离后端 |
| [billing-users](screenshots/billing-users.png)                             | `/settings?tab=billing`        | 1440×960 | 真实前端＋隔离后端 |
| [billing-redeem](screenshots/billing-redeem.png)                           | `/settings?tab=billing`        | 1440×960 | 真实前端＋隔离后端 |
| [billing-audit](screenshots/billing-audit.png)                             | `/settings?tab=billing`        | 1440×960 | 真实前端＋隔离后端 |
| [member-settings](screenshots/member-settings.png)                         | `/settings?tab=system`         | 1440×960 | 真实前端＋隔离后端 |
| [member-restricted-users](screenshots/member-restricted-users.png)         | `/chat`                        | 1440×960 | 真实前端＋隔离后端 |
| [password-required](screenshots/password-required.png)                     | `/settings?tab=system`         | 1440×960 | 真实前端＋隔离后端 |
| [password-restricted-users](screenshots/password-restricted-users.png)     | `/settings`                    | 1440×960 | 真实前端＋隔离后端 |
| [task-paused-detail](screenshots/task-paused-detail.png)                   | `/tasks`                       | 1440×960 | 真实前端＋隔离后端 |
| [task-trash](screenshots/task-trash.png)                                   | `/tasks`                       | 1440×960 | 真实前端＋隔离后端 |
| [memory-edit-history](screenshots/memory-edit-history.png)                 | `/memory?workspace=web%3Amain` | 1440×960 | 真实前端＋隔离后端 |
| [memory-conflict](screenshots/memory-conflict.png)                         | `/memory?workspace=web%3Amain` | 1440×960 | 真实前端＋隔离后端 |
| [memory-forget-confirm](screenshots/memory-forget-confirm.png)             | `/memory?workspace=web%3Amain` | 1440×960 | 真实前端＋隔离后端 |

## 窄屏与详情

采集时间：`2026-10-20T02:11:30.782Z`。来源：[机器报告](matrix-report.json)。

| 截图                                                                           | 实际地址                       | 视口     | 来源               |
| ------------------------------------------------------------------------------ | ------------------------------ | -------- | ------------------ |
| [agents-320](screenshots/agents-320.png)                                       | `/agent-profiles`              | 320×740  | 真实前端＋隔离后端 |
| [memory-320](screenshots/memory-320.png)                                       | `/memory?workspace=web%3Amain` | 320×740  | 真实前端＋隔离后端 |
| [skills-320](screenshots/skills-320.png)                                       | `/capabilities/skills`         | 320×740  | 真实前端＋隔离后端 |
| [mcp-320](screenshots/mcp-320.png)                                             | `/capabilities/mcp`            | 320×740  | 真实前端＋隔离后端 |
| [plugins-320](screenshots/plugins-320.png)                                     | `/capabilities/plugins`        | 320×740  | 真实前端＋隔离后端 |
| [usage-320](screenshots/usage-320.png)                                         | `/usage`                       | 320×740  | 真实前端＋隔离后端 |
| [users-320](screenshots/users-320.png)                                         | `/users`                       | 320×740  | 真实前端＋隔离后端 |
| [channels-320](screenshots/channels-320.png)                                   | `/setup/channels`              | 320×740  | 真实前端＋隔离后端 |
| [login-320](screenshots/login-320.png)                                         | `/login`                       | 320×740  | 真实前端＋隔离后端 |
| [register-320](screenshots/register-320.png)                                   | `/login?tab=register`          | 320×740  | 真实前端＋隔离后端 |
| [task-form-320](screenshots/task-form-320.png)                                 | `/tasks`                       | 320×740  | 真实前端＋隔离后端 |
| [fixture-skill-detail-disabled](screenshots/fixture-skill-detail-disabled.png) | `/capabilities/skills`         | 1440×960 | 隔离 GET 状态示例  |
| [fixture-mcp-authorization](screenshots/fixture-mcp-authorization.png)         | `/capabilities/mcp`            | 1440×960 | 隔离 GET 状态示例  |
| [fixture-plugin-warning](screenshots/fixture-plugin-warning.png)               | `/capabilities/plugins`        | 1440×960 | 隔离 GET 状态示例  |
| [fixture-memory-readonly](screenshots/fixture-memory-readonly.png)             | `/memory?workspace=web%3Amain` | 1440×960 | 隔离 GET 状态示例  |
| [fixture-usage-chart](screenshots/fixture-usage-chart.png)                     | `/usage`                       | 1440×960 | 隔离 GET 状态示例  |
| [billing-overview-enabled](screenshots/billing-overview-enabled.png)           | `/billing`                     | 1440×960 | 真实前端＋隔离后端 |
| [billing-pricing-empty](screenshots/billing-pricing-empty.png)                 | `/billing`                     | 1440×960 | 真实前端＋隔离后端 |
| [billing-plan-form](screenshots/billing-plan-form.png)                         | `/settings?tab=billing`        | 1440×960 | 真实前端＋隔离后端 |

## 补充实际操作

采集时间：`2026-10-20T02:14:15.498Z`。来源：[机器报告](extras-report.json)。

| 截图                                                                           | 实际地址                       | 视口     | 来源               |
| ------------------------------------------------------------------------------ | ------------------------------ | -------- | ------------------ |
| [agent-configured-identity](screenshots/agent-configured-identity.png)         | `/agent-profiles`              | 1440×960 | 真实前端＋隔离后端 |
| [agent-configured-capabilities](screenshots/agent-configured-capabilities.png) | `/agent-profiles`              | 1440×960 | 真实前端＋隔离后端 |
| [memory-forgotten](screenshots/memory-forgotten.png)                           | `/memory?workspace=web%3Amain` | 1440×960 | 真实前端＋隔离后端 |
| [register-320-scrolled](screenshots/register-320-scrolled.png)                 | `/login?tab=register`          | 320×640  | 真实前端＋隔离后端 |
| [login-short-desktop](screenshots/login-short-desktop.png)                     | `/login`                       | 1440×600 | 真实前端＋隔离后端 |
