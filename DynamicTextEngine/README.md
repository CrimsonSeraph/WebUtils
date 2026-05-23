# ✨ DynamicTextEngine

一个轻量级、零依赖的前端文本特效库，支持**单色/多色/渐变变色**、**整体/独立抖动**、**乱码混淆与无效化**。通过简单的 HTML 属性和 CSS 类即可为网页文字添加丰富的动态效果。

[![MIT License](https://img.shields.io/badge/license-MIT-green.svg)](LICENSE)

## 🎯 功能特性

- 🎨 **单色文本** – 支持预设语义色（警告/成功/错误）或任意自定义颜色
- 🌈 **多色文本** – 一行文字内不同片段独立着色
- 🌀 **渐变变色** – 平滑循环过渡，可自定义色值序列与动画时长
- ⚡ **抖动文本** – 整体抖动 或 每个字符独立抖动，支持 6 档速度调节
- 🔮 **乱码引擎** – 将真实文本替换为随机符号，支持自定义字符集，并可通过父级属性“无效化”恢复原文
- 📦 **零依赖** – 纯原生 HTML/CSS/JS，开箱即用
- 🧩 **配置优先** – 通过 `data-*` 属性控制所有行为，无需编写 JavaScript

## 📦 快速开始

### 1. 引入文件

```html
<link rel="stylesheet" href="DynamicTextEngine.css">
<script src="DynamicTextEngine.js"></script>
```

### 2. 使用效果类

在任意文本元素上添加对应的 CSS 类，并配置相应 `data-*` 属性。

#### 单色文本

```html
<div class="effect-text mono-color" data-color="red">警告：服务器连接超时</div>
<div class="effect-text mono-color" data-type="warning">磁盘空间不足</div>
<div class="effect-text mono-color" data-color="#d23669">浪漫樱花粉</div>
```

#### 多色文本

```html
<div class="effect-text">
    <span class="color-segment" data-color="#3b82f6">【现代】</span>
    <span class="color-segment" data-type="success">前端特效</span>
</div>
```

#### 渐变变色

```html
<div class="effect-text changing-color" data-colors="#ef4444,#10b981,#3b82f6" data-duration="3s">
    循环变色的魔法文字
</div>
```

#### 整体抖动

```html
<div class="effect-text shake-global" data-speed="fast">快节奏抖动整体</div>
```

#### 独立字符抖动

```html
<div class="effect-text shake-individual" data-speed="slow">每个字符独立抖动</div>
```

#### 乱码文本

```html
<div class="effect-text obfuscated-text" data-obfuscate="true" data-original-text="机密信息">
    机密信息
</div>
```

#### 无效化（恢复原文）

```html
<div data-deobfuscate="true">
    <span class="obfuscated-text" data-obfuscate="true" data-original-text="这段文字正常显示">
        这段文字正常显示
    </span>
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

## 🧪 完整演示

运行项目中的 `index.html` 即可查看所有效果组合的实时演示。

## ⚙️ 自定义扩展

- **修改默认颜色**：编辑 `DynamicTextEngine.js` 中的 `TYPE_COLOR_MAP`、`DEFAULT_MONO_COLOR` 等常量。
- **修改速度档位**：调整 `SPEED_MAP` 对象中的秒数。
- **修改默认乱码字符集**：更改 `DEFAULT_CHAR_POOL` 变量。

## 📄 许可证

[MIT](LICENSE) © 2026 CrimsonSeraph

## 🤝 贡献

欢迎提交 Issue 或 Pull Request。请确保遵循 MIT 协议。
