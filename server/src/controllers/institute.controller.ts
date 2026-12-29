import { Context } from "hono";

import { sendCreated, sendNoContent, sendPaginated, sendSuccess } from "@/middlewares";
import { CollegeStatus, instituteService } from "@/services/institute.service";

export const instituteController = {
    list: async (c: Context) => {
        const query = c.get("validatedQuery") as {
            page?: number;
            limit?: number;
            collegeStatus?: CollegeStatus;
            search?: string;
        };
        const result = await instituteService.listInstitutes(query);
        return sendPaginated(
            c,
            result.items,
            result.page,
            result.limit,
            result.total,
            "Institutes retrieved successfully"
        );
    },

    getById: async (c: Context) => {
        const { id } = c.get("validatedParams") as { id: string };
        const institute = await instituteService.getInstituteById(id);
        return sendSuccess(c, institute, "Institute retrieved successfully");
    },

    create: async (c: Context) => {
        const body = c.get("validatedBody") as any;
        const institute = await instituteService.createInstitute(body);
        return sendCreated(c, institute, "Institute created successfully");
    },

    update: async (c: Context) => {
        const { id } = c.get("validatedParams") as { id: string };
        const body = c.get("validatedBody") as any;
        const institute = await instituteService.updateInstitute(id, body);
        return sendSuccess(c, institute, "Institute updated successfully");
    },

    remove: async (c: Context) => {
        const { id } = c.get("validatedParams") as { id: string };
        await instituteService.deleteInstitute(id);
        return sendNoContent(c, "Institute deleted successfully");
    },
};
