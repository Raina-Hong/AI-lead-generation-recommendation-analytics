import OpenAI from "openai";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { generateActionWithOpenAI } from "@/server/action-generation";

const validOutput = {
  objective: "安全介绍当前商品",
  actionType: "highlight_product_fit" as const,
  suggestedChannel: "in_app_draft" as const,
  messageSubject: "便携榨汁杯（SKU-2841）商品信息",
  messageBody: "您好，您此前关注过便携榨汁杯（SKU-2841）。当前数据快照展示价格为 ¥199，价格可能随页面更新。",
  evidenceIds: ["EV-20260805-0842", "EV-PRODUCT-2841-QUALITY", "EV-PRODUCT-2841-FULFILMENT"],
  rationale: [
    { claim: "客户存在当前商品直接行为证据。", evidenceIds: ["EV-20260805-0842"] },
    { claim: "当前商品有历史质量样本。", evidenceIds: ["EV-PRODUCT-2841-QUALITY"] },
    { claim: "当前商品有历史履约样本。", evidenceIds: ["EV-PRODUCT-2841-FULFILMENT"] },
  ],
  confidence: 0.8,
  abstain: false,
  abstainReason: null,
  humanReviewRequired: true as const,
};

function mockClient(responseOrError: unknown, reject = false) {
  const parse = reject ? vi.fn().mockRejectedValue(responseOrError) : vi.fn().mockResolvedValue(responseOrError);
  return { client: { responses: { parse } } as unknown as OpenAI, parse };
}

beforeEach(() => {
  vi.spyOn(console, "info").mockImplementation(() => undefined);
  vi.spyOn(console, "error").mockImplementation(() => undefined);
});

describe("OpenAI Responses generation", () => {
  it("uses a mocked SDK, Structured Output, validator and human review gate", async () => {
    const { client, parse } = mockClient({
      status: "completed",
      output: [],
      output_parsed: validOutput,
      usage: { input_tokens: 100, output_tokens: 60, total_tokens: 160 },
    });
    const result = await generateActionWithOpenAI("C-1048", "SKU-2841", { apiKey: "test-key", model: "test-model", client });
    expect(parse).toHaveBeenCalledOnce();
    expect(parse.mock.calls[0][0]).toMatchObject({ model: "test-model", store: false });
    expect(result.draft.status).toBe("generated_validated");
    expect(result.draft.validationResult.valid).toBe(true);
    expect(result.draft.humanReviewRequired).toBe(true);
    expect(result.draft.generationMetadata).toMatchObject({ source: "openai", realModelCall: true, model: "test-model" });
  });

  it.each([
    ["api failure", new Error("network"), "structured_output_or_api_error"],
    ["timeout", new OpenAI.APIConnectionTimeoutError(), "openai_timeout"],
    ["schema failure", new Error("invalid structured output"), "structured_output_or_api_error"],
  ])("returns a no-copy fallback for %s", async (_label, error, expectedCode) => {
    const { client } = mockClient(error, true);
    const result = await generateActionWithOpenAI("C-1048", "SKU-2841", { apiKey: "test-key", model: "test-model", client });
    expect(result.errorCode).toBe(expectedCode);
    expect(result.draft.status).toBe("fallback");
    expect(result.draft.messageSubject).toBe("");
    expect(result.draft.messageBody).toBe("");
  });

  it("returns fallback for refusal and incomplete responses", async () => {
    const refusalClient = mockClient({ status: "completed", output: [{ type: "message", content: [{ type: "refusal", refusal: "no" }] }], output_parsed: null });
    const refusal = await generateActionWithOpenAI("C-1048", "SKU-2841", { apiKey: "test-key", model: "test-model", client: refusalClient.client });
    expect(refusal.errorCode).toBe("model_refusal");
    const incompleteClient = mockClient({ status: "incomplete", output: [], output_parsed: null });
    const incomplete = await generateActionWithOpenAI("C-1048", "SKU-2841", { apiKey: "test-key", model: "test-model", client: incompleteClient.client });
    expect(incomplete.errorCode).toBe("model_incomplete");
  });

  it("fails deterministic validation for an unknown Evidence ID", async () => {
    const client = mockClient({
      status: "completed",
      output: [],
      output_parsed: { ...validOutput, evidenceIds: ["EV-NOT-FOUND"], rationale: [{ claim: "unsupported", evidenceIds: ["EV-NOT-FOUND"] }] },
    }).client;
    const result = await generateActionWithOpenAI("C-1048", "SKU-2841", { apiKey: "test-key", model: "test-model", client });
    expect(result.errorCode).toBe("validator_hard_failure");
    expect(result.draft.status).toBe("validation_failed");
    expect(result.draft.validationResult.valid).toBe(false);
  });

  it("returns an understandable configuration fallback without a key or model", async () => {
    const oldKey = process.env.OPENAI_API_KEY;
    const oldModel = process.env.OPENAI_MODEL;
    delete process.env.OPENAI_API_KEY;
    delete process.env.OPENAI_MODEL;
    const result = await generateActionWithOpenAI("C-1048", "SKU-2841");
    expect(result.httpStatus).toBe(503);
    expect(result.errorCode).toBe("openai_api_key_missing");
    expect(JSON.stringify(result)).not.toContain("test-key");
    if (oldKey) process.env.OPENAI_API_KEY = oldKey;
    if (oldModel) process.env.OPENAI_MODEL = oldModel;
  });
});
