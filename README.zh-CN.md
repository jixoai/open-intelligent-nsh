# Open Intelligent NSH

[English](README.md) · 中文

**把 Open Intelligent UI 的组件清单移植到 [NSH](https://nsh.dev)，用原生 TSX 与 solid-glass 视觉语言重新实现。**

NSH 0.8 · 源清单 55/55 已处理 · 55 个已移植 · 0 个 blocked · MIT

这个仓库既是 NSH 应用，也是组件库：

- `src/ui/` — 库本体：令牌、solid-glass 材质、Lucide 图标、全部已移植组件。
- `src/demo/` — 目录应用，按 section 渲染每个组件的代表状态。
- `theme.json` — solid-glass 令牌（深色优先，含浅色值）。
- `docs/screenshots/` — 打包后 Web 产物的真实截图，逐张人工看过。

源清单是 [wzc520pyfm/open-intelligent-ui](https://github.com/wzc520pyfm/open-intelligent-ui)（MIT）：55 个 UI SDK 条目、15 个布局原语、6 个内容组件。本移植保留清单与行为契约，但 API 按 NSH/TSX 习惯重写：交互语义交给 `nsh/base`，所有表面只读一套主题。

![Foundations](docs/screenshots/01-foundations.png)

| 表单 | 数据 |
| --- | --- |
| ![Forms](docs/screenshots/03-forms.png) | ![Data](docs/screenshots/18-data.png) |

| 对话框 | 下拉选择 |
| --- | --- |
| ![Dialog](docs/screenshots/08-dialog-open.png) | ![Select](docs/screenshots/06-select-open.png) |

## 为什么做这个

Open Intelligent UI 证明：模型可以用一个小小行为库加一份设计文档组合出界面。NSH 证明：同一套界面可以不用 webview，直接从 TSX 原生渲染。这个仓库是两者之间的桥：同一份组件清单、同一套 solid-glass 令牌、同一种 Lucide 图标语言，但每个控件都是 NSH 组件，每个表面都读 `token()`。

视觉语言参考 Keel（`web/theme.json`、`web/src/ui/kit`、`web/src/screens`）。没有复制 Keel 组件代码；令牌值与材质配方（rim light → inner edge → contact shadow → shade）作为设计数据重现。

## 快速开始

环境：

- NSH CLI 0.8.x（`nsh --version`）。
- 通过 rustup 安装的 Rust 1.100.1，NSH runner 需要它。系统 `PATH` 上可能有自定义 `cargo` fork；用下面的 shim 让 NSH 走固定工具链。
- 只有重新生成截图时需要 Chrome/Chromium 与 `playwright-core`。

```bash
git clone https://github.com/jixoai/open-intelligent-nsh
cd open-intelligent-nsh

# 工具链 shim（macOS 示例；host 后缀由 rustup 给出）
rustup toolchain install "1.100.1-$(rustup run stable rustc -vV | sed -n 's/^host: //p')" --profile minimal
./scripts/nsh-with-rustup.sh check
./scripts/nsh-with-rustup.sh run --target web --port 13690
```

打开 `http://127.0.0.1:13690`。演示分十个 section，左侧栏切换。

打包与验证：

```bash
./scripts/nsh-with-rustup.sh check
./scripts/nsh-with-rustup.sh test
./scripts/nsh-with-rustup.sh package --target web -o dist/web
cd "dist/web/Open Intelligent NSH" && python3 -m http.server 13691 --bind 127.0.0.1
```

## 在另一个 NSH 应用里使用

库是纯 TSX，没有构建步骤或运行时包。

1. 把 `src/ui/` 与 `theme.json` 复制进应用，或把本仓库作为 git submodule 后从 `src/ui` 导入。
2. `nsh.json` 指向主题：`"theme": "theme.json"`、`"appearance": "dark"`。
3. 从库根导入：

```tsx
import { Button, Card, CardHeader, Input, Select, Tabs, Toast } from "./src/ui";

<Card>
  <CardHeader title="Deploy" description="Production · main" />
  <Input placeholder="Release name" />
  <Button icon="upload" label="Deploy" onPress={() => {}} />
</Card>
```

每个组件都接受 `style`/`hoverStyle`/`activeStyle`/`focusStyle` 覆盖并透传 `accessibilityLabel`，应用可以调整密度而不 fork 外观。组件不读原始色值；要换肤就改 `theme.json`。

> 演示应用就是集成测试。删掉或改错一个令牌，坏掉的不只是类型，而是整个目录页。

## 组件清单

状态说明：

- **ported** — 条目核心行为与视觉状态已实现；scope 列说明哪些子部件交给 `nsh/base`、平台或宿主。

55 条全部已移植。只有两处明确的平台交接：桌面拖放可能只给路径不给字节（`FileInput.onReadPath`）；像素编码需要离屏画布（宿主没有时 `cropImage` 以 `ERR_FEATURE_UNAVAILABLE_ON_PLATFORM` 拒绝，但裁剪框仍然可用）。这两处都不是 blocked 条目。裁剪拖拽会保持 responder，父级 `Scroll` 无法中途抢走手势；触屏行为仍建议在真机上复核。

### UI SDK 55 条

| # | 源条目 | 状态 | NSH 实现 | 范围 / 说明 |
|---|---|---|---|---|
| 1 | Accordion | ported | `Accordion` | 单开/多开、reveal、禁用；原生 trigger 语义。 |
| 2 | Alert Dialog | ported | `AlertDialog` | 危险操作确认、模态焦点、Esc/背景关闭。 |
| 3 | Autocomplete | ported | `Autocomplete` | 自由文本 + 过滤建议；无 group/status 子部件。 |
| 4 | Avatar | ported | `Avatar` | 图片、首字母 fallback、在线状态点。 |
| 5 | Button | ported | `Button`、`IconButton`、`ButtonGroup` | 6 变体、4 尺寸、loading/disabled/selected/invalid。 |
| 6 | Calendar | ported | `Calendar` | 单选/范围、月年切换、键盘；星期/月名由 `renderItem` 提供。 |
| 7 | Carousel | ported | `Carousel` | 滑动、滚轮、前后、分页、原生 index。 |
| 8 | Checkbox | ported | `Checkbox`、`CheckboxGroup` | 选中、半选、禁用；选项组。 |
| 9 | Collapsible | ported | `Collapsible` | reveal、内容保留、expanded 状态。 |
| 10 | Color Picker | ported | `ColorPicker` | 色域、色相/透明滑杆、hex 输入、预设、吸管（平台相关）。 |
| 11 | Combobox | ported | `Combobox` | 搜索、单选/多选、chips、清空；无 create/select-all。 |
| 12 | Command | ported | `Command` | 虚拟化行、分组、快捷键、loading/empty；无 pages 子部件。 |
| 13 | Date Input | ported | `DateInput` | ISO 文本输入，含 invalid/disabled；`nsh/base` 未公开分段日期编辑器。 |
| 14 | Date Picker | ported | `DatePicker` | 弹出日历、范围、预设、可清空。 |
| 15 | Dialog | ported | `Dialog` | 居中模态、模糊背景、Esc/背景关闭。 |
| 16 | Drawer | ported | `Drawer` | 底部/侧边 sheet、grabber、footer；无 detents。 |
| 17 | Field | ported | `Field`、`FieldLabel`、`FieldDescription`、`FieldError`、`FieldSet`、`FieldGroup` | 标签/说明/错误/set/group。 |
| 18 | File Input | ported | `FileInput` | 原生选择器、拖放、剪贴板粘贴；accept/大小/数量校验、可移除玻璃文件行。桌面路径经 `onReadPath` 解析；上传/表单提交由应用负责。 |
| 19 | Hover Card | ported | `HoverCard` | 悬停与键盘预览、原生定位。 |
| 20 | Image Cropper | ported | `ImageCropper`、`cropImage` | box/frame 两种模式、可拖选择框 + 8 个手柄、缩放/旋转/翻转、键盘；`cropImage` 用 OffscreenCanvas 输出真实像素；没有离屏画布的宿主仍可拿到裁剪矩形。 |
| 21 | Input | ported | `Input`、`InputGroup`、`InputClear` | 尺寸、清空组、invalid/disabled；原生输入/IME。 |
| 22 | Label | ported | `Label` | 控件的可访问命名。 |
| 23 | Listbox | ported | `Listbox` | 常驻单选列表与选中行。 |
| 24 | Menu | ported | `Menu` | 动作、勾选、快捷键、危险项、分隔线；无 submenu。 |
| 25 | Menubar | ported | `Menubar` | 跨平台菜单栏；不使用 macOS 系统应用菜单。 |
| 26 | Meter | ported | `Meter` | low/high 阈值与语义色。 |
| 27 | Navigation Menu | ported | `NavigationMenu` | 触发面板与链接；无动画 viewport 指示器。 |
| 28 | Number Input | ported | `NumberInput` | 步进、min/max、后缀、禁用。 |
| 29 | OTP Input | ported | `OTPInput` | 粘贴/自动填充、掩码、分组、完成事件。 |
| 30 | Pagination | ported | `Pagination` | 省略号、前后、两端禁用、当前页。 |
| 31 | Password Input | ported | `PasswordInput` | 显示/隐藏、invalid、disabled。 |
| 32 | Popover | ported | `Popover` | 锚定玻璃表面、Esc/外部关闭。 |
| 33 | Preferences | ported | `Preferences` | 真实设置面板，记录持久化在 NSH Storage；外观通过 `setColorScheme` 立即生效。源条目是写 DOM data-attribute 的 JS 控制器，NSH 无 DOM；面板暴露记录并提供实时预览。 |
| 34 | Progress | ported | `Progress` | 确定/不确定、成功/警告/危险色调。 |
| 35 | Radio | ported | `Radio`、`RadioGroup` | 组内方向键、禁用、选中/未选。 |
| 36 | Rating | ported | `Rating` | 整星、只读、每颗星有名称。 |
| 37 | Resizable | ported | `Resizable` | 原生拖拽分栏、键盘可操作手柄。 |
| 38 | Scroll Area | ported | `ScrollArea` | 原生滚动 + 主题化滚动条、边缘裁切。 |
| 39 | Segmented Control | ported | `SegmentedControl` | 少量选项 + 原生滑动指示器。 |
| 40 | Select | ported | `Select` | 可搜索、可清空、禁用；基于 `nsh/base` 的 item 数组 API。 |
| 41 | Separator | ported | `Separator`、`Divider` | 横/竖发丝线。 |
| 42 | Slider | ported | `Slider` | 单值/范围、min/max/step、禁用。 |
| 43 | Switch | ported | `Switch` | 开/关、禁用、sm/default。 |
| 44 | Tabs | ported | `Tabs` | pill/line 两变体、原生指示器、禁用 tab。 |
| 45 | Textarea | ported | `Textarea` | 多行、行数、invalid、disabled。 |
| 46 | Time Input | ported | `TimeInput` | 时分（可到秒）分段编辑、12/24 小时。 |
| 47 | Timeline | ported | `Timeline` | complete/current/upcoming 标记与连线。 |
| 48 | Toast | ported | `Toast`、`ToastStack` | 色调、描述、操作、关闭；队列归宿主（与源一致）。 |
| 49 | Toggle | ported | `Toggle`、`ToggleGroup` | pressed 状态与方向键组。 |
| 50 | Token Input | ported | `TokenInput` | 可移除 chips 与行内输入。 |
| 51 | Toolbar | ported | `Toolbar`、`ToolbarButton`、`ToolbarGroup`、`ToolbarSeparator` | 单 tab 停靠、方向键、分组。 |
| 52 | Tooltip | ported | `Tooltip` | 悬停延迟、键盘焦点、快捷键、Esc。 |
| 53 | Tree | ported | `Tree` | 虚拟化层级、展开/收起、选择、typeahead。 |
| 54 | Trigger Menu | ported | `TriggerMenu` | 光标处 `@`/`#`/`/` 触发；无 group/status。 |
| 55 | Waterfall | ported | `Waterfall` | 共享时间轴、start/duration、slow/error；无可展开 span。 |

### IUI 布局原语（15）

`Box`、`Row`、`Grid`、`GridItem`、`Card`、`Title`、`BodyText`、`Badge`、`Icon`、`Divider`、`Spacer`、`MediaImage`、`Link`、`List`、`ListItem` — 全部从 `src/ui` 导出，读同一套令牌，演示已使用。

### 内容组件（6）

| 源组件 | NSH 实现 | 说明 |
|---|---|---|
| Chart | `Chart` | Canvas 柱/折线/面积/环图，chart-1…5 令牌，无 webview。 |
| Stat | `Stat` | 指标、变化、趋势、说明。 |
| Number | `NumberValue` | number/currency/percent/compact。 |
| DataTable | `DataTable` | 包裹 `nsh/base` 虚拟化表格，只创建可见单元格。 |
| CodeBlock | `CodeBlock` | 等宽、可选中、复制、滚动。 |
| Skeleton | `Skeleton` | groove 材质上的脉冲。 |

## 设计令牌

唯一来源是 `theme.json`；`src/ui/tokens.ts` 提供类型化 getter 与尺度常量。组件不写原始 hex。

| 组 | 值 |
|---|---|
| 表面 | `background #161616`、`card rgba(72,72,72,.46)`、`popover rgba(45,45,45,.96)`、`panel rgba(255,255,255,.045)` |
| 文字 | `foreground #d4d4d4`、`muted-foreground #b5b5b5`、`primary #f2f2f2`、`primary-foreground #171717` |
| 玻璃 | `glass-rim / inner / edge`、`glass-shade / lift / contact`、`field`、`field-rim`、`field-edge`、`well-shade`、`well-rim` |
| 状态 | `success #46bf72`、`warning #ff8a30`、`danger #ff5c5c`、`info #4099ff`，以及 `*-tint` |
| 图表 | `chart-1…5` |
| 间距 | 2、4、6、8、12、16、24、32、40 pt |
| 字号 | 9、10、11、12、13、14、16、18、20、24、30 pt；400/500/600/700 |
| 圆角 | 4、6、8、12、16、20、pill；语义 `radius` 12、`radius-card` 12、`radius-control` 6 |
| 动效 | 120 / 180 / 260 ms + standard/emphasis/exit 曲线 |

solid-glass 材质配方（与 Keel 相同）：

1. 1 px 玻璃边（`border`），加内层 1 px rim（`inset 0 0 0 1px`）。
2. 顶部高光（`inset 0 1px 0 glass-rim`）。
3. 底部接触阴影（`0 1px 2px glass-contact`）。
4. 弹出层投影（`0 24px 60px -18px glass-shade`）。
5. 面板/弹出层 backdrop blur。

`theme.json` 含浅色值；演示为深色优先。换肤走 NSH 主题机制，不在组件里写明暗分支。

## 证据

所有截图都是**打包后** Web 构建的真实渲染，不是效果图。

```bash
./scripts/nsh-with-rustup.sh check          # 0 错误
./scripts/nsh-with-rustup.sh test           # 17 个组件测试，17 通过
./scripts/nsh-with-rustup.sh package --target web -o dist/web
(cd "dist/web/Open Intelligent NSH" && python3 -m http.server 13691 --bind 127.0.0.1)
node scripts/screenshots.mjs                # 27 张截图到 docs/screenshots/
```

每个 section 渲染默认态，以及该控件有意义的其他状态；不是每个条目都有五种状态（静态 Timeline 没有 loading，Color Picker 没有 empty）。状态矩阵在 `src/demo/sections-*.tsx`。截图脚本还会真实拖入一个 4 KB 文件到 1 KB 上限的 FileInput，若拒绝未出现则直接失败。

我逐张看过截图并修了图里暴露的问题：对话框居中与背景、嵌套 trigger 点击、combobox 图标/清空位置、日历星期/月表头、radio 布局、裁剪视口/裁剪框、卡片异常增高。

| 截图 | 证明什么 |
|---|---|
| `01-foundations.png` | 按钮变体/尺寸/状态、badge、avatar、loading、empty、surface、progress、tooltip/popover、toast |
| `02-foundations-hover.png` | outline 按钮的真实 pointer hover 状态 |
| `03-forms.png` / `04-forms-lower.png` | 输入、字段错误、checkbox/switch/radio、slider、rating、number/OTP/password/token |
| `05-selection.png` / `06-select-open.png` | Select、Combobox、Autocomplete、Listbox、SegmentedControl、Toggle、Toolbar；打开的下拉 |
| `07-overlays.png` / `08-dialog-open.png` / `08b-alert-open.png` / `09-drawer-open.png` / `10-popover-open.png` / `11-tooltip-hover.png` | 全部 overlay，关闭与打开态 |
| `12-menus.png` / `13-menu-open.png` | Menu、Menubar、Command、TriggerMenu；打开的菜单 |
| `14-dates.png` / `15-datepicker-open.png` | Calendar、DatePicker、DateInput、TimeInput |
| `16-navigation.png` / `17-tree.png` | Tabs、Accordion、Collapsible、Pagination、NavigationMenu、选中的 Tree 行 |
| `18-data.png` / `19-data-lower.png` | DataTable loading/empty、Canvas 图表、Stat、Timeline、Waterfall、CodeBlock、Progress |
| `20-media.png` | Carousel、ColorPicker、Resizable、ScrollArea、图片占位 |
| `21-files.png` | 完整 Image Cropper（选择框、手柄、控制条），下方 File Input 与 Preferences |
| `21b-cropper-result.png` | 经真实 OffscreenCanvas 像素裁剪后的结果与预览 |
| `21d-cropper-rotate-flip.png` | 旋转 90° + 水平翻转：选择框与像素预览方向一致 |
| `21c-preferences-grid.png` | Preferences 恢复为 Grid/Compact，实时预览同步重排 |
| `21e-web-drop-reject.png` | 真实浏览器拖入 4 KB 文件，被 1 KB 上限拒绝（字节大小回归） |
| `22-narrow.png` | 900 px 窄屏，卡片纵向堆叠 |

## nshm 决策（Rust 组件）

今天这套目录不需要自定义 Rust nshm：

- **DataTable** 是唯一真正高频的表面。它委托给 `nsh/base` 的 `DataTable`，行列在 Rust 侧虚拟化，只创建可见单元格。TSX 包装只负责样式。
- **Chart 与 Waterfall** 都是一次 Canvas 绘制，没有逐帧 JS、没有逐行虚拟 DOM。改写成 nshm 只是把同样的绘制搬进 Rust，帧预算不变。
- Rust nshm 会给每个使用者增加工具链与构建缓存负担；没有 profiling 数据前收益不成立。

出现真实瓶颈再回头：需要命中测试/展开的数千 span Waterfall，或需要对百万行做客户端计算（排序/聚合）的 DataTable。届时优先做 `Waterfall`（布局 + 命中测试）或更丰富的 `DataTable` 模型，而不是整体重写。

## 路线图

- [ ] 把 `src/ui` 做成带 semver 与 import map 的可版本化 TSX 库（或 `nsh` 可消费模块）。
- [ ] 补浅色主题截图与真实换肤测试。
- [ ] 为每个交互条目补 `nsh test`（键盘、禁用、开合）；当前覆盖渲染、按压状态、Dialog、Select、文件选择/拖放/校验、手柄位置、比例保持、剪贴板失败、裁剪几何与 Preferences 持久化。
- [ ] 视觉回归：CI 对比 27 张截图。
- [ ] 补齐部分子部件：Combobox create/select-all、Command pages、Menu submenu、Drawer detents、NavigationMenu viewport 指示器、Waterfall 可展开 span。
- [ ] Keel 插件接入（见下）。

## Keel 插件接入 — 还剩什么

本仓库**尚未**接入 Keel，这是任务要求。下一步按顺序：

1. **引入包**：把 `src/ui` + `theme.json` 作为 Keel 内部 workspace 包（或 git submodule），暴露 `@keel/open-intelligent-nsh`。
2. **先接五个高频件**：`Button`、`Input`、`Dialog`、`Tabs`、`DataTable`；一个屏幕一个屏幕替换 Keel kit 导入，保留 Keel 的 gate（`scripts/kit-imports.mjs`、主题色、focus ring）。
3. **证明等价**：跑 Keel 的视觉/行为检查，在 Keel 壳里截同样五个组件；五个全绿前不删旧 kit。
4. **接渲染器**：把这个库注册为 `open-intelligent-ui` `<IntelligentUI>` 的 `components` map，让 IUI 标记里的 `Button`、`Dialog`、`Tabs` 解析到 NSH 组件，而不是 UI SDK web 部件。
5. **原生验证**：用 rustup shim（参考 `scripts/package-native.sh` 模式）构建 macOS App 并截 AppKit 图；Web target 已验证。
6. **发布**：给库打版本、写清 breaking surface，再考虑设为默认。

非目标是大爆炸替换：目录刻意做成超集，Keel 可以逐件采用。

## 目录结构

```
App.tsx                     演示入口
src/ui/                     组件库
  tokens.ts styles.ts icons.tsx
  primitives.tsx selection.tsx overlays.tsx navigation.tsx
  menus.tsx forms.tsx files.tsx cropper.tsx preferences.tsx media.tsx data.tsx layout.tsx
src/demo/                   目录壳 + 各 section
docs/screenshots/           打包产物真实截图
scripts/nsh-with-rustup.sh  固定工具链 shim
scripts/screenshots.mjs     Playwright 证据脚本
theme.json                  solid-glass 令牌
```

## 参与贡献

1. 先读 NSH 设计指南（`https://nsh.dev/docs/design-guides/`）与 nshm 文档（`https://nsh.dev/zh-CN/docs/nshm/`）。
2. 行为优先用 `nsh/base`。不要手写仿 shadcn 的视觉；NSH 没有原语时，用 NSH 原语组合并记录缺口。
3. 只用令牌：组件里不写原始 hex、px 字号、z-index。缺角色就把令牌加进 `theme.json`。
4. 每个控件都要有：rest、hover、active、focus-visible、disabled；适用时补 loading/empty/error；键盘与可访问名称。
5. 加演示状态并重生成截图。没有新截图的视觉变更不接受。
6. 提交前跑 `nsh check`、`nsh test`、`nsh package --target web`，并亲眼看图。

## 许可证与归属

MIT。见 [LICENSE](LICENSE) 与 [NOTICE](NOTICE)。

- 组件清单与行为契约：[Open Intelligent UI](https://github.com/wzc520pyfm/open-intelligent-ui)，MIT。
- Lucide 图标路径：[Lucide](https://lucide.dev)，ISC。
- NSH 与 nsh/base：[nsh.dev](https://nsh.dev)。
- solid-glass 视觉语言与令牌值：Keel 设计参考；未复制源码。
