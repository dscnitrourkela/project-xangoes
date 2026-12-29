/**
 * Idempotently registers the NITRUTSAV 2027 fest, its club container,
 * and all 7 hardcoded events from project-armin into PostgreSQL.
 *
 * Usage: npm run seed:nitrutsav
 */
import { eq } from 'drizzle-orm';

import { db } from '../src/db/schema';
import { clubs } from '../src/db/schema/club';
import { events } from '../src/db/schema/event';
import { fests } from '../src/db/schema/fest';

const FEST_ID = 'nitrutsav-2027';
const CLUB_ID = 'club-nitrutsav-2027';

const OFFICIAL_INFO_LINK = {
    href: 'https://drive.google.com/drive/folders/1mhJPIqkhvivsAPsKli1a7xEq2tXqdt91',
    label: 'Official event information',
};

const NITRUTSAV_EVENTS = [
    // Day 1 — 2027-02-05
    {
        id: 'evt-nitrutsav-mun',
        name: 'MUN',
        subHeading: 'Model United Nations',
        type: 'Literary',
        location: 'Main Seminar Hall',
        startDate: new Date('2027-02-05T10:00:00+05:30'),
        description:
            'Debate, negotiate and draft resolutions with delegates from across the country.',
        poster: '/assets/events/mun-artwork.png',
        rules: ['Follow MUN parliamentary procedure.', 'Formal attire required.'],
        priority: 1,
        prizeMoney: {
            day: '1',
            time: '10:00 AM',
            sortMinutes: 600,
            color: '#ffbd35',
            ink: 'dark',
            artwork: '/assets/events/mun-artwork.png',
        },
    },
    {
        id: 'evt-nitrutsav-lalkaar',
        name: 'Lalkaar',
        subHeading: 'Street play',
        type: 'Theatre',
        location: 'SAC Lawn',
        startDate: new Date('2027-02-05T14:30:00+05:30'),
        description:
            'A nukkad natak competition where teams use street theatre to bring real-life issues and social messages to the crowd.',
        poster: '/assets/events/lalkaar-artwork.png',
        rules: ['Refer to official event information for time limits and team rules.'],
        priority: 2,
        prizeMoney: {
            day: '1',
            time: '2:30 PM',
            sortMinutes: 870,
            color: '#e76832',
            ink: 'dark',
            artwork: '/assets/events/lalkaar-artwork.png',
            link: OFFICIAL_INFO_LINK,
        },
    },
    {
        id: 'evt-nitrutsav-open-mic',
        name: 'Open Mic',
        subHeading: 'Performance',
        type: 'Performance',
        location: 'Amphitheatre',
        startDate: new Date('2027-02-05T18:00:00+05:30'),
        description:
            'Music, mimicry, poetry and stand-up under the evening lights. Event details are pending.',
        poster: 'https://placehold.co/600x800/5c478e/ffffff?text=Open+Mic',
        rules: ['Event details are pending.'],
        priority: 3,
        prizeMoney: {
            day: '1',
            time: '6:00 PM',
            sortMinutes: 1080,
            color: '#5c478e',
            ink: 'light',
        },
    },

    // Day 2 — 2027-02-06
    {
        id: 'evt-nitrutsav-spotlight',
        name: 'Spotlight',
        subHeading: 'Monoact',
        type: 'Theatre',
        location: 'BBA Auditorium',
        startDate: new Date('2027-02-06T11:00:00+05:30'),
        description:
            'One performer, one stage, one round. Bring drama, satire or a story of your own.',
        poster: '/assets/events/spotlight-artwork.png',
        rules: ['Solo performance, single round. Refer to official event information.'],
        priority: 4,
        prizeMoney: {
            day: '2',
            time: '11:00 AM',
            sortMinutes: 660,
            color: '#57409a',
            ink: 'light',
            artwork: '/assets/events/spotlight-artwork.png',
            link: OFFICIAL_INFO_LINK,
        },
    },
    {
        id: 'evt-nitrutsav-breakbeats',
        name: 'Breakbeats',
        subHeading: 'Street dance',
        type: 'Dance',
        location: 'Main Stage',
        startDate: new Date('2027-02-06T17:00:00+05:30'),
        description: 'A 1 vs 1 Open Style and 3 vs 3 All Style street dance battle.',
        poster: '/assets/events/breakbeats-artwork.png',
        rules: ['1 vs 1 Open Style and 3 vs 3 All Style formats.'],
        priority: 5,
        prizeMoney: {
            day: '2',
            time: '5:00 PM',
            sortMinutes: 1020,
            color: '#c22b60',
            ink: 'light',
            artwork: '/assets/events/breakbeats-artwork.png',
            link: OFFICIAL_INFO_LINK,
        },
    },

    // Day 3 — 2027-02-07
    {
        id: 'evt-nitrutsav-fashionista',
        name: 'Fashionista',
        subHeading: 'Fashion',
        type: 'Fashion',
        location: 'Main Stage',
        startDate: new Date('2027-02-07T16:30:00+05:30'),
        description:
            'Runway event celebrating bold style and Indian maximalist couture. Event details are pending.',
        poster: 'https://placehold.co/600x800/d05e48/1a1a1a?text=Fashionista',
        rules: ['Event details are pending.'],
        priority: 6,
        prizeMoney: {
            day: '3',
            time: '4:30 PM',
            sortMinutes: 990,
            color: '#d05e48',
            ink: 'dark',
        },
    },
    {
        id: 'evt-nitrutsav-footloose',
        name: 'Footloose',
        subHeading: 'Flagship dance',
        type: 'Dance',
        location: 'Main Stage',
        startDate: new Date('2027-02-07T19:30:00+05:30'),
        description:
            'NITR’s flagship dance event welcomes solos, duets and full crews across dance styles.',
        poster: '/assets/events/footloose-artwork.png',
        rules: ['Open to solos, duets and crews. Refer to official event information.'],
        priority: 7,
        prizeMoney: {
            day: '3',
            time: '7:30 PM',
            sortMinutes: 1170,
            color: '#007d70',
            ink: 'light',
            artwork: '/assets/events/footloose-artwork.png',
            link: OFFICIAL_INFO_LINK,
        },
    },
] as const;

async function main() {
    const now = new Date();

    // 1. Upsert NITRUTSAV 2027 fest
    const existingFest = await db
        .select()
        .from(fests)
        .where(eq(fests.id, FEST_ID))
        .limit(1);

    if (existingFest.length === 0) {
        await db.insert(fests).values({
            id: FEST_ID,
            name: 'NITRUTSAV 2027',
            tagline: 'Indian Maximalism, culture, creativity, and chaos at NIT Rourkela.',
            description:
                'NITRUTSAV 2027 — A celebration of Indian Maximalism, culture, creativity, and chaos at NIT Rourkela.',
            startDate: new Date('2027-02-05T09:00:00+05:30'),
            endDate: new Date('2027-02-07T23:59:59+05:30'),
            status: 'ACTIVE',
            registrationFee: 0,
            collegeStatus: 'ALLOWED',
            society: ['SAC', 'Cultural Society', 'Literary Society'],
            createdAt: now,
            updatedAt: now,
        });
        console.log(`Created fest: ${FEST_ID}`);
    } else {
        await db
            .update(fests)
            .set({
                name: 'NITRUTSAV 2027',
                status: 'ACTIVE',
                updatedAt: now,
            })
            .where(eq(fests.id, FEST_ID));
        console.log(`Fest already exists (updated timestamp/status): ${FEST_ID}`);
    }

    // 2. Upsert NITRUTSAV club container linked to its event IDs
    const eventIds = NITRUTSAV_EVENTS.map((e) => e.id);
    const existingClub = await db
        .select()
        .from(clubs)
        .where(eq(clubs.id, CLUB_ID))
        .limit(1);

    if (existingClub.length === 0) {
        await db.insert(clubs).values({
            id: CLUB_ID,
            name: 'NITRUTSAV',
            subType: 'CULTURAL',
            description: 'Official NITRUTSAV 2027 festival events container.',
            events: eventIds,
            createdAt: now,
            updatedAt: now,
        });
        console.log(`Created club: ${CLUB_ID}`);
    } else {
        await db
            .update(clubs)
            .set({ events: eventIds, updatedAt: now })
            .where(eq(clubs.id, CLUB_ID));
        console.log(`Club already exists (synced event IDs): ${CLUB_ID}`);
    }

    // 3. Upsert all 7 hardcoded events
    for (const evt of NITRUTSAV_EVENTS) {
        const existing = await db
            .select()
            .from(events)
            .where(eq(events.id, evt.id))
            .limit(1);

        if (existing.length === 0) {
            await db.insert(events).values({
                id: evt.id,
                name: evt.name,
                subHeading: evt.subHeading,
                type: evt.type,
                location: evt.location,
                startDate: evt.startDate,
                description: evt.description,
                poster: evt.poster,
                rules: [...evt.rules],
                clubId: CLUB_ID,
                contact: [],
                pocID: [],
                weekly: false,
                priority: evt.priority,
                status: 'ACTIVE',
                prizeMoney: evt.prizeMoney,
                createdAt: now,
                updatedAt: now,
            });
            console.log(`  + Seeded event: ${evt.name} (${evt.id})`);
        } else {
            await db
                .update(events)
                .set({
                    name: evt.name,
                    subHeading: evt.subHeading,
                    type: evt.type,
                    location: evt.location,
                    startDate: evt.startDate,
                    description: evt.description,
                    poster: evt.poster,
                    rules: [...evt.rules],
                    clubId: CLUB_ID,
                    priority: evt.priority,
                    status: 'ACTIVE',
                    prizeMoney: evt.prizeMoney,
                    updatedAt: now,
                })
                .where(eq(events.id, evt.id));
            console.log(`  ~ Updated event: ${evt.name} (${evt.id})`);
        }
    }

    console.log('\nDone! NITRUTSAV 2027 and 7 events are seeded.');
}

main()
    .catch((err) => {
        console.error('Seed failed:', err?.message ?? err);
        process.exitCode = 1;
    })
    .finally(() => process.exit());
