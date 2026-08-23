import { validateActionRequestSchema } from "@/domain/action-request-schema";
import type { CustomerId, ProductId } from "@/domain/contracts";
import { revalidateSubmittedDraft } from "@/server/action-validation";

export async function POST(request: Request) {
  try {
    const parsed = validateActionRequestSchema.safeParse(await request.json());
    if (!parsed.success) {
      return Response.json({ error: { code: "invalid_draft", message: "待确认草稿格式无效，不能继续批准。" } }, { status: 400 });
    }
    const validationResult = revalidateSubmittedDraft(
      parsed.data.customerId as CustomerId,
      parsed.data.selectedProductId as ProductId,
      parsed.data.draft,
    );
    return Response.json({ validationResult }, { status: validationResult.valid ? 200 : 422 });
  } catch {
    return Response.json({ error: { code: "trusted_validation_error", message: "无法使用当前可信上下文重新验证草稿。" } }, { status: 404 });
  }
}
