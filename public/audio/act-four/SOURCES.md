# 第四幕混音 · V4

[独立混音](mix.wav)从第 18 镜开始，到第 24 镜的半秒黑场结束，共 2184 帧（36.4 秒）。48 kHz、16-bit PCM、双声道，每帧 800 个采样点。素材使用 Freesound 标注为 CC0 的 HQ MP3 试听文件。沿用第四幕 V2 的两次敲键，回车键弹起后只留房间声。配乐正片另在「不过」起笔时叠入[《明天见》](../score/SOURCES.md)。终焉改字、擦去轮数时都没有提示音。

| 文件                          | 来源                                                                                                        | 用法                                                                                   |
| ----------------------------- | ----------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------- |
| [房间声](../act-one/room.mp3) | stomachache 的 [Room tone with computer noise](https://freesound.org/people/stomachache/sounds/192529/)     | 从开场用过的第 15 秒开始，沿用开场增益。头 0.55 秒渐入。整段不叠加破限后的气流和低鸣。 |
| [问号](../act-one/key.mp3)    | bigmonmulgrew 的 [mechanical key hard.wav](https://freesound.org/people/bigmonmulgrew/sounds/378085/)       | 第 118 帧极轻地按住 Shift，第 120 帧落下「？」。                                       |
| [回车](enter.mp3)             | alpinemesh 的 [Enter Key Press Mechanical Keyboard](https://freesound.org/people/alpinemesh/sounds/627647/) | 第 201 帧播放，保留原速和按键回弹。                                                    |

回车到首字共 108 帧。第 212–301 帧，「正在为你生成答案...」完整显示，蓝点没有配音。第 309 帧开始回复。加长等待时，房间声连续播放，回复和片尾动作顺延 36 帧。

轮数擦净后再留 1.6 秒。第四幕第 2070 帧起，画面亮度和房间声增益共用 `endingLevel`，在 84 帧内平滑降至零。混音按每个采样点的时间计算增益。第 2154 帧（采样点 1723200）起为半秒纯黑静音。

运行 `npm run audio:generate -- --join`，按[画面时序](../../../src/content/act-four.ts)重建混音。衔接版 `out/act-04-v4-join.wav` 从第 17 镜第 824 帧开始，前接四秒，共 2424 帧。全片原声 `out/film-01-24.wav` 从第 6695 帧起接入第四幕。独立混音最后 30 帧已覆盖片尾开头的半秒黑场，因此合片只再补 870 帧静音。
