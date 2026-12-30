import crypto from "crypto";
import { and, asc, eq } from "drizzle-orm";
import { Hono } from "hono";
import { z } from "zod";

import { db } from "@/db/schema";
import { sponsors } from "@/db/schema/sponsor";
import {
    asyncHandler,
    createError,
    requireAdmin,
    sendCreated,
    sendNoContent,
    sendSuccess,
    validateRequest,
} from "@/middlewares";

const tierValues = ["PLATINUM", "GOLD", "PARTNER"] as const;
const sizeValues = ["lg", "md", "sm"] as const;

const createSponsorSchema = z.object({
    festID: z.string().trim().min(1, "festID is required"),
    name: z.string().trim().min(1, "Sponsor name is required").max(255),
    subtitle: z.string().trim().max(255).nullable().optional(),
    role: z.string().trim().max(255).nullable().optional(),
    logo: z.string().trim().nullable().optional(),
    website: z.string().trim().nullable().optional(),
    tier: z.enum(tierValues).default("PARTNER"),
    size: z.enum(sizeValues).default("md"),
    priority: z.coerce.number().int().min(0).default(1),
});

const updateSponsorSchema = createSponsorSchema.partial();

const sponsorIdParamsSchema = z.object({
    id: z.string().min(1, "Sponsor ID is required"),
});

const listSponsorsQuerySchema = z.object({
    festID: z.string().trim().optional(),
    tier: z.enum(tierValues).optional(),
});

export const sponsorsRouter = new Hono();

// GET /sponsors - Public list of sponsors (filter by festID / tier)
sponsorsRouter.get(
    "/",
    validateRequest(listSponsorsQuerySchema, "query"),
    asyncHandler(async (c) => {
        const query = ((c.get("validatedQuery") as {
            festID?: string;
            tier?: (typeof tierValues)[number];
        } | undefined) ?? {
            festID: c.req.query("festID") || undefined,
            tier: (c.req.query("tier") as (typeof tierValues)[number]) || undefined,
        });

        const conditions = [];
        if (query.festID) conditions.push(eq(sponsors.festID, query.festID));
        if (query.tier) conditions.push(eq(sponsors.tier, query.tier));

        const items = await db
            .select()
            .from(sponsors)
            .where(conditions.length > 0 ? and(...conditions) : undefined)
            .orderBy(asc(sponsors.priority), asc(sponsors.name));

        return sendSuccess(c, items, "Sponsors retrieved successfully");
    })
);

// POST /sponsors - Admin / Super Admin creates sponsor (Fest Admins scoped to their festID)
sponsorsRouter.post(
    "/",
    requireAdmin,
    validateRequest(createSponsorSchema, "body"),
    asyncHandler(async (c) => {
        const admin = c.get("admin");
        const body = createSponsorSchema.parse(await c.req.json());

        if (!admin?.isSuperAdmin && admin?.festID !== body.festID) {
            throw createError.forbidden("You can only add sponsors to your assigned fest.");
        }

        const now = new Date();
        const [created] = await db
            .insert(sponsors)
            .values({
                id: `spn_${crypto.randomUUID().slice(0, 8)}`,
                festID: body.festID,
                name: body.name,
                subtitle: body.subtitle ?? null,
                role: body.role ?? null,
                logo: body.logo ?? null,
                website: body.website ?? null,
                tier: body.tier,
                size: body.size,
                priority: body.priority,
                createdAt: now,
                updatedAt: now,
            })
            .returning();

        return sendCreated(c, created, "Sponsor created successfully");
    })
);

// PUT /sponsors/:id - Admin / Super Admin updates sponsor
sponsorsRouter.put(
    "/:id",
    requireAdmin,
    validateRequest(sponsorIdParamsSchema, "params"),
    validateRequest(updateSponsorSchema, "body"),
    asyncHandler(async (c) => {
        const admin = c.get("admin");
        const id = c.req.param("id") ?? "";
        const body = updateSponsorSchema.parse(await c.req.json());

        const existing = await db.select().from(sponsors).where(eq(sponsors.id, id)).limit(1);
        if (existing.length === 0) throw createError.notFound("Sponsor not found");

        if (!admin?.isSuperAdmin && admin?.festID !== existing[0].festID) {
            throw createError.forbidden("You can only edit sponsors for your assigned fest.");
        }

        const [updated] = await db
            .update(sponsors)
            .set({ ...body, updatedAt: new Date() })
            .where(eq(sponsors.id, id))
            .returning();

        return sendSuccess(c, updated, "Sponsor updated successfully");
    })
);

// DELETE /sponsors/:id - Admin / Super Admin deletes sponsor
sponsorsRouter.delete(
    "/:id",
    requireAdmin,
    validateRequest(sponsorIdParamsSchema, "params"),
    asyncHandler(async (c) => {
        const admin = c.get("admin");
        const id = c.req.param("id") ?? "";

        const existing = await db.select().from(sponsors).where(eq(sponsors.id, id)).limit(1);
        if (existing.length === 0) throw createError.notFound("Sponsor not found");

        if (!admin?.isSuperAdmin && admin?.festID !== existing[0].festID) {
            throw createError.forbidden("You can only delete sponsors for your assigned fest.");
        }

        await db.delete(sponsors).where(eq(sponsors.id, id));
        return sendNoContent(c, "Sponsor deleted successfully");
    })
);
