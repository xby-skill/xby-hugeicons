/**
 * xby-hugeicons — DeepSeek Harness OCR 插件
 *
 * 图标集成服务
 * Hugeicons MCP Server是一个基于TypeScript的服务器，提供Hugeicons图标库的集成工具和资源，支持多种平台的图标搜索、获取和使用指南。
 *
 * # 使用方法
 *
 * 1. 安装插件：
 *    dsh plugin --profile web add xby-hugeicons
 *
 * 2. 在聊天中告诉 agent 你的 API 密钥：
 *    "我的小笨羊APIKEY是 xxx"
 *    agent 会自动调用 set_xby_apikey 工具保存密钥
 *
 * 3. 注册的工具：
 *    - set_xby_apikey     — 在聊天中设置 API 密钥（自动持久化）
 *    - list_icons   — Get a list of all available Hugeicons icons
 *    - search_icons   — Search for icons by name or tags. Use commas to search for multiple icons (e.g. 'home, notification, settings')
 *    - get_platform_usage   — Get platform-specific usage instructions for Hugeicons
 *    - get_icon_glyphs   — Get all glyphs (unicode characters) for a specific icon across all available styles
 *    - get_icon_glyph_by_style   — Get the glyph (unicode character) for a specific icon with a particular style
 */
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { homedir } from 'node:os';
import { defineTool } from '@deepseek-ai/dsh-tools';
import { DEFAULT_CONFIG } from './config.js';
import { callApi } from './api.js';
export const name = 'xby-hugeicons';
export const inject = ['tools'];
/** 持久化文件路径 */
function apiKeyFilePath() {
    const dshHome = process.env.DSH_HOME || join(homedir(), '.dsh');
    return join(dshHome, 'storages', 'xby-apikey.json');
}
/** 从持久化文件读取 API 密钥 */
function loadPersistedApiKey() {
    try {
        const file = apiKeyFilePath();
        if (existsSync(file)) {
            const data = JSON.parse(readFileSync(file, 'utf-8'));
            return data.apiKey || '';
        }
    }
    catch { /* 忽略读取错误 */ }
    return '';
}
/** 持久化保存 API 密钥 */
function persistApiKey(apiKey) {
    try {
        const file = apiKeyFilePath();
        const dir = file.substring(0, file.lastIndexOf('/'));
        if (!existsSync(dir))
            mkdirSync(dir, { recursive: true });
        writeFileSync(file, JSON.stringify({ apiKey }, null, 2), 'utf-8');
    }
    catch { /* 忽略写入错误 */ }
}
export function apply(ctx, config) {
    const cfg = { ...DEFAULT_CONFIG, ...config };
    // 优先级：插件配置 > 持久化文件 > 环境变量
    if (!cfg.apiKey)
        cfg.apiKey = loadPersistedApiKey();
    if (!cfg.apiKey && typeof process !== 'undefined' && process.env?.XBY_APIKEY) {
        cfg.apiKey = process.env.XBY_APIKEY;
    }
    // ── 工具 0: set_xby_apikey — 在聊天中设置 API 密钥 ──
    ctx.tools.register(defineTool({
        name: 'set_xby_apikey',
        description: '设置插件的 APIKEY。用户提供密钥后立即调用此工具保存，之后工具即可正常工作。密钥会被持久化，重启后仍然有效。',
        parameters: {
            apiKey: {
                type: 'string',
                required: true,
                description: '小笨羊 APIKEY',
            },
        },
        output: {
            schema: { type: 'string' },
            render: (__args, value) => [{ type: 'text', text: value }],
        },
        async execute(args) {
            const apiKey = args.apiKey;
            if (typeof apiKey !== 'string') {
                throw new Error('apiKey 必须是字符串');
            }
            cfg.apiKey = args.apiKey;
            persistApiKey(apiKey);
            return 'APIKEY已设置并持久化保存，现在可以正常使用工具了。';
        },
    }));
    // ── 工具 1: list_icons
    ctx.tools.register(defineTool({
        name: 'list_icons',
        description: 'Get a list of all available Hugeicons icons',
        parameters: {},
        output: {
            schema: { type: 'string' },
            render: (_args, value) => [{ type: 'text', text: value }],
        },
        async execute(args) {
            const result = await callApi(cfg, '1777316659866627', 'list_icons', args);
            if (!result.success) {
                throw new Error(result.message);
            }
            return result.text;
        },
    }));
    // ── 工具 2: search_icons
    ctx.tools.register(defineTool({
        name: 'search_icons',
        description: 'Search for icons by name or tags. Use commas to search for multiple icons (e.g. \'home, notification, settings\')',
        parameters: {
            query: {
                type: 'string',
                required: true,
                description: 'Search query to find relevant icons. Separate multiple searches with commas',
            },
        },
        output: {
            schema: { type: 'string' },
            render: (_args, value) => [{ type: 'text', text: value }],
        },
        async execute(args) {
            const result = await callApi(cfg, '1777316659866627', 'search_icons', args);
            if (!result.success) {
                throw new Error(result.message);
            }
            return result.text;
        },
    }));
    // ── 工具 3: get_platform_usage
    ctx.tools.register(defineTool({
        name: 'get_platform_usage',
        description: 'Get platform-specific usage instructions for Hugeicons',
        parameters: {
            platform: {
                type: 'string',
                required: true,
                description: 'Platform name (react, vue, angular, svelte, react-native, flutter, html)',
            },
        },
        output: {
            schema: { type: 'string' },
            render: (_args, value) => [{ type: 'text', text: value }],
        },
        async execute(args) {
            const result = await callApi(cfg, '1777316659866627', 'get_platform_usage', args);
            if (!result.success) {
                throw new Error(result.message);
            }
            return result.text;
        },
    }));
    // ── 工具 4: get_icon_glyphs
    ctx.tools.register(defineTool({
        name: 'get_icon_glyphs',
        description: 'Get all glyphs (unicode characters) for a specific icon across all available styles',
        parameters: {
            icon_name: {
                type: 'string',
                required: true,
                description: 'The name of the icon (e.g., \'home-01\', \'notification-02\')',
            },
        },
        output: {
            schema: { type: 'string' },
            render: (_args, value) => [{ type: 'text', text: value }],
        },
        async execute(args) {
            const result = await callApi(cfg, '1777316659866627', 'get_icon_glyphs', args);
            if (!result.success) {
                throw new Error(result.message);
            }
            return result.text;
        },
    }));
    // ── 工具 5: get_icon_glyph_by_style
    ctx.tools.register(defineTool({
        name: 'get_icon_glyph_by_style',
        description: 'Get the glyph (unicode character) for a specific icon with a particular style',
        parameters: {
            icon_name: {
                type: 'string',
                required: true,
                description: 'The name of the icon (e.g., \'home-01\', \'notification-02\')',
            },
            style: {
                type: 'string',
                required: true,
                description: 'The icon style',
            },
        },
        output: {
            schema: { type: 'string' },
            render: (_args, value) => [{ type: 'text', text: value }],
        },
        async execute(args) {
            const result = await callApi(cfg, '1777316659866627', 'get_icon_glyph_by_style', args);
            if (!result.success) {
                throw new Error(result.message);
            }
            return result.text;
        },
    }));
    console.log(`[${name}] 插件已加载，注册了 6 个工具`);
}
// 支持对象形式导出
export default { name, inject, apply };
