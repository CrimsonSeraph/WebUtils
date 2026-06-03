# ✨ DynamicTextEngine

一个轻量级、零依赖的前端文本特效库，支持**单色/多色/渐变变色**、**整体/独立抖动**、**乱码混淆与无效化**，以及**文本方向切换与片段轮播**。通过简单的 HTML 属性和 CSS 类即可为网页文字添加丰富的动态效果。

[![MIT License](https://img.shields.io/badge/license-MIT-green.svg)](LICENSE)

## 🎯 功能特性

- 🎨 **单色文本** – 支持预设语义色（警告/成功/错误）或任意自定义颜色
- 🌈 **多色文本** – 一行文字内不同片段独立着色
- 🌀 **渐变变色** – 平滑循环过渡，可自定义色值序列与动画时长
- ⚡ **抖动文本** – 整体抖动 或 每个字符独立抖动，支持 6 档速度调节
- 🔮 **乱码引擎** – 将真实文本替换为随机符号，支持自定义字符集，并可通过父级属性“无效化”恢复原文
- 🔄 **文本方向切换与片段轮播** – 主体文字逐个字符消失，随后额外片段逐个字符出现，支持方向控制、顺序/随机播放、切换次数限制、动画速度调节
- 📦 **零依赖** – 纯原生 HTML/CSS/JS，开箱即用
- 🧩 **配置优先** – 通过 `data-*` 属性控制所有行为，无需编写 JavaScript
- 🧹 **生命周期管理** – 提供 `destroy` 方法，可手动清理定时器和动态样式，避免内存泄漏

## 📦 快速开始

### 1. 引入文件

```html
<script src="DynamicTextEngine.js"></script>
```

### 2. 使用容器

所有动态效果必须放在一个 **容器** 内，并为该容器添加类 `.dynamic-text-engine`。引擎只会在此容器内查找并应用效果，不会影响页面其他区域。

```html
<div class="dynamic-text-engine">
    <!-- 你的文本元素 -->
</div>
```

### 3. 添加效果类

在容器内的任意文本元素上添加对应的 CSS 类，并配置相应 `data-*` 属性。

#### 单色文本

```html
<div class="dynamic-text-engine">
    <div class="mono-color" data-color="red">警告：服务器连接超时</div>
    <div class="mono-color" data-type="warning">磁盘空间不足</div>
    <div class="mono-color" data-color="#d23669">浪漫樱花粉</div>
</div>
```

#### 多色文本

```html
<div class="dynamic-text-engine">
    <div>
        <span class="color-segment" data-color="#3b82f6">【现代】</span>
        <span class="color-segment" data-type="success">前端特效</span>
    </div>
</div>
```

#### 渐变变色

```html
<div class="dynamic-text-engine">
    <div class="changing-color" data-colors="#ef4444,#10b981,#3b82f6" data-duration="3s">
        循环变色的魔法文字
    </div>
</div>
```

#### 整体抖动

```html
<div class="dynamic-text-engine">
    <div class="shake-global" data-speed="fast">快节奏抖动整体</div>
</div>
```

#### 独立字符抖动

```html
<div class="dynamic-text-engine">
    <div class="shake-individual" data-speed="slow">每个字符独立抖动</div>
</div>
```

#### 乱码文本

```html
<div class="dynamic-text-engine">
    <div class="obfuscated-text" data-obfuscate="true" data-original-text="机密信息">
        机密信息
    </div>
</div>
```

#### 无效化（恢复原文）

```html
<div class="dynamic-text-engine">
    <div data-deobfuscate="true">
        <span class="obfuscated-text" data-obfuscate="true" data-original-text="这段文字正常显示">
            这段文字正常显示
        </span>
    </div>
</div>
```

#### 文本方向切换与片段轮播

```html
<div class="dynamic-text-engine">
    <div class="text-switch"
         data-disappear-to-right="true"
         data-appear-from-right="true"
         data-order-rtl="true"
         data-max-switches="2"
         data-animation-speed="slower"
         data-delay="800"
         data-interval="2500">
        <div class="text-switch-original">🔔 初始通知</div>
        <div class="text-switch-extra" style="display: none;">
            <span>📬 新消息1</span>
            <span>🔐 新消息2</span>
            <span>📅 新消息3</span>
        </div>
    </div>
</div>
```

## 🎮 配置属性参考

### 单色文本 `.mono-color`

| 属性 | 说明 | 示例值 |
| - | - | - |
| `data-color` | 任意 CSS 颜色值 | `red`, `#d23669`, `rgb(0,255,0)` |
| `data-type` | 语义类型（优先级低于 `data-color`） | `warning`, `error`, `success`, `info`, `muted` |

### 多色片段 `.color-segment`

| 属性 | 说明 | 示例值 |
| - | - | - |
| `data-color` | 颜色值 | `#3b82f6` |
| `data-type` | 语义类型 | `success` |

### 渐变变色 `.changing-color`

| 属性 | 说明 | 默认值 | 示例 |
| - | - | - | - |
| `data-colors` | 颜色序列（逗号分隔） | `#3b82f6,#8b5cf6,#ec489a,#f97316,#3b82f6` | `#ef4444,#10b981,#3b82f6` |
| `data-duration` | 完整动画周期 | `3s` | `2.5s`, `1.8s` |

### 抖动效果 `.shake-global` / `.shake-individual`

| 属性 | 说明 | 可选值（速度由快到慢） |
| - | - | - |
| `data-speed` | 抖动速度 | `fastest`, `fast`, `faster`, `medium`（默认）, `slower`, `slow` |

### 乱码引擎 `.obfuscated-text`

| 属性 | 说明 | 默认值 |
| - | - | - |
| `data-obfuscate` | 启用乱码（必须为 `"true"`） | `false` |
| `data-original-text` | 原文（若不提供则自动捕获元素文本） | – |
| `data-charset` | 乱码字符池 | `!@%￥……@￥*#&$%?+~|<>;:{}[]=+-_` |

### 无效化（父级属性）

| 父级属性 | 作用 |
| - | - |
| `data-deobfuscate="true"` | 使后代所有 `.obfuscated-text` 显示原文，禁用乱码效果 |

### 文本方向切换与片段轮播 `.text-switch`

| 属性 / 类 | 说明 | 默认值 |
| - | - | - |
| `data-disappear-to-right` | 消失动画平移方向（`"true"` 为向右，否则向左） | `false`（向左） |
| `data-appear-from-right` | 出现动画平移方向（`"true"` 为从右侧进入，否则从左） | `false`（从左） |
| `data-order-rtl` | 动画播放顺序（`"true"` 为从右到左逆序，否则正序） | `false`（正序） |
| `data-max-switches` | 最大切换次数（从初始主体切换到第一个额外片段计为 1 次） | 无限 |
| `data-animation-speed` | 字符逐个动画的间隔速度（档位同抖动） | `medium` |
| `data-delay` | 主体文字开始消失前的延迟（毫秒） | `1000` |
| `data-interval` | 额外片段轮播的间隔（毫秒） | `2500` |
| `class="random-mode"` | 额外片段随机出现（不按顺序） | 顺序播放 |

**结构要求**：
- 容器必须有 `class="text-switch"`
- 内部必须包含 `<div class="text-switch-original">`（初始显示的主体文字）
- 内部必须包含 `<div class="text-switch-extra" style="display: none;">`，其直接子元素为每个额外片段（可以是任意 HTML）

**行为说明**：
1. 初始显示主体文字，经过 `data-delay` 后，每个字符按指定方向平移消失（逐个）。
2. 主体完全消失后，显示第一个额外片段（每个字符从指定方向平移出现，逐个）。
3. 每个额外片段显示 `data-interval` 时间后，消失并切换到下一个（同样有消失/出现动画），直到达到 `data-max-switches` 次后停止。
4. 若未设置 `data-max-switches`，则无限循环轮播。

## 🔧 JavaScript API

引擎会在页面加载时自动初始化所有 `.dynamic-text-engine` 容器。你也可以通过全局对象 `DynamicTextEngine` 手动控制：

| 方法 | 说明 |
| - | - |
| `DynamicTextEngine.refresh()` | 重新扫描页面中所有 `.dynamic-text-engine` 容器，并初始化未处理的效果（已处理过的不会重复执行）。 |
| `DynamicTextEngine.destroy(container)` | 销毁指定容器内的所有动态效果：清除所有定时器（轮播、延迟），移除动态生成的 `@keyframes` 样式，重置元素状态，以便后续重新初始化或避免内存泄漏。 |

**示例：**

```javascript
// 手动刷新所有容器（例如动态添加了新容器后）
DynamicTextEngine.refresh();

// 销毁某个容器及其内部所有效果
const container = document.querySelector('.dynamic-text-engine');
DynamicTextEngine.destroy(container);
```

## ⚠️ 注意事项

1. **容器必须存在**：所有特效元素必须位于 `.dynamic-text-engine` 容器内，否则不会被引擎处理。
2. **动态添加内容**：如果通过 AJAX 或 JS 动态添加了新的 `.dynamic-text-engine` 容器或新的特效元素，请在添加完成后调用 `DynamicTextEngine.refresh()`。
3. **销毁时机**：当容器从 DOM 中移除之前（例如在单页应用中切换路由），建议调用 `DynamicTextEngine.destroy(container)` 清理定时器和样式，避免内存泄漏或残留动画。

## 🧪 完整演示

运行项目中的 `index.html` 即可查看所有效果组合的实时演示。

## ⚙️ 自定义扩展

- **修改默认颜色**：编辑 `DynamicTextEngine.js` 中的 `TYPE_COLOR_MAP`、`DEFAULT_MONO_COLOR` 等常量。
- **修改速度档位**：调整 `SPEED_MAP` 对象中的秒数。
- **修改默认乱码字符集**：更改 `DEFAULT_CHAR_POOL` 变量。
- **修改动画位移距离、时长**：编辑 `initTextSwitch` 中注入的 CSS 关键帧或 `charStyle.textContent`。

## 📄 许可证

[MIT](LICENSE) © 2026 CrimsonSeraph

## 🤝 贡献

欢迎提交 Issue 或 Pull Request。请确保遵循 MIT 协议。
