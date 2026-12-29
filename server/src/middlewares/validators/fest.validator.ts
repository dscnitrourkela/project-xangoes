import { z } from "zod";

export const festStatusValues = ["ACTIVE", "DRAFT", "EXPIRED"] as const;
export const collegeStatusValues = ["BLACKLISTED", "ALLOWED", "OTHER"] as const;

export const createFestSchema = z
    .object({
        name: z.string().trim().min(2, "Fest name must be at least 2 characters").max(255),
        tagline: z.string().trim().max(500).optional(),
        logo: z.string().trim().optional(),
        description: z.string().trim().optional(),
        startDate: z.coerce.date(),
        endDate: z.coerce.date(),
        status: z.enum(festStatusValues).optional().default("DRAFT"),
        registrationFee: z.coerce.number().int().min(0).optional(),
        collegeStatus: z.enum(collegeStatusValues).optional().default("ALLOWED"),
        society: z.array(z.string().trim().min(1)).optional().default([]),
    })
    .refine((data) => data.endDate >= data.startDate, {
        message: "endDate must be on or after startDate",
        path: ["endDate"],
    });

export const updateFestSchema = z
    .object({
        name: z.string().trim().min(2).max(255).optional(),
        tagline: z.string().trim().max(500).nullable().optional(),
        logo: z.string().trim().nullable().optional(),
        description: z.string().trim().nullable().optional(),
        startDate: z.coerce.date().optional(),
        endDate: z.coerce.date().optional(),
        status: z.enum(festStatusValues).optional(),
        registrationFee: z.coerce.number().int().min(0).nullable().optional(),
        collegeStatus: z.enum(collegeStatusValues).optional(),
        society: z.array(z.string().trim().min(1)).optional(),
    })
    .refine(
        (data) => {
            if (data.startDate && data.endDate) {
                return data.endDate >= data.startDate;
            }
            return true;
        },
        {
            message: "endDate must be on or after startDate",
            path: ["endDate"],
        }
    );

export const updateFestStatusSchema = z.object({
    status: z.enum(festStatusValues),
});

export const listFestsQuerySchema = z.object({
    page: z.coerce.number().int().positive().optional().default(1),
    limit: z.coerce.number().int().positive().max(100).optional().default(20),
    status: z.enum(festStatusValues).optional(),
    search: z.string().trim().optional(),
});
