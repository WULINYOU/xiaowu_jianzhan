# Cloudflare Pages 部署说明

本项目已增加与用户提供的 PowerShell + GitHub + Cloudflare Pages 流程相匹配的静态构建模式。

## Pages 构建设置

在 Cloudflare Pages 连接 GitHub 仓库后，建议使用以下设置：

| 设置项 | 推荐值 |
|---|---|
| 构建命令 | `npm run build:pages` |
| 输出目录 | `dist` |
| Node.js | 20 或更高版本 |
| 包管理器 | npm 或 pnpm |

如果使用 pnpm，建议在构建环境中执行 `pnpm install --frozen-lockfile`；如果使用 npm，执行 `npm install` 后运行 `npm run build:pages`。

## 本地验证

```powershell
npm install
npm run check
npm run build:pages
```

构建完成后，静态文件位于项目根目录的 `dist` 文件夹。项目的 `client/public/_redirects` 会自动复制到输出目录，用于处理单页应用刷新和深层链接。

## 域名与 GitHub

按照提供的流程创建 GitHub 仓库，将项目推送到 `main` 分支，然后在 Cloudflare Pages 中连接该仓库。自定义域名可以在 Pages 项目的 Domains 设置中绑定；DNS 记录以 Cloudflare 控制台显示的目标为准，不要凭记忆手动填写固定值。

## 安全配置

`client/public/_headers` 已加入以下部署层策略：禁止 MIME 嗅探、禁止被 iframe 嵌入、限制 Referrer、关闭不需要的浏览器权限，并设置内容安全策略。部署后应在浏览器开发者工具中确认 `_headers` 已被 Cloudflare Pages 应用。

## 重要：图片和下载资料

当前网站中的二维码图片和资料下载文件使用 `/manus-storage/...` 路径，这是 Manus 项目资源代理路径。若直接迁移到独立的 Cloudflare Pages 项目，这些路径不会自动变成 Cloudflare Pages 的静态文件。

因此有两种选择：

1. 继续使用 Manus 内置托管，使当前资源路径保持有效；
2. 部署到 Cloudflare Pages 前，将二维码图片、PDF 和 TXT 文件迁移到 Cloudflare R2、Pages 静态目录或其他可靠的公开存储，并把 `Home.tsx` 中的资源地址替换为对应的公开 HTTPS 地址。

不要把包含 QQ、二维码或资料文件的资源直接提交到公开 GitHub 仓库，除非你确认这些内容确实允许公开访问。
