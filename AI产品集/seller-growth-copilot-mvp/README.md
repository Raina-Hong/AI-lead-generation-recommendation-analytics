# Seller Growth Copilot — MVP Batch 4

基于 Next.js App Router、TypeScript 与 Tailwind CSS 的 Seller Growth Copilot。P4 主流程通过服务端 OpenAI Responses API + Structured Outputs 生成行动草稿，再运行独立 TypeScript Validator 并强制人工审核；显式 Demo/Test State 仍保留 Synthetic Mock。

## 本地运行

```bash
cp .env.example .env.local
# 在 .env.local 中填写服务端 OPENAI_API_KEY 和 OPENAI_MODEL
pnpm install
pnpm dev
```

打开 [http://localhost:3000/leads](http://localhost:3000/leads)。

## 验证

```bash
pnpm typecheck
pnpm lint
pnpm test
pnpm build
pnpm check:routes
```

`check:routes` 需要本地开发服务器正在 `localhost:3000` 运行。

## 路由

- `/leads`
- `/leads/C-1048`
- `/leads/C-1048/recommendations`
- `/leads/C-1048/action`
- `/leads/C-1048/action/confirm?draftId=DRAFT-C1048-001`
- `/evaluation?tab=adoption|quality|failures|versions`
- `/evaluation/failures/EVAL-005`

根路由 `/` 重定向到 `/leads`。证据抽屉和商品选择分别使用 `evidenceId` 与 `selectedProduct` 查询参数。

## OpenAI 配置与安全边界

- `OPENAI_API_KEY` 与 `OPENAI_MODEL` 只在服务端 Route Handler 中读取，禁止使用 `NEXT_PUBLIC_*`；
- 浏览器只向 `/api/actions/generate` 提交 Customer ID 与 Product ID，商品、Evidence、权限和版本由服务端可信数据重建；
- `/api/actions/validate` 在确认页恢复和最终保存前重新运行当前 Validator；
- 缺少配置、超时、拒绝、incomplete 或解析失败时进入安全 fallback，不会静默切换成 Synthetic；
- 不发送客户消息，不创建优惠，不执行外部业务动作；
- Synthetic Mock 只用于明确标记的 Demo/Test State；
- 原始 PRD、Screen Map、Stitch ZIP、HTML、截图与 PDF 均保留在父目录，应用不会读取或修改它们。

设计规范见 [`DESIGN_SYSTEM.md`](./DESIGN_SYSTEM.md)。
