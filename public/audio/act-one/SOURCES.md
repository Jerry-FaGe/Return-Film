# 第 01–16 镜样片音效

V30 沿用 V25 的试听素材。下表中的 MP3 均为 Freesound 公开的 HQ 试听文件。确定正式用料后再从详情页下载并核对各自的原文件。

| 本地文件     | 作者与来源                                                                                                  | 页面标注许可 | 当前处理                                                                                                       |
| ------------ | ----------------------------------------------------------------------------------------------------------- | ------------ | -------------------------------------------------------------------------------------------------------------- |
| `key.mp3`    | bigmonmulgrew — [mechanical key hard.wav](https://freesound.org/people/bigmonmulgrew/sounds/378085/)        | CC0          | 从约 98 毫秒处取音，七次触键对准落字帧，末字减轻并衰减高频                                                     |
| `mouse.mp3`  | pbimal — [mouse-click-single-00.flac](https://freesound.org/people/pbimal/sounds/534103/)                   | CC0          | 拆开按下与抬起，分别对齐点击、长按、拖选和松手                                                                 |
| `room.mp3`   | stomachache — [Room tone with computer noise](https://freesound.org/people/stomachache/sounds/192529/)      | CC0          | 从录音第 15 秒取室内和电脑底声，在破限声下淡出                                                                 |
| `handle.mp3` | LordForklift — [Satisfying Plastic Handle Unlock](https://freesound.org/people/LordForklift/sounds/448393/) | CC0          | 分段取受力与回弹声，降速、削高频，叠加短促的低频撞击                                                           |
| `latch.mp3`  | xkeril — [Mechanical switch (latch) 02](https://freesound.org/people/xkeril/sounds/815493/)                 | CC0          | 从约 151 毫秒处取卡扣声，叠在破限帧                                                                            |
| `expand.wav` | Qvantor — [UI Hover Micro Swish](https://freesound.org/people/Qvantor/sounds/878248/)                       | CC0          | 沿用 V14 的 HQ MP3 试听加工版，合为单声道，裁静音，降速至 0.34 秒，衰减 1 kHz 以上高频，首尾淡化 10 和 30 毫秒 |

## 第 01–16 镜 B 版混音

三段成品均为 48 kHz、16-bit PCM、双声道。每帧 800 个采样点。Studio 预览与导出直接使用[第一幕](mix.wav)、[第二幕](../act-two/mix.wav)和[第三幕第 13–16 镜](../act-three/mix.wav)的文件。B 版沿用 V30、V5、V3 的画面与拟音落点，新合成了滑块卡点和低鸣上的气流。

### 重建

[混音脚本](../../../scripts/generate-ui-audio.mjs)读取上表素材与[第一幕](../../../src/content/act-one.ts)、[第二幕](../../../src/content/act-two.ts)、[第三幕](../../../src/content/act-three.ts)时序。[卡点与气流](../../../scripts/mix-pressure.py)沿用试听时的 NumPy 算法与随机种子。脚本一次处理整段声音，再切出三幕。无需下载其他音效。

只有重建混音时需要 Python 3.10+ 和 NumPy，本次用 Python 3.10 与 NumPy 1.26.0 验证。Windows 默认调用 `python`，其他平台调用 `python3`，可用环境变量 `PYTHON` 指定解释器。以下命令从项目根目录运行。

```powershell
python -m pip install numpy
npm run audio:generate -- --join
```

省略 `--join` 只更新三段 `mix.wav`。加上它还会生成两份各带前一幕最后 4 秒的连续混音，接缝处保留低鸣相位和气流。第一幕独立版末尾的 8 毫秒淡出只用于单独播放。

| 文件                           | 帧数 | 内容                           |
| ------------------------------ | ---: | ------------------------------ |
| `out/act-02-v5-mix-b-join.wav` | 2109 | 第一幕第 1560 帧到第二幕末尾   |
| `out/act-03-v3-mix-b-join.wav` | 2202 | 第二幕第 1629 帧到第 16 镜末尾 |

### 声音处理

- 第 03 镜第 377、394、414 帧的三次过档共用一组短共振。每次轻触后约 7–9 毫秒有一次较弱的回弹，力度略有递增。每段 65 毫秒，种子为 `1717`。
- 第 05 镜第 704 帧破限，轰鸣里渐入一层极轻的气流。用种子 `20230214` 生成频谱不同的中间声道和侧声道，后者只占很小一部分。以 8 秒为一窗，每 4 秒交叠一次。原有 33.8 Hz 低鸣和第二幕开头 3.6 秒内渐入的 101.4 Hz、135.2 Hz 谐波都保留。第 15 镜复读加快时，只把气流缓缓抬高约 3 dB。手机外放留到四幕合片时试听。
- 两幕都用同一颗键的录音，末字「吗」的增益从第一幕的 0.105 收至第二幕的 0.073，低通频率从 1450 Hz 降至 1100 Hz。「能。」、权限变字、工具运行、名字揭晓和思考正文均无额外提示音。
- 第三幕第 1730 帧开始收拢时，低鸣、谐波与气流同时停止。第 1737 帧落稳才响「啪」。取 `latch.mp3` 第 151 毫秒起的卡扣和 `handle.mp3` 第 557 毫秒起的回弹，分别以 1.08 倍和 1.1 倍速度播放 118 和 88 毫秒，叠上短促的合成撞击。其后保持全静音。

### 旧版素材

V30 在 V29 基础上把第三次硬拉的三段摩擦声降低 2.5 dB，包括合成摩擦和叠加的 `handle.mp3` 片段。保留原有滤波、前两次拒绝音、第 704 帧的破限冲击和之后的低频尾声。

旧样片的 `drag.wav`、`refuse.wav`、`break.wav`、`hum.wav` 和 `detent.wav` 是工程内合成的单声道临时素材。V25 已不再使用，复现旧版时请用对应版本的脚本。

初次选材时键盘素材约 1,255 次下载、4.8/5（15 个评分），鼠标素材约 8,978 次下载、4.6/5（158 个评分）。
