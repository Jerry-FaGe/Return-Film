# 桌面电影制作工程

当前为第 1 阶段：建立与剧情无关的预览、时间轴和导出链路。唯一的 `Scaffold` 片段是技术占位画面；片名、剧情界面、台词和音效留待后续阶段。

## 启动

使用 Node.js 22 或更高版本（本项目在 Node.js 24 下验证）。首次安装依赖后启动本地预览：

```powershell
npm ci
npm run dev
```

打开终端显示的本地地址，选择 `Scaffold`。在 Remotion Studio 中可以播放、暂停、拖动时间轴或逐帧查看。初始配置为 **1920×1080、60 fps、8 秒**，可在 `src/video-config.ts` 集中修改。

## 校验与导出

```powershell
npm run check
npm run render
npm run still -- --frame=120
```

- `check`：TypeScript 和格式检查。
- `render`：导出 `out/scaffold.mp4`，编码为 H.264 / yuv420p。
- `still`：导出 `out/scaffold.png`；示例选择第 120 帧，不传参数时为首帧。
- `format`：格式化工程文件。原大纲与 `.agents` 内的 skill 不参与格式化。

第一次导出时，Remotion 可能下载所需的浏览器，需要联网。生成文件和依赖目录已加入 Git 忽略规则。

## 文件职责

```text
src/
  index.ts                   Remotion 注册入口与样式入口
  Root.tsx                   可预览、可导出的片段列表
  video-config.ts            画布尺寸、帧率、片段长度
  compositions/Placeholder.tsx 占位画面与帧驱动示例
  styles.css                 占位画面样式
public/                      后续使用的本地音效、图片、字体
remotion.config.ts           导出编码配置
god-gpt.md                   剧情大纲
```

## 后续开发约定

动画状态从当前帧推导，使用 `useCurrentFrame()` 和 `useVideoConfig()`；同一帧应得到同一画面。片内动画避免依赖 `setTimeout`、真实时钟或 CSS 自行播放的动画，以便跳转、回放与逐帧导出保持一致。

预览控制使用 Studio 提供的功能，成片只导出 composition 内的画面。占位片段保持静音；后续音效与动作统一放到帧时间轴上。

## 分阶段提交

1. **工程骨架（当前）**：本地预览、固定画布、统一帧时钟、测试导出。
2. **表现能力**：按镜头需要增加打字、鼠标、交互反馈与声音同步。
3. **内容制作**：界面设计、分幕台词、节奏和正式素材，可继续按幕拆分提交。

提交说明沿用 `gitmoji + 中文`，各阶段分别验证后提交。
