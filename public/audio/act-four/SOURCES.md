# 第四幕第一轮混音 · V2

[独立混音](mix.wav)从第 18 镜开始，到第 21 镜第一轮回复落稳后两秒结束。48 kHz、16-bit PCM、双声道，每帧 800 个采样点。素材使用 Freesound 标注为 CC0 的 HQ MP3 试听文件。V2 去掉了消息提示音。回车键弹起后，等待、回复和轮数出现时只留房间声。

| 文件                          | 来源                                                                                                        | 用法                                                                                   |
| ----------------------------- | ----------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------- |
| [房间声](../act-one/room.mp3) | stomachache 的 [Room tone with computer noise](https://freesound.org/people/stomachache/sounds/192529/)     | 从开场用过的第 15 秒开始，沿用开场增益。头 0.55 秒渐入。整段不叠加破限后的气流和低鸣。 |
| [问号](../act-one/key.mp3)    | bigmonmulgrew 的 [mechanical key hard.wav](https://freesound.org/people/bigmonmulgrew/sounds/378085/)       | 第 118 帧极轻地按住 Shift，第 120 帧落下「？」。                                       |
| [回车](enter.mp3)             | alpinemesh 的 [Enter Key Press Mechanical Keyboard](https://freesound.org/people/alpinemesh/sounds/627647/) | 第 201 帧播放，保留原速和按键回弹。                                                    |

运行 `npm run audio:generate -- --join`，用[画面时序](../../../src/content/act-four.ts)重建混音和 `out/act-04-v2-join.wav`。衔接版前接第 17 镜原始混音的最后四秒。独立样片末尾的 8 毫秒淡出用于避免断音爆响。接拍第 22 镜时，房间声应继续走到切黑。
