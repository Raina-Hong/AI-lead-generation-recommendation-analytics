import type { ActionDraft, DecisionId, DraftId, SellerDecision } from "@/domain/contracts";

const repositoryVersion = "v2";

function draftKey(draftId: DraftId) {
  return `sgc:batch4:${repositoryVersion}:draft:${draftId}`;
}

function decisionKey(draftId: DraftId) {
  return `sgc:batch4:${repositoryVersion}:decision:${draftId}`;
}

function safeParse<T>(value: string | null): T | null {
  if (!value) return null;
  try {
    return JSON.parse(value) as T;
  } catch {
    return null;
  }
}

export function loadActionDraft(draftId: DraftId) {
  if (typeof window === "undefined") return null;
  const draft = safeParse<ActionDraft>(window.localStorage.getItem(draftKey(draftId)));
  return draft?.draftId === draftId ? draft : null;
}

export function saveActionDraft(draft: ActionDraft) {
  window.localStorage.setItem(draftKey(draft.draftId), JSON.stringify(draft));
}

export function clearActionDraft(draftId: DraftId) {
  window.localStorage.removeItem(draftKey(draftId));
  window.localStorage.removeItem(decisionKey(draftId));
}

export function loadSellerDecision(draftId: DraftId) {
  if (typeof window === "undefined") return null;
  const decision = safeParse<SellerDecision>(window.localStorage.getItem(decisionKey(draftId)));
  return decision?.draftId === draftId ? decision : null;
}

export function saveSellerDecision(decision: SellerDecision) {
  window.localStorage.setItem(decisionKey(decision.draftId), JSON.stringify(decision));
}

export function createLocalDecisionId(customerId: string): DecisionId {
  const compactCustomerId = customerId.replace(/[^A-Za-z0-9]/g, "");
  return `DEC-${compactCustomerId}-${Date.now().toString(36).toUpperCase()}`;
}
