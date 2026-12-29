import crypto from "crypto";
import { and, count, desc, eq } from "drizzle-orm";

import { db } from "@/db/schema";
import { notifications, type Notification } from "@/db/schema/notification";
import { createError } from "@/middlewares";

export type NotificationType = "REGISTRATION" | "TEAM_INVITE" | "PAYMENT" | "EVENT" | "SYSTEM";

export interface CreateNotificationInput {
    userID: string;
    title: string;
    message: string;
    type?: NotificationType;
    link?: string;
}

export interface ListNotificationsFilter {
    page?: number;
    limit?: number;
    unreadOnly?: boolean;
}

export class NotificationService {
    public async createNotification(input: CreateNotificationInput): Promise<Notification> {
        const id = `notif_${crypto.randomUUID().slice(0, 8)}`;
        const [created] = await db
            .insert(notifications)
            .values({
                id,
                userID: input.userID,
                title: input.title,
                message: input.message,
                type: input.type ?? "SYSTEM",
                isRead: false,
                link: input.link ?? null,
                createdAt: new Date(),
            })
            .returning();

        return created;
    }

    public async notifySafely(input: CreateNotificationInput): Promise<void> {
        try {
            await this.createNotification(input);
        } catch {
            // Notification delivery failure should never block core domain mutations
        }
    }

    public async listUserNotifications(userId: string, filter: ListNotificationsFilter = {}) {
        const page = filter.page ?? 1;
        const limit = filter.limit ?? 20;
        const offset = (page - 1) * limit;

        const conditions = [eq(notifications.userID, userId)];
        if (filter.unreadOnly) {
            conditions.push(eq(notifications.isRead, false));
        }

        const whereClause = and(...conditions);

        const [items, totalResult, unreadResult] = await Promise.all([
            db
                .select()
                .from(notifications)
                .where(whereClause)
                .orderBy(desc(notifications.createdAt))
                .limit(limit)
                .offset(offset),
            db.select({ value: count() }).from(notifications).where(whereClause),
            db
                .select({ value: count() })
                .from(notifications)
                .where(and(eq(notifications.userID, userId), eq(notifications.isRead, false))),
        ]);

        return {
            items,
            total: Number(totalResult[0]?.value ?? 0),
            unreadCount: Number(unreadResult[0]?.value ?? 0),
            page,
            limit,
        };
    }

    public async markAsRead(userId: string, notificationId: string): Promise<Notification> {
        const existing = await db
            .select()
            .from(notifications)
            .where(eq(notifications.id, notificationId))
            .limit(1);

        if (existing.length === 0) {
            throw createError.notFound("Notification not found");
        }

        if (existing[0].userID !== userId) {
            throw createError.forbidden("You cannot modify another user's notification");
        }

        const [updated] = await db
            .update(notifications)
            .set({ isRead: true })
            .where(eq(notifications.id, notificationId))
            .returning();

        return updated;
    }

    public async markAllAsRead(userId: string): Promise<{ updated: number }> {
        const updated = await db
            .update(notifications)
            .set({ isRead: true })
            .where(and(eq(notifications.userID, userId), eq(notifications.isRead, false)))
            .returning();

        return { updated: updated.length };
    }
}

export const notificationService = new NotificationService();
