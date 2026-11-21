import { z } from "zod";

export const createInternshipSchema = z.object({
  title: z.string().trim().min(2).max(100),
  company: z.string().trim().min(2).max(100),
  description: z.string().trim().max(1000).optional(),

  startDate: z.coerce.date(),
  endDate: z.coerce.date(),

  supervisorName: z.string().trim().min(2).max(100),
  supervisorEmail: z.string().trim().email().max(254).toLowerCase(),

  internIds: z.array(z.string()).default([]),
}).strict().refine(
  (data) => data.endDate >= data.startDate,
  {
    message: "End date must be after or equal to start date",
    path: ["endDate"],
  }
);

export const updateInternshipSchema = z.object({
  title: z.string().trim().min(2).max(100).optional(),
  company: z.string().trim().min(2).max(100).optional(),
  description: z.string().trim().max(1000).optional(),
  startDate: z.coerce.date().optional(),
  endDate: z.coerce.date().optional(),
  supervisorName: z.string().trim().min(2).max(100).optional(),
  supervisorEmail: z.string().trim().email().max(254).toLowerCase().optional(),
  internIds: z.array(z.string()).optional(),
  status: z.enum(["PLANNED", "ACTIVE", "COMPLETED"]).optional(),
}).strict().refine(
  (data) => Object.keys(data).length > 0,
  "At least one field must be provided"
);

export type CreateInternshipInput = z.infer<typeof createInternshipSchema>;
export type UpdateInternshipInput = z.infer<typeof updateInternshipSchema>;