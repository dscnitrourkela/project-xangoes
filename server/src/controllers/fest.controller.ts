import { Context } from "hono";

import { sendCreated, sendNoContent, sendPaginated, sendSuccess } from "@/middlewares";
import { festService } from "@/services/fest.service";

export const festController = {
    list: async (c: Context) => {
        const query = c.get("validatedQuery") as {
            page?: number;
            limit?: number;
            status?: "ACTIVE" | "DRAFT" | "EXPIRED";
            search?: string;
        };
        const result = await festService.listFests(query);
        return sendPaginated(
            c,
            result.items,
            result.page,
            result.limit,
            result.total,
            "Fests retrieved successfully"
        );
    },

    getById: async (c: Context) => {
        const { festId } = c.get("validatedParams") as { festId: string };
        const fest = await festService.getFestById(festId);
        return sendSuccess(c, fest, "Fest retrieved successfully");
    },

    create: async (c: Context) => {
        const body = c.get("validatedBody") as any;
        const fest = await festService.createFest(body);
        return sendCreated(c, fest, "Fest created successfully");
    },

    update: async (c: Context) => {
        const { festId } = c.get("validatedParams") as { festId: string };
        const body = c.get("validatedBody") as any;
        const fest = await festService.updateFest(festId, body);
        return sendSuccess(c, fest, "Fest updated successfully");
    },

    updateStatus: async (c: Context) => {
        const { festId } = c.get("validatedParams") as { festId: string };
        const { status } = c.get("validatedBody") as { status: "ACTIVE" | "DRAFT" | "EXPIRED" };
        const fest = await festService.updateFestStatus(festId, status);
        return sendSuccess(c, fest, "Fest status updated successfully");
    },

    remove: async (c: Context) => {
        const { festId } = c.get("validatedParams") as { festId: string };
        await festService.deleteFest(festId);
        return sendNoContent(c, "Fest deleted successfully");
    },
};
