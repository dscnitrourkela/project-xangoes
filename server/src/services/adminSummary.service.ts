import { and, count, desc, eq, ilike, or, sum } from "drizzle-orm";

import { db } from "@/db/schema";
import { clubs } from "@/db/schema/club";
import { events } from "@/db/schema/event";
import { eventRegistrations } from "@/db/schema/eventRegistration";
import { fests } from "@/db/schema/fest";
import { teams } from "@/db/schema/team";
import { transactions } from "@/db/schema/transaction";
import { users } from "@/db/schema/user";

export interface AdminRegistrationsFilter {
    page?: number;
    limit?: number;
    status?: "PENDING" | "CONFIRMED" | "CANCELLED";
    eventID?: string;
    search?: string;
}

export class AdminSummaryService {
    public async getOperationalSummary() {
        const [
            totalFestsRes,
            activeFestsRes,
            totalEventsRes,
            activeEventsRes,
            totalClubsRes,
            totalRegistrationsRes,
            confirmedRegistrationsRes,
            totalTeamsRes,
            verifiedTxRes,
            pendingTxRes,
            verifiedRevenueRes,
        ] = await Promise.all([
            db.select({ value: count() }).from(fests),
            db.select({ value: count() }).from(fests).where(eq(fests.status, "ACTIVE")),
            db.select({ value: count() }).from(events),
            db.select({ value: count() }).from(events).where(eq(events.status, "ACTIVE")),
            db.select({ value: count() }).from(clubs),
            db.select({ value: count() }).from(eventRegistrations),
            db
                .select({ value: count() })
                .from(eventRegistrations)
                .where(eq(eventRegistrations.status, "CONFIRMED")),
            db.select({ value: count() }).from(teams),
            db.select({ value: count() }).from(transactions).where(eq(transactions.isVerified, true)),
            db.select({ value: count() }).from(transactions).where(eq(transactions.isVerified, false)),
            db
                .select({ value: sum(transactions.amount) })
                .from(transactions)
                .where(eq(transactions.isVerified, true)),
        ]);

        const verifiedCount = Number(verifiedTxRes[0]?.value ?? 0);
        const pendingCount = Number(pendingTxRes[0]?.value ?? 0);
        const totalTx = verifiedCount + pendingCount;

        return {
            fests: {
                total: Number(totalFestsRes[0]?.value ?? 0),
                active: Number(activeFestsRes[0]?.value ?? 0),
            },
            events: {
                total: Number(totalEventsRes[0]?.value ?? 0),
                active: Number(activeEventsRes[0]?.value ?? 0),
            },
            clubs: {
                total: Number(totalClubsRes[0]?.value ?? 0),
            },
            registrations: {
                total: Number(totalRegistrationsRes[0]?.value ?? 0),
                confirmed: Number(confirmedRegistrationsRes[0]?.value ?? 0),
            },
            teams: {
                total: Number(totalTeamsRes[0]?.value ?? 0),
            },
            transactions: {
                verified: verifiedCount,
                pending: pendingCount,
                total: totalTx,
                verifiedRevenue: Number(verifiedRevenueRes[0]?.value ?? 0),
            },
        };
    }

    public async listRegistrations(filter: AdminRegistrationsFilter = {}) {
        const page = filter.page ?? 1;
        const limit = filter.limit ?? 20;
        const offset = (page - 1) * limit;

        const conditions = [];
        if (filter.status) {
            conditions.push(eq(eventRegistrations.status, filter.status));
        }
        if (filter.eventID) {
            conditions.push(eq(eventRegistrations.eventID, filter.eventID));
        }
        if (filter.search) {
            const pattern = `%${filter.search}%`;
            conditions.push(
                or(
                    ilike(users.name, pattern),
                    ilike(users.email, pattern),
                    ilike(users.rollNumber, pattern),
                    ilike(events.name, pattern)
                )
            );
        }

        const whereClause = conditions.length > 0 ? and(...conditions) : undefined;

        const [rows, totalResult] = await Promise.all([
            db
                .select({
                    id: eventRegistrations.id,
                    status: eventRegistrations.status,
                    createdAt: eventRegistrations.createdAt,
                    eventID: eventRegistrations.eventID,
                    eventName: events.name,
                    userID: eventRegistrations.userID,
                    studentName: users.name,
                    studentEmail: users.email,
                    rollNumber: users.rollNumber,
                    college: users.college,
                    hasPaid: users.hasPaid,
                    teamID: eventRegistrations.teamID,
                    teamName: teams.name,
                })
                .from(eventRegistrations)
                .leftJoin(users, eq(eventRegistrations.userID, users.id))
                .leftJoin(events, eq(eventRegistrations.eventID, events.id))
                .leftJoin(teams, eq(eventRegistrations.teamID, teams.id))
                .where(whereClause)
                .orderBy(desc(eventRegistrations.createdAt))
                .limit(limit)
                .offset(offset),
            db
                .select({ value: count() })
                .from(eventRegistrations)
                .leftJoin(users, eq(eventRegistrations.userID, users.id))
                .leftJoin(events, eq(eventRegistrations.eventID, events.id))
                .where(whereClause),
        ]);

        return {
            items: rows,
            total: Number(totalResult[0]?.value ?? 0),
            page,
            limit,
        };
    }
}

export const adminSummaryService = new AdminSummaryService();
