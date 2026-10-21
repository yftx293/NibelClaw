<p align="center">
  <img src="web/public/icons/logo-1024.png" width="76" alt="NibelClaw 金色龙纹标志" />
</p>

<h1 align="center">NibelClaw</h1>

<p align="center">
  <strong>让智能体走进你的项目。</strong><br />
  自托管 AI 工作台，把对话、文件、记忆与工具留在同一个工作现场。
</p>

<p align="center">
  <a href=".github/workflows/ci.yml"><img src="https://img.shields.io/badge/node-24-1F6F50?style=flat-square" alt="CI 使用 Node.js 24" /></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-C4A46A?style=flat-square" alt="MIT License" /></a>
  <a href="https://github.com/earendil-works/pi"><img src="https://img.shields.io/badge/runtime-Pi-943F45?style=flat-square" alt="Pi Agent Runtime" /></a>
</p>

<p align="center">
  <a href="#快速开始">开始使用</a> ·
  <a href="#在这里完成工作">界面预览</a> ·
  <a href="docs/usage.md">使用指南</a> ·
  <a href="docs/API.md">API</a> ·
  <a href="https://github.com/yftx293/NibelClaw/issues">反馈问题</a> ·
  <a href="https://github.com/yftx293/NibelClaw/actions/workflows/ci.yml">CI</a>
</p>

<p align="center">
  <img src="docs/showcase/screenshots/workspace.png" width="1100" alt="NibelClaw 雨夜工作台：项目工作区、任务起点与消息输入" />
</p>

<p align="center"><sub>雨夜、黄金瞳与执行档案 · 浏览器与桌面共用同一个工作台</sub></p>

## 从一次对话，到一个持续工作的空间

NibelClaw 采用智能体优先工作模型：把智能体放进项目目录，先理解文件，再制定计划、执行工具、保留结果。下次回来，对话与工作区仍然在一起。

| 你想做的事             | NibelClaw 提供的入口                                           |
| ---------------------- | -------------------------------------------------------------- |
| 让 AI 理解正在做的项目 | 为智能体创建工作区，选择宿主机目录，读取文件并在对话中推进任务 |
| 为不同任务配置不同助手 | 智能体身份、模型与推理设置，以及独立的能力策略                 |
| 把工具接到工作流中     | Skills、MCP、Plugins 与 Subagents，通过 Pi Agent Runtime 执行  |
| 让上下文延续下去       | 持久化 Session、工作区记忆、流式输出、取消与恢复               |
| 把任务交给后台         | Cron、间隔与一次性任务，查看运行历史与结果投递                 |
| 从习惯的入口使用       | 浏览器、Electron 桌面窗口，以及可配置的消息渠道                |

支持 OpenAI Chat Completions、OpenAI Responses 与 Anthropic Messages 接口接入；具体模型、工具调用能力与可用额度取决于你的服务商。模型接入不限定为 Claude，当前执行引擎为 **Pi Agent Runtime**。

## 在这里完成工作

**一个工作区，一段连续的任务。** 文件、工具活动和模型回复处在同一条任务上下文中；左侧切换项目，右侧查看工作区信息。

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/showcase/screenshots/workbench-dark.png" />
    <img src="docs/showcase/screenshots/workbench-light.png" width="1100" alt="NibelClaw 真实完成的文档任务：读取 README 后整理本地使用流程" />
  </picture>
</p>

<p align="center"><sub>读取工作区文件 → 调用模型 → 保存回复 · 随 GitHub 外观切换深浅主题</sub></p>

**雨夜、黄金瞳与执行档案。** 龙族主题的场景、字体和动效贯穿登录与业务界面，提供深浅外观、减少动态和关闭动效选项。

<p align="center">
  <img src="docs/showcase/screenshots/login.png" width="1100" alt="NibelClaw 登录页的雨夜人物与城堡场景" />
</p>

<details>
<summary><strong>更多界面：外观、动效与移动端</strong></summary>

<p>按使用习惯选择主题、字体与动态强度，手机视口也可继续同一段工作区对话。</p>

<p align="center">
  <img src="docs/showcase/screenshots/preferences.png" width="1100" alt="NibelClaw 外观设置：深浅主题、字体和动态强度" />
</p>

<p align="center">
  <img src="docs/showcase/screenshots/mobile.png" width="300" alt="NibelClaw 在手机视口中的成功任务对话" />
</p>

</details>

截图来自实际应用；任务内容为公开项目文档演示，模型回复经过真实调用。截图范围与采集方式见[展示素材说明](docs/showcase/README.md)。

## 快速开始

准备 Node.js、npm 和一个可用的模型 API。建议使用 CI 验证的 **Node.js 24**。宿主机模式无需 Docker；容器模式另需 Docker。下面的 npm 启动流程不要求 GNU Make。

```sh
git clone https://github.com/yftx293/NibelClaw.git
cd NibelClaw

npm ci
npm --prefix web ci
npm --prefix container/agent-runner ci

npm run build:all
npm start
```

打开 **[http://127.0.0.1:3000](http://127.0.0.1:3000)**，完成管理员初始化，在“设置 → 模型配置”中添加服务。模型与消息渠道可以稍后配置；调用 AI 前需完成模型配置。

下一次使用，进入项目目录执行 `npm start` 即可。后台运行期间，也可以在另一个终端打开桌面窗口：

```sh
npm run desktop:dev
```

**桌面端当前采用 Electron Shell + 独立 Backend。** 已有打包命令和 Windows / macOS / Linux 目标配置；尚未交付内置后台、安装后双击即用的完整桌面安装包。桌面窗口关闭与后台停止是两件事。

日常启动、连接本机项目、远程桌面连接与打包边界见[使用指南](docs/usage.md)。

## 工作在哪里发生

```mermaid
flowchart LR
    Entry[Web / Electron / 消息渠道] --> Backend[Backend · 认证与调度]
    Backend --> Workspace[工作区 · Session · Memory]
    Workspace --> Runner[Pi Agent Runner]
    Runner --> Host[宿主机文件与工具]
    Runner --> Docker[Docker 执行环境]
    Runner --> Model[你配置的模型服务]
```

- **宿主机**：智能体在运行 Backend 的电脑上执行，使用该进程的系统权限。选择的工作目录是起点，不是文件系统沙箱。
- **Docker**：隔离 Agent 的执行环境；后台仍负责身份、工作区权限和渠道授权。
- **数据**：账号、历史、配置和会话等主要位于项目 `data/`；自定义目录中的文件保留在原位置。
- **桌面**：Renderer 负责界面，通过受限 Preload 桥接桌面功能；Backend 负责数据和执行。

内部环境变量、MCP 工具前缀及桌面 App ID 保留 `miniclaw` 兼容标识，避免破坏既有数据与部署。详见[权限模型](docs/ACL-MATRIX.md)与[架构说明](docs/architecture.md)。

## 当前状态

Web 工作台、Pi 执行路径、智能体与工作区管理、记忆、能力管理、任务调度、多用户权限和 Electron Shell 已在仓库实现。

真实模型对话与文件读取已验证；消息渠道、Docker、远程部署需要各自的环境和凭据，不能由界面截图推定全部可用。桌面安装升级、实体移动设备与冷启动离线尚未完成验收。Web Search / Web Fetch 的专门运行时适配仍在计划中。

后续重点：完整桌面分发、模型限流与失败恢复、渠道接入体验，以及更清晰的运行轨迹。

## 文档与贡献

| 文档                             | 内容                                           |
| -------------------------------- | ---------------------------------------------- |
| [使用指南](docs/usage.md)        | 启动、工作区、模型配置、桌面端、数据与常见问题 |
| [架构说明](docs/architecture.md) | Runtime、记忆、能力、渠道与桌面边界            |
| [API](docs/API.md)               | HTTP 接口、认证与资源模型                      |
| [权限模型](docs/ACL-MATRIX.md)   | 用户、工作区、渠道与宿主机授权                 |
| [安全策略](SECURITY.md)          | 漏洞报告与安全边界                             |

欢迎通过 Issue 反馈问题或提交 Pull Request。开发与验证命令见[贡献说明](docs/usage.md#开发与验证)；排障时请提供复现步骤和脱敏日志，不要提交密钥或登录凭据。

## License 与素材

代码采用 [MIT License](LICENSE)，保留原有贡献者署名。前端场景、人物与图标的来源见[素材记录](docs/design/yanling-protocol/integration/README.md)；角色主题美术的公开分发权利尚未核验，软件许可不替代美术授权。
