import { boolean, pgEnum, pgTable, text, timestamp, varchar } from "drizzle-orm/pg-core";

export const notificationTypeEnum = pgEnum("notification_type", [
    "REGISTRATION",
    "TEAM_INVITE",
    "PAYMENT",
    "EVENT",
    "SYSTEM",
]);

export const notifications = pgTable("notifications", {
    id: varchar("id", { length: 255 }).primaryKey(),
    userID: varchar("user_id", { length: 255 }).notNull(),
    title: varchar("title", { length: 255 }).notNull(),
    message: text("message").notNull(),
    type: notificationTypeEnum("type").notNull().default("SYSTEM"),
    isRead: boolean("is_read").notNull().default(false),
    link: varchar("link", { length: 500 }),
    createdAt: timestamp("created_at").notNull().defaultNow(),
});

export type Notification = typeof notifications.$inferSelect;
export type NewNotification = typeof notifications.$inferInsert;
