"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
    Calendar,
    CreditCard,
    Plus,
    Sparkles,
    Users,
} from "lucide-react";

import { useAuth } from "@/context/auth-context";
import { H1, P } from "@/components/ui/typography";
import { Button } from "@/components/ui/button";
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { AdminSummaryDTO, xangoesApi } from "@/lib/xangoes-api";

export default function AdminOverviewPage() {
    const { user, role } = useAuth();
    const [summary, setSummary] = useState<AdminSummaryDTO | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        let active = true;
        xangoesApi
            .getAdminSummary()
            .then((res) => {
                if (active) setSummary(res.data ?? null);
            })
            .catch((err: unknown) => {
                if (active) setError(err instanceof Error ? err.message : "Failed to load summary");
            })
            .finally(() => {
                if (active) setLoading(false);
            });
        return () => {
            active = false;
        };
    }, []);

    return (
        <div className="space-y-8">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-border pb-6">
                <div>
                    <H1>Admin Overview</H1>
                    <P className="text-muted-foreground mt-1">
                        Welcome back, <span className="font-semibold text-foreground">{user?.name}</span>. Live operational summary for Xangoes.
                    </P>
                </div>
                <div className="flex items-center gap-2">
                    <Badge variant="outline" className="font-mono text-xs">
                        Role: {role.toUpperCase()}
                    </Badge>
                    <Button asChild size="sm">
                        <Link href="/admin/fests">
                            <Plus className="mr-1.5 h-4 w-4" />
                            New Fest
                        </Link>
                    </Button>
                </div>
            </div>

            {error && (
                <Card className="border-destructive">
                    <CardContent className="py-4 text-sm text-destructive">{error}</CardContent>
                </Card>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <Card interactive>
                    <CardHeader className="flex flex-row items-center justify-between pb-2">
                        <CardTitle className="text-sm font-medium text-muted-foreground">
                            Active Fests
                        </CardTitle>
                        <Sparkles className="h-4 w-4 text-primary" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-3xl font-extrabold tracking-tight">
                            {loading ? "—" : summary?.fests.active ?? 0}
                        </div>
                        <p className="text-xs text-muted-foreground mt-1">
                            {summary ? `${summary.fests.total} total fests configured` : "Loading..."}
                        </p>
                    </CardContent>
                </Card>

                <Card interactive>
                    <CardHeader className="flex flex-row items-center justify-between pb-2">
                        <CardTitle className="text-sm font-medium text-muted-foreground">
                            Active Events
                        </CardTitle>
                        <Calendar className="h-4 w-4 text-primary" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-3xl font-extrabold tracking-tight">
                            {loading ? "—" : summary?.events.active ?? 0}
                        </div>
                        <p className="text-xs text-muted-foreground mt-1">
                            {summary
                                ? `${summary.events.total} total across ${summary.clubs.total} clubs`
                                : "Loading..."}
                        </p>
                    </CardContent>
                </Card>

                <Card interactive>
                    <CardHeader className="flex flex-row items-center justify-between pb-2">
                        <CardTitle className="text-sm font-medium text-muted-foreground">
                            Total Registrations
                        </CardTitle>
                        <Users className="h-4 w-4 text-primary" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-3xl font-extrabold tracking-tight">
                            {loading ? "—" : summary?.registrations.total ?? 0}
                        </div>
                        <p className="text-xs text-muted-foreground mt-1">
                            {summary
                                ? `${summary.registrations.confirmed} confirmed • ${summary.teams.total} teams`
                                : "Loading..."}
                        </p>
                    </CardContent>
                </Card>

                <Card interactive>
                    <CardHeader className="flex flex-row items-center justify-between pb-2">
                        <CardTitle className="text-sm font-medium text-muted-foreground">
                            Verified Payments
                        </CardTitle>
                        <CreditCard className="h-4 w-4 text-primary" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-3xl font-extrabold tracking-tight">
                            {loading ? "—" : `₹${(summary?.transactions.verifiedRevenue ?? 0).toLocaleString()}`}
                        </div>
                        <p className="text-xs text-muted-foreground mt-1">
                            {summary
                                ? `${summary.transactions.verified} verified • ${summary.transactions.pending} pending`
                                : "Loading..."}
                        </p>
                    </CardContent>
                </Card>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <Card>
                    <CardHeader>
                        <CardTitle>Management Shortcuts</CardTitle>
                        <CardDescription>Jump directly to operational workflows</CardDescription>
                    </CardHeader>
                    <CardContent className="grid grid-cols-2 gap-3">
                        <Button variant="outline" asChild>
                            <Link href="/admin/fests">Manage Fests</Link>
                        </Button>
                        <Button variant="outline" asChild>
                            <Link href="/admin/events">Manage Events</Link>
                        </Button>
                        <Button variant="outline" asChild>
                            <Link href="/admin/registrations">View Registrations</Link>
                        </Button>
                        <Button variant="outline" asChild>
                            <Link href="/admin/transactions">Verify Payments</Link>
                        </Button>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}
