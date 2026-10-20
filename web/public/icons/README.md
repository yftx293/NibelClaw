# 言灵序列图标

唯一品牌源图为 `docs/design/yanling-protocol/integration/assets/dragon-mark.png`，来源与提示词见[素材记录](../../../docs/design/yanling-protocol/integration/README.md)。这里的 PNG、SVG 和 `logo-1024.png` 均为衍生文件，不作为下一次生成的输入。

在仓库根目录运行 `npm --prefix web run generate-icons`，同时生成 Web、PWA、Apple、Windows ICO 与 macOS ICNS，以及场景/人物的 WebP。脚本使用现有 Sharp，不调用生图服务；普通 `build` 不自动改写资源。

图标以同一金色龙焰为中心，普通图标占边长 72%，maskable 占 60%，给系统裁切留出安全范围。16/24/32/48 等实际尺寸检查见集成阶段截图。更换源图后应运行生成器、检查 alpha 与实际尺寸，并同步更新 manifest/index 的资源版本。

软件许可证不代表第三方角色美术权利已经核验。当前美术为本地主题实现，公开分发边界见上述记录。
