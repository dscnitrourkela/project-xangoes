import { Hono } from "hono";

import { adminController } from "@/controllers/admin";
import { festController } from "@/controllers/fest.controller";
import {
    asyncHandler,
    authenticate,
    requireAdmin,
    requireDeveloper,
    requireFestAdmin,
    requireFestScope,
    validateRequest,
} from "@/middlewares";
import {
    createFestSchema,
    festIdParamsSchema,
    listFestsQuerySchema,
    updateFestSchema,
    updateFestStatusSchema,
} from "@/middlewares/validators";

const festsRouter = new Hono();

// Public discovery routes
festsRouter.get(
    "/",
    validateRequest(listFestsQuerySchema, "query"),
    asyncHandler(festController.list)
);

festsRouter.get(
    "/:festId",
    validateRequest(festIdParamsSchema, "params"),
    asyncHandler(festController.getById)
);

// Developer (super_admin) creates/deletes/publishes fests;
// Fest Organiser can update description & details of their own fest only.
festsRouter.post(
    "/",
    requireAdmin,
    requireDeveloper,
    validateRequest(createFestSchema, "body"),
    asyncHandler(festController.create)
);

festsRouter.put(
    "/:festId",
    requireAdmin,
    validateRequest(festIdParamsSchema, "params"),
    requireFestScope("festId"),
    validateRequest(updateFestSchema, "body"),
    asyncHandler(festController.update)
);

festsRouter.patch(
    "/:festId/status",
    requireAdmin,
    requireDeveloper,
    validateRequest(festIdParamsSchema, "params"),
    validateRequest(updateFestStatusSchema, "body"),
    asyncHandler(festController.updateStatus)
);

festsRouter.delete(
    "/:festId",
    requireAdmin,
    requireDeveloper,
    validateRequest(festIdParamsSchema, "params"),
    asyncHandler(festController.remove)
);

// GET /fests/:festId/admins - Admins of a fest; fest admins only see their own fest
festsRouter.get(
    "/:festId/admins",
    authenticate,
    validateRequest(festIdParamsSchema, "params"),
    requireFestAdmin("festId"),
    asyncHandler(adminController.listByFest)
);

export { festsRouter };
