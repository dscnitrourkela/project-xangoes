import { z } from "zod";
import { collegeStatusValues } from "./fest.validator";

export const instituteIdParamsSchema = z.object({
    id: z.string().min(1, "Institute ID is required"),
});

export const createInstituteSchema = z.object({
    name: z.string().trim().min(2, "Institute name must be at least 2 characters").max(255),
    description: z.string().trim().min(2, "Description is required"),
    address: z.string().trim().min(2, "Address is required"),
    logo: z.string().trim().optional(),
    collegeStatus: z.enum(collegeStatusValues).optional().default("ALLOWED"),
});

export const updateInstituteSchema = z.object({
    name: z.string().trim().min(2).max(255).optional(),
    description: z.string().trim().min(2).optional(),
    address: z.string().trim().min(2).optional(),
    logo: z.string().trim().nullable().optional(),
    collegeStatus: z.enum(collegeStatusValues).optional(),
});

export const listInstitutesQuerySchema = z.object({
    page: z.coerce.number().int().positive().optional().default(1),
    limit: z.coerce.number().int().positive().max(100).optional().default(50),
    collegeStatus: z.enum(collegeStatusValues).optional(),
    search: z.string().trim().optional(),
});
