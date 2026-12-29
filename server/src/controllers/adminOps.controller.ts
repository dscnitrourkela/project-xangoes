import { Context } from "hono";

import { sendPaginated, sendSuccess } from "@/middlewares";
import { adminSummaryService } from "@/services/adminSummary.service";

export const adminOpsController = {
    getSummary: async (c: Context) => {
        const summary = await adminSummaryService.getOperationalSummary();
        return sendSuccess(c, summary, "Operational summary retrieved successfully");
    },

    listRegistrations: async (c: Context) => {
        const page = Number(c.req.query("page") || 1);
        const limit = Math.min(Number(c.req.query("limit") || 20), 100);
        const status = c.req.query("status") as "PENDING" | "CONFIRMED" | "CANCELLED" | undefined;
        const eventID = c.req.query("eventID") || undefined;
        const search = c.req.query("search") || undefined;

        const result = await adminSummaryService.listRegistrations({
            page: Number.isFinite(page) && page > 0 ? page : 1,
            limit: Number.isFinite(limit) && limit > 0 ? limit : 20,
            status,
            eventID,
            search,
        });

        return sendPaginated(
            c,
            result.items,
            result.page,
            result.limit,
            result.total,
            "Registrations retrieved successfully"
        );
    },
};
