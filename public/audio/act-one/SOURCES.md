# 第一幕样片音效

这一版用于评估节奏与声音方向。以下 MP3 是 Freesound 公开的 HQ 试听文件，**不是上传的无损原文件**；采用为正式素材时，再从详情页下载和核对原文件。

| 本地文件    | 作者与来源                                                                                           | 页面标注许可 | 当前处理                                     |
| ----------- | ---------------------------------------------------------------------------------------------------- | ------------ | -------------------------------------------- |
| `key.mp3`   | bigmonmulgrew — [mechanical key hard.wav](https://freesound.org/people/bigmonmulgrew/sounds/378085/) | CC0          | 使用 HQ MP3 试听版，按字触发，微调音量与速度 |
| `mouse.mp3` | pbimal — [mouse-click-single-00.flac](https://freesound.org/people/pbimal/sounds/534103/)            | CC0          | 使用 HQ MP3 试听版，按点击触发并降低音量     |

`drag.wav`、`refuse.wav`、`break.wav`、`hum.wav` 为本工程脚本合成的临时声音，代码见 `scripts/generate-ui-audio.mjs`。可运行 `npm run audio:generate` 重建，输出为 48 kHz / 16-bit / 单声道 WAV。它们分别表示拖动摩擦、系统拒绝、突破卡扣与装置低频嗡鸣；没有加入背景音乐。

逐档吸附用的 `detent.wav` 也由同一脚本合成，每个落档点触发一次短促的弹簧卡点声。

V14 的 `expand.wav` 取自 Qvantor 的 [UI Hover Micro Swish](https://freesound.org/people/Qvantor/sounds/878248/)（CC0）。本次审阅使用 HQ MP3 试听素材，合并为单声道、裁去静音，降速至 0.34 秒，衰减 1 kHz 以上的高频，并做 10 毫秒淡入、30 毫秒淡出。成品为 48 kHz、16-bit PCM。该文件独立于系统音生成脚本。

声画使用 `src/content/act-one.ts` 中的同一组秒数定位到帧。初次选材记录：键盘素材约 1,255 次下载、4.8/5（15 个评分）；鼠标素材约 8,978 次下载、4.6/5（158 个评分）。数值仅是选材时的参考，素材长度与实际动作是否相符优先于热度。
