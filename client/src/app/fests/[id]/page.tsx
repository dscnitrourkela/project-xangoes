"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowLeft, Calendar, ShieldCheck, Sparkles } from "lucide-react";

import { AppShell } from "@/components/layout/app-shell";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";
import { H1, H2, P } from "@/components/ui/typography";
import { EventDTO, FestDTO, xangoesApi } from "@/lib/xangoes-api";

export default function FestDetailPage() {
    const params = useParams<{ id: string }>();
    const [fest, setFest] = useState<FestDTO | null>(null);
    const [events, setEvents] = useState<EventDTO[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        if (!params?.id) return;
        let active = true;
        Promise.all([
            xangoesApi.getFest(params.id),
            xangoesApi.listEvents({ status: "ACTIVE", limit: 20 }),
        ])
            .then(([festRes, eventsRes]) => {
                if (!active) return;
                setFest(festRes.data ?? null);
                setEvents((eventsRes.data as EventDTO[]) || []);
            })
            .catch((err: unknown) => {
                if (active) setError(err instanceof Error ? err.message : "Failed to load fest");
            })
            .finally(() => {
                if (active) setLoading(false);
            });
        return () => {
            active = false;
        };
    }, [params?.id]);

    return (
        <AppShell>
            <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
                <Button variant="ghost" size="sm" asChild>
                    <Link href="/fests" className="flex items-center gap-1.5">
                        <ArrowLeft className="h-4 w-4" />
                        Back to Fests
                    </Link>
                </Button>

                {loading ? (
                    <Card className="animate-pulse h-64" />
                ) : error || !fest ? (
                    <Card className="border-destructive">
                        <CardContent className="py-10 text-center text-destructive">
                            {error || "Fest not found"}
                        </CardContent>
                    </Card>
                ) : (
                    <>
                        <Card>
                            <CardHeader className="space-y-3">
                                <div className="flex flex-wrap items-center gap-2">
                                    <Badge variant={fest.status === "ACTIVE" ? "success" : "secondary"}>
                                        {fest.status}
                                    </Badge>
                                    <Badge variant="outline">
                                        {fest.registrationFee ? `Pass: ₹${fest.registrationFee}` : "Free Entry"}
                                    </Badge>
                                    <Badge variant="outline" className="flex items-center gap-1">
                                        <ShieldCheck className="h-3 w-3" />
                                        Eligibility: {fest.collegeStatus}
                                    </Badge>
                                </div>
                                <H1 className="flex items-center gap-2">
                                    <Sparkles className="h-7 w-7 text-primary" />
                                    <span>{fest.name}</span>
                                </H1>
                                {fest.tagline && <CardDescription className="text-base">{fest.tagline}</CardDescription>}
                            </CardHeader>
                            <CardContent className="space-y-4">
                                {fest.description && <P>{fest.description}</P>}
                                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                                    <Calendar className="h-4 w-4" />
                                    <span>
                                        {new Date(fest.startDate).toLocaleDateString()} –{" "}
                                        {new Date(fest.endDate).toLocaleDateString()}
                                    </span>
                                </div>
                                {fest.society && fest.society.length > 0 && (
                                    <div className="flex flex-wrap gap-2 pt-2">
                                        {fest.society.map((soc) => (
                                            <Badge key={soc} variant="secondary">
                                                {soc}
                                            </Badge>
                                        ))}
                                    </div>
                                )}
                                <div className="pt-4 flex flex-wrap gap-3">
                                    <Button asChild>
                                        <Link href="/dashboard">Submit Fest Pass Payment</Link>
                                    </Button>
                                    <Button variant="outline" asChild>
                                        <Link href="/events">Browse Events</Link>
                                    </Button>
                                </div>
                            </CardContent>
                        </Card>

                        <section className="space-y-4">
                            <H2 className="border-none pb-0">Active Events</H2>
                            {events.length === 0 ? (
                                <Card>
                                    <CardContent className="py-8 text-center text-sm text-muted-foreground">
                                        No active events available right now.
                                    </CardContent>
                                </Card>
                            ) : (
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    {events.map((evt) => (
                                        <Link key={evt.id} href={`/events/${evt.id}`}>
                                            <Card interactive>
                                                <CardHeader>
                                                    <CardTitle className="text-lg">{evt.name}</CardTitle>
                                                    <CardDescription className="line-clamp-2">
                                                        {evt.subHeading || evt.description}
                                                    </CardDescription>
                                                </CardHeader>
                                            </Card>
                                        </Link>
                                    ))}
                                </div>
                            )}
                        </section>
                    </>
                )}
            </div>
        </AppShell>
    );
}
