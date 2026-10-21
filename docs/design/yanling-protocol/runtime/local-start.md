# 正式本地启动与真实对话（2026-10-21）

用户明确要求停止使用隔离预览，直接在电脑上完整启动。此次从 `D:\miniclaw` 执行 `npm start`，使用项目根目录的 `data`、已构建的 Web 和真实 Pi Runner；访问地址为 `http://127.0.0.1:3000`。3107 预览已停止。

## 数据与配置

启动前正式目录不存在数据库，仅有 session secret。停止预览后，先将正式目录已有的 config、ipc、sessions 备份至 `data/local-start-backup-2026-10-21T05-53-40-805Z`，再通过 SQLite backup API 将预览数据库保存为正式 `data/db/messages.db`，复制用户现有配置、工作区和会话。数据库 quick_check 为 ok，6 个既有用户保留，活动定时任务为 0。预览原数据保留，不覆盖已有正式数据库。

通过现有凭据对用户已配置的 Moonshot `/v1/models` 发起只读请求，HTTP 200，当前账号列出 `kimi-k2.6` 和 `kimi-k2.7-code`。最近两次失败日志实际是 `404: Not found the model k3 or Permission denied`。通过正式服务配置 API，将默认模型从 `k3` 改为 `kimi-k2.6`，保留原端点、OpenAI Chat Completions 协议和密钥。没有展示、记录或提交密钥。

## 真实验证

使用 Playwright 打开可见 Chrome，访问正式 3000 工作台并通过输入框发送一条仅要求回复、不调用工具或读写文件的启动验证消息。没有网络拦截、模拟服务或预设模型回复。

- 消息提交 HTTP 200，用户消息 ID：`2d68c8b7-4a98-4032-bdae-5b9a04b3067b`。
- 真实回复：“本地服务已连通。我是 Miniclaw，刚刚启动。请问您希望我怎么称呼您？”
- 回复 ID：`30f5ad00-4906-4a47-aae5-cd931da86e80`，终态 `completed`，约 25.8 秒。
- 浏览器显示回复，输入框恢复可发送状态。服务和浏览器保持运行。

机器可读证据为 `local-start-report.json`，实际截图为 `screenshots/local-start-real-reply.png`。这证明正式本地链路中的输入、真实模型调用、回复存储和浏览器展示完成；未将本次纯对话验证扩展为 Docker、外部消息渠道或全部工具能力验收。

后续正常启动只需在项目根目录执行 `npm start`。有源码更新时先按 README 执行构建。模型名称以当前账号实际可用列表为准，也可参考 [Moonshot 官方接入说明](https://platform.kimi.com/docs/get-api-key)。
