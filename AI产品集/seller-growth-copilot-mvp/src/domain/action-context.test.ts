import { describe, expect, it } from "vitest";
import type { ProductId } from "@/domain/contracts";
import { trustedContextFor, validDraftFor } from "@/test/action-fixtures";

const productIds: ProductId[] = ["SKU-2841", "SKU-3610", "SKU-1976"];

describe("trusted product binding", () => {
  for (const productId of productIds) {
    it(`binds Synthetic Demo output only to ${productId}`, () => {
      const context = trustedContextFor(productId);
      const draft = validDraftFor(context);
      const allText = [draft.messageSubject, draft.messageBody, ...draft.rationale.map((item) => item.claim)].join("\n");

      expect(draft.validationResult.valid).toBe(true);
      expect(allText).toContain(context.product.name);
      expect(allText).toContain(context.product.productId);
      expect(draft.messageBody).toContain(`¥${context.product.displayPrice}`);
      expect(draft.messageBody).toContain(context.product.category);

      for (const other of context.recommendationSet.candidates.filter((item) => item.productId !== productId)) {
        expect(allText).not.toContain(other.productId);
        if (!context.product.name.includes(other.name)) expect(allText).not.toContain(other.name);
      }

      const allowedIds = new Set(context.allowedEvidenceIds);
      expect(draft.evidenceIds.length).toBeGreaterThanOrEqual(2);
      expect(draft.evidenceIds.every((id) => allowedIds.has(id))).toBe(true);
      for (const id of draft.evidenceIds) {
        const item = context.evidence.find((candidate) => candidate.id === id);
        expect(item).toBeDefined();
        expect(item?.productId === undefined || item.productId === productId).toBe(true);
      }
    });
  }

  it("does not invent direct customer evidence for alternate products", () => {
    for (const productId of ["SKU-3610", "SKU-1976"] as ProductId[]) {
      const context = trustedContextFor(productId);
      const draft = validDraftFor(context);
      expect(context.directCustomerEvidence).toEqual([]);
      expect(draft.messageBody).not.toContain("您此前关注过");
      expect(draft.rationale.some((item) => item.claim.includes("直接行为证据"))).toBe(false);
    }
  });
});
