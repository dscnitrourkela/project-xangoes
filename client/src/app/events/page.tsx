"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Calendar, MapPin, Search } from "lucide-react";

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
import { EventDTO, xangoesApi } from "@/lib/xangoes-api";

export default function PublicEventsPage() {
    const [events, setEvents] = useState<EventDTO[]>([]);
    const [search, setSearch] = useState("");
    const [type, setType] = useState("");
    const [status, setStatus] = useState("ACTIVE");
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        let active = true;
        setLoading(true);
        setError(null);
        xangoesApi
            .listEvents({
                search: search || undefined,
                type: type || undefined,
                status: status || undefined,
                limit: 50,
            })
            .then((res) => {
                if (active) setEvents((res.data as EventDTO[]) || []);
            })
            .catch((err: unknown) => {
                if (active) setError(err instanceof Error ? err.message : "Failed to load events");
            })
            .finally(() => {
                if (active) setLoading(false);
            });
        return () => {
            active = false;
        };
    }, [search, type, status]);

    return (
        <AppShell>
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
                <div className="border-b border-border pb-6">
                    <H1>Events Catalog</H1>
                    <P className="text-muted-foreground mt-1">
                        Discover competitions, hackathons, workshops, and cultural showcases.
                    </P>
                </div>

                <div className="flex flex-col sm:flex-row gap-3">
                    <div className="relative flex-1">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                        <input
                            type="text"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            placeholder="Search events by name or description..."
                            className="h-10 w-full rounded-md border border-input bg-background pl-9 pr-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                        />
                    </div>
                    <input
                        type="text"
                        value={type}
                        onChange={(e) => setType(e.target.value)}
                        placeholder="Category (e.g. Technical)"
                        className="h-10 rounded-md border border-input bg-background px-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary sm:w-48"
                    />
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
                        {[1, 2, 3, 4, 5, 6].map((i) => (
                            <Card key={i} className="animate-pulse h-48" />
                        ))}
                    </div>
                ) : events.length === 0 ? (
                    <Card>
                        <CardContent className="py-12 text-center text-muted-foreground">
                            No events found matching your criteria.
                        </CardContent>
                    </Card>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {events.map((evt) => (
                            <Link key={evt.id} href={`/events/${evt.id}`}>
                                <Card interactive className="h-full flex flex-col justify-between">
                                    <CardHeader>
                                        <div className="flex items-center justify-between gap-2">
                                            <Badge variant="outline">{evt.type || "General"}</Badge>
                                            <Badge
                                                variant={
                                                    evt.status === "ACTIVE"
                                                        ? "success"
                                                        : evt.status === "DRAFT"
                                                        ? "warning"
                                                        : "secondary"
                                                }
                                            >
                                                {evt.status}
                                            </Badge>
                                        </div>
                                        <CardTitle className="mt-2">{evt.name}</CardTitle>
                                        <CardDescription className="line-clamp-2">
                                            {evt.subHeading || evt.description}
                                        </CardDescription>
                                    </CardHeader>
                                    <CardContent className="space-y-1.5 text-xs text-muted-foreground">
                                        <div className="flex items-center gap-1.5">
                                            <Calendar className="h-3.5 w-3.5" />
                                            <span>{new Date(evt.startDate).toLocaleString()}</span>
                                        </div>
                                        {evt.location && (
                                            <div className="flex items-center gap-1.5">
                                                <MapPin className="h-3.5 w-3.5" />
                                                <span>{evt.location}</span>
                                            </div>
                                        )}
                                        {evt.weekly && evt.repeatDay && (
                                            <Badge variant="info" className="text-[10px] mt-1">
                                                Weekly on {evt.repeatDay}
                                            </Badge>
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
