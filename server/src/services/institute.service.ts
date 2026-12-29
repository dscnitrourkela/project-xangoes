import crypto from "crypto";
import { and, asc, count, eq, ilike } from "drizzle-orm";

import { db } from "@/db/schema";
import { institutes, type Institute } from "@/db/schema/institute";
import { createError } from "@/middlewares";

export type CollegeStatus = "BLACKLISTED" | "ALLOWED" | "OTHER";

export interface ListInstitutesFilter {
    page?: number;
    limit?: number;
    collegeStatus?: CollegeStatus;
    search?: string;
}

export interface CreateInstituteInput {
    name: string;
    description: string;
    address: string;
    logo?: string;
    collegeStatus?: CollegeStatus;
}

export type UpdateInstituteInput = Partial<{
    name: string;
    description: string;
    address: string;
    logo: string | null;
    collegeStatus: CollegeStatus;
}>;

export class InstituteService {
    public async listInstitutes(filter: ListInstitutesFilter = {}) {
        const page = filter.page ?? 1;
        const limit = filter.limit ?? 50;
        const offset = (page - 1) * limit;

        const conditions = [];
        if (filter.collegeStatus) {
            conditions.push(eq(institutes.collegeStatus, filter.collegeStatus));
        }
        if (filter.search) {
            conditions.push(ilike(institutes.name, `%${filter.search}%`));
        }

        const whereClause = conditions.length > 0 ? and(...conditions) : undefined;

        const [items, totalResult] = await Promise.all([
            db
                .select()
                .from(institutes)
                .where(whereClause)
                .orderBy(asc(institutes.name))
                .limit(limit)
                .offset(offset),
            db.select({ value: count() }).from(institutes).where(whereClause),
        ]);

        return {
            items,
            total: Number(totalResult[0]?.value ?? 0),
            page,
            limit,
        };
    }

    public async getInstituteById(id: string): Promise<Institute> {
        const rows = await db.select().from(institutes).where(eq(institutes.id, id)).limit(1);
        if (rows.length === 0) {
            throw createError.notFound("Institute not found");
        }
        return rows[0];
    }

    public async createInstitute(input: CreateInstituteInput): Promise<Institute> {
        const id = `inst_${crypto.randomUUID().slice(0, 8)}`;
        const now = new Date();
        const [created] = await db
            .insert(institutes)
            .values({
                id,
                name: input.name,
                description: input.description,
                address: input.address,
                logo: input.logo ?? null,
                collegeStatus: input.collegeStatus ?? "ALLOWED",
                createdAt: now,
                updatedAt: now,
            })
            .returning();

        return created;
    }

    public async updateInstitute(id: string, input: UpdateInstituteInput): Promise<Institute> {
        await this.getInstituteById(id);
        const [updated] = await db
            .update(institutes)
            .set({
                ...input,
                updatedAt: new Date(),
            })
            .where(eq(institutes.id, id))
            .returning();

        return updated;
    }

    public async deleteInstitute(id: string): Promise<void> {
        await this.getInstituteById(id);
        await db.delete(institutes).where(eq(institutes.id, id));
    }
}

export const instituteService = new InstituteService();
