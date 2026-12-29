import { Hono } from "hono";

import { notificationController } from "@/controllers/notification.controller";
import { asyncHandler, requireAuth, validateRequest } from "@/middlewares";
import {
    listNotificationsQuerySchema,
    notificationIdParamsSchema,
} from "@/middlewares/validators";

export const notificationsRouter = new Hono();

notificationsRouter.use("*", requireAuth);

notificationsRouter.get(
    "/me",
    validateRequest(listNotificationsQuerySchema, "query"),
    asyncHandler(notificationController.listMine)
);

notificationsRouter.patch(
    "/:id/read",
    validateRequest(notificationIdParamsSchema, "params"),
    asyncHandler(notificationController.markAsRead)
);

notificationsRouter.post("/read-all", asyncHandler(notificationController.markAllAsRead));
