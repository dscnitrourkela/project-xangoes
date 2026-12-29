import { Hono } from "hono";

import { adminOpsController } from "@/controllers/adminOps.controller";
import { asyncHandler, requireAdmin } from "@/middlewares";

export const adminOpsRouter = new Hono();

adminOpsRouter.use("*", requireAdmin);

adminOpsRouter.get("/summary", asyncHandler(adminOpsController.getSummary));
adminOpsRouter.get("/registrations", asyncHandler(adminOpsController.listRegistrations));
