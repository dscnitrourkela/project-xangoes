/**
 * Creates the sponsors table if missing and idempotently seeds all 10
 * hardcoded NITRUTSAV 2027 sponsors from project-armin into Supabase.
 *
 * Usage: npm run seed:sponsors
 */
import { eq, sql } from 'drizzle-orm';

import { db } from '../src/db/schema';
import { sponsors } from '../src/db/schema/sponsor';

const FEST_ID = 'nitrutsav-2027';

const NITRUTSAV_SPONSORS = [
    // Platinum (1)
    { id: 'spn-nu-gaylords', name: 'Gaylords Group', tier: 'PLATINUM' as const, size: 'lg' as const, priority: 1, subtitle: null, role: null },

    // Gold (4)
    { id: 'spn-nu-hpcl', name: 'HPCL', tier: 'GOLD' as const, size: 'md' as const, priority: 2, subtitle: null, role: null },
    { id: 'spn-nu-ohpc', name: 'OHPC Ltd', tier: 'GOLD' as const, size: 'sm' as const, priority: 3, subtitle: null, role: null },
    { id: 'spn-nu-neelam', name: 'Hotel Neelam', tier: 'GOLD' as const, size: 'sm' as const, priority: 4, subtitle: null, role: null },
    { id: 'spn-nu-ocac', name: 'OCAC', tier: 'GOLD' as const, size: 'md' as const, priority: 5, subtitle: 'Odisha Computer Application Centre', role: null },

    // Partners (5)
    { id: 'spn-nu-sbi', name: 'SBI', tier: 'PARTNER' as const, size: 'md' as const, priority: 6, subtitle: null, role: 'Transaction partner' },
    { id: 'spn-nu-gail', name: 'GAIL', tier: 'PARTNER' as const, size: 'md' as const, priority: 7, subtitle: null, role: 'Energy partner' },
    { id: 'spn-nu-rourkela-shines', name: 'Rourkela Shines', tier: 'PARTNER' as const, size: 'sm' as const, priority: 8, subtitle: null, role: 'Media partner' },
    { id: 'spn-nu-easemytrip', name: 'EaseMyTrip', tier: 'PARTNER' as const, size: 'sm' as const, priority: 9, subtitle: null, role: 'Travel partner' },
    { id: 'spn-nu-odisha-shines', name: 'Odisha Shines', tier: 'PARTNER' as const, size: 'sm' as const, priority: 10, subtitle: null, role: 'Media partner' },
];

async function main() {
    // Ensure enums and table exist cleanly (safe to re-run)
    await db.execute(sql`
        DO $$ BEGIN
            CREATE TYPE "sponsor_tier" AS ENUM ('PLATINUM', 'GOLD', 'PARTNER');
        EXCEPTION WHEN duplicate_object THEN NULL;
        END $$;
    `);
    await db.execute(sql`
        DO $$ BEGIN
            CREATE TYPE "sponsor_size" AS ENUM ('lg', 'md', 'sm');
        EXCEPTION WHEN duplicate_object THEN NULL;
        END $$;
    `);
    await db.execute(sql`
        CREATE TABLE IF NOT EXISTS "sponsors" (
            "id" varchar(255) PRIMARY KEY NOT NULL,
            "fest_id" varchar(255) NOT NULL,
            "name" varchar(255) NOT NULL,
            "subtitle" varchar(255),
            "role" varchar(255),
            "logo" text,
            "website" text,
            "tier" "sponsor_tier" DEFAULT 'PARTNER' NOT NULL,
            "size" "sponsor_size" DEFAULT 'md' NOT NULL,
            "priority" integer DEFAULT 1 NOT NULL,
            "created_at" timestamp DEFAULT now() NOT NULL,
            "updated_at" timestamp DEFAULT now() NOT NULL
        );
    `);

    const now = new Date();
    for (const spn of NITRUTSAV_SPONSORS) {
        const existing = await db.select().from(sponsors).where(eq(sponsors.id, spn.id)).limit(1);
        if (existing.length === 0) {
            await db.insert(sponsors).values({
                id: spn.id,
                festID: FEST_ID,
                name: spn.name,
                subtitle: spn.subtitle,
                role: spn.role,
                tier: spn.tier,
                size: spn.size,
                priority: spn.priority,
                createdAt: now,
                updatedAt: now,
            });
            console.log(`  + Seeded sponsor: ${spn.name} (${spn.tier})`);
        } else {
            await db
                .update(sponsors)
                .set({
                    name: spn.name,
                    subtitle: spn.subtitle,
                    role: spn.role,
                    tier: spn.tier,
                    size: spn.size,
                    priority: spn.priority,
                    updatedAt: now,
                })
                .where(eq(sponsors.id, spn.id));
            console.log(`  ~ Updated sponsor: ${spn.name} (${spn.tier})`);
        }
    }

    console.log('\nDone! 10 NITRUTSAV 2027 sponsors are seeded.');
}

main()
    .catch((err) => {
        console.error('Sponsor seed failed:', err?.message ?? err);
        process.exitCode = 1;
    })
    .finally(() => process.exit());
