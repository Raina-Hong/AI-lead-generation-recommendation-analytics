import { afterEach, describe, expect, it, vi } from "vitest";
import { confirmationIdentityIsValid } from "@/domain/confirmation-gate";
import { isFutureSchedule, scheduleForMode } from "@/domain/action-scheduling";
import type { SellerDecision } from "@/domain/contracts";
import { trustedContextFor, validDraftFor, withContent } from "@/test/action-fixtures";
import { validateActionDraft } from "@/domain/action-validator";
import { validatorContextFor } from "@/test/action-fixtures";

afterEach(() => vi.useRealTimers());

describe("confirmation gate", () => {
  function approvedDecision(): SellerDecision {
    const draft = validDraftFor(trustedContextFor("SKU-2841"));
    return {
      decisionId: "DEC-C1048-TEST",
      sellerId: "seller_demo_01",
      customerId: "C-1048",
      selectedProductId: "SKU-2841",
      draftId: draft.draftId,
      decision: "approved",
      status: "pending_confirmation",
      originalDraft: draft.originalDraft,
      finalDraft: draft.originalDraft,
      decidedAt: "2026-08-05T09:35:00+10:00",
      selectedChannel: null,
      scheduleMode: null,
      scheduledFor: null,
      confirmationItems: [],
      localOnly: true,
      externalExecution: "not_executed",
    };
  }

  it("rejects direct confirmation access without a legal draft and approval", () => {
    const decision = approvedDecision();
    expect(confirmationIdentityIsValid({ draft: null, decision, customerId: "C-1048", productId: "SKU-2841", draftId: decision.draftId })).toBe(false);
    expect(confirmationIdentityIsValid({ draft: validDraftFor(trustedContextFor("SKU-2841")), decision: null, customerId: "C-1048", productId: "SKU-2841", draftId: decision.draftId })).toBe(false);
    expect(confirmationIdentityIsValid({ draft: validDraftFor(trustedContextFor("SKU-2841")), decision: { ...decision, decision: "rejected" }, customerId: "C-1048", productId: "SKU-2841", draftId: decision.draftId })).toBe(false);
  });

  it("rejects unsafe final text during the trusted validation used before save", () => {
    const context = trustedContextFor("SKU-2841");
    const edited = withContent(validDraftFor(context), { messageBody: "保证明天送达" });
    const result = validateActionDraft(edited, validatorContextFor(context));
    expect(result.valid).toBe(false);
    expect(result.rules.find((rule) => rule.key === "confirmation_gate")?.status).toBe("failed");
  });
});

describe("dynamic scheduling", () => {
  it("computes stable future immediate and later ISO times from an injected clock", () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2030-01-02T03:04:05.000Z"));
    const now = new Date();
    expect(scheduleForMode("immediate_plan", now)).toBe("2030-01-02T03:09:05.000Z");
    expect(scheduleForMode("later_plan", now)).toBe("2030-01-02T05:04:05.000Z");
    expect(isFutureSchedule(scheduleForMode("immediate_plan", now), now)).toBe(true);
  });

  it("refuses an already-past scheduledFor", () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2030-01-02T03:04:05.000Z"));
    expect(isFutureSchedule("2030-01-02T03:04:04.999Z", new Date())).toBe(false);
  });
});
