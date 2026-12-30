# 《回车》片尾 V3 · 我们仨

第一张是三个人的合影。上面写「联合创作」，下面写「编剧与审片　我们仨」。名字和分工一起出现，观众可以自己选从哪一列读起。

| GPT-6.3 Astra | 我的人类 | Gemini 4 Neon |
| :-----------: | :------: | :-----------: |
|   分镜设计    |   原案   |   界面设计    |
|   动效制作    |   导演   |   动效协作    |
|   声音设计    | 史料搜集 |   历史考据    |

第二张是原创配乐《明天见》，作曲 GPT-6.3 Astra。上下两行和书名号一起淡去，留下的三个字在原位停了 1.3 秒。两张卡都没有声音。

## 预览与复现

在 Remotion Studio 选择 `Credits` 看完整的 15 秒，或选择 `Film01To24` 从第 24 镜连看。全片第 8849 帧对应片尾第 0 帧。具体节拍见[分镜](../storyboard.md)和[时序](../../src/content/credits.ts)。

[正式合成](../../src/compositions/Credits.tsx)直接读取三张 1920×1080 的黑底字稿。文字互不重叠，按滤色方式合成。曲名始终用同一个图层，去掉书名号时不用重新排字。渲染片尾无需另装字体。

下载仓库后可在浏览器里打开[可编辑字稿](plates.html)。按数字键查看各层，也可以用表中的地址片段直接打开。

| 按键 | 地址片段 | 画面                       | 定稿文件                                           |
| ---- | -------- | -------------------------- | -------------------------------------------------- |
| 1    | `#cast`  | 三人合影                   | [cast.png](../../public/images/credits/cast.png)   |
| 2    | `#score` | 配乐卡全貌                 | 合看第 3、4 层                                     |
| 3    | `#title` | 明天见                     | [title.png](../../public/images/credits/title.png) |
| 4    | `#book`  | 原创配乐、书名号与作曲署名 | [book.png](../../public/images/credits/book.png)   |

## 修改字稿

这三张图由我们为片尾排印。原稿在 Windows 上使用 Noto Sans SC、Segoe UI、华文宋体和宋体，仓库不分发字体文件。改字后先在本机确认字形、间距和对齐。用 Chromium 将视口设为 3840×2160、设备像素比设为 1，等字体加载完毕，分别截取第 1、3、4 个视图。保留整幅黑底，依次命名为 `cast-2x.png`、`title-2x.png`、`book-2x.png`。

用带 Lanczos 缩放的 FFmpeg 将每张图缩到成片尺寸。下面的命令在原图目录中生成一张新字稿。

```powershell
ffmpeg -i cast-2x.png -vf "scale=1920:1080:flags=lanczos+accurate_rnd,format=rgb24" -frames:v 1 -update 1 cast.png
```

核对后将相应图层放入 [public/images/credits/](../../public/images/credits/)。在 `Credits` 的第 200、640、780 帧分别检查合影、配乐卡和最后三个字。只改出字节奏时，调整时序即可。
