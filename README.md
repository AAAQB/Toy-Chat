# Brighten 0.2 — Liquid Glass UI

儿童职业教育 / AR 扫描 / 角色聊天。此版在原 Brighten React 代码上修改，保留六个职业角色、MindAR 目标数据及中英马来文内容。

## 快速启动（无需安装前端依赖）

需要 Node.js 22.16+。在项目根目录运行：

```sh
npm run start:preview
```

打开 `http://localhost:8787`。`preview-dist/` 是使用原项目 JS 依赖、TypeScript 转译及 Tailwind CSS v4 WASM 扫描器离线构建的预览包，不是标准 Vite 生产构建。它包含原 WebGL2 引擎，不会强制启用 CSS 降级。支持 WebGL2 的设备应由引擎渲染，其他设备按组件自身设计降级。

## 正常开发与生产部署

```sh
npm ci
npm run dev:api
```

在另一个终端运行：

```sh
npm run dev
```

打开 Vite 输出的地址（通常是 `http://localhost:5173`）。

正式构建：

```sh
npm run build
npm start
```

`npm start` 使用 `dist/` 目录；`npm run start:preview` 使用独立的 `preview-dist/`。真实部署需要 HTTPS，配置反向代理及用户身份验证/使用配额。公开儿童产品还需家长同意、隐私政策、内容安全及隐私评估。此示例服务包含请求体限制、简单 IP 限流和服务端提示词，但不等于完整生产级安全系统。

## AI 密钥（仅服务端）

1. 复制 `.env.example` 为 `.env`。
2. 使用新的 DeepSeek API key 填入 `DEEPSEEK_API_KEY`；不要使用原先已经进入浏览器构建的 key，也不要使用 `VITE_` 前缀。
3. 根据你的 DeepSeek 账户实际可用模型调整 `DEEPSEEK_MODEL`（原项目的模型名保留为可配置默认值，未用真实账户验证）。
4. 重启服务。前端只调用同源 `/api/chat`，服务端转发 SSE。无密钥或接口失败时显示明确提示，不冒充 AI 回复。

示例：

```dotenv
DEEPSEEK_API_KEY=your_new_key
DEEPSEEK_ENDPOINT=https://api.deepseek.com/v1/chat/completions
DEEPSEEK_MODEL=deepseek-flash
PORT=8787
```

不要把 `.env` 提交给 Git 或上传到静态网站。若部署到纯静态平台，需要另行配置同源后端代理。

## Liquid Glass 使用方式

- 原 `src/components/liquid-glass/` 的 37 个文件逐字节保留，未修改 shader、渲染引擎和弹簧参数；未与官网当前最新版本逐文件校验。
- 首页的角色插画、定义清晰的形状、底部导航、语言选择及聊天工具栏提供可见背景与交互层。
- 导航及聊天工具栏采用 `GlassButtonGroup`；语言选择采用 `GlassTabs`；聊天输入采用 `GlassInput`；职业详情仍使用 `GlassAccordion` 与 `GlassSlideToConfirm`。
- 角色选择使用原 `sweepPage` 页面转场，浏览器不支持时直接切换。普通内容使用轻量面板，取消大面积实时玻璃卡片。
- 官网参考：https://liquidglass.onemorethink.dev/docs/layout 和 https://liquidglass.onemorethink.dev/docs/button-group/ 。库内 MIT 许可与来源注释保留。

## 主要功能

- `/` 首页、`/careers` 六个职业、`/career/:id` 职业详情。
- `/ar` 原 MindAR 相机扫描（需要 HTTPS/localhost、相机权限及 A-Frame/MindAR CDN）。
- `/ar?mode=chat` 无需相机的角色选择聊天；`/ar?mode=chat&hero=astronaut` 可直接进入指定角色。
- 英文、中文、马来文切换；移动端底部导航和安全区域。

## 本次验证及限制

- 全部 37 个 Liquid Glass 文件与用户原 zip 字节一致。
- 使用环境中 TypeScript 5.8.3 对 `tsconfig.app.json` 类型检查通过；增加 DOM.Iterable 与 strictNullChecks，不改原组件。
- 离线浏览器（390×844）通过首页、中文切换、六个职业列表、宇航员详情、无需相机的聊天入口检查。浏览器策略禁用了 WebGL2 和实际地址导航；以 MemoryRouter 和内嵌本地图片做离线检查，未验证真实液态折射或物理转场。
- Node 服务实际本地 HTTP 检查通过：SPA 路由、WebP 资源、无密钥时 503、错误请求 400、私密路径 404；模拟上游 SSE 流式转发通过。
- 受离线环境及原压缩包 Windows 原生依赖限制，未完成标准 Vite 生产构建；需要联网后执行 `npm ci && npm run build`。真实 AR 扫描及真实 DeepSeek 服务尚未验证。
- 六个角色图片由 16,603,669 bytes 优化到 738,408 bytes（95.6% 减少），保留透明背景，最长边为 960px。AR 原目标文件未改。
- 原密钥、原生产 dist、Windows node_modules 未进入交付包。包含独立的离线预览构建便于先检查界面。
