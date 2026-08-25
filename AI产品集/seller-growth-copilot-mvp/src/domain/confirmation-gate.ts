import type { ActionDraft, CustomerId, DraftId, ProductId, SellerDecision } from "@/domain/contracts";

export function confirmationIdentityIsValid({
  draft,
  decision,
  customerId,
  productId,
  draftId,
}: {
  draft: ActionDraft | null;
  decision: SellerDecision | null;
  customerId: CustomerId;
  productId: ProductId;
  draftId: DraftId;
}) {
  if (!draft || !decision) return false;
  const approved = decision.decision === "approved" || decision.decision === "edited_and_approved";
  return approved
    && draft.draftId === draftId
    && draft.customerId === customerId
    && draft.selectedProductId === productId
    && decision.draftId === draftId
    && decision.customerId === customerId
    && decision.selectedProductId === productId;
}
