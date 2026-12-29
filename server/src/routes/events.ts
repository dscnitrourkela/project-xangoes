import { Hono } from "hono";

import { eventController } from "@/controllers/event.controller";
import { asyncHandler, requireAdmin, validateRequest } from "@/middlewares";
import {
    createEventSchema,
    eventIdParamsSchema,
    listEventsQuerySchema,
    updateEventSchema,
    updateEventStatusSchema,
} from "@/middlewares/validators";

export const eventsRouter = new Hono();

eventsRouter.get(
    "/",
    validateRequest(listEventsQuerySchema, "query"),
    asyncHandler(eventController.list)
);

eventsRouter.get(
    "/:id",
    validateRequest(eventIdParamsSchema, "params"),
    asyncHandler(eventController.getById)
);

eventsRouter.post(
    "/",
    requireAdmin,
    validateRequest(createEventSchema, "body"),
    asyncHandler(eventController.create)
);

eventsRouter.put(
    "/:id",
    requireAdmin,
    validateRequest(eventIdParamsSchema, "params"),
    validateRequest(updateEventSchema, "body"),
    asyncHandler(eventController.update)
);

eventsRouter.patch(
    "/:id/status",
    requireAdmin,
    validateRequest(eventIdParamsSchema, "params"),
    validateRequest(updateEventStatusSchema, "body"),
    asyncHandler(eventController.updateStatus)
);

eventsRouter.delete(
    "/:id",
    requireAdmin,
    validateRequest(eventIdParamsSchema, "params"),
    asyncHandler(eventController.remove)
);
