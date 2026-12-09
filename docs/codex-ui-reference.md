# Codex 客户端样式速查表

适用样本：Windows x64，Codex Desktop **26.1201.5006.0**，安装包内 `app/resources/webview.asar`。按界面元素查表，末列给出包内文件和可搜索的类名、变量名或消息 ID。除资源清单外，文件均位于 `webview/assets/async/`。

**单位约定。** px 是客户端 CSS 像素。下文将 rem 换算为 px 时假定根字号 16px；`S` 表示基础间距 `--spacing`，本版基础定义为 0.25rem。主题、宿主、窗口宽度及组件变体都可能覆盖基础值。表中写有「紧凑」「说明型」「显式模型」的数值只适用于该变体。包中也包含共享组件，某个窗口实际启用了哪些变体，需要结合对应画面判断。

| 要画的画面                 | 从这里查                                                     |
| -------------------------- | ------------------------------------------------------------ |
| 桌面窗口、侧栏、搜索、设置 | [基础尺度](#基础尺度与主题)、[窗口与导航](#窗口与导航)       |
| 发消息、切模型、改权限     | [输入区](#输入区与权限)、[推理滑条](#模型选择与推理滑条)     |
| 菜单、对话框、表单、提示   | [通用浮层与控件](#通用浮层与控件)                            |
| 流式回复、引用、任务进度   | [消息与任务](#消息正文与任务状态)                            |
| 浏览改动、跑终端命令       | [文件树、差异与终端](#文件树差异与终端)                      |
| 看图片、听音频、读文档     | [媒体与文档](#媒体与文档)、[资源与版本复查](#资源与版本复查) |

## 基础尺度与主题

本节来源为 `1fb245946cf5.css`。同一变量若有多次声明，查找时连同外层选择器一起读。

| 用途               | 本版可用的参照                                                                                                                                                                  | 检索词                                                              |
| ------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------- |
| 字号与行高         | xs 为 12/18，sm 为 14/20，md 为 16/24，lg 为 18/29；前数是字号，后数是行高。                                                                                                    | `--font-text-sm-size`、`--font-text-sm-line-height`                 |
| 字体               | UI 默认栈包含系统 UI 与 Segoe UI；等宽栈包含 SF Mono、Menlo、Consolas、Liberation Mono。中文字符的实际回退取决于系统。                                                          | `--font-sans-default`、`--font-mono-default`                        |
| 圆角               | 基础档 2xs / xs / sm / md / lg / xl / 2xl / 3xl / 4xl 分别为 2 / 4 / 6 / 8 / 10 / 12 / 16 / 20 / 24px。胶囊另有 full。                                                          | `--radius-2xs-base` 至 `--radius-4xl-base`                          |
| 控件密度           | 4xs 到 3xl 的高度依次为 20、22、24、26、28、32、36、40、44、48px。分段选择器在不同尺寸变体中引用这组值。                                                                        | `--control-size-4xs`、`--control-size-md`                           |
| 浅底、深底上的状态 | 基础 secondary ghost 悬停色分别引用 alpha-08 / alpha-12，按下为 alpha-12 / alpha-16。普通边线为 alpha-10 / alpha-12，强边线为 alpha-15 / alpha-20。透明色要叠到所在表面后比较。 | `--color-background-secondary-ghost-hover`、`--color-border-strong` |
| 正文层级、键盘焦点 | 正文、次级文字、弱文字分别取 text、text-secondary、text-tertiary；焦点环取 ring。深浅主题分别映射，部分主题还会重设强调色。                                                     | `--color-text-secondary`、`--color-ring-accent`                     |
| 动效               | basic / moderate / relaxed 为 150 / 200 / 300ms，对应 60fps 的 9 / 12 / 18 帧。进入曲线 (.19,1,.22,1)，退出 (.8,0,.4,1)，位移 (.65,0,.35,1)。                                   | `--transition-duration-basic`、`--cubic-enter`、`--cubic-move`      |

## 窗口与导航

| 组件           | 布局与状态                                                                                                                                    | 文件 · 检索词                                                                                                             |
| -------------- | --------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------- |
| 标题栏与工具栏 | 标题栏高度为 11S。工具栏有普通 46px、小号 36px、面板 40px 三种高度。可拖动标题区内的按钮单独排除窗口拖动。                                    | `1fb245946cf5.css` · `--height-toolbar-pane`、`.draggable`                                                                |
| 会话侧栏       | 侧栏宽度变量的首选值为 275px，下限 240px，上限受窗口剩余宽度约束。ConversationSidebar 变体的导航行高为 9S；通用行高另由文字与上下内边距计算。 | `1fb245946cf5.css` · `--spacing-token-sidebar`；`a2e330eb4ff4.css` · `ConversationSidebar`                                |
| 侧栏行尾操作   | 行内出现键盘可见焦点时，操作按钮显现、普通图标淡出、菜单获得宽度、状态指示隐藏。底部导航按钮另有字重 510、字距 −0.15px、图文间隔 1.5S。       | `1fb245946cf5.css` · `sidebar-row-focus`；`a2e330eb4ff4.css` · `NavigationFooterButton`                                   |
| 分栏伸缩       | 自动展开同时过渡 flex-grow 和 max-width，使用 relaxed 时长。拖动分隔线时立即跟手；减弱动态效果模式也停用该过渡。                              | `1fb245946cf5.css` · `panel-animated`、`panel-dragging`                                                                   |
| 聊天阅读区     | 一组布局变量给正文上限 48rem、宽 Markdown 块上限 56rem，输入区附近的最大宽度另计左右探出量。适合对照「正文窄、表格或图更宽」的镜头。          | `1fb245946cf5.css` · `--thread-content-max-width`、`--markdown-wide-block-max-width`                                      |
| 命令菜单与搜索 | 命令面板定义聊天、操作、项目文件三类搜索；结果组支持标题、条目、加载、错误、空结果和页脚。简中资源还区分最近搜索、置顶聊天和浏览器标签页。    | `938697.dc954367ad.js` · `codex.commandMenu.dialogDescription`；简中键前缀 `codex.commandMenu.`                           |
| 设置列表       | 设置行有 4rem 高度变量。外观设置包含自定义强调色保存反馈，适合核对「修改后反馈」的文案。                                                      | `1fb245946cf5.css` · `--height-token-settings-row`；`335402.21c1d7dd8b.js` · `settings.appearance.customAccent.syncError` |

## 输入区与权限

| 组件               | 布局与状态                                                                                                                                                                                         | 文件 · 检索词                                                                                                                                      |
| ------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------- |
| 输入框外壳         | 填色、背景滤镜、阴影、圆角分开控制。默认圆角跟随 composer-radius，large 变体取 7S。正文、附件、回复上下文、底栏分别布局。                                                                          | `92fe74fb3f37.css` · `ComposerLayoutRoot`、`ComposerSurface`、`ComposerLayoutReplyContext`                                                         |
| 编辑区、底栏、听写 | 编辑器行高由聊天字号乘 relaxed 行高系数推导。底栏使用网格、左右各 2S；普通输入按钮基础尺寸为 7S，听写变体改为 9S，波形底栏另设内边距。                                                             | `1fb245946cf5.css` · `--line-height-composer`；`92fe74fb3f37.css` · `ComposerLayoutFooter`、`DictationControlSize`、`WaveformFooter`               |
| 底部下拉标签       | 分类、当前值、箭头是独立元素，可切换次级前景色。文字容器允许收窄，普通图文间隔为 1S。                                                                                                              | `6ea5edaba450.css` · `ComposerDropdownLabelText`、`ComposerDropdownLabelChevron`                                                                   |
| 权限菜单表头       | 问句与「了解更多」顶对齐，间隔 4S；问句可换行，链接保持自身宽度，下划线偏移 2px。包内可区分 Codex 和 ChatGPT 两种问句。                                                                            | `420138.60f634bb0f.js` · `composer.permissionsDropdown.title.chatgptDesktop`、`underline-offset-2`；简中键 `composer.permissionsDropdown.title`    |
| 权限选项与短标签   | 简中菜单依次可查「请求批准」「帮我批准」「完全访问权限」的标题和说明。「完全访问权限」在收起态用「完全访问」。另有自定义、组织管理和禁用原因等文案。行高、中文字重和实际颜色须按具体菜单变体验证。 | `420138.60f634bb0f.js` · `composer.permissionsDropdown.fullAccess.description`；简中键 `fullAccess.optionLabel`、`fullAccess.shortLabel`（同前缀） |
| 上下文用量         | 状态文案区分「已用及剩余百分比」和「已满百分比」；计算时将已用量限制在窗口上限以内，并单独计算剩余 token。做状态栏或悬停提示时可以共用一组数据。                                                   | `816708.7f0cfc0176.js` · `composer.contextWindowUsageStatusLeft`、`composer.contextWindowUsageStatusFull`                                          |

### Windows 桌面权限框的实际调用链

本机用户设置选择默认字体。权限菜单的中文观感以用户对照选出的 Noto Sans SC 为参照，Windows 已安装该可变字体。影片指定 Segoe UI 排西文、Noto Sans SC 排中文。这是影片的字体选择；静态资源只能确认宿主使用继承的 UI 字体栈，无法单独证明正在运行的 Codex 对每个汉字的实际选字。

权限选项从 `420138.60f634bb0f.js` 的 `PermissionsModeDropdown` 进入 `ZgGf` 的 Item（`766965.5c9c8179e0.js`）。行基础样式在 `729a7f9e70ed.css` 的 `itemBase-Uk8vyp`。Electron 宿主覆盖见 `1fb245946cf5.css` 的 `data-codex-window-type=electron`。前表的共享 descriptive 菜单属于另一个组件，优先使用这条调用链。

| 属性       | 本版包内依据                                                                                                                                                                                                                                                         | 第一幕试用值（1.5 倍）                             |
| ---------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------- |
| 标题、说明 | 默认行标题回退 text-sm，说明明确用 text-xs、leading-dense；Electron 对应 13px / 12px，dense 为 7/6。                                                                                                                                                                 | 19.5px / 18px；说明行高 21px。                     |
| 字重       | 桌面 UI 基础字重 430，完全访问项显式指定警示色。                                                                                                                                                                                                                     | 三行统一试用 430。                                 |
| 文字与悬停 | 普通两行说明都用 codex-description；默认深色前景三级为 50% 白。完全访问使用 text-warning，默认深色 orange-500 为 #e25507。交互行悬停取 secondary-ghost-hover；桌面主题将其指向 `--app-color-background-button-secondary-hover`，默认深色为 8% 白，浅色为 5% 前景色。 | 普通说明随所在底色合成，警示色与底部权限胶囊一致。 |
| 表头与图文 | 问句和链接顶对齐，间隔 4S，链接下划线偏移 2px；行内容间隔回退 1.5S。选项标题与说明均允许换行。                                                                                                                                                                       | 表头间隔 24px，下划线偏移 3px，图文间隔 9px。      |

## 模型选择与推理滑条

| 部件或时机           | 几何与运动                                                                                                                                                                         | 文件 · 检索词                                                                                                                                                 |
| -------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 模型与档位标题       | 显式模型布局使用左右等宽的三列。上一行档名跨列居中，下一行模型文字独占中列、字重 400、次级文字色，箭头位于右列。长模型名可截断。                                                   | `61fbfab690e1.css` · `data-explicit-model`、`ViewToggleModelLabel`、`ViewToggleIcon`                                                                          |
| Fast 与重置          | 两个按钮可见内层均为 26×26px、圆角 7px。悬停、焦点和高亮会改变内层底色。重置按钮的消息 ID 指向「恢复默认」。                                                                       | `61fbfab690e1.css` · `FastModeToggleContent`、`ResetToDefaultContent`；`18290.0bce0f21f6.js` · `composer.modelPicker.resetToDefault`                          |
| 轨道与滑块           | 轨道高 24px，圆角 12px，底色混入 10% 文字色，内描边 0.5px。滑块定位盒 28×28px，居中压在轨道上；锁定轨道出现 135° 斜纹，键盘聚焦时滑块有 2px 环。                                   | `61fbfab690e1.css` · `Track-eoFI82`、`ThumbScale`、`data-locked`、`data-keyboard-focused`                                                                     |
| 列表与滑条切换       | 过渡就绪后，菜单高度和内容位移用 320ms 进入曲线，内容透明度用 moderate 时长。标题、轨道和模型列表有独立延迟。                                                                      | `61fbfab690e1.css` · `data-transitions-ready`、`SliderTopRowMotion`、`ModelListMotion`                                                                        |
| 打开 Fast 的选中刻度 | 选中且可用的刻度会缩放 800ms，位移 1150ms（延迟 50ms），淡出 500ms（延迟 700ms），横向位移可达 −85px。它是一次性反馈。                                                             | `61fbfab690e1.css` · `data-fast-mode-dot-transition`、`FastModeTickTranslate`                                                                                 |
| 持续流动的光点       | 14 个粒子错开出发，从右端 100% 匀速移向左端 0%。前后各 8% 的路程淡入淡出，白色基点 3px，有柔光，逐点改变大小、高度和透明度。基准周期 1.9s，速度有逐点偏差；ultrafast 传入 2 倍速。 | `59700.71c13c6f62.js` · `ModelPickerPowerSliderFastTrackParticles`；`007f3d08d701.css` · `FastTrackParticleTravel`；`18290.0bce0f21f6.js` · `speedMultiplier` |
| 最高档与爆发         | 最高档标签使用 chart-purple。爆发容器 76×76px，粒子基点 5px，以紫及蓝紫混色向不同终点散开，每点动画 620ms，部分粒子错峰。组件清单将爆发与填充分开。                                | `61fbfab690e1.css` · `data-maximum`；`007f3d08d701.css` · `ParticleBurst`；`23127.ef7be505af.js` · `ModelPickerPowerSliderMaxFill`                            |

**影片对照。** 当前轨道 36px 与滑块 42px 恰好都采用 1.5 倍比例。这个倍率只在这两个尺寸上核对过。Galaxy、∞、拉扯抖动、展开拟音与「完全接管」沿用影片设定。实现连续光点时，可用帧号、逐点相位和轨道宽度计算位置，保证跳帧预览也能得到同一画面。

## 通用浮层与控件

| 组件                 | 可直接查用的特征                                                                                                                   | 文件 · 检索词                                                                                   |
| -------------------- | ---------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------- |
| Popover 锚点浮层     | 通用样式的最小宽回退 300px，最大宽回退 700px，并受锚点库报告的可用宽高限制；具体弹层可以覆盖这两个值。                             | `8481ee9b82e7.css` · `--popover-min-width`、`--radix-popover-content-available-width`           |
| 说明型菜单           | descriptive 变体外圈留 1.5S、圆角 5S、字号 0.8125rem，选项最小高度 11S，内边距上下 1S、左右 2S。可用于制作带第二行说明的菜单。     | `4afb822280bd.css` · `MenuList`、`data-variant=descriptive`                                     |
| 可搜索选择器与子菜单 | 搜索框高度以一行文字为基准，字号跟随菜单；空结果居中，选项、操作区、强分隔线分层；子菜单箭头用三级文字色。                         | `4afb822280bd.css` · `SelectItemSearch`、`SearchEmpty`、`SelectItemSeparator`、`SubTriggerIcon` |
| 模态框               | 遮罩覆盖容器四边，颜色由 backdrop 变量提供。对话框视口裁切内容，内层纵向滚动，使用细滚动条并限制滚动传播。                         | `53d7bfa2c392.css` · `ModalBackdrop`；`da9f681a3139.css` · `DialogViewport`、`DialogContent`    |
| Tooltip 与快捷键     | 提示层提供独立文字色。键帽最小宽 16px，高度跟随提示行高，左右留 1.5S，字型继承提示层，按键字符串保持单行。                         | `2bd275f9bdd1.css` · `Tooltip`、`ShortcutContent`、`Shortcut`                                   |
| 分段选择             | 轨道有独立内边距；选中底衬在文字下面单独定位，圆角由外框圆角减去 gutter 得到，阴影与颜色均可按主题切换。                           | `8481ee9b82e7.css` · `SegmentedControl`、`SegmentedControlThumb`                                |
| 开关                 | 通用开关分别处理悬停、选中、禁用、选中且禁用。轨道换色 175ms、延迟 50ms，滑钮移动 250ms。包中还有 36×22px、内衬 2px 的另一种开关。 | `4afb822280bd.css` · `SwitchIndicator`、`SwitchThumb`；`fcb854d13e4d.css` · `.Switch-`          |
| 单选与勾选           | 单选指示器填满父盒，以网格居中；另有圆形复选标记，用 1px 边线、独立尺寸和 surface 底色。                                           | `19d75ff6f8b6.css` · `RadioIndicator`；`d1ed4eefdb48.css` · `CheckboxMarker`                    |
| 标签与头像           | 标签删除按钮继承文字色、默认透明度 0.7。头像首字按头像尺寸缩放；溢出计数为一位、两位、更多字符分别取字号比例。                     | `9204f5153649.css` · `TagRemove`；`d195c1d39ff4.css` · `AvatarInitial`、`AvatarOverflowCount`   |
| 日期选择             | 日历网格宽 210px，七个 30px 单元，周行间隔 2px。星期标签 12px，今日圆点 3px。选月份时改为三列，列间隔 6px。                        | `b737be1cd24d.css` · `Calendar`、`DayLabel`、`TodayDot`、`MonthChoices`                         |

## 消息正文与任务状态

| 组件                    | 排版与反馈                                                                                                                                                   | 文件 · 检索词                                                                                                  |
| ----------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------- |
| 紧凑用户气泡            | 紧凑变体宽度适应内容，上限取 456px 与容器宽中的较小值。文字、背景均可覆盖。                                                                                  | `001d0ff72934.css` · `compactMessageBubble`、`--user-chat-width`                                               |
| Markdown 正文与中文段落 | 正文字号来自聊天设置，排版间距基准为正文字号的 1/4，小字号至少为正文的 0.875 倍。非用户消息中，两个相邻、均标记为汉字的直接子段落有专门的段后间距规则。      | `729a7f9e70ed.css` · `MarkdownRoot`、`--markdown-space`、`data-markdown-han-text`                              |
| 引用、分隔、任务列表    | 引文使用正体，起始侧内边距为 6 个 Markdown 间距单位；分隔线高 1px，上下各留 7 个单位。带正文的任务项用「标记 + 可收缩正文」两列。                            | `729a7f9e70ed.css` · `Blockquote`、`HorizontalRule`、`TaskListItem`                                            |
| 行内代码与代码块        | 一种行内代码样式使用 0.875em、字重 500、圆角 0.25rem、内边距 1px / 0.3rem。平滑显示的代码块中，复制控件延迟 300ms 后用 600ms 淡入。                          | `369c8626d109.css` · `InlineCode`、`SmoothedCodeBlock`、`CodeCopy`                                             |
| 消息表格                | sticky 变体表头贴顶，使用不透明的 surface 背景；数值单元格禁止换行并为至少 3ch 加沟槽留宽，独立预览带边框和浮层底色。                                        | `729a7f9e70ed.css` · `TableStickyHeader`、`NumericTableCell`、`MarkdownTablePreview`                           |
| 行内提及                | 通用提及预留水平内衬和独立前景色；Agent 标签使用正文色，浏览器标签名保持单行并以省略号截断。                                                                 | `729a7f9e70ed.css` · `Mention`、`AgentMentionLabel`、`BrowserTabMentionLabel`                                  |
| 任务组与来源            | 工作流标题和来源按钮分列。标题过长省略，来源按钮使用次级文字和 6px 圆角；展开任务组的触发区占整行，文字颜色按 basic 时长过渡。                               | `d1ed4eefdb48.css` · `WorkflowHeader`、`WorkflowTitleText`、`WorkflowSourcesButton`、`ExpandedTaskGroupButton` |
| 加载占位与折叠          | 加载圆点默认 8px，间隔 4px，脉冲周期 1.25s。条状骨架高 1em，动画受减弱动态效果偏好控制。支持 details 内容过渡时，折叠区按 relaxed 时长改变块高度并裁切溢出。 | `d1ed4eefdb48.css` · `LoadingDot`；`5d1e4df4b869.css` · `Skeleton`；`6f653e579d66.css` · `AnimatedDisclosure`  |

## 文件树、差异与终端

| 组件                   | 可据此绘制的细节                                                                                                                          | 文件 · 检索词                                                                                                      |
| ---------------------- | ----------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------ |
| 文件树行               | 文件树组件回退值为行高 30px、字号 13px、普通字重 400、图标宽 16px。默认密度为 1，圆角等于 6px 乘密度。宿主可逐项覆盖。                    | `817853.44d4430438.js` · `--trees-row-height`、`--trees-font-size`、`--trees-density`                              |
| 树形层级与右侧操作     | 缩进导线色由弱前景色以 25% 混入透明色；Git 标记列默认 12px，操作列为图标宽度 + 2px。行末出现更多操作时，可以据此为文件名预留空间。        | `817853.44d4430438.js` · `--trees-indent-guide-bg`、`--trees-git-lane-width`、`--trees-action-lane-width`          |
| Git 文件状态与逐行差异 | 文件级新增、删除、修改各有 decoration 色。编辑器新增、删除行背景另有 editor 色，差异面板底色跟随 surface。                                | `1fb245946cf5.css` · `--color-codex-git-added`、`--color-codex-diff-added`、`--color-codex-diff-surface`           |
| 分栏 diff 与选择       | 分栏可启用折行；代码区与内容区分层，内容使用文本光标。删除行选区有专门规则，行号列也有独立事件目标。                                      | `113465.3cd01d15d1.js` · `data-diff-type=split`、`data-column-number`、`data-line-type=change-deletion`            |
| 集成终端               | Codex 宿主给终端映射背景、前景、选区和 ANSI 色。红绿黄取语义强调色，蓝与青取主题强调色。终端滚动条宽高各 10px，悬停与操作时换为强边线色。 | `1fb245946cf5.css` · `--color-codex-terminal-ansi-blue`；`0ac173e0555e.css` · `data-codex-xterm`、`xterm-viewport` |

## 媒体与文档

这里收录随包分发的内容展示组件，适合绘制聊天内预览或侧面板。下面的尺寸都限定在对应组件中。

| 组件               | 布局与显示条件                                                                                                                  | 文件 · 检索词                                                                                    |
| ------------------ | ------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------ |
| 图片组与图片操作   | 正文内媒体组可换行，项目间隔 12px。一种图片操作层只在自身容器宽、高都达到 120px 时开放，缩略图可以只显示画面。                  | `729a7f9e70ed.css` · `MediaGridParagraph`；`dddf101a4133.css` · `ActionOverlay`、`image-actions` |
| 图片查看器与缩放条 | 查看器填满父级。缩放工具条是带边线和轻阴影的悬浮胶囊；按钮 2.25rem 见方，分隔线宽 1px、高 1.25rem。                             | `84e14bde9c6b.css` · `ImageViewer`、`ZoomControlButton`、`ZoomControlDivider`                    |
| 音频播放器         | 轨道、预览进度和已播进度为三层，均高 6px、垂直居中、全圆角。播放控制栏两端对齐，控件间隔 4px。                                  | `d1ed4eefdb48.css` · `ScrubberRail`、`ScrubberPreview`、`ScrubberFill`、`TransportControls`      |
| 图表与数值提示     | 绘图区独立分层，提示定位锚点仅 1×1px；悬浮数值卡使用 xs 字号、md 圆角、上下 2S / 左右 3S 内衬和双层阴影。图例有独立可点击按钮。 | `fcb854d13e4d.css` · `PlotTooltipAnchor`、`ChartTooltip`、`LegendToggle`                         |
| 阅读页与打印页     | 页面标题字号为正文字号的 2 倍，行高为 2.375 倍。阅读宽度有独立的隐藏测量元素；打印视图固定浅色、白底并允许内容完整溢出。        | `c66d4581c7cd.css` · `PageTitle`、`PageReadingWidthMeasure`、`PrintRoot`                         |
| 批注标点           | 批注圆点反转深浅底色与文字色，边框 1/6em，字重 600，数字居中；待定批注层忽略鼠标命中。                                          | `24d60a217fcb.css` · `CommentDot`、`PendingComment`                                              |

## 资源与版本复查

| 要找什么             | 包内位置与定位方式                                                                                                                                                                                                                                                                        |
| -------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 简中原文与消息 ID    | `webview/assets/locales/` 下，这版的 `keys.4b3fe023b4a1cd76.json.codex-gzip` 与 `zh-CN.keys.4b3fe023b4a1cd76.568fc325f482a18b.json.codex-gzip` 解压后均为 44,496 项的 JSON 数组，同一下标对应同一条消息。先按组件前缀查 ID，再取中文，可以区分正文、短标签、工具提示及不同宿主。          |
| 字体                 | `webview/assets/` 有 25 个 WOFF2，包含 OpenAI Sans Regular / Medium / Semibold 及 KaTeX 系列。核对特定组件时继续看 font-family 和宿主回退。                                                                                                                                               |
| 图像                 | 包内共 2,704 个 SVG、795 个 PNG，多数 SVG 在 `webview/assets/`。有些界面图标直接由组件生成 SVG，例如权限组件内的图形；仅按扩展名列文件会漏掉这类图标。                                                                                                                                    |
| 声音                 | `webview/assets/` 有 10 个 WAV、6 个 OGG。可按 `dictation-start`、`dictation-stop`、`realtime-voice-mute`、`button_down`、`button_up_on` 等文件名前缀找候选声音。具体触发时机需再核对调用方。                                                                                             |
| 更新客户端后重新定位 | 本版包共 14,503 个文件条目，含 640 个 CSS、9,214 个 JS。构建更新可能改变文件名；优先搜语义变量、消息 ID 或类名前缀。例如追踪 Fast 粒子可先搜 `ModelPickerPowerSliderFastTrackParticles` 找生成逻辑，再搜 `FastTrackParticleTravel` 找方向与淡入淡出。表内只记录定位所需的名称和观察结果。 |
