/*
 * Copyright (c) 2026 CrimsonSeraph(ltyy.leoyu@gmail.com)
 * SPDX-License-Identifier: MIT
 */

(function () {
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
    function apply_mono_color(element) {
        let final_color = null;
        const color_attr = element.getAttribute('data-color');
        const type_attr = element.getAttribute('data-type');

        if (color_attr) {
            final_color = color_attr;
        } else if (type_attr && TYPE_COLOR_MAP[type_attr]) {
            final_color = TYPE_COLOR_MAP[type_attr];
        } else {
            final_color = DEFAULT_MONO_COLOR;
        }
        element.style.color = final_color;
    }

    /**
     * 为 .color-segment 元素设置颜色
     */
    function init_color_segments() {
        document.querySelectorAll('.color-segment').forEach(segment => {
            if (segment.style.color) return;
            let seg_color = segment.getAttribute('data-color');
            let seg_type = segment.getAttribute('data-type');
            if (seg_color) {
                segment.style.color = seg_color;
            } else if (seg_type && TYPE_COLOR_MAP[seg_type]) {
                segment.style.color = TYPE_COLOR_MAP[seg_type];
            } else {
                segment.style.color = DEFAULT_SEGMENT_COLOR;
            }
        });
    }

    /**
     * 动态生成渐变色动画（@keyframes）并应用到 .changing-color 元素
     */
    function init_changing_colors() {
        const changers = document.querySelectorAll('.changing-color');
        changers.forEach((el, idx) => {
            if (el.dataset.animationApplied === 'true') return;

            let colors_str = el.getAttribute('data-colors');
            let duration = el.getAttribute('data-duration') || '3s';
            let color_array = [];

            if (colors_str) {
                // 使用正则匹配所有颜色值: rgba(...)、rgb(...)、#xxxxxx、颜色名
                const colorRegex = /(?:rgba?\([^)]+\)|#[0-9a-fA-F]+|[a-z]+)/gi;
                const matches = colors_str.match(colorRegex);
                if (matches && matches.length) {
                    color_array = matches.map(c => normalizeColorToRgba(c.trim()));
                }
            }

            // 如果仍然没有有效的颜色数组，使用默认渐变
            if (!color_array.length) {
                color_array = [...DEFAULT_GRADIENT_COLORS];
            }
            if (color_array.length < 2) {
                color_array.push('rgba(59,130,246,1)', 'rgba(168,85,247,1)');
            }

            const anim_name = `changingColorAnim_${idx}_${Date.now()}_${Math.floor(Math.random() * 10000)}`;
            let keyframes = `@keyframes ${anim_name} { `;
            const step = 100 / (color_array.length - 1);
            color_array.forEach((color, i) => {
                const percent = i * step;
                // 确保颜色值内部无多余空格（CSS 严格模式）
                const cleanColor = color.replace(/\s/g, '');
                keyframes += `${percent}% { color: ${cleanColor}; } `;
            });
            keyframes += `100% { color: ${color_array[0].replace(/\s/g, '')}; } }`;

            const style_sheet = document.createElement('style');
            style_sheet.textContent = keyframes;
            document.head.appendChild(style_sheet);

            el.style.animation = `${anim_name} ${duration} infinite ease-in-out`;
            el.dataset.animationApplied = 'true';
        });
    }


    /**
     * 初始化整体抖动（.shake-global）
     * 依赖全局关键帧 globalShake
     */
    function init_global_shake() {
        const global_shakers = document.querySelectorAll('.shake-global');
        global_shakers.forEach(el => {
            if (el.dataset.shakeProcessed === 'true') return;
            let speed_attr = el.getAttribute('data-speed');
            let duration = SPEED_MAP[speed_attr] || DEFAULT_SPEED_VALUE;
            el.style.animation = `globalShake ${duration}s infinite ease-in-out`;
            el.dataset.shakeProcessed = 'true';
        });
    }

    /**
     * 初始化独立字符抖动（.shake-individual）
     * 依赖关键帧 individualShake
     */
    function init_individual_shake() {
        const individual_shakers = document.querySelectorAll('.shake-individual');
        individual_shakers.forEach(el => {
            if (el.dataset.individualProcessed === 'true') return;
            const speed_attr = el.getAttribute('data-speed');
            let base_duration = SPEED_MAP[speed_attr] || DEFAULT_SPEED_VALUE;

            const text_content = el.textContent;
            if (!text_content) return;
            const chars = text_content.split('');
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
                const random_delay = (Math.random() * INDIVIDUAL_DELAY_RANGE).toFixed(2) + 's';
                const final_duration = base_duration * (INDIVIDUAL_DURATION_FACTOR_MIN + Math.random() * 0.5);
                span.style.animation = `individualShake ${final_duration}s infinite ease-in-out`;
                span.style.animationDelay = random_delay;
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
    function get_random_char_from_pool(pool) {
        if (!pool || pool.length === 0) return "�";
        return pool[Math.floor(Math.random() * pool.length)];
    }

    function obfuscate_text(original, charset) {
        const pool = (charset && charset.length > 0) ? charset : DEFAULT_CHAR_POOL;
        let result = '';
        for (let i = 0; i < original.length; i++) {
            const char = original[i];
            if (char === ' ' || char === '\n' || char === '\t') {
                result += char;
            } else {
                result += get_random_char_from_pool(pool);
            }
        }
        return result;
    }

    function apply_obfuscation() {
        const obfuscated_elements = document.querySelectorAll('.obfuscated-text[data-obfuscate="true"]');
        obfuscated_elements.forEach(el => {
            let is_deobfuscated = false;
            let parent = el.parentElement;
            while (parent) {
                if (parent.hasAttribute && parent.getAttribute('data-deobfuscate') === 'true') {
                    is_deobfuscated = true;
                    break;
                }
                parent = parent.parentElement;
            }

            let original_text = el.getAttribute('data-original-text');
            if (!original_text) {
                original_text = el.textContent;
                el.setAttribute('data-original-text', original_text);
            }

            if (is_deobfuscated) {
                if (el.textContent !== original_text) {
                    el.textContent = original_text;
                }
                el.classList.add('deobfuscated-clean');
                return;
            }

            let charset = el.getAttribute('data-charset') || DEFAULT_CHAR_POOL;
            const obfuscated_content = obfuscate_text(original_text, charset);
            if (el.textContent !== obfuscated_content) {
                el.textContent = obfuscated_content;
            }
            el.classList.remove('deobfuscated-clean');
        });
    }

    // 文本方向切换与片段轮播
    function init_text_switch() {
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

        const containers = document.querySelectorAll('.text-switch:not([data-switch-initialized])');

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
            setTimeout(startDisappear, delay);
        });
    }

    /**
     * 主入口：确保关键帧存在，然后初始化所有效果
     */
    function init_all_effects() {
        ensureKeyframes();  // 注入抖动动画关键帧

        // 单色文本
        document.querySelectorAll('.mono-color').forEach(el => {
            if (!el.style.color) apply_mono_color(el);
        });
        // 多色片段
        init_color_segments();
        // 渐变动画
        init_changing_colors();
        // 整体抖动
        init_global_shake();
        // 独立字符抖动
        init_individual_shake();
        // 乱码混淆
        apply_obfuscation();
        // 文本方向切换与片段轮播
        init_text_switch();
    }

    // 监听 DOM 加载完成
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init_all_effects);
    } else {
        init_all_effects();
    }
})();
