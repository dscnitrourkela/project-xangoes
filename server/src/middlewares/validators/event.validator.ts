import { z } from "zod";

export const eventStatusValues = ["ACTIVE", "DRAFT", "EXPIRED"] as const;
export const repeatDayValues = [
    "MONDAY",
    "TUESDAY",
    "WEDNESDAY",
    "THURSDAY",
    "FRIDAY",
    "SATURDAY",
    "SUNDAY",
] as const;

export const eventIdParamsSchema = z.object({
    id: z.string().min(1, "Event ID is required"),
});

export const createEventSchema = z
    .object({
        name: z.string().trim().min(2, "Event name must be at least 2 characters").max(255),
        subHeading: z.string().trim().max(500).optional(),
        prizeMoney: z.unknown().optional(),
        type: z.string().trim().max(100).optional(),
        description: z.string().trim().min(5, "Description must be at least 5 characters"),
        poster: z.string().trim().min(1, "Poster URL is required"),
        rules: z.array(z.string().trim().min(1)).default([]),
        location: z.string().trim().max(255).optional(),
        startDate: z.coerce.date(),
        endDate: z.coerce.date().optional(),
        clubId: z.string().trim().optional(),
        contact: z.array(z.string().trim().min(1)).default([]),
        pocID: z.array(z.string().trim().min(1)).default([]),
        weekly: z.boolean().optional().default(false),
        repeatDay: z.enum(repeatDayValues).optional(),
        priority: z.coerce.number().int().min(0).optional().default(1),
        status: z.enum(eventStatusValues).optional().default("DRAFT"),
    })
    .refine(
        (data) => {
            if (data.endDate) return data.endDate >= data.startDate;
            return true;
        },
        { message: "endDate must be on or after startDate", path: ["endDate"] }
    )
    .refine(
        (data) => {
            if (data.weekly && !data.repeatDay) return false;
            return true;
        },
        { message: "repeatDay is required when weekly is true", path: ["repeatDay"] }
    );

export const updateEventSchema = z.object({
    name: z.string().trim().min(2).max(255).optional(),
    subHeading: z.string().trim().max(500).nullable().optional(),
    prizeMoney: z.unknown().nullable().optional(),
    type: z.string().trim().max(100).nullable().optional(),
    description: z.string().trim().min(5).optional(),
    poster: z.string().trim().min(1).optional(),
    rules: z.array(z.string().trim().min(1)).optional(),
    location: z.string().trim().max(255).nullable().optional(),
    startDate: z.coerce.date().optional(),
    endDate: z.coerce.date().nullable().optional(),
    clubId: z.string().trim().nullable().optional(),
    contact: z.array(z.string().trim().min(1)).optional(),
    pocID: z.array(z.string().trim().min(1)).optional(),
    weekly: z.boolean().optional(),
    repeatDay: z.enum(repeatDayValues).nullable().optional(),
    priority: z.coerce.number().int().min(0).optional(),
    status: z.enum(eventStatusValues).optional(),
});

export const updateEventStatusSchema = z.object({
    status: z.enum(eventStatusValues),
});

export const listEventsQuerySchema = z.object({
    page: z.coerce.number().int().positive().optional().default(1),
    limit: z.coerce.number().int().positive().max(100).optional().default(20),
    status: z.enum(eventStatusValues).optional(),
    clubId: z.string().trim().optional(),
    type: z.string().trim().optional(),
    search: z.string().trim().optional(),
});
