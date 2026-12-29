"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
    ArrowLeft,
    Calendar,
    CheckCircle2,
    MapPin,
    Phone,
    Repeat,
    Users,
} from "lucide-react";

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
import { H1, H3, P } from "@/components/ui/typography";
import { useAuth } from "@/context/auth-context";
import { EventDTO, TeamDTO, xangoesApi } from "@/lib/xangoes-api";

export default function EventDetailPage() {
    const params = useParams<{ id: string }>();
    const { isAuthenticated } = useAuth();
    const [event, setEvent] = useState<EventDTO | null>(null);
    const [teams, setTeams] = useState<TeamDTO[]>([]);
    const [selectedTeamId, setSelectedTeamId] = useState("");
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [feedback, setFeedback] = useState<{ type: "success" | "error"; text: string } | null>(
        null
    );

    useEffect(() => {
        if (!params?.id) return;
        let active = true;
        xangoesApi
            .getEvent(params.id)
            .then((res) => {
                if (active) setEvent(res.data ?? null);
            })
            .catch((err: unknown) => {
                if (active) {
                    setFeedback({
                        type: "error",
                        text: err instanceof Error ? err.message : "Failed to load event",
                    });
                }
            })
            .finally(() => {
                if (active) setLoading(false);
            });

        if (isAuthenticated) {
            xangoesApi
                .listTeamsByEvent(params.id)
                .then((res) => {
                    if (active) setTeams(res.data || []);
                })
                .catch(() => {});
        }
        return () => {
            active = false;
        };
    }, [params?.id, isAuthenticated]);

    const handleRegister = async () => {
        if (!event) return;
        setSubmitting(true);
        setFeedback(null);
        try {
            const res = await xangoesApi.createRegistration({
                eventID: event.id,
                teamID: selectedTeamId || undefined,
            });
            setFeedback({
                type: "success",
                text: res.data?.message || res.message || "Registered successfully!",
            });
        } catch (err: unknown) {
            setFeedback({
                type: "error",
                text: err instanceof Error ? err.message : "Registration failed",
            });
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <AppShell>
            <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
                <Button variant="ghost" size="sm" asChild>
                    <Link href="/events" className="flex items-center gap-1.5">
                        <ArrowLeft className="h-4 w-4" />
                        Back to Events
                    </Link>
                </Button>

                {loading ? (
                    <Card className="animate-pulse h-72" />
                ) : !event ? (
                    <Card className="border-destructive">
                        <CardContent className="py-10 text-center text-destructive">
                            {feedback?.text || "Event not found"}
                        </CardContent>
                    </Card>
                ) : (
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                        <div className="lg:col-span-2 space-y-6">
                            <Card>
                                <CardHeader className="space-y-3">
                                    <div className="flex flex-wrap items-center gap-2">
                                        <Badge variant="outline">{event.type || "Event"}</Badge>
                                        <Badge variant={event.status === "ACTIVE" ? "success" : "secondary"}>
                                            {event.status}
                                        </Badge>
                                        {event.weekly && event.repeatDay && (
                                            <Badge variant="info" className="flex items-center gap-1">
                                                <Repeat className="h-3 w-3" />
                                                Weekly ({event.repeatDay})
                                            </Badge>
                                        )}
                                    </div>
                                    <H1>{event.name}</H1>
                                    {event.subHeading && (
                                        <CardDescription className="text-base">{event.subHeading}</CardDescription>
                                    )}
                                </CardHeader>
                                <CardContent className="space-y-6">
                                    <div>
                                        <H3 className="mb-2">About</H3>
                                        <P className="whitespace-pre-line">{event.description}</P>
                                    </div>

                                    {event.rules && event.rules.length > 0 && (
                                        <div>
                                            <H3 className="mb-2">Rules &amp; Guidelines</H3>
                                            <ul className="list-disc pl-5 space-y-1 text-sm text-muted-foreground">
                                                {event.rules.map((rule, idx) => (
                                                    <li key={idx}>{rule}</li>
                                                ))}
                                            </ul>
                                        </div>
                                    )}
                                </CardContent>
                            </Card>
                        </div>

                        <div className="space-y-6">
                            <Card>
                                <CardHeader>
                                    <CardTitle>Schedule &amp; Venue</CardTitle>
                                </CardHeader>
                                <CardContent className="space-y-3 text-sm">
                                    <div className="flex items-start gap-2">
                                        <Calendar className="h-4 w-4 mt-0.5 text-muted-foreground" />
                                        <div>
                                            <p className="font-medium">Starts</p>
                                            <p className="text-muted-foreground">
                                                {new Date(event.startDate).toLocaleString()}
                                            </p>
                                        </div>
                                    </div>
                                    {event.endDate && (
                                        <div className="flex items-start gap-2">
                                            <Calendar className="h-4 w-4 mt-0.5 text-muted-foreground" />
                                            <div>
                                                <p className="font-medium">Ends</p>
                                                <p className="text-muted-foreground">
                                                    {new Date(event.endDate).toLocaleString()}
                                                </p>
                                            </div>
                                        </div>
                                    )}
                                    {event.location && (
                                        <div className="flex items-start gap-2">
                                            <MapPin className="h-4 w-4 mt-0.5 text-muted-foreground" />
                                            <div>
                                                <p className="font-medium">Location</p>
                                                <p className="text-muted-foreground">{event.location}</p>
                                            </div>
                                        </div>
                                    )}
                                    {event.contact && event.contact.length > 0 && (
                                        <div className="flex items-start gap-2">
                                            <Phone className="h-4 w-4 mt-0.5 text-muted-foreground" />
                                            <div>
                                                <p className="font-medium">Contacts</p>
                                                <p className="text-muted-foreground">{event.contact.join(", ")}</p>
                                            </div>
                                        </div>
                                    )}
                                </CardContent>
                            </Card>

                            <Card>
                                <CardHeader>
                                    <CardTitle>Registration</CardTitle>
                                    <CardDescription>
                                        Register individually or attach an existing team.
                                    </CardDescription>
                                </CardHeader>
                                <CardContent className="space-y-4">
                                    {feedback && (
                                        <div
                                            className={`rounded-md p-3 text-sm ${
                                                feedback.type === "success"
                                                    ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
                                                    : "bg-destructive/10 text-destructive"
                                            }`}
                                        >
                                            {feedback.text}
                                        </div>
                                    )}

                                    {isAuthenticated ? (
                                        <>
                                            {teams.length > 0 && (
                                                <div className="space-y-1.5">
                                                    <label className="text-xs font-medium flex items-center gap-1">
                                                        <Users className="h-3.5 w-3.5" />
                                                        Optional Team
                                                    </label>
                                                    <select
                                                        value={selectedTeamId}
                                                        onChange={(e) => setSelectedTeamId(e.target.value)}
                                                        className="h-9 w-full rounded-md border border-input bg-background px-2 text-sm"
                                                    >
                                                        <option value="">Individual Participation</option>
                                                        {teams.map((t) => (
                                                            <option key={t.id} value={t.id}>
                                                                {t.name}
                                                            </option>
                                                        ))}
                                                    </select>
                                                </div>
                                            )}

                                            <Button
                                                className="w-full"
                                                disabled={submitting || event.status !== "ACTIVE"}
                                                onClick={handleRegister}
                                            >
                                                <CheckCircle2 className="mr-2 h-4 w-4" />
                                                {submitting
                                                    ? "Registering..."
                                                    : event.status === "ACTIVE"
                                                    ? "Register Now"
                                                    : "Registration Closed"}
                                            </Button>

                                            <Button variant="outline" className="w-full" asChild>
                                                <Link href="/dashboard">Manage Teams &amp; Payments</Link>
                                            </Button>
                                        </>
                                    ) : (
                                        <Button className="w-full" asChild>
                                            <Link href="/login">Sign in to Register</Link>
                                        </Button>
                                    )}
                                </CardContent>
                            </Card>
                        </div>
                    </div>
                )}
            </div>
        </AppShell>
    );
}
