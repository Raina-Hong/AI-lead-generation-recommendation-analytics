# Seller Growth Copilot — MVP 批次 1

基于 Next.js App Router、TypeScript 与 Tailwind CSS 的产品基础架构。本批次只覆盖统一壳层、设计规范、7 类业务路由、Mock 数据契约和共用页面状态。

## 本地运行

```bash
pnpm dev
```

打开 [http://localhost:3000/leads](http://localhost:3000/leads)。

## 验证

```bash
pnpm typecheck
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

## 当前边界

- 不连接 GPT API 或真实后端；
- 不发送客户消息，不创建优惠，不执行外部业务动作；
- 不实现完整 12 个 UI 状态；
- Mock 数据仅用于检查契约、布局和路由；
- 原始 PRD、Screen Map、Stitch ZIP、HTML、截图与 PDF 均保留在父目录，应用不会读取或修改它们。

设计规范见 [`DESIGN_SYSTEM.md`](./DESIGN_SYSTEM.md)。
