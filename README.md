# 工厂收支台账系统 - Netlify + Supabase 后端版

这个目录已经把原来的单 HTML 台账系统改成了可部署项目：

- 前端：`public/index.html`
- 后端 API：`netlify/functions/state.ts`
- 健康检查：`netlify/functions/health.ts`
- Supabase 建表脚本：`supabase/migrations/202607050001_create_ledger_states.sql`

## 后端设计

当前版本保留原系统的 `state` 数据模型，把整份台账状态保存到 Supabase 的 `ledger_states.data` JSONB 字段里。这样改动小、部署快，也能继续保留原来的导入导出、本地备份、打印、报表功能。

前端仍会先保存到浏览器本地 `localStorage`，然后自动同步到 `/api/state`。如果云端暂时不可用，系统会进入“本地模式”，不影响录入。

## 1. 创建 Supabase 表

在 Supabase 控制台打开 SQL Editor，执行：

```sql
-- 文件位置：
-- supabase/migrations/202607050001_create_ledger_states.sql
```

执行后会创建 `public.ledger_states`。表启用了 RLS，但没有开放浏览器直连策略；写入由 Netlify Function 使用 `SUPABASE_SERVICE_ROLE_KEY` 完成。

## 2. 配置 Netlify 环境变量

在 Netlify 项目里设置：

```bash
SUPABASE_URL=https://你的项目.supabase.co
SUPABASE_SERVICE_ROLE_KEY=你的 Supabase service_role key
APP_ACCESS_CODE=给使用者输入的同步访问码
LEDGER_WORKSPACE_ID=factory-ledger
```

`APP_ACCESS_CODE` 建议一定设置。前端第一次同步时会弹窗要求输入访问码，并保存在本机浏览器里。

## 3. 本地运行

```bash
npm install
cp .env.example .env
# 填好 .env 后：
npm run dev
```

打开 Netlify Dev 给出的地址，访问 `/api/health` 应返回：

```json
{"ok":true,"workspace_id":"factory-ledger"}
```

## 4. 部署到 Netlify

把本目录作为项目根目录推到 Git 仓库，然后 Netlify 选择该仓库部署即可。

构建设置已经写在 `netlify.toml`：

```toml
[build]
  command = "npm run build"
  publish = "public"
```

## 5. 使用方式

首次打开：

1. 如果 Supabase 里还没有数据，系统会把当前本机数据保存到云端。
2. 如果 Supabase 已有数据，页面会询问是否用云端数据覆盖本机。
3. 顶栏会显示“已同步 / 保存中 / 本地模式 / 同步失败”。

手动按钮：

- `拉取`：用云端数据覆盖本机。
- `保存云端`：把本机当前数据保存到 Supabase。

## 后续可升级方向

现在是“整包 JSON 同步”版本，适合快速上线和替代本地备份。等数据量变大或多人同时编辑时，可以再升级成拆表结构，例如 `entries`、`companies`、`contacts`、`products`、`orders`、`payments` 等表，并加入登录账号、审计日志和冲突合并。
