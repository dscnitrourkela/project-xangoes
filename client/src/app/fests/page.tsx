"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Calendar, Search, Sparkles } from "lucide-react";

import { AppShell } from "@/components/layout/app-shell";
import { Badge } from "@/components/ui/badge";
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";
import { H1, P } from "@/components/ui/typography";
import { FestDTO, xangoesApi } from "@/lib/xangoes-api";

export default function PublicFestsPage() {
    const [fests, setFests] = useState<FestDTO[]>([]);
    const [search, setSearch] = useState("");
    const [status, setStatus] = useState("");
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        let active = true;
        setLoading(true);
        setError(null);
        xangoesApi
            .listFests({ search: search || undefined, status: status || undefined, limit: 50 })
            .then((res) => {
                if (active) setFests((res.data as FestDTO[]) || []);
            })
            .catch((err: unknown) => {
                if (active) setError(err instanceof Error ? err.message : "Failed to load fests");
            })
            .finally(() => {
                if (active) setLoading(false);
            });
        return () => {
            active = false;
        };
    }, [search, status]);

    return (
        <AppShell>
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
                <div className="border-b border-border pb-6">
                    <H1>College Fests</H1>
                    <P className="text-muted-foreground mt-1">
                        Browse active and upcoming festivals, registration passes, and participating societies.
                    </P>
                </div>

                <div className="flex flex-col sm:flex-row gap-3">
                    <div className="relative flex-1">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                        <input
                            type="text"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            placeholder="Search fests..."
                            className="h-10 w-full rounded-md border border-input bg-background pl-9 pr-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                        />
                    </div>
                    <select
                        value={status}
                        onChange={(e) => setStatus(e.target.value)}
                        className="h-10 rounded-md border border-input bg-background px-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                    >
                        <option value="">All Statuses</option>
                        <option value="ACTIVE">Active</option>
                        <option value="DRAFT">Draft</option>
                        <option value="EXPIRED">Expired</option>
                    </select>
                </div>

                {error && (
                    <Card className="border-destructive">
                        <CardContent className="py-6 text-sm text-destructive">{error}</CardContent>
                    </Card>
                )}

                {loading ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        {[1, 2, 3].map((i) => (
                            <Card key={i} className="animate-pulse h-48" />
                        ))}
                    </div>
                ) : fests.length === 0 ? (
                    <Card>
                        <CardContent className="py-12 text-center text-muted-foreground">
                            No fests match your current filters.
                        </CardContent>
                    </Card>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {fests.map((fest) => (
                            <Link key={fest.id} href={`/fests/${fest.id}`}>
                                <Card interactive className="h-full flex flex-col justify-between">
                                    <CardHeader>
                                        <div className="flex items-center justify-between gap-2">
                                            <Badge
                                                variant={
                                                    fest.status === "ACTIVE"
                                                        ? "success"
                                                        : fest.status === "DRAFT"
                                                        ? "warning"
                                                        : "secondary"
                                                }
                                            >
                                                {fest.status}
                                            </Badge>
                                            <span className="text-sm font-semibold">
                                                {fest.registrationFee ? `₹${fest.registrationFee}` : "Free"}
                                            </span>
                                        </div>
                                        <CardTitle className="mt-2 flex items-center gap-2">
                                            <Sparkles className="h-4 w-4 text-primary shrink-0" />
                                            <span>{fest.name}</span>
                                        </CardTitle>
                                        <CardDescription>{fest.tagline || fest.description}</CardDescription>
                                    </CardHeader>
                                    <CardContent className="space-y-3 text-xs text-muted-foreground">
                                        <div className="flex items-center gap-1.5">
                                            <Calendar className="h-3.5 w-3.5" />
                                            <span>
                                                {new Date(fest.startDate).toLocaleDateString()} –{" "}
                                                {new Date(fest.endDate).toLocaleDateString()}
                                            </span>
                                        </div>
                                        {fest.society && fest.society.length > 0 && (
                                            <div className="flex flex-wrap gap-1">
                                                {fest.society.map((soc) => (
                                                    <Badge key={soc} variant="outline" className="text-[10px]">
                                                        {soc}
                                                    </Badge>
                                                ))}
                                            </div>
                                        )}
                                    </CardContent>
                                </Card>
                            </Link>
                        ))}
                    </div>
                )}
            </div>
        </AppShell>
    );
}
