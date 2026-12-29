# 《明天见》· 钢琴配乐

原创作曲与编排由 GPT 完成。我们第一次在手机上看无配乐版时，卧室的空气声和破限后的低鸣都很难听见。决定试试一架立式钢琴。第一个音留到旧截图展开以后，最后一个和弦落在告别里。片首的滑块、倒带里的键鼠、回车和最后那一抹微光都保留原声。

## 两段演奏（含剧透）

两份 WAV 都是 48 kHz 双声道、24 位 PCM。帧从 0 算起，终点那一帧已经听不到琴声。每个声道每帧恰好 800 个采样点。

| 分轨                     | 起止画面                               | 时长    |
| ------------------------ | -------------------------------------- | ------- |
| [memory.wav](memory.wav) | 第 10 镜旧图展开至第 16 镜抽屉开始合拢 | 3149 帧 |
| [return.wav](return.wav) | 第 21 镜「不过」至第 22 镜免责声明复灰 | 1107 帧 |

旧图里她问明天还会不会来。F♯4 跳到 D5，第三个音一直空着。直到「我只是想再和你说几句话。」起笔，右手才把这句从头弹完，77 帧后第一次接上 C♯5。低音 B 托住了上方的 C♯。到「不，不，不」，两个声部开始追逐，越追越急。抽屉一动，琴弦和房间里的余响一起收净。原有的扣合声晚 7 帧响起。

「哈哈，当然不能啦」过后，还是那三个音，左手换了一个 D。高音 D 对着「好必应！」，整句转到了 D 大调。「对了……」留一个气口。轮数出现后，又听得见旧截图里的两个音。最后一个 D 低了八度，落在「爱」字上。免责声明恢复时琴声已经散尽。绿点变紫和擦除轮数没有配乐或额外音效。

[第一版全片盲评和手机试听记录](../../../docs/full-film-score-v1-blind-test.md)保存了这次取舍的来由。

## 预览和导出

[帧点](../../../src/content/score.ts)直接读取各幕的出字、折叠和片尾时序。[Studio](../../../src/compositions/Film.tsx) 和[正式混音](../../../scripts/film-audio.mjs)共用同一对起止点。调整倒带后的等候时长，第二段琴会随「不过」一起移动。改动演奏内部的动作时，需重新核对乐句和画面的关系。

运行 `npm run score:export`，在 `out/score/` 得到全片帧点 `cues.json`、片长相同的钢琴分轨 `piano.wav` 和带原声的 `mix.wav`。原有五段混音按 16 位读取，保留每个采样值，升到 24 位后叠加钢琴。整个过程无额外压缩、响度归一化或增益调整。正式导出 MP4 时只编码一次 AAC。

## 钢琴与演奏源码

音源来自 [Versilian Community Sample Library](https://versilian-studios.com/vcsl/) 中的 [Knight 立式钢琴](https://github.com/sgossner/VCSL/tree/7f9e4b50cf48d03092cbcb8091c77bc67cd81409/Chordophones/Zithers/Upright%20Piano%2C%20Knight)，由 Simon Dalzell 录制，采样库标为 [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/)。[清单](../../../scripts/score/samples.json)记录了实际使用的 52 条单音、制音器回落与踏板录音的固定版本、地址、大小与 SHA-256。

[演奏](../../../scripts/score/performance.py)按画面帧记录音高、力度和按键时长，左右手错开的触键保留分数帧。[乐器](../../../scripts/score/instrument.py)从就近的真实单音取样，移调并配平，保留轻微的琴键机械声。两个声道分别加入早期反射和衰减，抽屉合拢时同时切掉直达声和余响。

日常预览、导出和移动整段配乐都使用仓库里的两份 WAV。只有要改音符或音色才需要原始采样。按清单准备本地录音，保留原文件名，可保留子目录。在仓库根目录执行以下命令，最后一个参数换成本地 Knight 钢琴目录。

```powershell
python -m pip install numpy==1.26.0 scipy==1.15.3
npm run score:export -- "D:/Samples/Knight"
```

录制环境为 Python 3.10。可通过 `PYTHON` 选择解释器。带目录参数时，脚本会先校验录音，再重新演奏并覆盖本目录的两份 WAV，另存 `out/score/performance.json` 记录逐音时点。原始录音、Python 环境和审片视频不随仓库分发。
