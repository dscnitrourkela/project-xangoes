import { Context } from "hono";

import { sendSuccess } from "@/middlewares";
import { notificationService } from "@/services/notification.service";
import { AuthUser } from "@/types";

export const notificationController = {
    listMine: async (c: Context) => {
        const user = c.get("user") as AuthUser;
        const query = c.get("validatedQuery") as {
            page?: number;
            limit?: number;
            unreadOnly?: boolean;
        };
        const result = await notificationService.listUserNotifications(user.id, query);
        return sendSuccess(c, result, "Notifications retrieved successfully");
    },

    markAsRead: async (c: Context) => {
        const user = c.get("user") as AuthUser;
        const { id } = c.get("validatedParams") as { id: string };
        const notification = await notificationService.markAsRead(user.id, id);
        return sendSuccess(c, notification, "Notification marked as read");
    },

    markAllAsRead: async (c: Context) => {
        const user = c.get("user") as AuthUser;
        const result = await notificationService.markAllAsRead(user.id);
        return sendSuccess(c, result, "All notifications marked as read");
    },
};
