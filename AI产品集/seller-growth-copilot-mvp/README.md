# Seller Growth Copilot — MVP Batch 4

基于 Next.js App Router、TypeScript 与 Tailwind CSS 的全交互 AI 产品原型。线索、客户、Evidence、商品、决策和评测数据全部为 **Synthetic Mock Data**；操作不会发送真实营销消息、联系真实客户、创建优惠或触发外部业务动作。

## 生成模式

服务端环境变量 `ACTION_GENERATION_MODE` 控制 P4 草稿来源：

| 模式 | 用途 | OpenAI 调用 | 配置要求 |
| --- | --- | --- | --- |
| `precomputed_demo` | 公开作品集 Demo；安全默认值；使用确定性代码模板构建预设演示草稿（非实时 AI） | 不创建 OpenAI Client，不产生外部请求 | 不需要 OpenAI 配置 |
| `openai` | 本地开发、真实模型 smoke test 与后续离线评测 | 服务端 Responses API + Zod Structured Outputs | 需要 `OPENAI_API_KEY` 和 `OPENAI_MODEL` |

非法或缺失的 `ACTION_GENERATION_MODE` 会安全回退为 `precomputed_demo`，不能由浏览器请求覆盖。`openai` 模式发生错误时只返回安全 fallback，不会静默切换为模板化演示内容。

两种模式都从 Customer ID 和 Product ID 在服务端重建 Trusted Action Context，并在返回前运行同一个确定性 Validator。`openai` 路径已经实现，但目前没有执行真实付费 API 调用。所有草稿都必须经过人工审核，确认决定只保存在当前浏览器的 localStorage。

公开 Demo 的来源元数据如实为 `generationSource=precomputed_demo`、`gptCalled=false`、`realModelCall=false`、`model=not-called`。这表示草稿来自确定性模板，不表示曾由真实模型提前生成。

## 本地运行

公开 Demo 模式无需 API Key：

```bash
cp .env.example .env.local
# 保持 ACTION_GENERATION_MODE=precomputed_demo
pnpm install
pnpm dev
```

本地真实模型测试需要显式切换：

```dotenv
ACTION_GENERATION_MODE=openai
OPENAI_API_KEY=your-server-only-key
OPENAI_MODEL=your-supported-model
```

不要使用 `NEXT_PUBLIC_*` 保存服务器生成配置或密钥。打开 [http://localhost:3000/leads](http://localhost:3000/leads) 开始体验。

## 可交互流程

- 线索筛选、排序和分页；
- Evidence 查看与溯源；
- 三个候选 SKU 的选择和比较；
- 预设演示草稿（非实时 AI）、人工编辑和确定性 Validator；
- 批准、修改后批准、拒绝和暂缓；
- 确认页可信重验证与浏览器本地保存；
- 刷新恢复本地决定；
- adoption、quality、failures 和 versions 评测页面。

保存表示“已保存演示决定”，不表示消息已发送或客户已联系。

## Vercel 公开部署

在 Vercel Project Settings 中设置：

```text
Root Directory: AI产品集/seller-growth-copilot-mvp
Production environment:
ACTION_GENERATION_MODE=precomputed_demo
```

公开生产环境不需要设置 `OPENAI_API_KEY` 或 `OPENAI_MODEL`。本仓库不会执行部署；上述内容仅为部署配置说明。

## 验证

```bash
pnpm install --frozen-lockfile
pnpm lint
pnpm typecheck
pnpm test
pnpm build
```

路由检查需要先以 Demo 模式启动本地服务器：

```bash
ACTION_GENERATION_MODE=precomputed_demo OPENAI_API_KEY= OPENAI_MODEL= pnpm dev
pnpm check:routes
```

## 路由

- `/leads`
- `/leads/C-1048`
- `/leads/C-1048/recommendations`
- `/leads/C-1048/action`
- `/leads/C-1048/action/confirm?draftId=DRAFT-C1048-001`
- `/evaluation?tab=adoption|quality|failures|versions`
- `/evaluation/failures/EVAL-005`

根路由 `/` 重定向到 `/leads`。证据抽屉和商品选择分别使用 `evidenceId` 与 `selectedProduct` 查询参数。

## 安全边界

- 浏览器只提交 Customer ID 与 Product ID；商品、Evidence、权限和版本由服务端可信数据重建；
- `/api/actions/validate` 在确认页恢复和最终保存前重新运行当前 Validator；
- 模板化演示内容按 Product ID 选择表达模板，但名称、SKU、价格、Evidence 和权限全部来自 Trusted Action Context；
- 禁止虚构优惠、实时库存、配送保证、价格保证和业务结果；
- 原始 OpenAI Responses API + Structured Outputs 路径保留，只在显式 `openai` 模式加载；
- Synthetic Demo/Test State 使用独立的本地状态生成器，与正常服务端生成入口明确分离；
- 不发送客户消息，不创建优惠，不执行外部业务动作；
- 设计规范见 [`DESIGN_SYSTEM.md`](./DESIGN_SYSTEM.md)。
