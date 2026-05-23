# Contributing to WebUtils

感谢你考虑为 WebUtils 贡献代码！我们欢迎任何形式的贡献，包括提交 Bug 报告、功能请求、代码改进、文档更新等。

在参与贡献之前，请花一点时间阅读本指南，以确保你的贡献能够顺利被合并。

## 行为准则

本项目遵守 [贡献者公约](https://www.contributor-covenant.org/version/2/1/code_of_conduct/)，具体细则请参阅项目根目录下的 [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md)。

参与即表示你同意遵守其条款。

## 如何报告问题（Issue）

如果你发现了 Bug、有功能建议或对文档有疑问，请在 [GitHub Issues](https://github.com/CrimsonSeraph/WebUtils/issues) 页面提交。

### 提交前请先检查

- 搜索现有 Issues，避免重复提交。
- 确认你使用的是最新版本（或相关的 commit）。

### Bug 报告模板

请尽量使用以下模板填写:

```markdown
**描述**
清晰简洁地描述问题是什么。

**复现步骤**
1. 打开 ... 页面
2. 点击 ... 按钮
3. 看到错误信息 ...

**预期行为**
你期望发生什么？

**截图/日志**
如果有，请附上相关截图或浏览器控制台输出日志（注意脱敏）。

**环境信息**
- 操作系统: Windows 10 / macOS 14 / Ubuntu 22.04
- 浏览器: Chrome 120 / Firefox 121
- 项目版本或 commit hash: v1.0.0 或 xxxxxx

**额外信息**
其他你觉得有用的信息。
```

### 功能请求模板

```markdown
**你的功能请求与什么问题相关？**
清晰描述背景和痛点。

**描述你想要的解决方案**
简明扼要。

**描述你考虑过的替代方案**
如果有。

**其他**
补充说明。
```

## 如何贡献代码（Pull Request）

我们欢迎 Pull Request (PR)。在提交前，请确保你的修改符合以下要求。

### 1. 分支与同步

- 从 `main` 分支创建你的功能分支: `git checkout -b feature/your-feature-name` 或 `fix/bug-description`。
- 提交前请先 rebase 到最新的 `main` 分支: `git fetch origin && git rebase origin/main`。
- 解决可能出现的冲突。

### 2. 代码风格

本项目有详细的编码规范，请务必遵守 **[CodingStyle.md](CodingStyle.md)** 中的规则。

关键要点回顾:
- **编码**: UTF‑8 without BOM，换行符 CRLF（Windows 风格），文件末尾保留一个空行。
- **缩进**: 4 个空格，不使用 Tab。
- **HTML**: 语义化标签，`class` / `id` 使用 kebab-case。
- **CSS**: 推荐 BEM 命名法，变量放在 `:root` 中，避免 `!important`。
- **JavaScript**: ES6+ 语法，使用 `'use strict'`，函数命名使用 camelCase，常量使用 UPPER_SNAKE_CASE。
- **注释**: 关键逻辑必须注释，文件头部保留版权和 SPDX 标识（MIT 协议）。

> 如果你的编辑器支持，可以配置自动格式化（项目根目录有 `.editorconfig`）。

### 3. Commit 规范

我们推荐使用语义化的提交信息格式:

```
<type>(<scope>): <subject>

<body>

<footer>
```

- **type**: `feat`（新功能）、`fix`（Bug 修复）、`docs`（文档）、`style`（格式，不影响代码逻辑）、`refactor`（重构）、`perf`（性能优化）、`test`（测试）、`chore`（构建/工具变动）
- **scope**（可选）: 影响的模块，如 `text-engine`、`button`、`docs` 等
- **subject**: 简短描述，不超过 50 字符，使用英文或中文（尽量英文）
- **body**（可选）: 详细描述改动的原因和内容
- **footer**（可选）: 关闭 Issue 用 `Closes #123`

**示例**:

```
feat(text-engine): add rainbow gradient mode

Support custom color sequences for changing-color effect.
Closes #12
```

```
fix(css): correct shake animation delay on Firefox

Use standard transform instead of vendor prefixes.
```

### 4. 测试要求

- 确保你的修改在主流浏览器（Chrome、Firefox、Edge、Safari 最新版）中表现一致。
- 如果添加了新功能，请提供简单的 HTML 演示示例。
- 对于影响视觉效果的改动，建议附上截图或在线演示链接。

### 5. 提交 PR

- 推送到你自己的 fork 仓库后，在 GitHub 上发起 Pull Request。
- PR 标题应简明扼要，内容描述:
  - 解决了什么问题（关联 Issue 编号）。
  - 改动的简要概述。
  - 如果引入破坏性更改（如修改已有 `data-*` 属性名），请说明并提供迁移方案。
- 确保 PR 的 base 分支是 `main`。
- 等待代码审查。审查者可能会要求修改，请积极回应。

### 6. 添加新模块的指引

如果你想贡献一个全新的特效模块（例如一个新的按钮样式库），请遵循以下结构：

- 在仓库根目录下创建新文件夹，命名使用 PascalCase（如 `GlowButton/`）。
- 文件夹内至少包含：
  - `index.html`（演示页面）
  - `style.css`（样式）
  - `script.js`（脚本，可选）
  - `README.md`（该模块的使用文档）
- 在仓库根目录的 `README.md` 的“仓库简介”部分添加该模块的链接。
- 确保新模块独立、零依赖，并遵循 MIT 协议（文件头部包含版权声明）。

## 文档贡献

文档（`README.md`、`CodingStyle.md`、`CONTRIBUTING.md` 等）的改进同样欢迎。请遵循与代码相同的 PR 流程，并在 `docs` 类型的 commit 中注明。

## 获取帮助

如果你不确定如何开始，可以在 Issue 中提问，或通过作者联系方式（见 README）询问。

再次感谢你的贡献！
