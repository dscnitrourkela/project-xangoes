import { Context } from "hono";

import { sendCreated, sendNoContent, sendPaginated, sendSuccess } from "@/middlewares";
import { clubService, ClubSubType } from "@/services/club.service";

export const clubController = {
    list: async (c: Context) => {
        const query = c.get("validatedQuery") as {
            page?: number;
            limit?: number;
            subType?: ClubSubType;
            search?: string;
        };
        const result = await clubService.listClubs(query);
        return sendPaginated(
            c,
            result.items,
            result.page,
            result.limit,
            result.total,
            "Clubs retrieved successfully"
        );
    },

    getById: async (c: Context) => {
        const { id } = c.get("validatedParams") as { id: string };
        const club = await clubService.getClubById(id);
        return sendSuccess(c, club, "Club retrieved successfully");
    },

    create: async (c: Context) => {
        const body = c.get("validatedBody") as any;
        const club = await clubService.createClub(body);
        return sendCreated(c, club, "Club created successfully");
    },

    update: async (c: Context) => {
        const { id } = c.get("validatedParams") as { id: string };
        const body = c.get("validatedBody") as any;
        const club = await clubService.updateClub(id, body);
        return sendSuccess(c, club, "Club updated successfully");
    },

    remove: async (c: Context) => {
        const { id } = c.get("validatedParams") as { id: string };
        await clubService.deleteClub(id);
        return sendNoContent(c, "Club deleted successfully");
    },
};
