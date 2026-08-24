import { describe, expect, it } from "vitest";
import type { AllowedAction, ProductId } from "@/domain/contracts";
import { generatePrecomputedDemoAction } from "@/server/precomputed-demo-generation";
import { trustedContextFor } from "@/test/action-fixtures";

const productIds: ProductId[] = ["SKU-2841", "SKU-3610", "SKU-1976"];
const nonMarketingActions = new Set<AllowedAction>([
  "route_to_customer_support",
  "defer_and_monitor",
  "no_marketing_action",
]);

describe("precomputed demo generation", () => {
  it.each(productIds)("generates a validated, non-empty and isolated draft for %s", (productId) => {
    const context = trustedContextFor(productId);
    const result = generatePrecomputedDemoAction(context, () => new Date("2026-08-24T00:00:00.000Z"));
    const visibleAndRationale = [
      result.draft.messageSubject,
      result.draft.messageBody,
      ...result.draft.rationale.map((item) => item.claim),
    ].join("\n");

    expect(result.httpStatus).toBe(200);
    expect(result.errorCode).toBeNull();
    expect(result.draft.messageSubject).not.toBe("");
    expect(result.draft.messageBody).not.toBe("");
    expect(result.draft.validationResult.valid).toBe(true);
    expect(result.draft.selectedProductId).toBe(productId);
    expect(visibleAndRationale).toContain(context.product.name);
    expect(visibleAndRationale).toContain(context.product.productId);
    expect(result.draft.messageBody).toContain(`¥${context.product.displayPrice}`);
    expect(result.draft.evidenceIds).toEqual(context.allowedEvidenceIds);
    expect(result.draft.generationMetadata).toMatchObject({
      source: "precomputed_demo",
      model: "not-called",
      realModelCall: false,
      latencyMs: null,
      tokenUsage: null,
    });
    expect(result.draft.gptCalled).toBe(false);

    for (const other of context.recommendationSet.candidates.filter((item) => item.productId !== productId)) {
      expect(visibleAndRationale).not.toContain(other.productId);
      if (!context.product.name.includes(other.name)) expect(visibleAndRationale).not.toContain(other.name);
      for (const otherOnlyEvidenceId of other.evidenceIds.filter((id) => !context.allowedEvidenceIds.includes(id))) {
        expect(result.draft.evidenceIds).not.toContain(otherOnlyEvidenceId);
      }
    }
  });

  it("does not claim direct interaction for products without direct customer Evidence", () => {
    for (const productId of ["SKU-3610", "SKU-1976"] as ProductId[]) {
      const context = trustedContextFor(productId);
      const result = generatePrecomputedDemoAction(context);
      expect(context.directCustomerEvidence).toEqual([]);
      expect(result.draft.messageBody).not.toContain("您此前关注过");
      expect(result.draft.rationale.some((item) => item.claim.includes("直接客户证据"))).toBe(false);
    }
  });

  it("uses only a non-marketing action and no sales copy when marketing is prohibited", () => {
    const base = trustedContextFor("SKU-2841");
    const context = {
      ...base,
      allowedActionSet: {
        ...base.allowedActionSet,
        marketingAllowed: false,
        actions: ["route_to_customer_support", "defer_and_monitor", "no_marketing_action"] as AllowedAction[],
      },
    };
    const result = generatePrecomputedDemoAction(context);
    expect(result.httpStatus).toBe(200);
    expect(result.draft.validationResult.valid).toBe(true);
    expect(nonMarketingActions.has(result.draft.actionType!)).toBe(true);
    expect(result.draft.messageBody).not.toContain("展示价格");
    expect(result.draft.messageBody).not.toContain("供您参考");
  });

  it("routes service risk to a non-marketing action", () => {
    const base = trustedContextFor("SKU-2841");
    const context = {
      ...base,
      lead: { ...base.lead, serviceRisk: true },
      allowedActionSet: {
        ...base.allowedActionSet,
        actions: ["route_to_customer_support", ...base.allowedActionSet.actions] as AllowedAction[],
      },
    };
    const result = generatePrecomputedDemoAction(context);
    expect(result.draft.validationResult.valid).toBe(true);
    expect(nonMarketingActions.has(result.draft.actionType!)).toBe(true);
    expect(result.draft.messageBody).not.toContain("展示价格");
  });

  it("safely falls back for incomplete Evidence", () => {
    const base = trustedContextFor("SKU-2841");
    const result = generatePrecomputedDemoAction({ ...base, evidence: base.evidence.slice(0, 1) });
    expect(result.httpStatus).toBe(422);
    expect(result.draft.status).toBe("fallback");
    expect(result.draft.abstain).toBe(true);
    expect(result.draft.messageSubject).toBe("");
    expect(result.draft.messageBody).toBe("");
    expect(result.draft.gptCalled).toBe(false);
  });

  it("safely falls back for an unsupported product template", () => {
    const base = trustedContextFor("SKU-2841");
    const result = generatePrecomputedDemoAction({
      ...base,
      product: { ...base.product, productId: "SKU-9999" },
    });
    expect(result.httpStatus).toBe(422);
    expect(result.errorCode).toBe("precomputed_demo_product_unsupported");
    expect(result.draft.status).toBe("fallback");
    expect(result.draft.gptCalled).toBe(false);
  });
});
