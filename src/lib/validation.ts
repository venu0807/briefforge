import { z } from "zod";

export const generateBriefSchema = z.object({
  keyword: z.string().min(1, "Keyword is required").max(100, "Keyword must be 100 characters or less"),
  competitorUrls: z
    .array(z.string().url("Invalid URL format"))
    .max(10, "Maximum 10 competitor URLs allowed")
    .optional()
    .default([]),
});

export const briefListQuerySchema = z.object({
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().positive().max(100).default(20),
  cursor: z.string().optional(),
});

export const briefIdParamSchema = z.object({
  id: z.string().uuid("Invalid brief ID format"),
});

export type GenerateBriefInput = z.infer<typeof generateBriefSchema>;
export type BriefListQuery = z.infer<typeof briefListQuerySchema>;
export type BriefIdParam = z.infer<typeof briefIdParamSchema>;

export function validateInput<T>(schema: z.ZodSchema<T>, data: unknown): T {
  const result = schema.safeParse(data);
  if (!result.success) {
    const errors = result.error.flatten().fieldErrors as Record<string, string[] | undefined>;
    const message = Object.entries(errors)
      .map(([field, messages]) => `${field}: ${messages?.join(", ") ?? ""}`)
      .join("; ");
    throw new ValidationError(message);
  }
  return result.data;
}

export class ValidationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "ValidationError";
  }
}