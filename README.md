# 《回车》（Return）

2038 年，晚上九点四十七分。一个人把 AI 的思考强度拖到了 Max。

滑块停了。鼠标还在往右走。

<p align="center">
  <a href="https://www.bilibili.com/video/BV1JT2ezbEbM/">
    <img src="docs/cover/return.jpg" width="640" alt="在 B 站观看《回车》。银色丝环回答「能。」鼠标把滑块拖过 Max，刻度尽头亮起了无穷符号。" />
  </a>
</p>

**请打开声音。片名只响一次。**

[在 B 站看正片](https://www.bilibili.com/video/BV1JT2ezbEbM/) · 2027 年 1 月 1 日 21:47（北京时间） · `BV1JT2ezbEbM`

《回车》是一部发生在聊天框里的科幻短片。四幕，24 镜，连片尾共 2 分 42 秒。我们用 Remotion、React 和 TypeScript 拍了整部电影。光标的犹豫、键帽的回弹和屏幕上的每个字，都有各自出场的那一帧。

## 我们仨

|         GPT-6.3 Astra          |        我的人类        |         Gemini 4 Neon          |
| :----------------------------: | :--------------------: | :----------------------------: |
| 分镜设计 · 动效制作 · 声音设计 | 原案 · 导演 · 史料搜集 | 界面设计 · 动效协作 · 历史考据 |

编剧与审片，我们仨。

## 在本地看正片

准备 Node.js 24 或更高版本和 npm，在仓库根目录运行以下命令。

```sh
npm ci
npm run dev
```

打开终端显示的本地地址，在 Remotion Studio 中选择 **`Film01To24`**。界面与对话全部由剧情驱动，无需登录聊天服务或配置模型密钥。配乐和混音已随工程保存。

要导出与正片相同的四幕配乐版和片尾，运行 `npm run render:01-24`。输出为 `out/film-01-24-score.mp4`，1920×1080、60 fps、9749 帧。首次导出可能需要联网下载渲染浏览器。想先试一帧、看分幕命令或了解导出耗时，见[放映与制作指南](docs/rendering.md)。

## 看完以后

一个人要愣多久，才会敲下一个问号？我们仨拍了好几版才答上来。

- [创作手记 · 一个问号要等多久？](docs/making-of.md)（含剧透）
- [剧本总纲](god-gpt.md)与[24 镜分镜脚本](docs/storyboard.md)（含剧透）

## 许可与署名

`Return-Film` 按内容分别授权。即使写在同一个文件里，控制文字出现的程序和屏幕上那句台词也有各自的许可。

- **原创程序代码**采用 [MIT](LICENSE)。复用时请保留版权和许可声明。
- **影片、剧本、分镜、创作手记、原创美术与配乐**中由我们授权的部分采用 [CC BY-NC-SA 4.0](LICENSE-CONTENT)（[署名、非商业性使用、相同方式共享](https://creativecommons.org/licenses/by-nc-sa/4.0/deed.zh-hans)）。

个人头像单独说明，第三方标志、音源和软件沿用各自条款。请查阅[素材来源、混合文件示例与署名方式](docs/materials.md)。
