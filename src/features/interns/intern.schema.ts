import {z} from "zod";

export const createInternSchema = z.object({
  firstName: z.string().trim().min(2).max(50),

  lastName: z.string().trim().min(2).max(50),

  email: z.string().trim().email().max(254).toLowerCase(),

  phone: z.string().trim().max(20).optional(),

  department: z.string().trim().max(100).optional(),

  university: z.string().trim().max(150).optional(),
}).strict();

export const updateInternSchema = createInternSchema
    .partial()
    .refine(
        (data) => Object.keys(data).length > 0,
        "At least one field must be provided"
    );

export type CreateInternInput = z.infer<typeof createInternSchema>;

export type UpdateInternInput = z.infer<typeof updateInternSchema>;