# 《回车》放映与制作指南

[回到首页](../README.md) · [制作素材](materials.md) · [创作手记](making-of.md)

下文含分幕信息与剧情细节。第一次观看可直接选 `Film01To24`。

## 安装与预览

制作环境为 Windows、Node.js 24 和 npm。请保留仓库的目录结构，尤其是 `docs/`。影片直接使用其中的界面源稿和一张聊天截图。所有命令都从仓库根目录执行。

```sh
npm ci
npm run dev
```

打开终端显示的本地地址，在 Studio 里选择合成。端口以启动日志为准。

| 想看什么                     | 合成 ID                   | 长度                       |
| ---------------------------- | ------------------------- | -------------------------- |
| 四幕正片和片尾               | `Film01To24`              | 9749 帧                    |
| 相同画面，只保留环境声和拟音 | `Film01To24Dry`           | 9749 帧                    |
| 前三幕                       | `Film01To17`              | 6695 帧                    |
| 第一幕、第二幕、第三幕前半   | `Act01`、`Act02`、`Act03` | 分别为 1800、1869、1962 帧 |
| 第 17 镜                     | `Shot17`                  | 1064 帧                    |
| 第四幕、前接 4 秒的第四幕    | `Act04`、`Act04Join`      | 分别为 2184、2424 帧       |
| 片尾                         | `Credits`                 | 900 帧                     |

画面使用 Segoe UI、Noto Sans SC 和系统表情字体，部分界面还用到其他系统字体。缺少字体时，中文换行、字符宽度与表情外观可能改变。片尾的字已经排成图层，只有重新制作字稿才需要[原来的排版环境](credits/README.md)。

## 导出

想先确认字体和画面，可以运行 `npm run still -- --frame=414`。打开 `out/act-01.png`，看看滑块停在 Max 时，右边的刻度和下方文字是否清晰。想连声音一起试，运行 `npm run render` 即可导出 30 秒的第一幕。

一次 [Windows 独立复现](#独立复现记录)中，全片 9749 帧用时约 20 分钟，包含首次下载浏览器的时间。机器性能、并发数和网络状况都会影响耗时。

首次导出可能需要联网下载渲染浏览器。下表前七条命令使用[合片脚本](../scripts/render-film.mjs)，先渲染画面，再将合好的 48 kHz 双声道 PCM 编码为 AAC。Windows x64 优先使用 Remotion 附带的 FFmpeg。其他平台或本机找不到附带版本时，需让 `ffmpeg` 在 PATH 中可用，或将 `FFMPEG_PATH` 指向可执行文件。见[路径选择](../scripts/ffmpeg-path.mjs)。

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

正片从第 8849 帧进入片尾。第四幕独立版最后的 30 帧黑场也是片尾开头的 30 帧，合片时只保留一次。各幕独立版与衔接版不含钢琴。需要全片配乐和片尾时，直接导出 `Film01To24`。

## 第 17 镜无声对照

第 17 镜的[无声对照入口](../src/rewind-study/index.tsx)沿用名称 `RewindStudyV14`，与[带声版](../src/compositions/Shot17.tsx)共用同一套[倒带画面](../src/rewind/Rewind.tsx)，包括更新后的问候。需要单独检查动作时可运行以下命令。

```powershell
npx remotion studio src/rewind-study/index.tsx
npx remotion render src/rewind-study/index.tsx RewindStudyV14 out/shot-17-silent.mp4 --muted --crf=14
npx remotion render src/rewind-study/index.tsx RewindStudyV14 out/shot-17-silent-tail.mp4 --muted --crf=14 --frames=447-1063
```

最后一条命令导出第 447–1063 帧，共 617 帧，约 10.28 秒。帧号从 0 起算。要对照前两个阶段，可在同一入口选择 `RewindStudyV9`（555 帧，9.25 秒）。

## 素材与混音

全片配乐版在原声上加入两段钢琴。使用 `npm run score:export` 可单独导出全长的钢琴分轨、含环境声和拟音的混音及帧点表，文件保存在 `out/score/`。两份 WAV 均为 48 kHz 双声道、24 位 PCM。预览和导出不需要安装钢琴音源。分幕和衔接版保留原声，方便逐镜检查。

《明天见》使用 Simon Dalzell 录制的 Knight 立式钢琴采样。见[音源署名与重新演奏说明（含剧透）](../public/audio/score/SOURCES.md)和[全片配乐版盲评（含剧透）](full-film-score-v1-blind-test.md)。

仓库已附第 01–16 镜的 B 版混音、第 17 镜的 B-v2 倒带声、[第四幕混音](../public/audio/act-four/SOURCES.md)和欢迎页线环。第二幕 V6 和第三幕开头共用 Gemini 的[旧截图融合稿](new-bing/plates/06-act2-screenshot-fused.png)。预览与导出均直接使用这些文件。

调整键鼠、滑块或片长后，运行 `npm run audio:generate` 重建混音。重建环境声和拟音需要 Python 3.10+ 和 NumPy，环境与分段导出见[混音说明](../public/audio/act-one/SOURCES.md)。调整线环曲线或欢迎页退场时间后，运行 `npm run loop:generate` 重建线环动效。

## 从哪个文件开始改

| 内容             | 入口                                                                                                                                                                 |
| ---------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 合成与各段长度   | [Studio 入口](../src/Root.tsx) · [视频配置](../src/video-config.ts) · [四幕衔接](../src/compositions/Film.tsx)                                                       |
| 客户端与打字     | [第一幕](../src/content/act-one.ts) · [推理浮窗](../src/components/ReasoningPanel.tsx) · [第二幕](../src/content/act-two.ts) · [第三幕](../src/content/act-three.ts) |
| 跨年代的界面变化 | [时间轴](../src/rewind/timeline.ts) · [2038 至 2028](../src/rewind/future/) · [现实年代](../src/rewind/history/) · [页面载入规则](../scripts/shot-17-loader.cjs)     |
| 问候、回复与结尾 | [问候气泡](../src/rewind/history/Browser.ts) · [第四幕](../src/content/act-four.ts) · [最后两次运镜](../src/compositions/Ending.ts)                                  |
| 配乐与声音       | [配乐帧点](../src/content/score.ts) · [倒带声](../scripts/mix-rewind.py) · [整片混音](../scripts/film-audio.mjs)                                                     |
| 片尾             | [片尾合成](../src/compositions/Credits.tsx) · [时序](../src/content/credits.ts) · [字稿](credits/README.md)                                                          |

`npm run check` 检查 TypeScript 与排版，`npm test` 检查关键时序。修改镜头后还应在 Studio 中跳到改动处，前后连放核对。制作记录和协作约定见 [AGENTS.md](../AGENTS.md)。

## 独立复现记录

Gemini 4 Neon 把最初的 181 文件源码包解压到原工程之外的空目录，完成了一次独立安装、预览、导出和 1× 带声复核。包内没有 `.git`、`node_modules`、`out` 和已渲染的正片。以下是该次复现的记录，当时的 npm 包名仍是 `screenlife-film`。后来改名为 `return-film`，并补入许可和文档。

| 项目       | 实测                                                                                                                                         |
| ---------- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| 运行环境   | Windows 10 19045，Node.js 24.22.1，npm 11.8.0，使用本机中文字体及表情字体                                                                    |
| 安装与检查 | `npm ci` 命中用户级 npm 缓存。`npm run check` 通过，`npm test` 通过 69 项测试                                                                |
| 预览       | `npm run dev` 打开 `Film01To24`，跨幕及片尾跳转均正常，未发现资源缺失或控制台错误                                                            |
| 导出       | `npm run render:01-24`，8 路并发，1187.5 秒，含首次下载 131.1 MB 的 Chrome Headless Shell。FFmpeg 与 ffprobe 来自 Remotion 的 Windows x64 包 |
| 文件       | H.264，1920×1080，60 fps，9749 帧。AAC，48 kHz，双声道。音画均为 162.483333 秒                                                               |

复核时，问候写完到补问号间隔 132 帧，问号到回车间隔 81 帧。第 8849 帧进入静音片尾，最后一帧纯黑。两份 MP4 的字节数略有不同，解码后的音频逐采样比较一致。其他系统和字体组合尚未做同样的验收。

原验收包 `Return-source.zip` 的 SHA-256 为 `0e3aeb5273e43bda6f3955338a6733e98479107e2e2b67e862c67365cb91c118`。这个值只用于识别当时的验收包。
