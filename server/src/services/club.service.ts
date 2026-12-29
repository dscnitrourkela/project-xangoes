import crypto from "crypto";
import { and, count, asc, eq, ilike } from "drizzle-orm";

import { db } from "@/db/schema";
import { clubs, type Club } from "@/db/schema/club";
import { createError } from "@/middlewares";

export type ClubSubType = "TECHNICAL" | "CULTURAL" | "SPORTS" | "HACKATHON" | "LITERARY" | "FMS";

export interface ListClubsFilter {
    page?: number;
    limit?: number;
    subType?: ClubSubType;
    search?: string;
}

export interface CreateClubInput {
    name: string;
    subType: ClubSubType;
    description?: string;
    logo?: string;
}

export type UpdateClubInput = Partial<{
    name: string;
    subType: ClubSubType;
    description: string | null;
    logo: string | null;
}>;

export class ClubService {
    public async listClubs(filter: ListClubsFilter = {}) {
        const page = filter.page ?? 1;
        const limit = filter.limit ?? 20;
        const offset = (page - 1) * limit;

        const conditions = [];
        if (filter.subType) {
            conditions.push(eq(clubs.subType, filter.subType));
        }
        if (filter.search) {
            conditions.push(ilike(clubs.name, `%${filter.search}%`));
        }

        const whereClause = conditions.length > 0 ? and(...conditions) : undefined;

        const [items, totalResult] = await Promise.all([
            db
                .select()
                .from(clubs)
                .where(whereClause)
                .orderBy(asc(clubs.name))
                .limit(limit)
                .offset(offset),
            db.select({ value: count() }).from(clubs).where(whereClause),
        ]);

        return {
            items,
            total: Number(totalResult[0]?.value ?? 0),
            page,
            limit,
        };
    }

    public async getClubById(id: string): Promise<Club> {
        const rows = await db.select().from(clubs).where(eq(clubs.id, id)).limit(1);
        if (rows.length === 0) {
            throw createError.notFound("Club not found");
        }
        return rows[0];
    }

    public async createClub(input: CreateClubInput): Promise<Club> {
        const id = `club_${crypto.randomUUID().slice(0, 8)}`;
        const now = new Date();
        const [created] = await db
            .insert(clubs)
            .values({
                id,
                name: input.name,
                subType: input.subType,
                description: input.description ?? null,
                logo: input.logo ?? null,
                events: [],
                createdAt: now,
                updatedAt: now,
            })
            .returning();

        return created;
    }

    public async updateClub(id: string, input: UpdateClubInput): Promise<Club> {
        await this.getClubById(id);
        const [updated] = await db
            .update(clubs)
            .set({
                ...input,
                updatedAt: new Date(),
            })
            .where(eq(clubs.id, id))
            .returning();

        return updated;
    }

    public async deleteClub(id: string): Promise<void> {
        await this.getClubById(id);
        await db.delete(clubs).where(eq(clubs.id, id));
    }
}

export const clubService = new ClubService();
