# NibelClaw 架构与能力

## 执行路径

浏览器、Electron 和消息渠道进入 Backend。Backend 负责认证、API、WebSocket、队列、调度、渠道、用量与 SQLite 持久化；Pi Agent Runner 负责通过 Pi Agent Runtime 执行模型与工具调用。

工作区组织文件、Session 与能力上下文。宿主机和 Docker 决定执行所在的环境，工作区目录本身不是宿主机文件系统的隔离边界。

## 智能体与工作区

Agent Profile 保存身份、模型、思考级别、Skills、MCP 与执行策略。每个 Workspace 组织文件、会话、权限和渠道绑定；Home 与自定义智能体的归属规则在服务端校验。

Session 支持流式输出、取消、恢复、后台运行与持久化。Runtime 保留原生 compaction，并通过统一合同把工具与渠道的结果送回工作台。

## 记忆与能力

工作区记忆支持事实、偏好、决策和经验，以及搜索、编辑、忘记和版本历史。写入使用 revision 与 compare-and-set；来源 Session 与观察时间等信息用于回溯。

Skills、MCP 和 Plugins 按平台、宿主机、项目、用户、工作区与插件来源解析，有效能力由智能体策略决定。Subagents 经 Pi extension 与生命周期桥接执行；内部复用稳定的 `mcp__miniclaw__*` 工具标识。

当前执行引擎为 Pi；Anthropic Messages 只是可选的模型接入协议之一。没有专门适配的能力不应仅因界面存在入口就宣称已经可用。

## 渠道与任务

仓库包含飞书、Telegram、QQ、钉钉、微信、Discord 与 WhatsApp 等接入代码，实际使用需要各渠道的配置、授权与运行环境。渠道可以绑定工作区或 Session，并沿用用户、群聊、话题与 owner 的权限上下文。

Scheduler 支持 Cron、固定间隔和一次性任务，提供运行、暂停、取消、历史与结果投递。任务和子智能体沿用工作区身份和能力上下文。

## 桌面边界

Electron Main 负责窗口、菜单、外部链接与受限 IPC。Preload 暴露白名单 API；Renderer 开启 context isolation，关闭 Node integration，使用 sandbox。数据库、凭据、Docker 和执行权限留在 Backend。

桌面通过 HTTP/WebSocket 连接已运行的本地或远程后台。当前没有内置后台自动启动、退出与完整分发流程；打包脚本生成的是桌面客户端。

项目保留既有 App ID、用户数据目录、环境变量、MCP 前缀与存储键，避免显示名称变化迁移或丢失已有数据。

详细接口见 [API](API.md)，授权规则见 [权限模型](ACL-MATRIX.md)，使用方式见 [使用指南](usage.md)。
