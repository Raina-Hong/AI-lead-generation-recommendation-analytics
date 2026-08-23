import { generateActionRequestSchema } from "@/domain/action-request-schema";
import type { CustomerId, ProductId } from "@/domain/contracts";
import { generateActionWithOpenAI } from "@/server/action-generation";

export async function POST(request: Request) {
  try {
    const parsed = generateActionRequestSchema.safeParse(await request.json());
    if (!parsed.success) {
      return Response.json({ error: { code: "invalid_request", message: "customerId 或 selectedProductId 无效。" } }, { status: 400 });
    }
    const result = await generateActionWithOpenAI(
      parsed.data.customerId as CustomerId,
      parsed.data.selectedProductId as ProductId,
    );
    return Response.json({ draft: result.draft, error: result.errorCode ? { code: result.errorCode, message: "真实 AI 生成未安全完成，请检查配置或重试。" } : null }, { status: result.httpStatus });
  } catch {
    return Response.json({ error: { code: "trusted_context_error", message: "无法为该客户与商品构建可信上下文。" } }, { status: 404 });
  }
}
