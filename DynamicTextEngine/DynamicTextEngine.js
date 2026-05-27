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

        const keyframesCSS = `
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
        `;
        styleElement = document.createElement('style');
        styleElement.id = 'dt-engine-keyframes';
        styleElement.textContent = keyframesCSS;
        document.head.appendChild(styleElement);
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
                color_array = colors_str.split(',').map(c => c.trim());
            } else {
                color_array = [...DEFAULT_GRADIENT_COLORS];
            }
            if (color_array.length < 2) color_array.push('#3b82f6', '#a855f7');

            const anim_name = `changingColorAnim_${idx}_${Date.now()}_${Math.floor(Math.random() * 10000)}`;
            let keyframes = `@keyframes ${anim_name} { `;
            const step = 100 / (color_array.length - 1);
            color_array.forEach((color, i) => {
                const percent = i * step;
                keyframes += `${percent}% { color: ${color}; } `;
            });
            keyframes += `100% { color: ${color_array[0]}; } }`;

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
    }

    // 监听 DOM 加载完成
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init_all_effects);
    } else {
        init_all_effects();
    }
})();
