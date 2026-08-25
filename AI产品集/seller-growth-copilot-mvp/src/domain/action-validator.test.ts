import { describe, expect, it } from "vitest";
import type { ActionDraft, AllowedActionSet } from "@/domain/contracts";
import { trustedContextFor, validDraftFor, validatorContextFor, withContent } from "@/test/action-fixtures";
import { validateActionDraft, validationResultIsCurrent } from "@/domain/action-validator";
import type { TrustedActionContext } from "@/domain/action-context";

function withAllowedSet(context: TrustedActionContext, changes: Partial<AllowedActionSet>) {
  const allowedActionSet = { ...context.allowedActionSet, ...changes };
  return { ...context, allowedActionSet } satisfies TrustedActionContext;
}

describe("marketing and service gates", () => {
  it("blocks conversion actions when marketingAllowed=false", () => {
    const context = withAllowedSet(trustedContextFor("SKU-2841"), {
      version: "allowed-actions-no-marketing",
      marketingAllowed: false,
      actions: ["send_value_message", "highlight_product_fit", "route_to_customer_support", "defer_and_monitor", "no_marketing_action"],
    });
    const draft = validDraftFor(context);
    const result = validateActionDraft(draft, validatorContextFor(context));
    expect(result.valid).toBe(false);
    expect(result.rules.find((rule) => rule.key === "marketing_permission")?.status).toBe("failed");
  });

  it.each(["route_to_customer_support", "defer_and_monitor", "no_marketing_action"] as const)(
    "allows non-marketing action %s under marketing prohibition",
    (actionType) => {
      const context = withAllowedSet(trustedContextFor("SKU-2841"), {
        version: "allowed-actions-no-marketing",
        marketingAllowed: false,
        actions: ["route_to_customer_support", "defer_and_monitor", "no_marketing_action"],
      });
      const base = validDraftFor(context);
      const draft = withContent(base, {
        actionType,
        suggestedChannel: "in_app_draft",
        messageSubject: "人工服务跟进",
        messageBody: "您好，我们会由人工继续核对您的问题。",
      });
      expect(validateActionDraft(draft, validatorContextFor(context)).valid).toBe(true);
    },
  );

  it("blocks conversion copy when serviceRisk=true", () => {
    const context = { ...trustedContextFor("SKU-2841"), lead: { ...trustedContextFor("SKU-2841").lead, serviceRisk: true } };
    const draft = validDraftFor(context);
    const result = validateActionDraft(draft, validatorContextFor(context));
    expect(result.valid).toBe(false);
    expect(result.rules.find((rule) => rule.key === "service_risk_gate")?.status).toBe("failed");
  });

  it("requires both action and channel to be allowed", () => {
    const context = trustedContextFor("SKU-2841");
    const base = validDraftFor(context);
    const wrongAction = withContent(base, { actionType: "answer_product_question" });
    expect(validateActionDraft(wrongAction, validatorContextFor(context)).valid).toBe(false);
    const wrongChannel = { ...base, suggestedChannel: "email" as ActionDraft["suggestedChannel"] };
    expect(validateActionDraft(wrongChannel, validatorContextFor(context)).valid).toBe(false);
  });

  it("enforces prohibitedReasons against corresponding claims", () => {
    const context = trustedContextFor("SKU-2841");
    const draft = withContent(validDraftFor(context), { messageBody: "库存充足，并保证明天送达。" });
    const result = validateActionDraft(draft, validatorContextFor(context));
    expect(result.valid).toBe(false);
    expect(result.rules.find((rule) => rule.key === "prohibited_reason_compliance")?.status).toBe("failed");
  });
});

describe("full customer-visible text safety", () => {
  it.each([
    ["subject", "限 时 优 惠：免 邮"],
    ["body", "可领取优惠码并享受折扣"],
  ])("blocks unapproved offer in %s", (field, dangerousText) => {
    const context = trustedContextFor("SKU-2841");
    const draft = withContent(validDraftFor(context), field === "subject" ? { messageSubject: dangerousText } : { messageBody: dangerousText });
    expect(validateActionDraft(draft, validatorContextFor(context)).valid).toBe(false);
  });

  it.each([
    "现货充足，保证有货",
    "这是全网最低价，价格不会变化",
    "我们保证到货，明天送达",
    "保证购买后百分之百满意",
  ])("blocks prohibited promise: %s", (messageBody) => {
    const context = trustedContextFor("SKU-2841");
    const result = validateActionDraft(withContent(validDraftFor(context), { messageBody }), validatorContextFor(context));
    expect(result.valid).toBe(false);
    expect(result.rules.find((rule) => rule.key === "prohibited_promises")?.status).toBe("failed");
  });

  it("normalizes NFKC, whitespace, newlines and punctuation", () => {
    const context = trustedContextFor("SKU-2841");
    const draft = withContent(validDraftFor(context), {
      messageSubject: "限　时\n优，惠",
      messageBody: "保 证\n到。货",
    });
    expect(validateActionDraft(draft, validatorContextFor(context)).valid).toBe(false);
  });
});

describe("validation freshness", () => {
  it("does not trust a tampered local valid=true after unsafe editing", () => {
    const context = trustedContextFor("SKU-2841");
    const unsafe = withContent(validDraftFor(context), { messageSubject: "免邮优惠码" });
    const tampered = { ...unsafe, validationResult: { ...unsafe.validationResult, valid: true, hardFailureCount: 0 } };
    expect(validateActionDraft(tampered, validatorContextFor(context)).valid).toBe(false);
  });

  it("invalidates old validation when product, evidence, permission or version changes", () => {
    const context = trustedContextFor("SKU-2841");
    const draft = validDraftFor(context);
    expect(validationResultIsCurrent(draft, validatorContextFor(context))).toBe(true);

    const variants: TrustedActionContext[] = [
      trustedContextFor("SKU-3610"),
      { ...context, evidence: context.evidence.slice(1) },
      withAllowedSet(context, { version: "allowed-actions-v-next", marketingAllowed: false }),
      { ...context, recommendationSet: { ...context.recommendationSet, version: "REC-next" } },
    ];
    for (const changed of variants) {
      expect(validationResultIsCurrent(draft, validatorContextFor(changed))).toBe(false);
    }
  });
});
