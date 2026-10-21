# Miniclaw 品牌清理记录

> 历史清理记录。2026-10-21 最终品牌与仓库已改为 NibelClaw；当前参见 [第八阶段交付](design/yanling-protocol/delivery/README.md)。

本文记录 Miniclaw 的项目身份清理范围。项目维护者统一使用 `yftx293`，公开仓库统一使用 `https://github.com/yftx293/miniclaw`。

## 清理规则

| 信息                             | 范围                                                    | 处理方式                                                                         |
| -------------------------------- | ------------------------------------------------------- | -------------------------------------------------------------------------------- |
| 项目仓库、homepage、bugs、author | 根目录、Web、Agent Runner、Electron 的 package metadata | 仓库改为 `yftx293/miniclaw`，作者改为 `yftx293`                                  |
| 项目展示与反馈入口               | README、登录页、About、分享卡片、Bug Report、桌面菜单   | 所有项目链接和问题反馈统一指向当前仓库                                           |
| 其他项目推广和旧 Issue 编号      | About、源码注释、历史清理文档                           | 移除外链与旧作者信息；保留行为说明，不把历史 Issue 编号转移到当前仓库            |
| Agent 容器镜像                   | Makefile、运行时配置、GitHub Actions、文档、测试        | 统一使用 `ghcr.io/yftx293/miniclaw-agent:latest`；工作流使用 `GITHUB_TOKEN` 发布 |
| 版权                             | LICENSE、桌面安装包                                     | 增加 `yftx293` 的修改版权信息，保留 MIT 要求的既有版权声明与许可条款             |

## 兼容性说明

本轮只更新项目身份与镜像发布归属。数据库、工作区、会话、用户资料和 Provider 配置沿用现有迁移与恢复流程。已部署实例可通过 `MINICLAW_CONTAINER_IMAGE` 或 `CONTAINER_IMAGE` 指定镜像。

首次 GitHub Actions 构建完成后，需要在 GitHub Packages 中将镜像设为 Public 才能匿名拉取；使用私有镜像时先登录 `ghcr.io`。镜像尚未发布时可使用 Host 执行模式。

## 有意保留的外部引用

第三方工具的安装来源、官方 API、GitHub Actions 依赖、npm lockfile 中的依赖 metadata 和许可声明属于运行或构建依赖，不代表 Miniclaw 的项目归属。将它们指向当前仓库会导致下载失败、功能异常或错误归属，因此保留原始来源。

Git 提交历史沿用已有记录，清理工作区文件不会改写已经发布的历史提交。

## 验证

清理完成后应检查：

```bash
npm run docs:check
npm run typecheck
npm run desktop:typecheck
npm test -- --run
npm run build:all
git diff --check
```
