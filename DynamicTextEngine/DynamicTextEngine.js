/*
 * Copyright (c) 2026 CrimsonSeraph(ltyy.leoyu@gmail.com)
 * SPDX-License-Identifier: MIT
 */

(function () {
    'use strict';

    // 语义类型与颜色映射（支持 data-type 属性）
    const TYPE_COLOR_MAP = {
        'warning': 'rgba(249, 115, 22, 1)', // 橙色
        'error': 'rgba(220, 38, 38, 1)',    // 红色
        'success': 'rgba(16, 185, 129, 1)', // 绿色
        'info': 'rgba(59, 130, 246, 1)',    // 蓝色
        'muted': 'rgba(108, 117, 125, 1)'   // 灰色
    };
    const DEFAULT_MONO_COLOR = 'rgba(44, 95, 138, 1)';
    const DEFAULT_SEGMENT_COLOR = 'rgba(59, 130, 246, 1)';

    // 抖动速度映射表（data-speed 属性值 -> 动画周期秒数）
    const SPEED_MAP = {
        'fastest': 0.2,
        'fast': 0.35,
        'faster': 0.5,
        'medium': 0.8,
        'slower': 1.2,
        'slow': 1.8
    };
    const DEFAULT_SPEED_KEY = 'medium';
    const DEFAULT_SPEED_VALUE = SPEED_MAP[DEFAULT_SPEED_KEY];

    // 乱码字符池（默认）
    const DEFAULT_CHAR_POOL = "!@%￥……@￥*#&$%?+~|<>;:{}[]=+-_";

    // 渐变色默认颜色序列
    const DEFAULT_GRADIENT_COLORS = [
        'rgba(59, 130, 246, 1)',
        'rgba(139, 92, 246, 1)',
        'rgba(236, 72, 154, 1)',
        'rgba(249, 115, 22, 1)',
        'rgba(59, 130, 246, 1)'
    ];

    // 独立抖动字符的随机延迟范围（秒）
    const INDIVIDUAL_DELAY_RANGE = 0.4;
    const INDIVIDUAL_DURATION_FACTOR_MIN = 0.85;
    const INDIVIDUAL_DURATION_FACTOR_MAX = 1.35;

    // ======================== 工具函数 ========================

    // 将任意颜色格式转换为 rgba(r, g, b, a) 字符串
    function normalizeColorToRgba(color) {
        if (!color) return DEFAULT_MONO_COLOR;

        // 已经是 rgba 格式，直接返回（确保格式正确）
        if (/^rgba?\(/i.test(color)) {
        // 如果传入的是 rgb(...) 则补全 alpha=1
            if (color.startsWith('rgb(') && !color.startsWith('rgba')) {
                return color.replace('rgb(', 'rgba(').replace(')', ', 1)');
            }
            return color;
        }

        // 创建临时元素，利用浏览器计算颜色
        const temp = document.createElement('div');
        temp.style.color = color;
        temp.style.display = 'none';
        document.body.appendChild(temp);
        const computedColor = getComputedStyle(temp).color; // 返回 rgb(r, g, b) 或 rgba(...)
        document.body.removeChild(temp);

        if (computedColor && computedColor !== 'rgba(0, 0, 0, 0)') {
            // 如果是 rgb(...) 转为 rgba(..., 1)
            if (computedColor.startsWith('rgb(')) {
                return computedColor.replace('rgb(', 'rgba(').replace(')', ', 1)');
            }
            return computedColor;
        }

        // fallback: 尝试 canvas 方法
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        ctx.fillStyle = color;
        const canvasColor = ctx.fillStyle;
        if (canvasColor && canvasColor !== '#000000') {
            // canvas 返回的是 rgb 或 rgba
            if (canvasColor.startsWith('rgb')) {
                return canvasColor;
            }
        }
        return DEFAULT_MONO_COLOR;
    }

    /** 确保关键帧存在（动态注入） */
    function ensureKeyframes() {
        let styleElement = document.getElementById('dt-engine-keyframes');
        if (styleElement) return;

        const styleContent = `
        @keyframes globalShake {
            0% { transform: translate(0, 0) rotate(0deg); }
            20% { transform: translate(-1.2px, 0.8px) rotate(-0.5deg); }
            40% { transform: translate(1.2px, -0.6px) rotate(0.5deg); }
            60% { transform: translate(-0.8px, 1px) rotate(-0.3deg); }
            80% { transform: translate(1px, -0.8px) rotate(0.3deg); }
            100% { transform: translate(0, 0) rotate(0deg); }
        }
        @keyframes individualShake {
            0% { transform: translate(0, 0); }
            25% { transform: translate(-1px, 1px); }
            50% { transform: translate(1px, -1px); }
            75% { transform: translate(0.5px, 0.8px); }
            100% { transform: translate(0, 0); }
        }
        @keyframes slideOutLeft {
            0% { transform: translateX(0); opacity: 1; }
            100% { transform: translateX(-100%); opacity: 0; }
        }
        @keyframes slideOutRight {
            0% { transform: translateX(0); opacity: 1; }
            100% { transform: translateX(100%); opacity: 0; }
        }
        @keyframes slideInLeft {
            0% { transform: translateX(-100%); opacity: 0; }
            100% { transform: translateX(0); opacity: 1; }
        }
        @keyframes slideInRight {
            0% { transform: translateX(100%); opacity: 0; }
            100% { transform: translateX(0); opacity: 1; }
        }
        @keyframes fadeOut {
            0% { opacity: 1; }
            100% { opacity: 0; }
        }
        .text-switch {
            position: relative;
            overflow: hidden;
        }
        .text-switch-viewport {
            position: relative;
            overflow: hidden;
            transition: height 0.2s ease;
        }
        .text-switch-current {
            width: 100%;
            position: relative;
            left: 0;
            top: 0;
        }
        .slide-out-left { animation: slideOutLeft 0.5s ease forwards; }
        .slide-out-right { animation: slideOutRight 0.5s ease forwards; }
        .slide-in-left { animation: slideInLeft 0.4s ease forwards; }
        .slide-in-right { animation: slideInRight 0.4s ease forwards; }
        .fade-out { animation: fadeOut 0.3s ease forwards; }
    `;

        styleElement = document.createElement('style');
        styleElement.id = 'dt-engine-keyframes';
        styleElement.textContent = styleContent;
        document.head.appendChild(styleElement);
    }

    // 将元素内的文本节点递归拆分为独立的字符 <span>
    function explodeToSpans(element) {
        const childNodes = Array.from(element.childNodes);

        for (let child of childNodes) {
            if (child.nodeType === Node.TEXT_NODE) {
                const text = child.textContent;
                if (text.length === 0) continue;

                // 使用 Array.from 正确拆分 Unicode 字符（包括 Emoji）
                const chars = Array.from(text);
                const fragment = document.createDocumentFragment();

                for (let ch of chars) {
                    const span = document.createElement('span');
                    span.className = 'dt-char';
                    if (ch === ' ') {
                        span.textContent = '\u00A0';    // 不换行空格
                        span.style.whiteSpace = 'pre';
                    } else {
                        span.textContent = ch;
                    }
                    fragment.appendChild(span);
                }
                child.parentNode.replaceChild(fragment, child);
            } else if (child.nodeType === Node.ELEMENT_NODE) {
                explodeToSpans(child);
            }
        }
        return element;
    }

    /**
     * 应用单色文本颜色
     */
    function applyMonoColor(element) {
        let finalColor = null;
        const colorAttr = element.getAttribute('data-color');
        const typeAttr = element.getAttribute('data-type');

        if (colorAttr) {
            finalColor = colorAttr;
        } else if (typeAttr && TYPE_COLOR_MAP[typeAttr]) {
            finalColor = TYPE_COLOR_MAP[typeAttr];
        } else {
            finalColor = DEFAULT_MONO_COLOR;
        }
        element.style.color = finalColor;
    }

    /**
     * 为 .color-segment 元素设置颜色
     * @param {Document|Element} scope - 查询作用域，默认为 document
     */
    function initColorSegments(scope = document) {
        scope.querySelectorAll('.color-segment').forEach(segment => {
            if (segment.style.color) return;
            let segColor = segment.getAttribute('data-color');
            let segType = segment.getAttribute('data-type');
            if (segColor) {
                segment.style.color = segColor;
            } else if (segType && TYPE_COLOR_MAP[segType]) {
                segment.style.color = TYPE_COLOR_MAP[segType];
            } else {
                segment.style.color = DEFAULT_SEGMENT_COLOR;
            }
        });
    }

    /**
     * 动态生成渐变色动画（@keyframes）并应用到 .changing-color 元素
     * 同时记录生成的 style 元素到该元素的 _keyframeStyle 属性，以便清理
     * @param {Document|Element} scope - 查询作用域，默认为 document
     */
    function initChangingColors(scope = document) {
        const changers = scope.querySelectorAll('.changing-color');
        changers.forEach((el, idx) => {
            if (el.dataset.animationApplied === 'true') return;

            let colorsStr = el.getAttribute('data-colors');
            let duration = el.getAttribute('data-duration') || '3s';
            let colorArray = [];

            if (colorsStr) {
                // 使用正则匹配所有颜色值: rgba(...)、rgb(...)、#xxxxxx、颜色名
                const colorRegex = /(?:rgba?\([^)]+\)|#[0-9a-fA-F]+|[a-z]+)/gi;
                const matches = colorsStr.match(colorRegex);
                if (matches && matches.length) {
                    colorArray = matches.map(c => normalizeColorToRgba(c.trim()));
                }
            }

            // 如果仍然没有有效的颜色数组，使用默认渐变
            if (!colorArray.length) {
                colorArray = [...DEFAULT_GRADIENT_COLORS];
            }
            if (colorArray.length < 2) {
                colorArray.push('rgba(59,130,246,1)', 'rgba(168,85,247,1)');
            }

            const animName = `changingColorAnim_${idx}_${Date.now()}_${Math.floor(Math.random() * 10000)}`;
            let keyframes = `@keyframes ${animName} { `;
            const step = 100 / (colorArray.length - 1);
            colorArray.forEach((color, i) => {
                const percent = i * step;
                // 确保颜色值内部无多余空格（CSS 严格模式）
                const cleanColor = color.replace(/\s/g, '');
                keyframes += `${percent}% { color: ${cleanColor}; } `;
            });
            keyframes += `100% { color: ${colorArray[0].replace(/\s/g, '')}; } }`;

            const styleSheet = document.createElement('style');
            styleSheet.textContent = keyframes;
            document.head.appendChild(styleSheet);
            // 记录样式元素到元素本身，便于后续清理
            el._keyframeStyle = styleSheet;

            el.style.animation = `${animName} ${duration} infinite ease-in-out`;
            el.dataset.animationApplied = 'true';
        });
    }

    /**
     * 初始化整体抖动（.shake-global）
     * 依赖全局关键帧 globalShake
     * @param {Document|Element} scope - 查询作用域，默认为 document
     */
    function initGlobalShake(scope = document) {
        const globalShakers = scope.querySelectorAll('.shake-global');
        globalShakers.forEach(el => {
            if (el.dataset.shakeProcessed === 'true') return;
            let speedAttr = el.getAttribute('data-speed');
            let duration = SPEED_MAP[speedAttr] || DEFAULT_SPEED_VALUE;
            el.style.animation = `globalShake ${duration}s infinite ease-in-out`;
            el.dataset.shakeProcessed = 'true';
        });
    }

    /**
     * 初始化独立字符抖动（.shake-individual）
     * 依赖关键帧 individualShake
     * @param {Document|Element} scope - 查询作用域，默认为 document
     */
    function initIndividualShake(scope = document) {
        const individualShakers = scope.querySelectorAll('.shake-individual');
        individualShakers.forEach(el => {
            if (el.dataset.individualProcessed === 'true') return;
            const speedAttr = el.getAttribute('data-speed');
            let baseDuration = SPEED_MAP[speedAttr] || DEFAULT_SPEED_VALUE;

            const textContent = el.textContent;
            if (!textContent) return;
            const chars = textContent.split('');
            if (chars.length === 0) return;

            const fragment = document.createDocumentFragment();
            chars.forEach(ch => {
                const span = document.createElement('span');
                span.className = 'indi-char';
                span.style.display = 'inline-block';
                if (ch === ' ') {
                    span.textContent = '\u00A0';
                    span.style.whiteSpace = 'pre';
                } else {
                    span.textContent = ch;
                }
                const randomDelay = (Math.random() * INDIVIDUAL_DELAY_RANGE).toFixed(2) + 's';
                const finalDuration = baseDuration * (INDIVIDUAL_DURATION_FACTOR_MIN + Math.random() * 0.5);
                span.style.animation = `individualShake ${finalDuration}s infinite ease-in-out`;
                span.style.animationDelay = randomDelay;
                fragment.appendChild(span);
            });
            el.innerHTML = '';
            el.appendChild(fragment);
            el.dataset.individualProcessed = 'true';
        });
    }

    /**
     * 乱码相关函数
     */
    function getRandomCharFromPool(pool) {
        if (!pool || pool.length === 0) return "�";
        return pool[Math.floor(Math.random() * pool.length)];
    }

    function obfuscateText(original, charset) {
        const pool = (charset && charset.length > 0) ? charset : DEFAULT_CHAR_POOL;
        let result = '';
        for (let i = 0; i < original.length; i++) {
            const char = original[i];
            if (char === ' ' || char === '\n' || char === '\t') {
                result += char;
            } else {
                result += getRandomCharFromPool(pool);
            }
        }
        return result;
    }

    /**
     * 应用乱码混淆（限定作用域）
     * @param {Document|Element} scope - 查询作用域，默认为 document
     */
    function applyObfuscation(scope = document) {
        const obfuscatedElements = scope.querySelectorAll('.obfuscated-text[data-obfuscate="true"]');
        obfuscatedElements.forEach(el => {
            let isDeobfuscated = false;
            let parent = el.parentElement;
            while (parent) {
                if (parent.hasAttribute && parent.getAttribute('data-deobfuscate') === 'true') {
                    isDeobfuscated = true;
                    break;
                }
                parent = parent.parentElement;
            }

            let originalText = el.getAttribute('data-original-text');
            if (!originalText) {
                originalText = el.textContent;
                el.setAttribute('data-original-text', originalText);
            }

            if (isDeobfuscated) {
                if (el.textContent !== originalText) {
                    el.textContent = originalText;
                }
                el.classList.add('deobfuscated-clean');
                return;
            }

            let charset = el.getAttribute('data-charset') || DEFAULT_CHAR_POOL;
            const obfuscatedContent = obfuscateText(originalText, charset);
            if (el.textContent !== obfuscatedContent) {
                el.textContent = obfuscatedContent;
            }
            el.classList.remove('deobfuscated-clean');
        });
    }

    // 文本方向切换与片段轮播（限定作用域，并记录定时器）
    function initTextSwitch(scope = document) {
        // 速度档位映射（字符动画间隔毫秒）
        const SPEED_STAGGER_MAP = {
            'fastest': 15,
            'fast': 20,
            'faster': 25,
            'medium': 40,
            'slower': 60,
            'slow': 80
        };
        function getStaggerMs(container) {
            const speed = container.getAttribute('data-animation-speed') || 'medium';
            return SPEED_STAGGER_MAP[speed] || 40;
        }

        // 注入字符动画专用样式（位移 100px，动画时长 0.6s/0.5s）
        const styleId = 'dt-switch-char-styles';
        if (!document.getElementById(styleId)) {
            const charStyle = document.createElement('style');
            charStyle.id = styleId;
            charStyle.textContent = `
            .dt-char {
                display: inline-block;
                white-space: pre;
                will-change: transform, opacity;
            }
            .dt-char-disappear-left {
                animation: charDisappearLeft 0.6s cubic-bezier(0.4, 0, 0.2, 1) forwards !important;
            }
            .dt-char-disappear-right {
                animation: charDisappearRight 0.6s cubic-bezier(0.4, 0, 0.2, 1) forwards !important;
            }
            .dt-char-appear-left {
                animation: charAppearLeft 0.5s cubic-bezier(0.2, 0.9, 0.4, 1) forwards !important;
            }
            .dt-char-appear-right {
                animation: charAppearRight 0.5s cubic-bezier(0.2, 0.9, 0.4, 1) forwards !important;
            }
            @keyframes charDisappearLeft {
                0% { transform: translateX(0); opacity: 1; }
                100% { transform: translateX(-100px); opacity: 0; }
            }
            @keyframes charDisappearRight {
                0% { transform: translateX(0); opacity: 1; }
                100% { transform: translateX(100px); opacity: 0; }
            }
            @keyframes charAppearLeft {
                0% { transform: translateX(-100px); opacity: 0; }
                100% { transform: translateX(0); opacity: 1; }
            }
            @keyframes charAppearRight {
                0% { transform: translateX(100px); opacity: 0; }
                100% { transform: translateX(0); opacity: 1; }
            }
        `;
            document.head.appendChild(charStyle);
        }

        const containers = scope.querySelectorAll('.text-switch:not([data-switch-initialized])');

        containers.forEach(container => {
            container.setAttribute('data-switch-initialized', 'true');

            const originalEl = container.querySelector('.text-switch-original');
            const extraEl = container.querySelector('.text-switch-extra');
            if (!originalEl || !extraEl) return;

            const extraFragments = Array.from(extraEl.children).map(child => child.cloneNode(true));
            if (extraFragments.length === 0) return;

            // 拆分字符
            const originalContent = originalEl.cloneNode(true);
            explodeToSpans(originalContent);

            const explodedFragments = extraFragments.map(frag => {
                const clone = frag.cloneNode(true);
                explodeToSpans(clone);
                return clone;
            });

            // 构建视口
            const viewport = document.createElement('div');
            viewport.className = 'text-switch-viewport';
            viewport.style.position = 'relative';

            const currentDisplay = document.createElement('div');
            currentDisplay.className = 'text-switch-current';
            currentDisplay.appendChild(originalContent.cloneNode(true));
            viewport.appendChild(currentDisplay);

            const originalClasses = container.className;
            const originalId = container.id;
            container.innerHTML = '';
            if (originalId) container.id = originalId;
            container.className = originalClasses;
            container.appendChild(viewport);

            let intervalId = null;
            let isAnimating = false;
            let currentFragmentIndex = 0;
            let switchCount = 0;    // 已切换次数
            const maxSwitches = parseInt(container.getAttribute('data-max-switches')) || Infinity;

            // 将定时器 ID 存储到容器属性上，供 destroy 清理
            container._switchIntervalId = null;
            container._switchTimeoutId = null;

            // 获取配置
            function getDisappearClass() {
                return container.getAttribute('data-disappear-to-right') === 'true'
                    ? 'dt-char-disappear-right'
                    : 'dt-char-disappear-left';
            }
            function getAppearClass() {
                return container.getAttribute('data-appear-from-right') === 'true'
                    ? 'dt-char-appear-right'
                    : 'dt-char-appear-left';
            }
            function isReverseOrder() {
                return container.getAttribute('data-order-rtl') === 'true';
            }

            // 清除所有内联样式和动画残留
            function resetChars(element) {
                const chars = element.querySelectorAll('.dt-char');
                chars.forEach(ch => {
                    ch.style.transform = '';
                    ch.style.opacity = '';
                    ch.style.animation = '';
                    ch.classList.forEach(cls => {
                        if (cls.startsWith('dt-char-')) ch.classList.remove(cls);
                    });
                });
            }

            // 预置起始样式（仅用于出现动画）
            function setInitialCharStyles(element, appearClass) {
                const chars = element.querySelectorAll('.dt-char');
                let transformValue = appearClass === 'dt-char-appear-left' ? 'translateX(-100px)' : 'translateX(100px)';
                chars.forEach(ch => {
                    ch.style.transform = transformValue;
                    ch.style.opacity = '0';
                });
            }

            // 核心动画：依次为每个字符添加动画类（速度由容器属性控制）
            function animateChars(element, className, reverse = false) {
                return new Promise((resolve) => {
                    let chars = Array.from(element.querySelectorAll('.dt-char'));
                    if (chars.length === 0) {
                        resolve();
                        return;
                    }
                    if (reverse) chars.reverse();

                    let completed = 0;
                    const total = chars.length;
                    const staggerMs = getStaggerMs(container);  // 根据速度档位获取间隔

                    chars.forEach((ch, idx) => {
                        setTimeout(() => {
                            // 重置样式并强制重绘
                            ch.style.animation = 'none';
                            void ch.offsetHeight;
                            ch.style.animation = '';
                            // 移除旧动画类，添加新类
                            ch.classList.forEach(cls => {
                                if (cls.startsWith('dt-char-')) ch.classList.remove(cls);
                            });
                            ch.classList.add(className);

                            const onEnd = () => {
                                completed++;
                                if (completed === total) resolve();
                            };
                            ch.addEventListener('animationend', onEnd, { once: true });
                        }, idx * staggerMs);
                    });

                    // 安全后备
                    const maxWait = total * staggerMs + 1000;
                    setTimeout(() => {
                        if (completed !== total) resolve();
                    }, maxWait);
                });
            }

            // 切换片段：旧元素消失 → 新元素出现
            async function switchToFragment(fragment, appearClass, reverse) {
                if (isAnimating) return;
                isAnimating = true;

                const oldDivs = Array.from(viewport.querySelectorAll('.text-switch-current'));
                const disappearClass = getDisappearClass();

                if (oldDivs.length === 0) {
                    // 无旧内容，直接出现
                    const newDiv = document.createElement('div');
                    newDiv.className = 'text-switch-current';
                    newDiv.appendChild(fragment.cloneNode(true));
                    viewport.appendChild(newDiv);
                    setInitialCharStyles(newDiv, appearClass);
                    await animateChars(newDiv, appearClass, reverse);
                    isAnimating = false;
                    return;
                }

                // 并行播放所有旧元素的消失动画
                const disappearPromises = oldDivs.map(old => {
                    resetChars(old);
                    void old.offsetHeight;
                    return animateChars(old, disappearClass, reverse);
                });
                await Promise.all(disappearPromises);

                // 移除旧元素
                oldDivs.forEach(old => old.remove());

                // 添加新元素并播放出现动画
                const newDiv = document.createElement('div');
                newDiv.className = 'text-switch-current';
                newDiv.appendChild(fragment.cloneNode(true));
                viewport.appendChild(newDiv);
                setInitialCharStyles(newDiv, appearClass);
                await animateChars(newDiv, appearClass, reverse);
                isAnimating = false;
            }

            function startExtraCarousel() {
                if (intervalId) clearInterval(intervalId);

                async function nextFragment() {
                    if (isAnimating) return;
                    // 检查是否已达到最大切换次数
                    if (switchCount >= maxSwitches) {
                        if (intervalId) {
                            clearInterval(intervalId);
                            intervalId = null;
                            container._switchIntervalId = null;
                        }
                        return;
                    }

                    let fragment;
                    const isRandomMode = container.classList.contains('random-mode');
                    if (isRandomMode) {
                        fragment = explodedFragments[Math.floor(Math.random() * explodedFragments.length)];
                    } else {
                        fragment = explodedFragments[currentFragmentIndex];
                        currentFragmentIndex = (currentFragmentIndex + 1) % explodedFragments.length;
                    }
                    const appearClass = getAppearClass();
                    const reverse = isReverseOrder();
                    await switchToFragment(fragment, appearClass, reverse);
                    switchCount++;  // 切换成功，计数+1
                }

                // 立即显示第一个额外片段
                nextFragment();
                const intervalMs = parseInt(container.getAttribute('data-interval')) || 2500;
                intervalId = setInterval(nextFragment, intervalMs);
                container._switchIntervalId = intervalId;
            }

            async function startDisappear() {
                const currentView = viewport.querySelector('.text-switch-current');
                if (!currentView) return;
                resetChars(currentView);
                void currentView.offsetHeight;
                const disappearClass = getDisappearClass();
                const reverse = isReverseOrder();
                await animateChars(currentView, disappearClass, reverse);
                currentView.remove();
                startExtraCarousel();
            }

            const delay = parseInt(container.getAttribute('data-delay')) || 1000;
            const timeoutId = setTimeout(startDisappear, delay);
            container._switchTimeoutId = timeoutId;
        });
    }

    /**
     * 处理单个容器内的所有动态文本效果
     * @param {Element} container - 目标容器元素（必须具有 .dynamic-text-engine 类）
     */
    function processContainer(container) {
        // 单色文本
        container.querySelectorAll('.mono-color').forEach(el => {
            if (!el.style.color) applyMonoColor(el);
        });
        // 多色片段
        initColorSegments(container);
        // 渐变动画
        initChangingColors(container);
        // 整体抖动
        initGlobalShake(container);
        // 独立字符抖动
        initIndividualShake(container);
        // 乱码混淆
        applyObfuscation(container);
        // 文本方向切换与片段轮播
        initTextSwitch(container);
    }

    /**
     * 销毁指定容器内的所有动态效果，清理定时器和动态样式
     * @param {Element} container - 目标容器元素
     */
    function destroyContainer(container) {
        // 1. 清理 .text-switch 的定时器
        const switches = container.querySelectorAll('.text-switch');
        switches.forEach(sw => {
            if (sw._switchIntervalId) {
                clearInterval(sw._switchIntervalId);
                sw._switchIntervalId = null;
            }
            if (sw._switchTimeoutId) {
                clearTimeout(sw._switchTimeoutId);
                sw._switchTimeoutId = null;
            }
        });

        // 2. 清理动态渐变色 keyframes 对应的 <style>
        const changers = container.querySelectorAll('.changing-color');
        changers.forEach(el => {
            if (el._keyframeStyle) {
                el._keyframeStyle.remove();
                delete el._keyframeStyle;
            }
            // 可选：清除动画样式和标记，以便重新初始化
            el.style.animation = '';
            delete el.dataset.animationApplied;
        });

        // 3. 可选：清除其他效果的数据标记（方便重新初始化）
        const monos = container.querySelectorAll('.mono-color');
        monos.forEach(el => {
            // 不清除颜色样式，只清除标记？实际上样式是内联的，可以不清
        });
        const segments = container.querySelectorAll('.color-segment');
        segments.forEach(el => {
            // 不清除内联颜色
        });
        const globalShakers = container.querySelectorAll('.shake-global');
        globalShakers.forEach(el => {
            delete el.dataset.shakeProcessed;
        });
        const individualShakers = container.querySelectorAll('.shake-individual');
        individualShakers.forEach(el => {
            delete el.dataset.individualProcessed;
        });
        const obfuscated = container.querySelectorAll('.obfuscated-text');
        obfuscated.forEach(el => {
            // 保留原始文本，不清除标记，因为数据标记不影响内存
        });
        const switchesAgain = container.querySelectorAll('.text-switch');
        switchesAgain.forEach(el => {
            delete el.dataset.switchInitialized;
        });
    }

    /**
     * 主入口：确保关键帧存在，然后遍历所有 .dynamic-text-engine 容器进行初始化
     */
    function initAllEffects() {
        ensureKeyframes();  // 注入全局抖动动画关键帧

        const containers = document.querySelectorAll('.dynamic-text-engine');
        if (containers.length === 0) {
            // 没有容器时静默返回
            return;
        }
        containers.forEach(container => processContainer(container));
    }

    // 暴露接口
    window.DynamicTextEngine = {
        refresh: initAllEffects,
        destroy: destroyContainer
    };

    // 监听 DOM 加载完成
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initAllEffects);
    } else {
        initAllEffects();
    }
})();
