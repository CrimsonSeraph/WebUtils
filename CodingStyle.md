# WebUtils CodingStyle

本项目为前端代码合集（HTML/CSS/JS）。本规范旨在保证代码的可读性与一致性，所有贡献者应遵循。

## 目录结构

```
WebUtils/
├── DynamicTextEngine/          # 动态文本特效引擎
│   ├── DynamicTextEngine.html  # 演示页面
│   ├── DynamicTextEngine.css   # 样式文件
│   ├── DynamicTextEngine.js    # 脚本文件
│   └── README.md               # 模块使用文档
├── screenshots/                # 全局截图存放处
├── .editorconfig               # 编辑器配置
├── .gitattributes              # Git 属性配置
├── .gitignore                  # Git 忽略文件
├── CodingStyle.md              # 编码规范
├── CONTRIBUTING.md             # 贡献指南
├── LICENSE                     # MIT 许可证
└── README.md                   # 仓库说明
```

## 编码规范

### 1. 文件编码与换行

- **字符编码**: UTF‑8 without BOM
- **换行符**: CRLF（Windows 风格）
- **文件末尾**: 必须保留一个空行

### 2. 缩进与空白

- **缩进方式**: 4 个空格（不使用 Tab）
- **行最大长度**: 建议不超过 120 字符
- **行尾空白**: 不允许存在（`.editorconfig` 会自动清除）

### 3. 命名规则

| 元素 | 风格 | 示例 |
| - | - | - |
| HTML 文件 | kebab-case | `dynamic-text-engine.html` |
| CSS 类名 | kebab-case | `.demo-card`, `.effect-text` |
| CSS ID | kebab-case | `#main-container` |
| CSS 自定义属性（变量） | kebab-case | `--bg-gradient-start` |
| JavaScript 变量/函数 | camelCase | `applyMonoColor`, `shakeSpeed` |
| JavaScript 常量 | UPPER_SNAKE_CASE | `DEFAULT_COLOR`, `SPEED_MAP` |
| 文件夹名称 | PascalCase | `DynamicTextEngine/` |
| 数据属性 | kebab-case | `data-original-text`, `data-speed` |

### 4. HTML 规范

- 使用语义化标签（`<header>`, `<main>`, `<section>`, `<article>` 等）。
- `class` 和 `id` 统一使用 kebab-case。
- 布尔属性（如 `disabled`, `checked`）不要赋值。
- 自闭合标签（如 `<img>`, `<input>`）建议加空格和斜杠：`<img src="..." alt="..." />`。
- 缩进：子元素相对父元素缩进 4 空格。

```html
<div class="demo-card">
    <div class="demo-label">
        示例标签
    </div>
    <p class="effect-text mono-color" data-color="red">
        警告信息
    </p>
</div>
```

### 5. CSS 规范

- 推荐使用 BEM 命名法（Block__Element--Modifier），但不强制。
- 避免使用 `!important`，除非覆盖第三方样式。
- 使用 `:root` 定义全局 CSS 变量。
- 选择器嵌套深度不超过 3 层。
- 属性顺序：定位 → 盒模型 → 排版 → 视觉 → 其他。
- 动画关键帧命名应语义化（如 `globalShake`, `fadeIn`）。

```css
/* 变量定义 */
:root {
    --primary-color: #3b82f6;
    --spacing-md: 1.5rem;
}

/* 类命名 kebab-case */
.demo-card {
    background: var(--card-bg);
    padding: var(--spacing-md);
    border-radius: 1rem;
}

/* 避免深层嵌套 */
.card .card-header .card-title {  /* 最多三层 */
    font-size: 1.5rem;
}
```

### 6. JavaScript 规范

- 使用 ES6+ 语法（`let`, `const`, 箭头函数, 模板字符串, 解构等）。
- 模块化：每个独立特效应使用 IIFE 或 ES 模块，避免污染全局。
- 严格模式：在文件或函数开头使用 `'use strict';`。
- 使用 `const` 优先，需要重新赋值时用 `let`，避免 `var`。
- 函数应有明确职责，长度建议不超过 50 行。
- 事件监听统一在 `DOMContentLoaded` 中初始化。
- 使用 `data-*` 属性进行配置，而不是通过 JS 修改类名。
- **作用域限定**：所有 DOM 查询和操作应限定在特定的容器内（例如 `.dynamic-text-engine`），避免影响页面其他区域。容器选择器应通过常量定义，不得直接使用全局 `document.querySelectorAll` 而不加范围限制。
- **暴露接口**：每个模块必须暴露一个全局对象（如 `window.MyModule`），至少提供以下两个方法：
  - `refresh()`: 重新扫描页面中所有符合容器选择器的元素，初始化尚未处理的效果（已处理过的应跳过）。该方法应幂等，可多次调用。
  - `destroy(container)`: 接收一个容器 DOM 元素，清除该容器内的所有动态资源（定时器、事件监听、动态注入的样式等），并重置内部标记，以便后续重新初始化。该方法应确保无内存泄漏。
- **生命周期管理**：对于创建了定时器（`setInterval`/`setTimeout`）、动态样式（`<style>`）、动画监听器等资源的模块，必须在 `destroy` 方法中予以清理。动态样式建议通过元素属性（如 `_keyframeStyle`）提前记录，以便精确移除。
- **示例代码**：

```javascript
(function() {
    'use strict';

    // 常量使用 UPPER_SNAKE_CASE
    const DEFAULT_COLOR = '#2c5f8a';
    const CONTAINER_SELECTOR = '.dynamic-text-engine';

    // 函数命名 camelCase，接收容器作为参数
    function applyMonoColor(container) {
        container.querySelectorAll('.mono-color').forEach(element => {
            const color = element.getAttribute('data-color') || DEFAULT_COLOR;
            element.style.color = color;
        });
    }

    function destroyContainer(container) {
        // 清理定时器、动态样式等
        const intervals = container._intervals || [];
        intervals.forEach(clearInterval);
        // 移除动态样式
        if (container._dynamicStyle) {
            container._dynamicStyle.remove();
        }
        // 重置标记
        container.querySelectorAll('.mono-color').forEach(el => {
            delete el.dataset.processed;
        });
    }

    // 暴露给外部的接口
    window.MyModule = {
        refresh: function() {
            const containers = document.querySelectorAll(CONTAINER_SELECTOR);
            containers.forEach(applyMonoColor);
        },
        destroy: destroyContainer
    };

    // DOM 加载完成后初始化
    document.addEventListener('DOMContentLoaded', () => {
        window.MyModule.refresh();
    });
})();
```

### 7. 注释规范

- **文件头部**: 必须包含版权和 SPDX 标识（MIT 协议）。

```js
/*
 * Copyright (c) 2026 CrimsonSeraph (ltyy.leoyu@gmail.com)
 * SPDX-License-Identifier: MIT
 */
```

- **函数注释**: 复杂函数使用 JSDoc 风格。

```js
/**
 * 应用单色文本颜色
 * @param {HTMLElement} element - 目标元素
 * @returns {void}
 */
function applyMonoColor(element) { ... }
```

- **行内注释**: 关键逻辑前使用 `//` 说明，行尾注释与代码间隔一个 Tab。

```js
let retryCount = 0;  // 重试计数器
```

### 8. 浏览器兼容性

- 目标浏览器：Chrome, Firefox, Edge, Safari 最近两个主要版本。
- 可使用 CSS 变量（IE 不支持，已无需考虑）。
- 动画使用标准 `transform` 和 `opacity`，避免影响重排的属性（如 `width`/`height`）。

### 9. 性能建议

- 避免使用过于复杂的 CSS 选择器（如 `div > ul > li > a`）。
- 动画尽量使用 `transform` 和 `opacity`，启用硬件加速。
- 对于频繁操作的 DOM，考虑使用 `requestAnimationFrame`。
- 图片资源应压缩，优先使用 WebP 格式（若兼容性允许）。

## 开发环境

- **编辑器**: 推荐 VS Code，并安装 EditorConfig 插件。
- **格式化工具**: 可使用 Prettier（配置与 `.editorconfig` 保持一致）。
- **浏览器开发工具**: 必须测试。

## 参考

- 项目贡献前请阅读 [CONTRIBUTING.md](CONTRIBUTING.md)
- 本规范会随项目发展逐步完善，欢迎讨论并提出改进建议。
