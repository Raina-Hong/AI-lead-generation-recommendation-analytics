import { z } from "zod";
import { allowedActionSchema } from "@/domain/action-output-schema";

export const customerIdSchema = z.string().regex(/^C-\d+$/);
export const productIdSchema = z.string().regex(/^SKU-\d+$/);
const evidenceIdSchema = z.string().regex(/^EV-/);

const draftContentSchema = z.object({
  objective: z.string().max(200),
  actionType: allowedActionSchema.nullable(),
  suggestedChannel: z.literal("in_app_draft").nullable(),
  messageSubject: z.string().max(160),
  messageBody: z.string().max(1200),
}).strict();

export const generateActionRequestSchema = z.object({
  customerId: customerIdSchema,
  selectedProductId: productIdSchema,
}).strict();

export const submittedDraftSchema = z.object({
  draftId: z.string().regex(/^DRAFT-/),
  customerId: customerIdSchema,
  selectedProductId: productIdSchema.nullable(),
  objective: z.string().max(200),
  actionType: allowedActionSchema.nullable(),
  suggestedChannel: z.literal("in_app_draft").nullable(),
  messageSubject: z.string().max(160),
  messageBody: z.string().max(1200),
  evidenceIds: z.array(evidenceIdSchema).max(20),
  confidence: z.number().min(0).max(1),
  offerId: z.string().nullable(),
  originalDraft: draftContentSchema,
  editedDraft: draftContentSchema.nullable(),
  rationale: z.array(z.object({
    claim: z.string().max(300),
    evidenceIds: z.array(evidenceIdSchema).max(12),
  }).strict()).max(16),
  humanReviewRequired: z.boolean(),
  abstain: z.boolean(),
  abstainReason: z.string().max(400).nullable().optional(),
  generatedAt: z.string(),
  generatorVersion: z.string(),
  promptVersion: z.string(),
  modelVersion: z.string(),
  schemaVersion: z.string(),
  contextSnapshot: z.object({
    customerId: customerIdSchema,
    selectedProductId: productIdSchema,
    recommendationVersion: z.string(),
    cutoffTime: z.string(),
    allowedActionSetVersion: z.string(),
    evidenceIds: z.array(evidenceIdSchema),
  }).strict(),
}).passthrough();

export const validateActionRequestSchema = z.object({
  customerId: customerIdSchema,
  selectedProductId: productIdSchema,
  draft: submittedDraftSchema,
}).strict();
