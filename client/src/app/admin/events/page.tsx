"use client";

import React, { useCallback, useEffect, useState } from "react";
import { Calendar, MapPin, Pencil, Plus, Search, Trash2, X } from "lucide-react";

import { useAuth } from "@/context/auth-context";
import { H1, P } from "@/components/ui/typography";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { EventDTO, xangoesApi } from "@/lib/xangoes-api";

function toDateTimeLocal(value: string | null | undefined): string {
    if (!value) return "";
    const d = new Date(value);
    if (Number.isNaN(d.getTime())) return "";
    const pad = (n: number) => String(n).padStart(2, "0");
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export default function AdminEventsPage() {
    const { role, user } = useAuth();
    const isSuperAdmin = role === "super_admin";
    const scopedClubId = !isSuperAdmin && user?.festID ? `club-${user.festID}` : undefined;

    const [events, setEvents] = useState<EventDTO[]>([]);
    const [searchTerm, setSearchTerm] = useState("");
    const [statusFilter, setStatusFilter] = useState("ALL");
    const [loading, setLoading] = useState(true);
    const [showForm, setShowForm] = useState(false);
    const [editingId, setEditingId] = useState<string | null>(null);
    const [feedback, setFeedback] = useState<string | null>(null);

    const [name, setName] = useState("");
    const [subHeading, setSubHeading] = useState("");
    const [type, setType] = useState("Cultural");
    const [location, setLocation] = useState("");
    const [description, setDescription] = useState("");
    const [poster, setPoster] = useState("https://placehold.co/600x800");
    const [startDate, setStartDate] = useState("");
    const [endDate, setEndDate] = useState("");
    const [clubId, setClubId] = useState("club-nitrutsav-2027");
    const [rulesText, setRulesText] = useState("Follow campus guidelines");
    const [contactText, setContactText] = useState("");
    const [priority, setPriority] = useState("1");
    const [status, setStatus] = useState<"ACTIVE" | "DRAFT" | "EXPIRED">("ACTIVE");
    const [prizeMoneyJson, setPrizeMoneyJson] = useState(
        JSON.stringify({ day: "1", time: "10:00 AM", sortMinutes: 600, color: "#ffbd35", ink: "dark" }, null, 2)
    );

    const resetForm = () => {
        setEditingId(null);
        setName("");
        setSubHeading("");
        setType("Cultural");
        setLocation("");
        setDescription("");
        setPoster("https://placehold.co/600x800");
        setStartDate("");
        setEndDate("");
        setClubId(scopedClubId || "club-nitrutsav-2027");
        setRulesText("Follow campus guidelines");
        setContactText("");
        setPriority("1");
        setStatus("ACTIVE");
        setPrizeMoneyJson(
            JSON.stringify({ day: "1", time: "10:00 AM", sortMinutes: 600, color: "#ffbd35", ink: "dark" }, null, 2)
        );
    };

    const startEdit = (evt: EventDTO) => {
        setEditingId(evt.id);
        setName(evt.name);
        setSubHeading(evt.subHeading || "");
        setType(evt.type || "");
        setLocation(evt.location || "");
        setDescription(evt.description || "");
        setPoster(evt.poster || "");
        setStartDate(toDateTimeLocal(evt.startDate));
        setEndDate(toDateTimeLocal(evt.endDate));
        setClubId(evt.clubId || "club-nitrutsav-2027");
        setRulesText((evt.rules || []).join("\n"));
        setContactText((evt.contact || []).join(", "));
        setPriority(String(evt.priority ?? 1));
        setStatus(evt.status);
        setPrizeMoneyJson(evt.prizeMoney ? JSON.stringify(evt.prizeMoney, null, 2) : "");
        setShowForm(true);
        window.scrollTo({ top: 0, behavior: "smooth" });
    };

    const loadEvents = useCallback(async () => {
        setLoading(true);
        try {
            const res = await xangoesApi.listEvents({
                search: searchTerm || undefined,
                status: statusFilter === "ALL" ? undefined : statusFilter,
                clubId: scopedClubId,
                limit: 100,
            });
            setEvents((res.data as EventDTO[]) || []);
        } catch (err: unknown) {
            setFeedback(err instanceof Error ? err.message : "Failed to load events");
        } finally {
            setLoading(false);
        }
    }, [searchTerm, statusFilter, scopedClubId]);

    useEffect(() => {
        loadEvents();
    }, [loadEvents]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setFeedback(null);

        let parsedPrizeMoney: unknown = undefined;
        if (prizeMoneyJson.trim()) {
            try {
                parsedPrizeMoney = JSON.parse(prizeMoneyJson);
            } catch {
                setFeedback("Display / Prize JSON is invalid. Please fix the JSON syntax.");
                return;
            }
        }

        const payload = {
            name,
            subHeading: subHeading || undefined,
            type: type || undefined,
            location: location || undefined,
            description,
            poster,
            startDate,
            endDate: endDate || undefined,
            clubId: clubId || undefined,
            rules: rulesText
                .split("\n")
                .map((r) => r.trim())
                .filter(Boolean),
            contact: contactText
                .split(",")
                .map((c) => c.trim())
                .filter(Boolean),
            pocID: [],
            priority: Number(priority) || 1,
            status,
            prizeMoney: parsedPrizeMoney,
        };

        try {
            if (editingId) {
                await xangoesApi.updateEvent(editingId, payload);
                setFeedback("Event updated successfully.");
            } else {
                await xangoesApi.createEvent(payload);
                setFeedback("Event created successfully.");
            }
            resetForm();
            setShowForm(false);
            await loadEvents();
        } catch (err: unknown) {
            setFeedback(err instanceof Error ? err.message : "Failed to save event");
        }
    };

    return (
        <div className="space-y-8">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-border pb-6">
                <div>
                    <H1>Events Management</H1>
                    <P className="text-muted-foreground mt-1">
                        Create and customize fest events — schedule, venue, rules, poster, contacts, and display metadata.
                    </P>
                </div>
                <Button
                    onClick={() => {
                        if (showForm && editingId) {
                            resetForm();
                            setShowForm(false);
                        } else {
                            resetForm();
                            setShowForm((s) => !s);
                        }
                    }}
                    className="flex items-center gap-1.5 self-start sm:self-auto"
                >
                    {showForm ? <X className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
                    <span>{showForm ? "Close Form" : "Create New Event"}</span>
                </Button>
            </div>

            {feedback && (
                <div className="rounded-md border border-border bg-muted/40 px-4 py-3 text-sm">
                    {feedback}
                </div>
            )}

            {showForm && (
                <Card>
                    <CardHeader>
                        <CardTitle>{editingId ? "Edit Event" : "Create Event"}</CardTitle>
                        <CardDescription>
                            Customize every field including poster URL, rules, contacts, and frontend display JSON.
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <form onSubmit={handleSubmit} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <Input
                                placeholder="Event Name *"
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                required
                            />
                            <Input
                                placeholder="Sub-heading / Label (e.g. Street play)"
                                value={subHeading}
                                onChange={(e) => setSubHeading(e.target.value)}
                            />
                            <Input
                                placeholder="Category (e.g. Theatre, Dance, Literary)"
                                value={type}
                                onChange={(e) => setType(e.target.value)}
                            />
                            <Input
                                placeholder="Location / Venue"
                                value={location}
                                onChange={(e) => setLocation(e.target.value)}
                            />
                            <div className="space-y-1">
                                <label className="text-xs text-muted-foreground">Start Date & Time *</label>
                                <Input
                                    type="datetime-local"
                                    value={startDate}
                                    onChange={(e) => setStartDate(e.target.value)}
                                    required
                                />
                            </div>
                            <div className="space-y-1">
                                <label className="text-xs text-muted-foreground">End Date & Time (optional)</label>
                                <Input
                                    type="datetime-local"
                                    value={endDate}
                                    onChange={(e) => setEndDate(e.target.value)}
                                />
                            </div>
                            <Input
                                placeholder="Club / Fest Scope ID (e.g. club-nitrutsav-2027)"
                                value={scopedClubId || clubId}
                                onChange={(e) => setClubId(e.target.value)}
                                disabled={!!scopedClubId}
                            />
                            <div className="grid grid-cols-2 gap-2">
                                <Input
                                    type="number"
                                    placeholder="Priority"
                                    value={priority}
                                    onChange={(e) => setPriority(e.target.value)}
                                    min={0}
                                />
                                <select
                                    value={status}
                                    onChange={(e) => setStatus(e.target.value as EventDTO["status"])}
                                    className="h-10 rounded-md border border-input bg-background px-3 text-sm"
                                >
                                    <option value="DRAFT">Draft</option>
                                    <option value="ACTIVE">Active</option>
                                    <option value="EXPIRED">Expired</option>
                                </select>
                            </div>
                            <Input
                                placeholder="Poster URL *"
                                value={poster}
                                onChange={(e) => setPoster(e.target.value)}
                                required
                                className="sm:col-span-2"
                            />
                            <Input
                                placeholder="Contacts (comma-separated phone numbers)"
                                value={contactText}
                                onChange={(e) => setContactText(e.target.value)}
                                className="sm:col-span-2"
                            />
                            <textarea
                                placeholder="Description *"
                                value={description}
                                onChange={(e) => setDescription(e.target.value)}
                                required
                                rows={3}
                                className="sm:col-span-2 rounded-md border border-input bg-background p-3 text-sm"
                            />
                            <textarea
                                placeholder="Rules (one per line)"
                                value={rulesText}
                                onChange={(e) => setRulesText(e.target.value)}
                                rows={3}
                                className="sm:col-span-2 rounded-md border border-input bg-background p-3 text-sm"
                            />
                            <div className="sm:col-span-2 space-y-1">
                                <label className="text-xs text-muted-foreground">
                                    Display / Prize JSON (optional — day and time are optional; color, ink, artwork, prize pool)
                                </label>
                                <textarea
                                    placeholder='{"day":"1","time":"10:00 AM","color":"#ffbd35","ink":"dark"}'
                                    value={prizeMoneyJson}
                                    onChange={(e) => setPrizeMoneyJson(e.target.value)}
                                    rows={4}
                                    className="w-full rounded-md border border-input bg-background p-3 text-xs font-mono"
                                />
                            </div>
                            <div className="sm:col-span-2 flex items-center gap-2">
                                <Button type="submit">{editingId ? "Update Event" : "Save Event"}</Button>
                                {editingId && (
                                    <Button
                                        type="button"
                                        variant="outline"
                                        onClick={() => {
                                            resetForm();
                                            setShowForm(false);
                                        }}
                                    >
                                        Cancel
                                    </Button>
                                )}
                            </div>
                        </form>
                    </CardContent>
                </Card>
            )}

            <div className="flex flex-col sm:flex-row gap-3">
                <div className="relative flex-1">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <input
                        type="text"
                        placeholder="Search events..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="h-10 w-full rounded-md border border-input bg-background pl-9 pr-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                    />
                </div>
                <select
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                    className="h-10 rounded-md border border-input bg-background px-3 text-sm"
                >
                    <option value="ALL">All Statuses</option>
                    <option value="ACTIVE">Active</option>
                    <option value="DRAFT">Draft</option>
                    <option value="EXPIRED">Expired</option>
                </select>
            </div>

            {loading ? (
                <Card className="animate-pulse h-48" />
            ) : events.length === 0 ? (
                <Card>
                    <CardContent className="py-10 text-center text-sm text-muted-foreground">
                        No events found.
                    </CardContent>
                </Card>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {events.map((evt) => (
                        <Card key={evt.id} className="flex flex-col justify-between">
                            <CardHeader>
                                <div className="flex items-center justify-between gap-2">
                                    <Badge variant="outline">{evt.type || "Event"}</Badge>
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
                            <CardContent className="space-y-2 text-xs text-muted-foreground">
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
                                <div className="flex items-center gap-2 pt-2">
                                    <select
                                        value={evt.status}
                                        onChange={async (e) => {
                                            await xangoesApi.updateEventStatus(
                                                evt.id,
                                                e.target.value as EventDTO["status"]
                                            );
                                            await loadEvents();
                                        }}
                                        className="h-8 rounded-md border border-input bg-background px-2 text-xs text-foreground"
                                    >
                                        <option value="DRAFT">DRAFT</option>
                                        <option value="ACTIVE">ACTIVE</option>
                                        <option value="EXPIRED">EXPIRED</option>
                                    </select>
                                    <Button
                                        size="sm"
                                        variant="outline"
                                        className="h-8 px-2"
                                        onClick={() => startEdit(evt)}
                                    >
                                        <Pencil className="h-3.5 w-3.5" />
                                    </Button>
                                    <Button
                                        size="sm"
                                        variant="ghost"
                                        className="h-8 px-2"
                                        onClick={async () => {
                                            await xangoesApi.deleteEvent(evt.id);
                                            await loadEvents();
                                        }}
                                    >
                                        <Trash2 className="h-3.5 w-3.5 text-destructive" />
                                    </Button>
                                </div>
                            </CardContent>
                        </Card>
                    ))}
                </div>
            )}
        </div>
    );
}
