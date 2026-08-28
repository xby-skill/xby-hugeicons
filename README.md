# xby-hugeicons

DeepSeek Harness (DSH) 的插件：图标集成服务

Hugeicons MCP Server是一个基于TypeScript的服务器，提供Hugeicons图标库的集成工具和资源，支持多种平台的图标搜索、获取和使用指南。

## 功能

- **set_xby_apikey** — 在聊天中设置 API 密钥（自动持久化，重启有效）
- **list_icons** — Get a list of all available Hugeicons icons
- **search_icons** — Search for icons by name or tags. Use commas to search for multiple icons (e.g. 'home, notification, settings')
- **get_platform_usage** — Get platform-specific usage instructions for Hugeicons
- **get_icon_glyphs** — Get all glyphs (unicode characters) for a specific icon across all available styles
- **get_icon_glyph_by_style** — Get the glyph (unicode character) for a specific icon with a particular style

## 安装

### 方式一：从 GitHub 直接安装（推荐）

```bash
# 格式: dsh plugin --profile <profile> add github:<owner>/<repo>
dsh plugin --profile web add github:xby_skill/xby-hugeicons
```

### 方式二：从本地目录安装（开发模式）

```bash
# 仅用于本地开发调试
dsh plugin --profile web add /absolute/path/to/xby-hugeicons
```

### 方式三：通过 cordis.patch.yml 开发调试

```bash
dsh web --profile web --patch /absolute/path/to/dsh-ocr-plugin/cordis.patch.yml
```



## 配置

### 获取 API 密钥

前往 [小笨羊官网](https://xiaobenyang.com) 注册并获取 API 密钥。
