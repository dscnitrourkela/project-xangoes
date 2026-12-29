"use client";

import React, { useCallback, useEffect, useState } from "react";
import { Calendar, Filter, Pencil, Plus, Search, Sparkles, Trash2, X } from "lucide-react";

import { useAuth } from "@/context/auth-context";
import { H1, P } from "@/components/ui/typography";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { FestDTO, xangoesApi } from "@/lib/xangoes-api";

export default function AdminFestsPage() {
    const { role, user } = useAuth();
    const isDeveloper = role === "super_admin";

    const [fests, setFests] = useState<FestDTO[]>([]);
    const [searchTerm, setSearchTerm] = useState("");
    const [statusFilter, setStatusFilter] = useState<string>("ALL");
    const [loading, setLoading] = useState(true);
    const [showForm, setShowForm] = useState(false);
    const [editingId, setEditingId] = useState<string | null>(null);
    const [feedback, setFeedback] = useState<string | null>(null);

    const [name, setName] = useState("");
    const [tagline, setTagline] = useState("");
    const [description, setDescription] = useState("");
    const [logo, setLogo] = useState("");
    const [startDate, setStartDate] = useState("");
    const [endDate, setEndDate] = useState("");
    const [registrationFee, setRegistrationFee] = useState("0");
    const [status, setStatus] = useState<"ACTIVE" | "DRAFT" | "EXPIRED">("DRAFT");

    const resetForm = () => {
        setEditingId(null);
        setName("");
        setTagline("");
        setDescription("");
        setLogo("");
        setStartDate("");
        setEndDate("");
        setRegistrationFee("0");
        setStatus("DRAFT");
    };

    const startEdit = (fest: FestDTO) => {
        setEditingId(fest.id);
        setName(fest.name);
        setTagline(fest.tagline || "");
        setDescription(fest.description || "");
        setLogo(fest.logo || "");
        setStartDate(fest.startDate ? fest.startDate.slice(0, 10) : "");
        setEndDate(fest.endDate ? fest.endDate.slice(0, 10) : "");
        setRegistrationFee(String(fest.registrationFee ?? 0));
        setStatus(fest.status);
        setShowForm(true);
        window.scrollTo({ top: 0, behavior: "smooth" });
    };

    const loadFests = useCallback(async () => {
        setLoading(true);
        try {
            const res = await xangoesApi.listFests({
                search: searchTerm || undefined,
                status: statusFilter === "ALL" ? undefined : statusFilter,
                limit: 50,
            });
            const allFests = (res.data as FestDTO[]) || [];
            setFests(
                isDeveloper
                    ? allFests
                    : allFests.filter((f) => user?.festID && f.id === user.festID)
            );
        } catch (err: unknown) {
            setFeedback(err instanceof Error ? err.message : "Failed to load fests");
        } finally {
            setLoading(false);
        }
    }, [searchTerm, statusFilter, isDeveloper, user?.festID]);

    useEffect(() => {
        loadFests();
    }, [loadFests]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setFeedback(null);
        try {
            const payload = {
                name,
                tagline: tagline || undefined,
                description: description || undefined,
                logo: logo || undefined,
                startDate,
                endDate,
                registrationFee: Number(registrationFee) || 0,
                ...(isDeveloper ? { status } : {}),
            };
            if (editingId) {
                await xangoesApi.updateFest(editingId, payload);
                setFeedback("Fest updated successfully.");
            } else {
                await xangoesApi.createFest({ ...payload, status });
                setFeedback("Fest created successfully.");
            }
            resetForm();
            setShowForm(false);
            await loadFests();
        } catch (err: unknown) {
            setFeedback(err instanceof Error ? err.message : "Failed to save fest");
        }
    };

    return (
        <div className="space-y-8">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-border pb-6">
                <div>
                    <H1>Fests Management</H1>
                    <P className="text-muted-foreground mt-1">
                        {isDeveloper
                            ? "Register college fests, configure editions, eligibility rules, and registration passes."
                            : "Update your assigned fest description, tagline, and details."}
                    </P>
                </div>
                {isDeveloper && (
                    <Button
                        onClick={() => {
                            resetForm();
                            setShowForm((s) => !s);
                        }}
                        className="flex items-center gap-1.5 self-start sm:self-auto"
                    >
                        {showForm ? <X className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
                        <span>{showForm ? "Close Form" : "Create New Fest"}</span>
                    </Button>
                )}
            </div>

            {feedback && (
                <div className="rounded-md border border-border bg-muted/40 px-4 py-3 text-sm">
                    {feedback}
                </div>
            )}

            {showForm && (
                <Card>
                    <CardHeader>
                        <CardTitle>{editingId ? "Edit Fest Details" : "Create Fest"}</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <form onSubmit={handleSubmit} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <Input
                                placeholder="Fest Name *"
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                required
                            />
                            <Input
                                placeholder="Tagline"
                                value={tagline}
                                onChange={(e) => setTagline(e.target.value)}
                            />
                            <Input
                                type="date"
                                value={startDate}
                                onChange={(e) => setStartDate(e.target.value)}
                                required
                            />
                            <Input
                                type="date"
                                value={endDate}
                                onChange={(e) => setEndDate(e.target.value)}
                                required
                            />
                            <Input
                                type="number"
                                placeholder="Registration Fee (₹)"
                                value={registrationFee}
                                onChange={(e) => setRegistrationFee(e.target.value)}
                            />
                            {isDeveloper ? (
                                <select
                                    value={status}
                                    onChange={(e) => setStatus(e.target.value as FestDTO["status"])}
                                    className="h-10 rounded-md border border-input bg-background px-3 text-sm"
                                >
                                    <option value="DRAFT">Draft</option>
                                    <option value="ACTIVE">Active</option>
                                    <option value="EXPIRED">Expired</option>
                                </select>
                            ) : (
                                <div className="flex items-center text-xs text-muted-foreground px-2">
                                    Status is managed by the Developer role.
                                </div>
                            )}
                            <Input
                                placeholder="Logo URL (optional)"
                                value={logo}
                                onChange={(e) => setLogo(e.target.value)}
                                className="sm:col-span-2"
                            />
                            <textarea
                                placeholder="Fest description..."
                                value={description}
                                onChange={(e) => setDescription(e.target.value)}
                                rows={3}
                                className="sm:col-span-2 rounded-md border border-input bg-background p-3 text-sm"
                            />
                            <div className="sm:col-span-2 flex items-center gap-2">
                                <Button type="submit">
                                    {editingId ? "Update Fest" : "Save Fest"}
                                </Button>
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
                        placeholder="Search fests by name or tagline..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="h-10 w-full rounded-md border border-input bg-background pl-9 pr-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                    />
                </div>
                <div className="flex items-center gap-2">
                    <Filter className="h-4 w-4 text-muted-foreground hidden sm:inline" />
                    <select
                        value={statusFilter}
                        onChange={(e) => setStatusFilter(e.target.value)}
                        className="h-10 rounded-md border border-input bg-background px-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                    >
                        <option value="ALL">All Statuses</option>
                        <option value="ACTIVE">Active</option>
                        <option value="DRAFT">Draft</option>
                        <option value="EXPIRED">Expired</option>
                    </select>
                </div>
            </div>

            {loading ? (
                <Card className="animate-pulse h-48" />
            ) : fests.length === 0 ? (
                <Card>
                    <CardContent className="py-10 text-center text-sm text-muted-foreground">
                        No fests found. {isDeveloper ? "Create one above to get started." : ""}
                    </CardContent>
                </Card>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {fests.map((fest) => (
                        <Card key={fest.id} className="flex flex-col justify-between">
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
                                    <Sparkles className="h-4 w-4 text-primary" />
                                    <span>{fest.name}</span>
                                </CardTitle>
                                <CardDescription className="line-clamp-2">
                                    {fest.tagline || fest.description || "No description"}
                                </CardDescription>
                            </CardHeader>
                            <CardContent className="space-y-3 text-xs text-muted-foreground">
                                <div className="flex items-center gap-1.5">
                                    <Calendar className="h-3.5 w-3.5" />
                                    <span>
                                        {new Date(fest.startDate).toLocaleDateString()} –{" "}
                                        {new Date(fest.endDate).toLocaleDateString()}
                                    </span>
                                </div>
                                <div className="flex items-center gap-2 pt-2">
                                    {isDeveloper && (
                                        <select
                                            value={fest.status}
                                            onChange={async (e) => {
                                                await xangoesApi.updateFestStatus(
                                                    fest.id,
                                                    e.target.value as FestDTO["status"]
                                                );
                                                await loadFests();
                                            }}
                                            className="h-8 rounded-md border border-input bg-background px-2 text-xs text-foreground"
                                        >
                                            <option value="DRAFT">DRAFT</option>
                                            <option value="ACTIVE">ACTIVE</option>
                                            <option value="EXPIRED">EXPIRED</option>
                                        </select>
                                    )}
                                    <Button
                                        size="sm"
                                        variant="outline"
                                        className="h-8 px-2"
                                        onClick={() => startEdit(fest)}
                                    >
                                        <Pencil className="h-3.5 w-3.5" />
                                    </Button>
                                    {isDeveloper && (
                                        <Button
                                            size="sm"
                                            variant="ghost"
                                            className="h-8 px-2"
                                            onClick={async () => {
                                                await xangoesApi.deleteFest(fest.id);
                                                await loadFests();
                                            }}
                                        >
                                            <Trash2 className="h-3.5 w-3.5 text-destructive" />
                                        </Button>
                                    )}
                                </div>
                            </CardContent>
                        </Card>
                    ))}
                </div>
            )}
        </div>
    );
}
