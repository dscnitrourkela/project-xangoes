import { Context } from "hono";

import { sendCreated, sendNoContent, sendPaginated, sendSuccess } from "@/middlewares";
import { eventService, EventStatus } from "@/services/event.service";

export const eventController = {
    list: async (c: Context) => {
        const query = c.get("validatedQuery") as {
            page?: number;
            limit?: number;
            status?: EventStatus;
            clubId?: string;
            type?: string;
            search?: string;
        };
        const result = await eventService.listEvents(query);
        return sendPaginated(
            c,
            result.items,
            result.page,
            result.limit,
            result.total,
            "Events retrieved successfully"
        );
    },

    getById: async (c: Context) => {
        const { id } = c.get("validatedParams") as { id: string };
        const event = await eventService.getEventById(id);
        return sendSuccess(c, event, "Event retrieved successfully");
    },

    create: async (c: Context) => {
        const body = c.get("validatedBody") as any;
        const event = await eventService.createEvent(body);
        return sendCreated(c, event, "Event created successfully");
    },

    update: async (c: Context) => {
        const { id } = c.get("validatedParams") as { id: string };
        const body = c.get("validatedBody") as any;
        const event = await eventService.updateEvent(id, body);
        return sendSuccess(c, event, "Event updated successfully");
    },

    updateStatus: async (c: Context) => {
        const { id } = c.get("validatedParams") as { id: string };
        const { status } = c.get("validatedBody") as { status: EventStatus };
        const event = await eventService.updateEventStatus(id, status);
        return sendSuccess(c, event, "Event status updated successfully");
    },

    remove: async (c: Context) => {
        const { id } = c.get("validatedParams") as { id: string };
        await eventService.deleteEvent(id);
        return sendNoContent(c, "Event deleted successfully");
    },
};
