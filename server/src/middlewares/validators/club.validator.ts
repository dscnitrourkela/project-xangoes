import { z } from "zod";

export const clubSubTypeValues = [
    "TECHNICAL",
    "CULTURAL",
    "SPORTS",
    "HACKATHON",
    "LITERARY",
    "FMS",
] as const;

export const clubIdParamsSchema = z.object({
    id: z.string().min(1, "Club ID is required"),
});

export const createClubSchema = z.object({
    name: z.string().trim().min(2, "Club name must be at least 2 characters").max(255),
    subType: z.enum(clubSubTypeValues),
    description: z.string().trim().optional(),
    logo: z.string().trim().optional(),
});

export const updateClubSchema = z.object({
    name: z.string().trim().min(2).max(255).optional(),
    subType: z.enum(clubSubTypeValues).optional(),
    description: z.string().trim().nullable().optional(),
    logo: z.string().trim().nullable().optional(),
});

export const listClubsQuerySchema = z.object({
    page: z.coerce.number().int().positive().optional().default(1),
    limit: z.coerce.number().int().positive().max(100).optional().default(20),
    subType: z.enum(clubSubTypeValues).optional(),
    search: z.string().trim().optional(),
});
