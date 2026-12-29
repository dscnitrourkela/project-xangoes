import crypto from "crypto";
import { and, asc, count, eq, ilike, or } from "drizzle-orm";

import { db } from "@/db/schema";
import { events, type Event } from "@/db/schema/event";
import { createError } from "@/middlewares";

export type EventStatus = "ACTIVE" | "DRAFT" | "EXPIRED";
export type RepeatDay =
    | "MONDAY"
    | "TUESDAY"
    | "WEDNESDAY"
    | "THURSDAY"
    | "FRIDAY"
    | "SATURDAY"
    | "SUNDAY";

export interface ListEventsFilter {
    page?: number;
    limit?: number;
    status?: EventStatus;
    clubId?: string;
    type?: string;
    search?: string;
}

export interface CreateEventInput {
    name: string;
    subHeading?: string;
    prizeMoney?: unknown;
    type?: string;
    description: string;
    poster: string;
    rules: string[];
    location?: string;
    startDate: Date;
    endDate?: Date;
    clubId?: string;
    contact: string[];
    pocID: string[];
    weekly?: boolean;
    repeatDay?: RepeatDay;
    priority?: number;
    status?: EventStatus;
}

export type UpdateEventInput = Partial<{
    name: string;
    subHeading: string | null;
    prizeMoney: unknown | null;
    type: string | null;
    description: string;
    poster: string;
    rules: string[];
    location: string | null;
    startDate: Date;
    endDate: Date | null;
    clubId: string | null;
    contact: string[];
    pocID: string[];
    weekly: boolean;
    repeatDay: RepeatDay | null;
    priority: number;
    status: EventStatus;
}>;

export class EventService {
    public async listEvents(filter: ListEventsFilter = {}) {
        const page = filter.page ?? 1;
        const limit = filter.limit ?? 20;
        const offset = (page - 1) * limit;

        const conditions = [];
        if (filter.status) {
            conditions.push(eq(events.status, filter.status));
        }
        if (filter.clubId) {
            conditions.push(eq(events.clubId, filter.clubId));
        }
        if (filter.type) {
            conditions.push(ilike(events.type, filter.type));
        }
        if (filter.search) {
            const pattern = `%${filter.search}%`;
            conditions.push(
                or(
                    ilike(events.name, pattern),
                    ilike(events.subHeading, pattern),
                    ilike(events.description, pattern)
                )
            );
        }

        const whereClause = conditions.length > 0 ? and(...conditions) : undefined;

        const [items, totalResult] = await Promise.all([
            db
                .select()
                .from(events)
                .where(whereClause)
                .orderBy(asc(events.priority), asc(events.startDate))
                .limit(limit)
                .offset(offset),
            db.select({ value: count() }).from(events).where(whereClause),
        ]);

        return {
            items,
            total: Number(totalResult[0]?.value ?? 0),
            page,
            limit,
        };
    }

    public async getEventById(id: string): Promise<Event> {
        const rows = await db.select().from(events).where(eq(events.id, id)).limit(1);
        if (rows.length === 0) {
            throw createError.notFound("Event not found");
        }
        return rows[0];
    }

    public async createEvent(input: CreateEventInput): Promise<Event> {
        const id = `evt_${crypto.randomUUID().slice(0, 8)}`;
        const now = new Date();
        const [created] = await db
            .insert(events)
            .values({
                id,
                name: input.name,
                subHeading: input.subHeading ?? null,
                prizeMoney: input.prizeMoney ?? null,
                type: input.type ?? null,
                description: input.description,
                poster: input.poster,
                rules: input.rules ?? [],
                location: input.location ?? null,
                startDate: input.startDate,
                endDate: input.endDate ?? null,
                clubId: input.clubId ?? null,
                contact: input.contact ?? [],
                pocID: input.pocID ?? [],
                weekly: input.weekly ?? false,
                repeatDay: input.repeatDay ?? null,
                priority: input.priority ?? 1,
                status: input.status ?? "DRAFT",
                createdAt: now,
                updatedAt: now,
            })
            .returning();

        return created;
    }

    public async updateEvent(id: string, input: UpdateEventInput): Promise<Event> {
        const existing = await this.getEventById(id);
        const startDate = input.startDate ?? existing.startDate;
        const endDate = input.endDate === undefined ? existing.endDate : input.endDate;

        if (endDate && endDate < startDate) {
            throw createError.badRequest("endDate must be on or after startDate");
        }

        const weekly = input.weekly ?? existing.weekly;
        const repeatDay = input.repeatDay === undefined ? existing.repeatDay : input.repeatDay;
        if (weekly && !repeatDay) {
            throw createError.badRequest("repeatDay is required when weekly is true");
        }

        const [updated] = await db
            .update(events)
            .set({
                ...input,
                updatedAt: new Date(),
            })
            .where(eq(events.id, id))
            .returning();

        return updated;
    }

    public async updateEventStatus(id: string, status: EventStatus): Promise<Event> {
        await this.getEventById(id);
        const [updated] = await db
            .update(events)
            .set({ status, updatedAt: new Date() })
            .where(eq(events.id, id))
            .returning();

        return updated;
    }

    public async deleteEvent(id: string): Promise<void> {
        await this.getEventById(id);
        await db.delete(events).where(eq(events.id, id));
    }
}

export const eventService = new EventService();
