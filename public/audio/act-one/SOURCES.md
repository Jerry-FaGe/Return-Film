# 第一幕样片音效

V30 沿用 V25 的试听素材。下表中的 MP3 均为 Freesound 公开的 HQ 试听文件。确定正式用料后再从详情页下载并核对各自的原文件。

| 本地文件     | 作者与来源                                                                                                  | 页面标注许可 | 当前处理                                                                                                       |
| ------------ | ----------------------------------------------------------------------------------------------------------- | ------------ | -------------------------------------------------------------------------------------------------------------- |
| `key.mp3`    | bigmonmulgrew — [mechanical key hard.wav](https://freesound.org/people/bigmonmulgrew/sounds/378085/)        | CC0          | 从约 98 毫秒处取音，七次触键对准落字帧，末字减轻并衰减高频                                                     |
| `mouse.mp3`  | pbimal — [mouse-click-single-00.flac](https://freesound.org/people/pbimal/sounds/534103/)                   | CC0          | 拆开按下与抬起，分别对齐点击、长按、拖选和松手                                                                 |
| `room.mp3`   | stomachache — [Room tone with computer noise](https://freesound.org/people/stomachache/sounds/192529/)      | CC0          | 从录音第 15 秒取室内和电脑底声，在破限声下淡出                                                                 |
| `handle.mp3` | LordForklift — [Satisfying Plastic Handle Unlock](https://freesound.org/people/LordForklift/sounds/448393/) | CC0          | 分段取受力与回弹声，降速、削高频，叠加短促的低频撞击                                                           |
| `latch.mp3`  | xkeril — [Mechanical switch (latch) 02](https://freesound.org/people/xkeril/sounds/815493/)                 | CC0          | 从约 151 毫秒处取卡扣声，叠在破限帧                                                                            |
| `expand.wav` | Qvantor — [UI Hover Micro Swish](https://freesound.org/people/Qvantor/sounds/878248/)                       | CC0          | 沿用 V14 的 HQ MP3 试听加工版，合为单声道，裁静音，降速至 0.34 秒，衰减 1 kHz 以上高频，首尾淡化 10 和 30 毫秒 |

## 重建审阅混音

在项目根目录运行 `npm run audio:generate`。[混音脚本](../../../scripts/generate-ui-audio.mjs) 读取上表的本地文件和[第一幕时序](../../../src/content/act-one.ts)，生成 `mix.wav`，规格为 48 kHz、16-bit PCM、双声道。每帧 800 个采样点，Studio 和导出共用这一条音轨。

三个档位的短卡点、受力时断续的摩擦声、拒绝音的低频和破限后的轰鸣由脚本合成。低频尾声持续到样片剪辑点，最后 8 毫秒做防爆音淡出。「能。」、权限变字和「修正实际情况」都没有另加提示音。无配乐、无旁白。

V30 在 V29 基础上把第三次硬拉的三段摩擦声降低 2.5 dB，包括合成摩擦和叠加的 `handle.mp3` 片段。保留原有滤波、前两次拒绝音、第 704 帧的破限冲击和之后的低频尾声。

旧样片的 `drag.wav`、`refuse.wav`、`break.wav`、`hum.wav` 和 `detent.wav` 是工程内合成的单声道临时素材。V25 已不再使用，复现旧版时请用对应版本的脚本。

初次选材时键盘素材约 1,255 次下载、4.8/5（15 个评分），鼠标素材约 8,978 次下载、4.6/5（158 个评分）。
