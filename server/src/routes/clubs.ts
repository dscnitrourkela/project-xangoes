import { Hono } from "hono";

import { clubController } from "@/controllers/club.controller";
import { asyncHandler, requireAdmin, validateRequest } from "@/middlewares";
import {
    clubIdParamsSchema,
    createClubSchema,
    listClubsQuerySchema,
    updateClubSchema,
} from "@/middlewares/validators";

export const clubsRouter = new Hono();

clubsRouter.get(
    "/",
    validateRequest(listClubsQuerySchema, "query"),
    asyncHandler(clubController.list)
);

clubsRouter.get(
    "/:id",
    validateRequest(clubIdParamsSchema, "params"),
    asyncHandler(clubController.getById)
);

clubsRouter.post(
    "/",
    requireAdmin,
    validateRequest(createClubSchema, "body"),
    asyncHandler(clubController.create)
);

clubsRouter.put(
    "/:id",
    requireAdmin,
    validateRequest(clubIdParamsSchema, "params"),
    validateRequest(updateClubSchema, "body"),
    asyncHandler(clubController.update)
);

clubsRouter.delete(
    "/:id",
    requireAdmin,
    validateRequest(clubIdParamsSchema, "params"),
    asyncHandler(clubController.remove)
);
