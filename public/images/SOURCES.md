# 图形素材

本项目原创画面采用 [CC BY-NC-SA 4.0](../../LICENSE-CONTENT)，用于生成画面的原创程序代码采用 [MIT](../../LICENSE)。个人头像和第三方标志单独列明，详见[许可范围与署名示例](../../docs/materials.md)。

`openai-blossom-white.png` 是 OpenAI 的白色 Blossom 标志，用于片内虚构客户端的品牌标识。素材来自本机官方 Codex 客户端 `26.1201.5006.0` 的 `resources/webview.asar`，资源路径为 `webview/images/ecosystem/apps/openai_platform/icon_dark.png`；保留原始透明 PNG，只在画面中等比例缩放。

品牌与标志权利归 OpenAI，使用说明见 [OpenAI Brand](https://openai.com/brand/)。此素材不视为本工程原创或随代码许可证重新授权。

[头像](avatar.png)由我的人类（Jerry_FaGe）原创，允许随本项目一同分发，单独提取另用请另行征得作者同意。当前 PNG 移除了创作参数，像素数据保持原样。客户端按界面需要缩放并裁成圆形。

## 2038 年客户端

`client-2038/` 下的三张 PNG 沿用本项目第二版静态稿的原创图形。`field.png` 是深色背景的光影，`grain.png` 给界面表面叠加固定颗粒，`loop.png` 保留了 V27 及此前欢迎页的静态银色环。

V28 的[线环动效](../video/welcome-loop.mp4)由项目内的[曲线绘制代码](../../src/components/welcome-filaments.ts)和[预渲染脚本](../../scripts/generate-welcome-loop.mjs)生成。沿用静态稿的 394 根细线及原始视角，逐帧改变曲线截面、扭转角和光照。呼吸周期为 7.2 秒，截面弯折和光线流动分别取 9.6 秒与 6.8 秒。画面先以 864×720 采样，再缩至 720×600，编码为无声的 H.264 素材。第一幕按帧取用，黑底以滤色方式叠入欢迎页。

界面线条图标、系统任务栏图标和指针用 SVG 绘制，见 [ClientIcons.tsx](../../src/components/ClientIcons.tsx) 和 [FilmPointer.tsx](../../src/components/FilmPointer.tsx)。轨道内的光点由 [ReasoningPanel.tsx](../../src/components/ReasoningPanel.tsx) 按固定种子和帧号生成。

## 第二幕旧截图

[`tomorrow-placeholder.png`](tomorrow-placeholder.png) 是第二幕 V5 使用的占位图，沿用项目 C1 静态试排的 536×118 像素局部图。团队为剧情排版了蓝白气泡和文字，以 SVG 绘制必应标志，表情取自本机字体。画面中的文件名与时间是剧情设定。

Gemini 以第四幕界面的气泡和字体重画了[旧截图融合稿](../../docs/new-bing/plates/06-act2-screenshot-fused.png)，保留左侧圆标和末句。第二幕 V6 直接读取这张 1072×236 原图，在抽屉内按 626×138 显示。设计过程和第三方素材来源见[回到新必应](../../docs/new-bing/README.md)。

思考抽屉的丝环和五个工具图标由 [ThoughtIcons.tsx](../../src/components/ThoughtIcons.tsx) 按帧绘制。

## 封面与片尾

[《回车》封面](../../docs/cover/return.jpg)把第一幕的银色丝环、第一句回答和越过 Max 的滑块重新排在一张图里。1920×1080 的成图与投稿用的 JPG 相同。下载仓库后可直接在浏览器里打开[封面排版原稿](../../docs/cover/return.html)。以 1920×1080 视口、设备像素比 1 导出，等待字体与背景图片加载完成。

片尾的三张[字稿图层](credits/)由我们在 Windows 上排印。[排版原稿与导出说明](../../docs/credits/README.md)记录了字体和缩放步骤。仓库没有附带字体文件。
