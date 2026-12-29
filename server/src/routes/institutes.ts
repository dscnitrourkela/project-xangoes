import { Hono } from "hono";

import { instituteController } from "@/controllers/institute.controller";
import { asyncHandler, requireAdmin, validateRequest } from "@/middlewares";
import {
    createInstituteSchema,
    instituteIdParamsSchema,
    listInstitutesQuerySchema,
    updateInstituteSchema,
} from "@/middlewares/validators";

export const institutesRouter = new Hono();

institutesRouter.get(
    "/",
    validateRequest(listInstitutesQuerySchema, "query"),
    asyncHandler(instituteController.list)
);

institutesRouter.get(
    "/:id",
    validateRequest(instituteIdParamsSchema, "params"),
    asyncHandler(instituteController.getById)
);

institutesRouter.post(
    "/",
    requireAdmin,
    validateRequest(createInstituteSchema, "body"),
    asyncHandler(instituteController.create)
);

institutesRouter.put(
    "/:id",
    requireAdmin,
    validateRequest(instituteIdParamsSchema, "params"),
    validateRequest(updateInstituteSchema, "body"),
    asyncHandler(instituteController.update)
);

institutesRouter.delete(
    "/:id",
    requireAdmin,
    validateRequest(instituteIdParamsSchema, "params"),
    asyncHandler(instituteController.remove)
);
