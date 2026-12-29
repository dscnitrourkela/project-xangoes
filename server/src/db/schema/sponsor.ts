import { integer, pgEnum, pgTable, text, timestamp, varchar } from "drizzle-orm/pg-core";

export const sponsorTierEnum = pgEnum("sponsor_tier", [
    "PLATINUM",
    "GOLD",
    "PARTNER",
]);

export const sponsorSizeEnum = pgEnum("sponsor_size", ["lg", "md", "sm"]);

export const sponsors = pgTable("sponsors", {
    id: varchar("id", { length: 255 }).primaryKey(),
    festID: varchar("fest_id", { length: 255 }).notNull(),
    name: varchar("name", { length: 255 }).notNull(),
    subtitle: varchar("subtitle", { length: 255 }),
    role: varchar("role", { length: 255 }),
    logo: text("logo"),
    website: text("website"),
    tier: sponsorTierEnum("tier").notNull().default("PARTNER"),
    size: sponsorSizeEnum("size").notNull().default("md"),
    priority: integer("priority").notNull().default(1),
    createdAt: timestamp("created_at").notNull().defaultNow(),
    updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export type Sponsor = typeof sponsors.$inferSelect;
export type NewSponsor = typeof sponsors.$inferInsert;
