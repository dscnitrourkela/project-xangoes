import { z } from "zod";

export const notificationIdParamsSchema = z.object({
    id: z.string().min(1, "Notification ID is required"),
});

export const listNotificationsQuerySchema = z.object({
    page: z.coerce.number().int().positive().optional().default(1),
    limit: z.coerce.number().int().positive().max(100).optional().default(20),
    unreadOnly: z
        .string()
        .optional()
        .transform((v) => v === "true"),
});
