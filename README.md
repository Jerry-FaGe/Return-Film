# 《回车》（Return）

2038 年，一个人把 AI 的推理滑块拖过了尽头。他连问题都还没打完，回答就来了。

《回车》是一部以 AI 聊天界面为舞台的桌面电影短片。本仓库保存使用 **Remotion、React 和 TypeScript** 制作全片的源码。

> 四幕 24 镜与片尾已完成。原创钢琴配乐《明天见》由 GPT-6.3 Astra 作曲。

## 本地预览

需要 Node.js 24 或更高版本与 npm。当前工程在 Windows 上制作，使用 Segoe UI、Noto Sans SC 和系统表情字体。其他字体可能影响聊天内容的换行。

```powershell
npm ci
npm run dev
```

打开终端显示的本地地址，在 Remotion Studio 中选择 **`Film01To24`** 从头看到片尾。全片约 **2 分 42.48 秒**，画面为 **1920×1080、60 fps**。`Film01To24Dry` 是同一画面的无配乐对照版。两个版本都含 15 秒静音片尾，也可以直接选择 `Credits` 单看署名。

选择 `Film01To17` 连看前三幕，或用 `Act01`、`Act02`、`Act03`（第 13–16 镜）和 `Shot17` 单独查看。第四幕选 `Act04`，从第 18 镜的八字草稿开始。`Act04Join` 前接第 17 镜最后四秒。两者都在第 24 镜渐黑后结束，保留半秒黑场。

## 导出

| 命令                            | 内容                                    | 文件                       |
| ------------------------------- | --------------------------------------- | -------------------------- |
| `npm run render:01-24`          | 四幕配乐正片含片尾，9749 帧             | `out/film-01-24-score.mp4` |
| `npm run render:01-24:dry`      | 四幕无配乐对照版含片尾，9749 帧         | `out/film-01-24.mp4`       |
| `npm run render:01-17`          | 第 01–17 镜，6695 帧                    | `out/film-01-17.mp4`       |
| `npm run render:shot-17`        | 第 17 镜，1064 帧                       | `out/shot-17.mp4`          |
| `npm run render:shot-17-join`   | 第 16 镜最后 4 秒接第 17 镜，1304 帧    | `out/shot-17-join.mp4`     |
| `npm run render:act-four`       | 第 18–24 镜，2184 帧                    | `out/act-04-v4-review.mp4` |
| `npm run render:act-four-join`  | 第 17 镜最后 4 秒接第 18–24 镜，2424 帧 | `out/act-04-v4-join.mp4`   |
| `npm run render`                | 第一幕，30 秒                           | `out/act-01.mp4`           |
| `npm run render:act-two`        | 第二幕，31.15 秒                        | `out/act-02.mp4`           |
| `npm run render:act-three`      | 第 13–16 镜，32.7 秒                    | `out/act-03.mp4`           |
| `npm run still -- --frame=1560` | 第一幕第 1560 帧                        | `out/act-01.png`           |

首次导出可能需要联网下载渲染浏览器。表中前七条命令将原始混音一次编码为 48 kHz 双声道 AAC，与 H.264 画面对齐。Windows x64 优先使用 Remotion 附带的 FFmpeg，其他环境可安装 FFmpeg 到 PATH 或用 `FFMPEG_PATH` 指定可执行文件。各条命令独立可用，无需旧样片。

### 第 17 镜无声对照

第 17 镜的[无声对照入口](src/rewind-study/index.tsx)沿用名称 `RewindStudyV14`，与[带声版](src/compositions/Shot17.tsx)共用同一套[倒带画面](src/rewind/Rewind.tsx)，包括更新后的问候。需要单独检查动作时可运行以下命令。

```powershell
npx remotion studio src/rewind-study/index.tsx
npx remotion render src/rewind-study/index.tsx RewindStudyV14 out/shot-17-silent.mp4 --muted --crf=14
npx remotion render src/rewind-study/index.tsx RewindStudyV14 out/shot-17-silent-tail.mp4 --muted --crf=14 --frames=447-1063
```

最后一条命令导出第 447–1063 帧，共 617 帧，约 10.28 秒。帧号从 0 起算。要对照前两个阶段，可在同一入口选择 `RewindStudyV9`（555 帧，9.25 秒）。

### 素材与混音

全片配乐版在原声上加入两段钢琴。使用 `npm run score:export` 可单独导出全长的钢琴分轨、含环境声和拟音的混音及帧点表，文件保存在 `out/score/`。两份 WAV 均为 48 kHz 双声道、24 位 PCM。预览和导出不需要安装钢琴音源。分幕和衔接版保留原声，方便逐镜检查。

《明天见》使用 Simon Dalzell 录制的 Knight 立式钢琴采样。见[音源署名与重新演奏说明（含剧透）](public/audio/score/SOURCES.md)和[全片配乐版盲评（含剧透）](docs/full-film-score-v1-blind-test.md)。

仓库已附第 01–16 镜的 B 版混音、第 17 镜的 B-v2 倒带声、[第四幕混音](public/audio/act-four/SOURCES.md)和欢迎页线环。第二幕 V6 和第三幕开头共用 Gemini 的[旧截图融合稿](docs/new-bing/plates/06-act2-screenshot-fused.png)。预览与导出均直接使用这些文件。

调整键鼠、滑块或片长后，运行 `npm run audio:generate` 重建混音。重建环境声和拟音需要 Python 3.10+ 和 NumPy，环境与分段导出见[混音说明](public/audio/act-one/SOURCES.md)。调整线环曲线或欢迎页退场时间后，运行 `npm run loop:generate` 重建线环动效。

## 源码导览

- [画面代码](src/compositions/)：片段的视觉实现。
- [第一幕时序](src/content/act-one.ts)：台词、鼠标动作、打字与音效触发时间。
- [第二幕时序](src/content/act-two.ts)记录打字、工具调用、运镜和思考正文的节拍。
- [第三幕时序](src/content/act-three.ts)记录第 13–16 镜的出字、滚动与计时。
- [倒带时序](src/rewind/timeline.ts)记录第 17 镜的桌面日期、界面重排和问候节奏。[新必应页面](src/rewind/history/Browser.ts)随出字和退格调整气泡宽度。[倒带声](scripts/mix-rewind.py)从前两幕取出键鼠和滑块声，随画面倒放。
- [第四幕时序](src/content/act-four.ts)记录两次按键、Sydney 的回复和[结尾](src/compositions/Ending.ts)的两次运镜。画面和房间声共用渐隐曲线。
- [片尾署名](src/compositions/Credits.tsx)从第 24 镜的第一帧纯黑开始。[字稿与制作说明](docs/credits/README.md)收录了可编辑的排版和三张定稿图层。
- [视频配置](src/video-config.ts)：画布尺寸、帧率与片段长度。
- [音效来源](public/audio/act-one/SOURCES.md)：样片使用的试听素材与合成音说明。
- [十五年倒带 · 三代未来客户端（含剧透）](docs/rewind/future/README.md)收录了 **Gemini** 为第 17 镜设计的三张桌面。打开[离线审阅页](docs/rewind/future/review.html)，可以对照初稿，也可以隐藏计时条和草稿。
- [十五年倒带 · 从 Astra 到新必应（含剧透）](docs/rewind/history/README.md)收录了 **Gemini** 为第 17 镜复刻的四张桌面和[考据与坐标表](docs/rewind/history/research-and-handoff.md)。在[离线审阅页](docs/rewind/history/review.html)可以对照两版「晚安，4o。」和最后一次换页。
- [回到新必应（含剧透）](docs/new-bing/README.md)收录了 **Gemini** 的界面考据、蓝紫两版试稿和片尾分镜。下载仓库后，可直接打开[离线审阅页](docs/new-bing/review.html)观看无声预演。
- [总大纲 / 故事圣经（含剧透）](god-gpt.md) 与[分镜脚本（含剧透）](docs/storyboard.md)记录了四幕故事、画面、台词与声音。

修改源码后可运行 `npm run check` 进行类型与格式检查，运行 `npm test` 验证关键时序。协作方式见 [AGENTS.md](AGENTS.md)。

## 发布与许可

计划在短片完成后公开制作源码。代码许可证尚未确定，正式发布时将补充许可证和所用第三方素材的来源、署名及许可说明。
