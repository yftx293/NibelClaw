# NibelClaw 使用指南

## 日常启动

在项目根目录执行 `npm start`，等待后台监听 `http://127.0.0.1:3000`。保持终端运行。已构建的 Web 页面由后台直接提供，日常使用无需启动 Vite。

浏览器访问该地址即可使用。需要桌面窗口时，在另一个终端执行 `npm run desktop:dev`。两个入口使用同一个后台与账号数据，但各自有登录会话。

首次启动时创建管理员账号，然后在“设置 → 模型配置”中配置接口协议、地址、密钥和模型。没有预置的通用管理员密码。后续用自己设置的账号登录；忘记密码时可使用仓库的 `reset:admin` 本地恢复工具，不要把真实密码写入共享脚本或提交记录。

## 连接本机项目

1. 使用具备宿主机执行权限的账号，点击“新建工作区”。
2. 选择智能体和“宿主机”执行方式；管理员纯宿主机策略开启时，会固定使用宿主机。
3. 在“宿主机工作目录”选择已存在的项目目录，或留空使用自动创建的工作区目录。
4. 先让智能体报告工作目录、读取 README 并解释项目结构，确认范围后再安排修改。

宿主机指运行 Backend 的电脑。后台在本机时，操作本机文件；后台在服务器时，操作服务器文件。工作目录不是访问沙箱，工具调用受该后台进程的系统权限约束。

普通成员与容器模式需要相应的授权和 Docker 环境。容器挂载目录另受白名单与读写策略约束。

## 模型与能力

支持 OpenAI Chat Completions、OpenAI Responses 和 Anthropic Messages 接入协议；选择服务商实际支持的协议，模型名称以其控制台可用列表为准。OpenAI 兼容不代表所有服务都支持相同的工具、图片、上下文或推理参数。

在能力库安装或管理 Skills、MCP 与 Plugins，再在智能体的能力配置中启用。宿主机 Skills、Prompt、Rules 的继承策略分开管理。提供工具不等于模型一定会调用，仍需要服务商支持相应能力。

## 桌面端与打包

当前桌面端是独立 Electron Shell，需要已运行的 Backend。默认连接 `http://127.0.0.1:3000`；没有将后台和 Agent Runner 一并内置到安装包，也没有桌面自动管理后台的生命周期。

连接远程后台，在 PowerShell 中执行：

```powershell
$env:MINICLAW_SERVER_URL = 'https://your-server.example.com'
npm run desktop:dev
```

macOS / Linux Shell：

```sh
MINICLAW_SERVER_URL=https://your-server.example.com npm run desktop:dev
```

开发时可以先执行 `npm run dev:all`，再让桌面窗口连接 Vite。PowerShell 设置方式为 `$env:MINICLAW_RENDERER_URL = 'http://127.0.0.1:5173'`，随后执行 `npm run desktop:dev`。环境变量仅需设置在启动桌面端的终端中。

已有打包入口：

```sh
npm run desktop:package:dir
npm run desktop:package
```

前者生成目录形式的应用，后者按当前平台配置生成安装包。配置见 [electron-builder.yml](../electron/electron-builder.yml)，目标包含 Windows NSIS、macOS DMG/ZIP 和 Linux AppImage。当前未将这些目标全部做安装、升级和签名验收；能够构建代码不等于完整桌面安装包已交付。

## 停止、更新与备份

等任务结束后关闭桌面窗口，再在后台终端按 `Ctrl+C` 停止服务。关闭窗口不会自动停止独立后台。

更新前备份数据，确认自己的 Git 工作区没有未提交修改，再拉取代码：

```sh
git pull --ff-only
npm ci
npm --prefix web ci
npm --prefix container/agent-runner ci
npm run build:all
```

停止旧后台后重新执行 `npm start`，再打开浏览器或桌面端。不要在其他目录误启动一套空白数据。

运行数据主要在项目 `data/`，包含账号、SQLite 数据库、配置和会话。自定义宿主机目录的文件仍在原目录。先停止后台，再备份整个 `data/` 与自己的项目文件，避免复制正在写入的 SQLite 数据；配置中的加密密钥文件也需要保留。备份含敏感信息，不要提交到 GitHub。

## 常见问题

| 现象                | 检查方式                                                                            |
| ------------------- | ----------------------------------------------------------------------------------- |
| 桌面提示服务未连接  | 先确认 Backend 已启动，端口与 `MINICLAW_SERVER_URL` 一致                            |
| 端口被占用          | 检查已有后台终端或占用端口的进程，不要重复启动同一服务                              |
| 提示模型服务不可用  | 查看工作区运行日志，区分认证、模型不存在、余额、限流与网络问题                      |
| HTTP 429            | 降低并发、等待限流窗口恢复，检查服务商 RPM / TPM 配额；一条任务可能包含多轮模型请求 |
| Docker 模式执行失败 | 确认 Docker 与镜像可用；个人本机使用可选择具备权限的宿主机模式                      |
| 宿主机目录无法选择  | 检查目录存在、账号有执行权限，且符合已配置的目录白名单                              |

平台调用在线模型时需要网络和有效额度；本地保存数据不等于离线推理。截图或单次成功对话不保证所有外部集成都已配置。

## 开发与验证

CI 使用 Node.js 24。GNU Make 用于组合开发与检查任务；Windows 也可直接执行 npm 命令。

```sh
npm run typecheck
npm test -- --run
npm run build:all
npm run desktop:typecheck
npm run desktop:build
npm run docs:check
npm run format:check
```

修改共享类型时运行 `make sync-types`，再检查生成副本。完整的组合检查可执行 `make typecheck`；后端、Web 和 Runner 的独立检查入口见各自 `package.json`。

运行外部集成测试需要对应凭据。不要将本地 Windows 的环境限制、受控状态截图和 GitHub Ubuntu CI 结果混写成同一种验证。

## 容器镜像与配置兼容

现有镜像地址为 `ghcr.io/yftx293/miniclaw-agent:latest`，通过 `MINICLAW_CONTAINER_IMAGE` 或 `CONTAINER_IMAGE` 覆盖。镜像由 GitHub Actions 发布；匿名拉取需要包公开，私有包需要相应的 GHCR 登录权限。

环境变量、工具前缀、App ID、旧桌面数据目录和偏好键保留历史兼容标识。配置入口包括 `MINICLAW_SERVER_URL`、`MINICLAW_RENDERER_URL`、`WEB_PORT` 等；更名后不要自行批量替换这些标识。
