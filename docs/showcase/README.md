# NibelClaw 展示素材

这组素材用于仓库首页的产品介绍。历史失败、限流、隔离状态与阶段验收截图仍保留在设计记录中，但不作为当前 README 的主展示图。

## 采集范围

截图来自本机正式运行的 Backend 与已构建 Web 页面，不拦截接口或替换页面内容。除公开登录页外，均使用已有管理员会话读取应用。认证信息只放在被 Git 忽略的本地输入文件中。

为展示完整操作路径，新增一个“文档助手”宿主机工作区，放入公开 README 的副本；任务要求只读文件、整理本地使用步骤，不执行其中的命令或修改源代码。模型回复经真实 API 调用产生，最终状态为 `completed`。这证明本次文件读取和回复链路，不证明安装、Docker、渠道和全部工具已经验收。

`workspace.png` 为发送任务前的真实空白工作区；`workbench-dark.png` 与 `workbench-light.png` 为同一段成功对话的不同外观。页面只使用应用提供的主题偏好，没有为了截图删掉历史消息、改写模型回复或遮盖错误。

登录、外观偏好和 390 像素移动布局分别采集。移动图证明该视口下的渲染，不代替实体手机验证；不捏造智能体数量、工具安装量或运行成果。

## 素材索引

| 文件                                                   | 内容                     |
| ------------------------------------------------------ | ------------------------ |
| [workspace.png](screenshots/workspace.png)             | 雨夜主题工作区与输入起点 |
| [workbench-dark.png](screenshots/workbench-dark.png)   | 成功任务，深色外观       |
| [workbench-light.png](screenshots/workbench-light.png) | 同一任务，浅色外观       |
| [login.png](screenshots/login.png)                     | 公开登录页               |
| [preferences.png](screenshots/preferences.png)         | 深浅主题、字体和动效偏好 |
| [mobile.png](screenshots/mobile.png)                   | 390 像素移动工作台       |

机器可读记录见 [capture-report.json](capture-report.json)，包含任务原文、真实回复、终态、截图路由与页面错误。模型运行日志留在本地 `data/`，不提交用户文件、密钥或会话凭据。

另用 GitHub Markdown API 渲染当前 README，检查深浅外观、390 像素布局、折叠图集、图片解码与命令引用；结果见 [verification.json](verification.json)。文档预览留在本地 `data/readme-preview/`，与真实产品截图分开存放。

## 复用采集

从仓库根目录执行 `node docs/showcase/capture.mjs`，默认只重新采图。首次使用 `--run-task` 会向当前模型发送一次真实任务，可能计费；不要为重采图片反复调用模型。

脚本需要本地 `data/readme-showcase-state.json` 和 `data/readme-showcase-workspace.json`，分别提供授权的浏览器会话与演示工作区信息。可以通过 `SHOWCASE_STORAGE_STATE`、`SHOWCASE_ORIGIN` 和 `PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH` 指定本地环境。脚本不创建账号、不设置通用密码，也不把认证状态写入交付目录。

前端美术沿用现有素材，未重新生图；来源与权利边界见[原素材记录](../design/yanling-protocol/integration/README.md)。

## 展示结构参考

阅读了 [OpenCode](https://github.com/anomalyco/opencode)、[Cline](https://github.com/cline/cline) 和 [LobeHub](https://github.com/lobehub/lobehub) 的当前 README。借鉴其简短定位、核心截图、使用入口和分层文档的组织方法；文案、功能表与界面来自 NibelClaw 本身，没有搬用对方截图、用户数量或安装能力声明。
