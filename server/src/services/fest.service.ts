import crypto from "crypto";
import { and, count, desc, eq, ilike, or } from "drizzle-orm";

import { db } from "@/db/schema";
import { fests, type Fest } from "@/db/schema/fest";
import { createError } from "@/middlewares";

export interface ListFestsFilter {
    page?: number;
    limit?: number;
    status?: "ACTIVE" | "DRAFT" | "EXPIRED";
    search?: string;
}

export interface CreateFestInput {
    name: string;
    tagline?: string;
    logo?: string;
    description?: string;
    startDate: Date;
    endDate: Date;
    status?: "ACTIVE" | "DRAFT" | "EXPIRED";
    registrationFee?: number;
    collegeStatus?: "BLACKLISTED" | "ALLOWED" | "OTHER";
    society?: string[];
}

export type UpdateFestInput = Partial<{
    name: string;
    tagline: string | null;
    logo: string | null;
    description: string | null;
    startDate: Date;
    endDate: Date;
    status: "ACTIVE" | "DRAFT" | "EXPIRED";
    registrationFee: number | null;
    collegeStatus: "BLACKLISTED" | "ALLOWED" | "OTHER";
    society: string[];
}>;

export class FestService {
    public async listFests(filter: ListFestsFilter = {}) {
        const page = filter.page ?? 1;
        const limit = filter.limit ?? 20;
        const offset = (page - 1) * limit;

        const conditions = [];
        if (filter.status) {
            conditions.push(eq(fests.status, filter.status));
        }
        if (filter.search) {
            const pattern = `%${filter.search}%`;
            conditions.push(or(ilike(fests.name, pattern), ilike(fests.tagline, pattern)));
        }

        const whereClause = conditions.length > 0 ? and(...conditions) : undefined;

        const [items, totalResult] = await Promise.all([
            db
                .select()
                .from(fests)
                .where(whereClause)
                .orderBy(desc(fests.startDate))
                .limit(limit)
                .offset(offset),
            db.select({ value: count() }).from(fests).where(whereClause),
        ]);

        return {
            items,
            total: Number(totalResult[0]?.value ?? 0),
            page,
            limit,
        };
    }

    public async getFestById(id: string): Promise<Fest> {
        const rows = await db.select().from(fests).where(eq(fests.id, id)).limit(1);
        if (rows.length === 0) {
            throw createError.notFound("Fest not found");
        }
        return rows[0];
    }

    public async createFest(input: CreateFestInput): Promise<Fest> {
        const id = `fest_${crypto.randomUUID().slice(0, 8)}`;
        const now = new Date();
        const [created] = await db
            .insert(fests)
            .values({
                id,
                name: input.name,
                tagline: input.tagline ?? null,
                logo: input.logo ?? null,
                description: input.description ?? null,
                startDate: input.startDate,
                endDate: input.endDate,
                status: input.status ?? "DRAFT",
                registrationFee: input.registrationFee ?? 0,
                collegeStatus: input.collegeStatus ?? "ALLOWED",
                society: input.society ?? [],
                createdAt: now,
                updatedAt: now,
            })
            .returning();

        return created;
    }

    public async updateFest(id: string, input: UpdateFestInput): Promise<Fest> {
        const existing = await this.getFestById(id);
        const startDate = input.startDate ?? existing.startDate;
        const endDate = input.endDate ?? existing.endDate;

        if (endDate < startDate) {
            throw createError.badRequest("endDate must be on or after startDate");
        }

        const [updated] = await db
            .update(fests)
            .set({
                ...input,
                updatedAt: new Date(),
            })
            .where(eq(fests.id, id))
            .returning();

        return updated;
    }

    public async updateFestStatus(
        id: string,
        status: "ACTIVE" | "DRAFT" | "EXPIRED"
    ): Promise<Fest> {
        await this.getFestById(id);
        const [updated] = await db
            .update(fests)
            .set({ status, updatedAt: new Date() })
            .where(eq(fests.id, id))
            .returning();

        return updated;
    }

    public async deleteFest(id: string): Promise<void> {
        await this.getFestById(id);
        await db.delete(fests).where(eq(fests.id, id));
    }
}

export const festService = new FestService();
