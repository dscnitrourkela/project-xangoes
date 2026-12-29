import { describe, expect, it } from "vitest";
import app from "@/app";
import {
    createFestSchema,
    createClubSchema,
    createEventSchema,
    createInstituteSchema,
} from "@/middlewares/validators";

describe("Catalog, Notifications & Admin Ops Validation", () => {
    it("validates createFestSchema date ordering", () => {
        const invalid = createFestSchema.safeParse({
            name: "Innovision 2026",
            startDate: "2026-11-10",
            endDate: "2026-11-08",
        });
        expect(invalid.success).toBe(false);

        const valid = createFestSchema.safeParse({
            name: "Innovision 2026",
            startDate: "2026-11-06",
            endDate: "2026-11-08",
            status: "ACTIVE",
            registrationFee: 499,
        });
        expect(valid.success).toBe(true);
    });

    it("validates createClubSchema subType enum", () => {
        const invalid = createClubSchema.safeParse({
            name: "Robotics",
            subType: "UNKNOWN_TYPE",
        });
        expect(invalid.success).toBe(false);

        const valid = createClubSchema.safeParse({
            name: "Robotics Society",
            subType: "TECHNICAL",
        });
        expect(valid.success).toBe(true);
    });

    it("validates createEventSchema weekly + repeatDay rule", () => {
        const invalidWeekly = createEventSchema.safeParse({
            name: "Weekly Coding",
            description: "Weekly competitive programming session",
            poster: "https://example.com/poster.png",
            rules: ["No plagiarism"],
            startDate: "2026-11-06",
            contact: ["9876543210"],
            pocID: ["user_1"],
            weekly: true,
        });
        expect(invalidWeekly.success).toBe(false);

        const validWeekly = createEventSchema.safeParse({
            name: "Weekly Coding",
            description: "Weekly competitive programming session",
            poster: "https://example.com/poster.png",
            rules: ["No plagiarism"],
            startDate: "2026-11-06",
            contact: ["9876543210"],
            pocID: ["user_1"],
            weekly: true,
            repeatDay: "SATURDAY",
        });
        expect(validWeekly.success).toBe(true);
    });

    it("validates createInstituteSchema", () => {
        const valid = createInstituteSchema.safeParse({
            name: "NIT Rourkela",
            description: "National Institute of Technology Rourkela",
            address: "Sector 1, Rourkela, Odisha",
            collegeStatus: "ALLOWED",
        });
        expect(valid.success).toBe(true);
    });
});

describe("Catalog, Notifications & Admin Ops HTTP Authorization", () => {
    it("POST /fests without admin credentials returns 403", async () => {
        const res = await app.request("/fests", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                name: "Test Fest",
                startDate: "2026-11-06",
                endDate: "2026-11-08",
            }),
        });
        expect(res.status).toBe(403);
    });

    it("POST /clubs without admin credentials returns 403", async () => {
        const res = await app.request("/clubs", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                name: "Test Club",
                subType: "TECHNICAL",
            }),
        });
        expect(res.status).toBe(403);
    });

    it("POST /events without admin credentials returns 403", async () => {
        const res = await app.request("/events", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                name: "Hackathon",
                description: "24h coding marathon",
                poster: "https://example.com/p.png",
                startDate: "2026-11-06",
            }),
        });
        expect(res.status).toBe(403);
    });

    it("POST /institutes without admin credentials returns 403", async () => {
        const res = await app.request("/institutes", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                name: "NIT Rourkela",
                description: "Institute",
                address: "Rourkela",
            }),
        });
        expect(res.status).toBe(403);
    });

    it("GET /notifications/me without auth returns 401", async () => {
        const res = await app.request("/notifications/me");
        expect(res.status).toBe(401);
    });

    it("GET /admin/summary without admin credentials returns 403", async () => {
        const res = await app.request("/admin/summary");
        expect(res.status).toBe(403);
    });

    it("GET /admin/registrations without admin credentials returns 403", async () => {
        const res = await app.request("/admin/registrations");
        expect(res.status).toBe(403);
    });

    it("POST /fests with admin header and invalid body returns 400", async () => {
        const res = await app.request("/fests", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "x-admin-id": "mock-admin-1",
            },
            body: JSON.stringify({
                name: "A",
                startDate: "2026-11-10",
                endDate: "2026-11-05",
            }),
        });
        expect(res.status).toBe(400);
    });

    it("GET /health returns 200 with healthy status", async () => {
        const res = await app.request("/health");
        expect(res.status).toBe(200);
        const body = await res.json();
        expect(body.success).toBe(true);
    });
});
