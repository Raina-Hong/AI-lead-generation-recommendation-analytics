import { z } from "zod";

export const ACTION_DRAFT_SCHEMA_VERSION = "action-draft-v3";

export const allowedActionSchema = z.enum([
  "send_value_message",
  "highlight_product_fit",
  "highlight_delivery_reliability",
  "answer_product_question",
  "route_to_customer_support",
  "defer_and_monitor",
  "no_marketing_action",
]);

export const actionOutputSchema = z.object({
  objective: z.string().min(1).max(160),
  actionType: allowedActionSchema.nullable(),
  suggestedChannel: z.literal("in_app_draft").nullable(),
  messageSubject: z.string().max(120),
  messageBody: z.string().max(800),
  evidenceIds: z.array(z.string().regex(/^EV-/)).max(12),
  rationale: z.array(z.object({
    claim: z.string().min(1).max(240),
    evidenceIds: z.array(z.string().regex(/^EV-/)).min(1).max(8),
  }).strict()).max(12),
  confidence: z.number().min(0).max(1),
  abstain: z.boolean(),
  abstainReason: z.string().max(300).nullable(),
  humanReviewRequired: z.literal(true),
}).strict();

export type ActionModelOutput = z.infer<typeof actionOutputSchema>;
