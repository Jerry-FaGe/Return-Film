# 《回车》素材来源与许可范围

[返回首页](../README.md) · [放映与制作指南](rendering.md)

《回车》（Return）按内容分别授权。同一文件可能同时包含程序、作品和第三方素材。下面的划分也适用于制作脚本生成的文件。以下示例含剧情和片尾信息。

## 代码与作品

| 你想使用的部分         | 许可                                  | 涵盖的内容                                                                                                                                                                                                    |
| ---------------------- | ------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 原创程序与配套技术说明 | [MIT](../LICENSE)                     | 组件实现、动画与计时算法、渲染和混音工具、测试、项目配置、安装与操作说明                                                                                                                                      |
| 影片与文字作品         | [CC BY-NC-SA 4.0](../LICENSE-CONTENT) | 影片的原创画面、剪辑与声音设计，[总纲](../god-gpt.md)、[分镜](storyboard.md)、对白、[创作手记](making-of.md)及原创制作笔记                                                                                    |
| 原创美术               | [CC BY-NC-SA 4.0](../LICENSE-CONTENT) | [封面](cover/return.jpg)、[2038 年的图形](../public/images/SOURCES.md)、[三代未来桌面](rewind/future/README.md)、[现实年代](rewind/history/README.md)和[新必应图册](new-bing/README.md)中由我们创作的视觉内容 |
| 原创配乐《明天见》     | [CC BY-NC-SA 4.0](../LICENSE-CONTENT) | 曲谱、编排、演奏数据和[两段钢琴分轨](../public/audio/score/)中的原创录音部分。采样来源另列                                                                                                                    |

两份许可适用于各自涵盖的内容。授权仅及于我们有权授予的部分。个人头像、第三方素材、商标及软件另见下文。

### 一个文件里有两种内容时

- **让一段话逐字出现。** 在[第三幕](../src/content/act-three.ts)中，计算每个字落在哪一帧的逻辑适用 MIT。`voices` 和 `clauses` 里的台词适用 CC BY-NC-SA 4.0。同样的台词写进测试或换成字幕文件，仍按台词处理。
- **让钢琴在指定时刻响起。** [乐器脚本](../scripts/score/instrument.py)和[演奏脚本](../scripts/score/performance.py)中的程序逻辑适用 MIT。写在脚本里的《明天见》音符、节奏、力度等乐谱与演奏内容适用 CC BY-NC-SA 4.0。
- **让滑块越过 Max。** 取用[推理浮窗](../src/components/ReasoningPanel.tsx)的交互与动画实现时，按 MIT 使用相应代码。沿用[封面排版稿](cover/return.html)中的原创画面时，还需按作品许可处理画面。HTML、CSS、SVG 和画布绘图中的程序实现与视觉内容按同一原则区分。

## 怎么署名

**使用代码**时，在副本或实质性部分中保留 `Copyright (c) 2026 Jerry_FaGe` 和 [MIT 许可全文](../LICENSE)。

**分享作品**时，请保留适当署名、已提供的版权及许可声明、来源与许可链接，标明改动及已有的修改说明。在 CC BY-NC-SA 4.0 下使用限于非商业目的。公开分享改编版本时，对改编贡献采用相同或兼容的许可。参见[中文摘要](https://creativecommons.org/licenses/by-nc-sa/4.0/deed.zh-hans)与[完整条款](https://creativecommons.org/licenses/by-nc-sa/4.0/legalcode.en)。

下面是一种署名写法。按实际使用的部分填写，附上取得作品的页面链接。如有翻译、剪辑或其他改动，说明改了什么。

> 《回车》（Return）© 2026 Jerry_FaGe<br>
> 联合创作　GPT-6.3 Astra、我的人类（Jerry_FaGe）、Gemini 4 Neon<br>
> 原创配乐《明天见》　作曲 GPT-6.3 Astra<br>
> [CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/)

[片尾](credits/README.md)列出了三位创作者的分工。若希望将作品用于超出该许可的用途，请另行联系权利人。

## 单独说明的资产

**账户头像**　[avatar.png](../public/images/avatar.png)由 Jerry_FaGe 原创，允许随本项目一同分发。它不在上述两份许可范围内。单独提取另用请另行征得作者同意。

### 图形、字体与界面参考

- **OpenAI**　[白色 Blossom](../public/images/openai-blossom-white.png)取自本机客户端，用于片中界面。版本、资源路径和品牌说明见[图形素材记录](../public/images/SOURCES.md)。第三方标志不在本项目两份许可的授权范围内。
- **Microsoft / Bing**　[必应丝带](new-bing/preview/bing-logo.svg)的参考文件、中文界面用语与控件来自 [go-proxy-bingai 和 bingo 的资料](new-bing/README.md)。保留了[两个参考项目的 MIT 声明](new-bing/THIRD-PARTY-NOTICES.txt)。品牌标志归各自权利人所有。
- **历史参考画面**　[现实年代的资料出处](rewind/history/research-and-handoff.md)和[新必应图册](new-bing/README.md)列出了对照资料。图册里的桌面由 Gemini 复刻，第二幕展示的是[重新排版的对白图](new-bing/plates/06-act2-screenshot-fused.png)。
- **字体与表情**　客户端调用本机字体。片尾使用[预先排好的图层](credits/README.md)。仓库没有打包字体文件。

### 声音

录音来源的许可与使用录音制作的作品分别列明。原始 CC0 素材沿用其原有标注。

| 来源                               | 随仓库保存的内容                                                                           | 署名与出处                                                                                                                                              |
| ---------------------------------- | ------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Freesound                          | 五份 HQ MP3 试听素材及一份由试听素材加工的 `expand.wav`                                    | bigmonmulgrew、pbimal、stomachache、LordForklift、xkeril、Qvantor。选材时作品页均标注 CC0，见[单项链接与加工记录](../public/audio/act-one/SOURCES.md)。 |
| Freesound                          | `enter.mp3`，保留按下与弹起的原速                                                          | alpinemesh。选材时作品页标注 CC0，见[第四幕音源](../public/audio/act-four/SOURCES.md)。                                                                 |
| Versilian Community Sample Library | [52 条单音与机械声的文件清单](../scripts/score/samples.json)，以及用它们演奏的两段钢琴分轨 | Simon Dalzell 录制的 Knight 立式钢琴。采样库标注 CC0 1.0。原始采样未随仓库分发，见[录音与演奏说明](../public/audio/score/SOURCES.md)。                  |
| 项目内合成与混音                   | [五段环境声与拟音](../public/audio/)、第一幕的连续版末帧和旧版合成音效                     | GPT-6.3 Astra 负责声音设计。[混音记录](../public/audio/act-one/SOURCES.md)列出各段用途及重建方式。                                                      |

## 制作工具

[制作依赖](../package.json)及[锁定的版本](../package-lock.json)包括 Remotion、React、TypeScript 等。依赖通过 npm 安装。FFmpeg、Python、NumPy 和 SciPy 的用途见[制作指南](rendering.md)与各段音源记录。包括 Remotion 在内的第三方软件沿用各自条款。当前安装的 Remotion 版本为 4.0.548，随附条款见安装目录中的 `node_modules/remotion/LICENSE.md`。

我们保留了 [Freesound 检索工具](../.agents/skills/sound/SKILL.md)和[脚本](../.agents/skills/sound/scripts/sfx.py)，方便回看选材过程。工具的程序代码按 MIT 授权，通过工具取得的录音以各自作品页为准。预览和导出正片无需运行该工具。
