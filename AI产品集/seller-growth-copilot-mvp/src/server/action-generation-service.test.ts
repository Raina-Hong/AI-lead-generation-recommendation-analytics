import { afterEach, describe, expect, it, vi } from "vitest";
import { generateActionRequestSchema } from "@/domain/action-request-schema";
import { resolveActionGenerationMode } from "@/server/action-generation-mode";
import { generateActionForConfiguredMode } from "@/server/action-generation-service";

afterEach(() => {
  vi.unstubAllEnvs();
});

describe("configured action generation", () => {
  it("defaults missing and invalid configuration to precomputed_demo", () => {
    expect(resolveActionGenerationMode(undefined)).toBe("precomputed_demo");
    expect(resolveActionGenerationMode("unexpected-mode")).toBe("precomputed_demo");
    expect(resolveActionGenerationMode("openai")).toBe("openai");
  });

  it("never loads or calls OpenAI in demo mode even when OpenAI configuration exists", async () => {
    vi.stubEnv("ACTION_GENERATION_MODE", "precomputed_demo");
    vi.stubEnv("OPENAI_API_KEY", "placeholder-must-not-be-used");
    vi.stubEnv("OPENAI_MODEL", "placeholder-model-must-not-be-used");
    const loadOpenAIGeneration = vi.fn(async () => {
      throw new Error("OpenAI module must not load in precomputed_demo mode");
    });

    const result = await generateActionForConfiguredMode("C-1048", "SKU-2841", {
      loadOpenAIGeneration: loadOpenAIGeneration as never,
    });

    expect(loadOpenAIGeneration).not.toHaveBeenCalled();
    expect(result.httpStatus).toBe(200);
    expect(result.draft.generationMetadata.source).toBe("precomputed_demo");
    expect(result.draft.generationMetadata.model).toBe("not-called");
    expect(result.draft.gptCalled).toBe(false);
    expect(result.draft.generationMetadata.realModelCall).toBe(false);
  });

  it("uses precomputed_demo for invalid environment configuration without loading OpenAI", async () => {
    vi.stubEnv("ACTION_GENERATION_MODE", "openai-by-client");
    const loadOpenAIGeneration = vi.fn(async () => {
      throw new Error("invalid configuration must fail closed to demo");
    });
    const result = await generateActionForConfiguredMode("C-1048", "SKU-3610", {
      loadOpenAIGeneration: loadOpenAIGeneration as never,
    });
    expect(loadOpenAIGeneration).not.toHaveBeenCalled();
    expect(result.draft.generationMetadata.source).toBe("precomputed_demo");
  });

  it("rejects a browser attempt to override generation mode", () => {
    const result = generateActionRequestSchema.safeParse({
      customerId: "C-1048",
      selectedProductId: "SKU-2841",
      mode: "openai",
    });
    expect(result.success).toBe(false);
  });

  it("lazy-loads and preserves the OpenAI path only for explicit openai mode", async () => {
    const demoResult = await generateActionForConfiguredMode("C-1048", "SKU-2841", {
      configuredMode: "precomputed_demo",
    });
    const openAIResult = {
      ...demoResult,
      draft: {
        ...demoResult.draft,
        gptCalled: true,
        generationMetadata: {
          ...demoResult.draft.generationMetadata,
          source: "openai" as const,
          realModelCall: true,
        },
      },
    };
    const generateActionWithOpenAI = vi.fn().mockResolvedValue(openAIResult);
    const loadOpenAIGeneration = vi.fn().mockResolvedValue({ generateActionWithOpenAI });

    const result = await generateActionForConfiguredMode("C-1048", "SKU-2841", {
      configuredMode: "openai",
      loadOpenAIGeneration: loadOpenAIGeneration as never,
    });

    expect(loadOpenAIGeneration).toHaveBeenCalledOnce();
    expect(generateActionWithOpenAI).toHaveBeenCalledWith("C-1048", "SKU-2841", { now: undefined });
    expect(result.draft.generationMetadata.source).toBe("openai");
    expect(result.draft.gptCalled).toBe(true);
  });

  it("returns a safe trusted-context failure for an unknown product", async () => {
    await expect(generateActionForConfiguredMode("C-1048", "SKU-9999", {
      configuredMode: "precomputed_demo",
    })).rejects.toThrow("trusted_context_not_found");
  });
});
