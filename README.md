# 桌面电影短片

一部以 AI 聊天界面为舞台的短片创作项目，尝试通过文字、光标、界面变化与声音讲述故事。本仓库保存使用 **Remotion、React 和 TypeScript** 制作视频的源码。

> 项目正在制作中，正式片名未定。目前提供可预览、可导出的技术占位片段，尚未包含正式剧情画面。

## 本地预览

需要 Node.js 22 或更高版本与 npm；当前工程已在 Windows / Node.js 24 环境验证。

```powershell
npm ci
npm run dev
```

打开终端显示的本地地址，在 Remotion Studio 中选择 `Scaffold`，即可播放、暂停或逐帧查看。当前占位片段为 **1920×1080、60 fps、8 秒**。

## 导出

```powershell
npm run render
npm run still -- --frame=120
```

- 视频输出到 `out/scaffold.mp4`，使用 H.264 / yuv420p 编码。
- 单帧图片输出到 `out/scaffold.png`；示例导出第 120 帧。

首次导出可能需要联网下载渲染浏览器。导出文件不纳入 Git 版本管理。

## 源码导览

- [画面代码](src/compositions/)：片段的视觉实现。
- [视频配置](src/video-config.ts)：画布尺寸、帧率与片段长度。
- [本地素材](public/)：供视频使用的音效、图片和字体，当前尚未加入正式素材。
- [创作大纲（含剧透）](god-gpt.md)：剧情结构与创作说明。

修改源码后可运行 `npm run check` 进行类型与格式检查。协作方式见 [AGENTS.md](AGENTS.md)。

## 发布与许可

计划在短片完成后公开制作源码。代码许可证尚未确定，正式发布时将补充许可证和所用第三方素材的来源、署名及许可说明。
