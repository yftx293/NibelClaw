# 通用模型接入与错误可见性（2026-10-21）

用户反馈发送消息后看不到回复，并要求模型接入不限定一家服务。

## 原因与修复

实际会话记录显示请求已到达 Claude 官方，但返回 `401 authentication_error / invalid x-api-key`，回复文本为空。Pi 返回的是结构化 error frame；宿主只识别旧版成功文本中的限额提示，温驻 Runner 因而在错误后继续等待输入，用户看不到失败原因。

宿主现单独分类 error 通道中的认证、HTTP 与连接错误，复用既有 Provider 隔离、候选切换和终态提示流程；正常回答中讨论认证或限额不会触发隔离。最终提示引导检查协议、端点、密钥或切换模型，不直接展示服务返回的原始错误内容。

## 接入方式

在设置的「模型配置」添加「通用 API」，选择服务文档提供的协议，并填写 Base URL、密钥和完整模型 ID。创建后在列表中设为系统默认，或为指定智能体选择该配置。密钥属于对应服务，不能跨服务使用。

| 选择                           | Base URL 示例                | 请求路径               |
| ------------------------------ | ---------------------------- | ---------------------- |
| OpenAI 兼容 · Chat Completions | `https://api.example.com/v1` | `/v1/chat/completions` |
| OpenAI 兼容 · Responses        | `https://api.example.com/v1` | `/v1/responses`        |
| Anthropic 兼容 · Messages      | `https://api.example.com`    | `/v1/messages`         |

设置表单和首次引导默认选择通用 API / Chat Completions。Responses 供明确支持此协议的服务选用，模型 ID 中的斜杠在 OpenAI 兼容配置中原样保留。Agent 的工具调用和图像能力还取决于模型及服务支持。

已有配置缺省协议继续解释为 Anthropic Messages，不自动改写用户的服务地址、模型或密钥。API 新增可选 `apiProtocol`；历史 `anthropic*` 字段、路由、加密存储和运行环境契约保留。协议切换会停止旧 Runner 并清理对应旧会话绑定，工作区覆盖地址或模型也不能掩盖协议变化；其他 Provider 会话保留。

## 验证与边界

`tests/pi-provider-http.test.ts` 使用真实 Pi SDK、运行适配器和查询循环，对三个本地 SSE 服务验证请求路径、认证头、完整模型 ID、流式文本及最终回复。另用本地 401 响应验证结构化空回复错误进入 Provider 失败处理。没有向真实模型服务发送验证请求。

`tests/pi-provider-protocol.test.ts`、配置与路由回归覆盖保存、读取、公开字段、协议更新、旧配置、会话清理和环境隔离。Parser 回归先复现认证错误缺失 `providerFailure`，修复后通过。

运行 `node docs/design/yanling-protocol/runtime/verify-model-protocols.mjs` 验证生产界面中的三种协议、默认选择、旧配置保留、保存载荷和 390px 布局。保存请求与聊天失败事件是浏览器内受控示例，不写入服务器。对应报告为 `model-protocols-report.json`；三张截图分别为桌面配置、手机配置和失败消息示例。它们不证明真实服务凭据有效。

用户当前已有配置仍为 Claude 官方；其已有请求被官方拒绝认证。代码兼容性验证不能将无效密钥变为有效密钥，仍需填写实际服务匹配的端点、模型和凭据。此处支持三种接口协议，不声称已实测所有厂商、模型、工具及多模态扩展。

最终相关回归为 13 个文件、148 项通过；后端、Web、Runner 构建及 54 份 Markdown 一致性检查通过。浏览器报告包含设置表单、受控错误消息、首次引导保存三项检查。仓库 `format:check` 在 Windows 调用无后缀的 Prettier 包装文件时失败，使用本地 Prettier JavaScript 入口直接检查本次变更；未借此改动历史格式脚本。3107 预览已更新并重启，真实服务成功回复仍待有效配置后确认。
