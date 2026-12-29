"use client";

import React, { useMemo, useState } from "react";
import { Check, Code2, Copy, CreditCard, Lock, Search, ShieldAlert, Terminal } from "lucide-react";

import { useAuth } from "@/context/auth-context";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { H1, P } from "@/components/ui/typography";

type HttpMethod = "GET" | "POST" | "PUT" | "PATCH" | "DELETE";

interface ApiEndpointDoc {
    category:
        | "Payment Gateway & Transactions"
        | "Fests"
        | "Events"
        | "Auth & Users"
        | "Registrations & Teams"
        | "Notifications & Health";
    method: HttpMethod;
    path: string;
    summary: string;
    auth: "Public" | "Participant" | "Fest Organiser" | "Developer";
    sampleBody?: string;
    notes?: string;
}

const API_BASE = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000").replace(/\/+$/, "");

const API_ENDPOINTS: ApiEndpointDoc[] = [
    // Payment Gateway & Transactions
    {
        category: "Payment Gateway & Transactions",
        method: "POST",
        path: "/transactions",
        summary: "Initiate a payment transaction for fest registration, merch, or an event.",
        auth: "Participant",
        sampleBody: JSON.stringify(
            { amount: 499, type: "REGISTRATION", festID: "nitrutsav-2027", comment: "Fest pass" },
            null,
            2
        ),
        notes: "Supports pluggable providers in server/src/services/payment/ (manual UPI or online gateway).",
    },
    {
        category: "Payment Gateway & Transactions",
        method: "POST",
        path: "/transactions/:id/evidence",
        summary: "Submit payment proof / gateway transaction reference for verification.",
        auth: "Participant",
        sampleBody: JSON.stringify(
            { transactionID: "UPI123456789", screenshot: "https://example.com/receipt.png" },
            null,
            2
        ),
    },
    {
        category: "Payment Gateway & Transactions",
        method: "GET",
        path: "/transactions/me",
        summary: "List the authenticated participant's transactions and payment status.",
        auth: "Participant",
    },
    {
        category: "Payment Gateway & Transactions",
        method: "GET",
        path: "/admin/transactions",
        summary: "List all transactions with filters (type, isVerified, page, limit).",
        auth: "Developer",
    },
    {
        category: "Payment Gateway & Transactions",
        method: "POST",
        path: "/admin/transactions/:id/review",
        summary: "Approve or reject a submitted payment transaction.",
        auth: "Developer",
        sampleBody: JSON.stringify(
            { action: "APPROVE", comment: "Verified in bank statement" },
            null,
            2
        ),
    },

    // Fests
    {
        category: "Fests",
        method: "GET",
        path: "/fests",
        summary: "List registered college fests (query: search, status, page, limit).",
        auth: "Public",
    },
    {
        category: "Fests",
        method: "GET",
        path: "/fests/:festId",
        summary: "Fetch a single fest by ID (e.g. /fests/nitrutsav-2027).",
        auth: "Public",
    },
    {
        category: "Fests",
        method: "POST",
        path: "/fests",
        summary: "Register a new college fest.",
        auth: "Developer",
        sampleBody: JSON.stringify(
            {
                name: "NITRUTSAV 2027",
                tagline: "Indian Maximalism at NIT Rourkela",
                startDate: "2027-02-05",
                endDate: "2027-02-07",
                registrationFee: 0,
                status: "ACTIVE",
            },
            null,
            2
        ),
    },
    {
        category: "Fests",
        method: "PUT",
        path: "/fests/:festId",
        summary: "Update fest description, tagline, logo, fee, or dates. Fest organisers are scoped to their own fest.",
        auth: "Fest Organiser",
        sampleBody: JSON.stringify(
            { description: "Updated festival description", tagline: "New tagline" },
            null,
            2
        ),
    },
    {
        category: "Fests",
        method: "PATCH",
        path: "/fests/:festId/status",
        summary: "Change fest lifecycle status (ACTIVE | DRAFT | EXPIRED).",
        auth: "Developer",
        sampleBody: JSON.stringify({ status: "ACTIVE" }, null, 2),
    },
    {
        category: "Fests",
        method: "DELETE",
        path: "/fests/:festId",
        summary: "Delete a fest record.",
        auth: "Developer",
    },

    // Events
    {
        category: "Events",
        method: "GET",
        path: "/events",
        summary: "List events (query: clubId, type, status, search, page, limit). Use clubId=club-nitrutsav-2027 for NITRUTSAV.",
        auth: "Public",
    },
    {
        category: "Events",
        method: "GET",
        path: "/events/:id",
        summary: "Fetch full details for a single event.",
        auth: "Public",
    },
    {
        category: "Events",
        method: "POST",
        path: "/events",
        summary: "Create a new event with full customization (rules, poster, venue, schedule, prize/display JSON).",
        auth: "Fest Organiser",
        sampleBody: JSON.stringify(
            {
                name: "CodeSprint",
                subHeading: "Competitive programming",
                type: "Technical",
                location: "LA-101",
                description: "3-hour algorithmic contest.",
                poster: "https://placehold.co/600x800",
                startDate: "2027-02-06T10:00:00+05:30",
                clubId: "club-nitrutsav-2027",
                rules: ["Individual participation", "No plagiarism"],
                status: "ACTIVE",
                prizeMoney: { day: "2", time: "10:00 AM", sortMinutes: 600, color: "#007d70", ink: "light" },
            },
            null,
            2
        ),
    },
    {
        category: "Events",
        method: "PUT",
        path: "/events/:id",
        summary: "Update any field of an existing event.",
        auth: "Fest Organiser",
    },
    {
        category: "Events",
        method: "PATCH",
        path: "/events/:id/status",
        summary: "Toggle event status (ACTIVE | DRAFT | EXPIRED).",
        auth: "Fest Organiser",
        sampleBody: JSON.stringify({ status: "ACTIVE" }, null, 2),
    },
    {
        category: "Events",
        method: "DELETE",
        path: "/events/:id",
        summary: "Delete an event.",
        auth: "Fest Organiser",
    },

    // Auth & Users
    {
        category: "Auth & Users",
        method: "POST",
        path: "/auth/session",
        summary: "Exchange Firebase ID token and provision/sync the user profile.",
        auth: "Participant",
    },
    {
        category: "Auth & Users",
        method: "GET",
        path: "/auth/me",
        summary: "Return current authenticated user and admin scope.",
        auth: "Participant",
    },
    {
        category: "Auth & Users",
        method: "PATCH",
        path: "/users/me",
        summary: "Update participant profile fields (name, mobile, college, rollNumber).",
        auth: "Participant",
    },
    {
        category: "Auth & Users",
        method: "GET",
        path: "/participant/status",
        summary: "Aggregated participant dashboard (registrations, teams, transactions, payment verification).",
        auth: "Participant",
    },

    // Registrations & Teams
    {
        category: "Registrations & Teams",
        method: "POST",
        path: "/registrations",
        summary: "Register a participant or team for an event.",
        auth: "Participant",
        sampleBody: JSON.stringify({ eventID: "evt-nitrutsav-footloose", teamID: "team_123" }, null, 2),
    },
    {
        category: "Registrations & Teams",
        method: "POST",
        path: "/registrations/:id/cancel",
        summary: "Cancel a registration with an optional reason.",
        auth: "Participant",
    },
    {
        category: "Registrations & Teams",
        method: "POST",
        path: "/teams",
        summary: "Create a team for an event.",
        auth: "Participant",
    },
    {
        category: "Registrations & Teams",
        method: "GET",
        path: "/teams/event/:eventId",
        summary: "List teams registered for a specific event.",
        auth: "Public",
    },
    {
        category: "Registrations & Teams",
        method: "POST",
        path: "/teams/:id/invite",
        summary: "Invite another participant to join a team.",
        auth: "Participant",
    },

    // Notifications & Health
    {
        category: "Notifications & Health",
        method: "GET",
        path: "/notifications/me",
        summary: "List notifications for the signed-in user.",
        auth: "Participant",
    },
    {
        category: "Notifications & Health",
        method: "PATCH",
        path: "/notifications/:id/read",
        summary: "Mark a notification as read.",
        auth: "Participant",
    },
    {
        category: "Notifications & Health",
        method: "GET",
        path: "/health",
        summary: "Service and PostgreSQL database health check.",
        auth: "Public",
    },
    {
        category: "Notifications & Health",
        method: "GET",
        path: "/",
        summary: "API metadata and version info.",
        auth: "Public",
    },
];

const CATEGORIES = [
    "All",
    "Payment Gateway & Transactions",
    "Fests",
    "Events",
    "Auth & Users",
    "Registrations & Teams",
    "Notifications & Health",
] as const;

const METHOD_COLORS: Record<HttpMethod, string> = {
    GET: "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/30",
    POST: "bg-blue-500/15 text-blue-700 dark:text-blue-300 border-blue-500/30",
    PUT: "bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/30",
    PATCH: "bg-purple-500/15 text-purple-700 dark:text-purple-300 border-purple-500/30",
    DELETE: "bg-red-500/15 text-red-700 dark:text-red-300 border-red-500/30",
};

export default function DeveloperApiPage() {
    const { role } = useAuth();
    const [selectedCategory, setSelectedCategory] = useState<(typeof CATEGORIES)[number]>("All");
    const [search, setSearch] = useState("");
    const [copiedKey, setCopiedKey] = useState<string | null>(null);

    const filtered = useMemo(() => {
        return API_ENDPOINTS.filter((ep) => {
            if (selectedCategory !== "All" && ep.category !== selectedCategory) return false;
            if (!search.trim()) return true;
            const q = search.toLowerCase();
            return (
                ep.path.toLowerCase().includes(q) ||
                ep.summary.toLowerCase().includes(q) ||
                ep.category.toLowerCase().includes(q) ||
                ep.method.toLowerCase().includes(q)
            );
        });
    }, [selectedCategory, search]);

    const copyText = async (key: string, text: string) => {
        try {
            await navigator.clipboard.writeText(text);
            setCopiedKey(key);
            setTimeout(() => setCopiedKey(null), 1500);
        } catch {
            // Clipboard blocked
        }
    };

    const buildCurl = (ep: ApiEndpointDoc) => {
        const url = `${API_BASE}${ep.path}`;
        const authFlag =
            ep.auth === "Public" ? "" : ` \\\n  -H "Authorization: Bearer <FIREBASE_ID_TOKEN>"`;
        const bodyFlag = ep.sampleBody
            ? ` \\\n  -H "Content-Type: application/json" \\\n  -d '${ep.sampleBody.replace(/\n\s*/g, " ")}'`
            : "";
        return `curl -X ${ep.method} "${url}"${authFlag}${bodyFlag}`;
    };

    if (role !== "super_admin") {
        return (
            <Card className="border-destructive/30">
                <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-destructive">
                        <ShieldAlert className="h-5 w-5" />
                        <span>Developer Access Required</span>
                    </CardTitle>
                    <CardDescription>
                        The Developer API Hub is restricted to the <strong>Developer</strong> role.
                        As a <strong>Fest Organiser</strong>, you can manage events and update your
                        fest description from the sidebar.
                    </CardDescription>
                </CardHeader>
            </Card>
        );
    }

    return (
        <div className="space-y-8">
            <div className="border-b border-border pb-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div>
                    <H1 className="flex items-center gap-2.5">
                        <Code2 className="h-7 w-7 text-primary" />
                        <span>Developer API Hub</span>
                    </H1>
                    <P className="text-muted-foreground mt-1">
                        Integration reference for payment gateways, fests, events, auth, registrations, and teams.
                    </P>
                </div>
                <div className="flex items-center gap-2 rounded-md border border-border bg-muted/40 px-3 py-2 text-xs font-mono">
                    <span className="text-muted-foreground">Base URL:</span>
                    <span className="font-semibold text-foreground">{API_BASE}</span>
                    <Button
                        variant="ghost"
                        size="sm"
                        className="h-6 px-1.5"
                        onClick={() => copyText("base-url", API_BASE)}
                    >
                        {copiedKey === "base-url" ? (
                            <Check className="h-3.5 w-3.5 text-emerald-600" />
                        ) : (
                            <Copy className="h-3.5 w-3.5" />
                        )}
                    </Button>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <Card>
                    <CardHeader className="pb-2">
                        <CardTitle className="text-sm flex items-center gap-2">
                            <CreditCard className="h-4 w-4 text-primary" />
                            <span>Payment Gateway</span>
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="text-xs text-muted-foreground">
                        Plug in Razorpay/Stripe/UPI providers in{" "}
                        <code className="text-foreground">server/src/services/payment/</code> and
                        verify via <code className="text-foreground">/admin/transactions/:id/review</code>.
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader className="pb-2">
                        <CardTitle className="text-sm flex items-center gap-2">
                            <Lock className="h-4 w-4 text-primary" />
                            <span>Role Model</span>
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="text-xs text-muted-foreground">
                        <strong>Developer</strong> (<code className="text-foreground">isSuperAdmin</code>)
                        controls all fests & APIs. <strong>Fest Organiser</strong> is scoped to{" "}
                        <code className="text-foreground">festID</code>.
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader className="pb-2">
                        <CardTitle className="text-sm flex items-center gap-2">
                            <Terminal className="h-4 w-4 text-primary" />
                            <span>NITRUTSAV 2027</span>
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="text-xs text-muted-foreground">
                        Fest ID: <code className="text-foreground">nitrutsav-2027</code>
                        <br />
                        Club ID: <code className="text-foreground">club-nitrutsav-2027</code>
                    </CardContent>
                </Card>
            </div>

            <div className="space-y-4">
                <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <input
                        type="text"
                        placeholder="Search endpoints (e.g. transactions, /events, POST)..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        className="h-10 w-full rounded-md border border-input bg-background pl-9 pr-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                    />
                </div>

                <div className="flex flex-wrap gap-2">
                    {CATEGORIES.map((cat) => (
                        <Button
                            key={cat}
                            size="sm"
                            variant={selectedCategory === cat ? "default" : "outline"}
                            onClick={() => setSelectedCategory(cat)}
                            className="text-xs"
                        >
                            {cat}
                        </Button>
                    ))}
                </div>
            </div>

            <div className="space-y-4">
                {filtered.map((ep) => {
                    const key = `${ep.method}-${ep.path}`;
                    const fullUrl = `${API_BASE}${ep.path}`;
                    return (
                        <Card key={key}>
                            <CardHeader className="pb-3">
                                <div className="flex flex-wrap items-center justify-between gap-2">
                                    <div className="flex items-center gap-2.5 flex-wrap">
                                        <span
                                            className={`inline-flex items-center rounded border px-2 py-0.5 text-[11px] font-bold font-mono ${METHOD_COLORS[ep.method]}`}
                                        >
                                            {ep.method}
                                        </span>
                                        <code className="text-sm font-semibold text-foreground">
                                            {ep.path}
                                        </code>
                                        <Badge variant="outline" className="text-[10px]">
                                            {ep.auth}
                                        </Badge>
                                        <Badge variant="secondary" className="text-[10px]">
                                            {ep.category}
                                        </Badge>
                                    </div>
                                    <div className="flex items-center gap-1.5">
                                        <Button
                                            size="sm"
                                            variant="ghost"
                                            className="h-7 text-xs gap-1"
                                            onClick={() => copyText(`${key}-url`, fullUrl)}
                                        >
                                            {copiedKey === `${key}-url` ? (
                                                <Check className="h-3 w-3 text-emerald-600" />
                                            ) : (
                                                <Copy className="h-3 w-3" />
                                            )}
                                            <span>URL</span>
                                        </Button>
                                        <Button
                                            size="sm"
                                            variant="outline"
                                            className="h-7 text-xs gap-1"
                                            onClick={() => copyText(`${key}-curl`, buildCurl(ep))}
                                        >
                                            {copiedKey === `${key}-curl` ? (
                                                <Check className="h-3 w-3 text-emerald-600" />
                                            ) : (
                                                <Terminal className="h-3 w-3" />
                                            )}
                                            <span>cURL</span>
                                        </Button>
                                    </div>
                                </div>
                                <CardDescription className="pt-1">{ep.summary}</CardDescription>
                            </CardHeader>
                            {(ep.sampleBody || ep.notes) && (
                                <CardContent className="space-y-2 pt-0">
                                    {ep.notes && (
                                        <p className="text-xs text-muted-foreground">{ep.notes}</p>
                                    )}
                                    {ep.sampleBody && (
                                        <pre className="overflow-x-auto rounded-md border border-border bg-muted/40 p-3 text-xs font-mono">
                                            {ep.sampleBody}
                                        </pre>
                                    )}
                                </CardContent>
                            )}
                        </Card>
                    );
                })}
            </div>
        </div>
    );
}
