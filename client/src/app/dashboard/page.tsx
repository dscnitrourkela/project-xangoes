"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
    Bell,
    Calendar,
    Check,
    CreditCard,
    Plus,
    Receipt,
    Users,
    X,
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
import { Input } from "@/components/ui/input";
import { H1, P } from "@/components/ui/typography";
import { useAuth } from "@/context/auth-context";
import {
    EventDTO,
    NotificationDTO,
    RegistrationDTO,
    TeamDTO,
    TeamInvitationDTO,
    TransactionDTO,
    xangoesApi,
} from "@/lib/xangoes-api";

export default function ParticipantDashboardPage() {
    const { user, isAuthenticated } = useAuth();
    const [tab, setTab] = useState<"registrations" | "teams" | "payments" | "notifications">(
        "registrations"
    );
    const [registrations, setRegistrations] = useState<RegistrationDTO[]>([]);
    const [teams, setTeams] = useState<TeamDTO[]>([]);
    const [invitations, setInvitations] = useState<TeamInvitationDTO[]>([]);
    const [transactions, setTransactions] = useState<TransactionDTO[]>([]);
    const [notifications, setNotifications] = useState<NotificationDTO[]>([]);
    const [unreadCount, setUnreadCount] = useState(0);
    const [events, setEvents] = useState<EventDTO[]>([]);
    const [loading, setLoading] = useState(true);
    const [feedback, setFeedback] = useState<string | null>(null);

    // Forms
    const [teamName, setTeamName] = useState("");
    const [teamEventId, setTeamEventId] = useState("");
    const [inviteUserId, setInviteUserId] = useState("");
    const [inviteTeamId, setInviteTeamId] = useState("");

    const [txAmount, setTxAmount] = useState("499");
    const [txType, setTxType] = useState<"REGISTRATION" | "MERCH" | "EVENT">("REGISTRATION");
    const [txRef, setTxRef] = useState("");
    const [txScreenshot, setTxScreenshot] = useState("");
    const [txComment, setTxComment] = useState("");

    const loadAll = useCallback(async () => {
        if (!isAuthenticated) {
            setLoading(false);
            return;
        }
        setLoading(true);
        try {
            const [statusRes, invRes, notifRes, evtRes] = await Promise.all([
                xangoesApi.getParticipantStatus().catch(() => null),
                xangoesApi.listMyInvitations().catch(() => ({ data: [] })),
                xangoesApi.listMyNotifications().catch(() => ({ data: { items: [], unreadCount: 0 } })),
                xangoesApi.listEvents({ status: "ACTIVE", limit: 50 }).catch(() => ({ data: [] })),
            ]);
            if (statusRes?.data) {
                setRegistrations(statusRes.data.registrations || []);
                setTeams(statusRes.data.teams || []);
                setTransactions(statusRes.data.transactions || []);
            }
            setInvitations(invRes.data || []);
            setNotifications(notifRes.data?.items || []);
            setUnreadCount(notifRes.data?.unreadCount || 0);
            setEvents((evtRes.data as EventDTO[]) || []);
        } finally {
            setLoading(false);
        }
    }, [isAuthenticated]);

    useEffect(() => {
        loadAll();
    }, [loadAll]);

    const handleCreateTeam = async (e: React.FormEvent) => {
        e.preventDefault();
        setFeedback(null);
        try {
            await xangoesApi.createTeam({ name: teamName, eventID: teamEventId });
            setTeamName("");
            setFeedback("Team created successfully.");
            await loadAll();
        } catch (err: unknown) {
            setFeedback(err instanceof Error ? err.message : "Failed to create team");
        }
    };

    const handleInvite = async (e: React.FormEvent) => {
        e.preventDefault();
        setFeedback(null);
        try {
            await xangoesApi.inviteToTeam(inviteTeamId, inviteUserId);
            setInviteUserId("");
            setFeedback("Invitation sent.");
            await loadAll();
        } catch (err: unknown) {
            setFeedback(err instanceof Error ? err.message : "Failed to send invitation");
        }
    };

    const handleSubmitPayment = async (e: React.FormEvent) => {
        e.preventDefault();
        setFeedback(null);
        try {
            const created = await xangoesApi.createTransaction({
                amount: Number(txAmount),
                type: txType,
                comment: txComment || undefined,
            });
            const txId = created.data?.id;
            if (txId && txRef && txScreenshot) {
                await xangoesApi.submitPaymentEvidence(txId, {
                    transactionID: txRef,
                    screenshot: txScreenshot,
                    comment: txComment || undefined,
                });
            }
            setTxRef("");
            setTxScreenshot("");
            setTxComment("");
            setFeedback("Payment submitted for verification.");
            await loadAll();
        } catch (err: unknown) {
            setFeedback(err instanceof Error ? err.message : "Failed to submit payment");
        }
    };

    if (!isAuthenticated) {
        return (
            <AppShell>
                <div className="max-w-xl mx-auto px-4 py-16 text-center space-y-4">
                    <H1>Participant Dashboard</H1>
                    <P className="text-muted-foreground">
                        Sign in to view your registrations, teams, payments, and notifications.
                    </P>
                    <Button asChild>
                        <Link href="/login">Sign in</Link>
                    </Button>
                </div>
            </AppShell>
        );
    }

    return (
        <AppShell>
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-border pb-6">
                    <div>
                        <H1>Participant Dashboard</H1>
                        <P className="text-muted-foreground mt-1">
                            Welcome, {user?.name}. Manage your registrations, teams, payments, and alerts.
                        </P>
                    </div>
                    <div className="flex gap-2">
                        <Button variant="outline" asChild>
                            <Link href="/profile">Edit Profile</Link>
                        </Button>
                        <Button asChild>
                            <Link href="/events">Browse Events</Link>
                        </Button>
                    </div>
                </div>

                {feedback && (
                    <div className="rounded-md border border-border bg-muted/40 px-4 py-3 text-sm">
                        {feedback}
                    </div>
                )}

                {/* Summary Cards */}
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                    <Card>
                        <CardHeader className="pb-2">
                            <CardDescription>Registrations</CardDescription>
                            <CardTitle className="text-2xl">{registrations.length}</CardTitle>
                        </CardHeader>
                    </Card>
                    <Card>
                        <CardHeader className="pb-2">
                            <CardDescription>My Teams</CardDescription>
                            <CardTitle className="text-2xl">{teams.length}</CardTitle>
                        </CardHeader>
                    </Card>
                    <Card>
                        <CardHeader className="pb-2">
                            <CardDescription>Transactions</CardDescription>
                            <CardTitle className="text-2xl">{transactions.length}</CardTitle>
                        </CardHeader>
                    </Card>
                    <Card>
                        <CardHeader className="pb-2">
                            <CardDescription>Unread Alerts</CardDescription>
                            <CardTitle className="text-2xl">{unreadCount}</CardTitle>
                        </CardHeader>
                    </Card>
                </div>

                {/* Tabs */}
                <div className="flex flex-wrap gap-2 border-b border-border pb-3">
                    <Button
                        variant={tab === "registrations" ? "default" : "ghost"}
                        size="sm"
                        onClick={() => setTab("registrations")}
                    >
                        <Calendar className="mr-1.5 h-4 w-4" /> Registrations
                    </Button>
                    <Button
                        variant={tab === "teams" ? "default" : "ghost"}
                        size="sm"
                        onClick={() => setTab("teams")}
                    >
                        <Users className="mr-1.5 h-4 w-4" /> Teams &amp; Invites
                    </Button>
                    <Button
                        variant={tab === "payments" ? "default" : "ghost"}
                        size="sm"
                        onClick={() => setTab("payments")}
                    >
                        <CreditCard className="mr-1.5 h-4 w-4" /> Payments &amp; Receipts
                    </Button>
                    <Button
                        variant={tab === "notifications" ? "default" : "ghost"}
                        size="sm"
                        onClick={() => setTab("notifications")}
                    >
                        <Bell className="mr-1.5 h-4 w-4" /> Notifications
                        {unreadCount > 0 && (
                            <Badge variant="destructive" className="ml-1.5 text-[10px]">
                                {unreadCount}
                            </Badge>
                        )}
                    </Button>
                </div>

                {loading ? (
                    <Card className="animate-pulse h-48" />
                ) : tab === "registrations" ? (
                    <div className="space-y-4">
                        {registrations.length === 0 ? (
                            <Card>
                                <CardContent className="py-10 text-center text-sm text-muted-foreground">
                                    No registrations yet.{" "}
                                    <Link href="/events" className="underline text-foreground">
                                        Explore events
                                    </Link>
                                </CardContent>
                            </Card>
                        ) : (
                            registrations.map((reg) => (
                                <Card key={reg.id}>
                                    <CardContent className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                                        <div>
                                            <div className="flex items-center gap-2">
                                                <span className="font-semibold">
                                                    {reg.event?.name || reg.eventID}
                                                </span>
                                                <Badge
                                                    variant={
                                                        reg.status === "CONFIRMED"
                                                            ? "success"
                                                            : reg.status === "PENDING_PAYMENT"
                                                            ? "warning"
                                                            : "secondary"
                                                    }
                                                >
                                                    {reg.status}
                                                </Badge>
                                            </div>
                                            <p className="text-xs text-muted-foreground mt-1">
                                                Registered {new Date(reg.createdAt).toLocaleString()}
                                                {reg.team?.name ? ` • Team: ${reg.team.name}` : ""}
                                            </p>
                                        </div>
                                        {reg.status !== "CANCELLED" && (
                                            <Button
                                                variant="outline"
                                                size="sm"
                                                onClick={async () => {
                                                    await xangoesApi.cancelRegistration(reg.id, "Cancelled by user");
                                                    await loadAll();
                                                }}
                                            >
                                                Cancel
                                            </Button>
                                        )}
                                    </CardContent>
                                </Card>
                            ))
                        )}
                    </div>
                ) : tab === "teams" ? (
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                        <Card>
                            <CardHeader>
                                <CardTitle>Create a Team</CardTitle>
                                <CardDescription>Form a team for a competition or hackathon</CardDescription>
                            </CardHeader>
                            <CardContent>
                                <form onSubmit={handleCreateTeam} className="space-y-3">
                                    <Input
                                        placeholder="Team Name"
                                        value={teamName}
                                        onChange={(e) => setTeamName(e.target.value)}
                                        required
                                    />
                                    <select
                                        value={teamEventId}
                                        onChange={(e) => setTeamEventId(e.target.value)}
                                        className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm"
                                        required
                                    >
                                        <option value="">Select Event</option>
                                        {events.map((ev) => (
                                            <option key={ev.id} value={ev.id}>
                                                {ev.name}
                                            </option>
                                        ))}
                                    </select>
                                    <Button type="submit" size="sm">
                                        <Plus className="mr-1.5 h-4 w-4" /> Create Team
                                    </Button>
                                </form>
                            </CardContent>
                        </Card>

                        <Card>
                            <CardHeader>
                                <CardTitle>Invite Member</CardTitle>
                                <CardDescription>Invite a participant by their user ID</CardDescription>
                            </CardHeader>
                            <CardContent>
                                <form onSubmit={handleInvite} className="space-y-3">
                                    <select
                                        value={inviteTeamId}
                                        onChange={(e) => setInviteTeamId(e.target.value)}
                                        className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm"
                                        required
                                    >
                                        <option value="">Select Your Team</option>
                                        {teams.map((t) => (
                                            <option key={t.id} value={t.id}>
                                                {t.name}
                                            </option>
                                        ))}
                                    </select>
                                    <Input
                                        placeholder="Target User ID"
                                        value={inviteUserId}
                                        onChange={(e) => setInviteUserId(e.target.value)}
                                        required
                                    />
                                    <Button type="submit" size="sm" variant="outline">
                                        Send Invitation
                                    </Button>
                                </form>
                            </CardContent>
                        </Card>

                        <Card className="lg:col-span-2">
                            <CardHeader>
                                <CardTitle>Your Teams &amp; Pending Invitations</CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                {invitations.map((inv) => (
                                    <div
                                        key={inv.id}
                                        className="flex items-center justify-between border border-border rounded-md p-3"
                                    >
                                        <div className="text-sm">
                                            <p className="font-medium">
                                                Invitation to {inv.team?.name || inv.teamID}
                                            </p>
                                            <p className="text-xs text-muted-foreground">{inv.message}</p>
                                        </div>
                                        <div className="flex gap-2">
                                            <Button
                                                size="sm"
                                                onClick={async () => {
                                                    await xangoesApi.respondToInvitation(inv.id, "ACCEPT");
                                                    await loadAll();
                                                }}
                                            >
                                                <Check className="h-4 w-4" />
                                            </Button>
                                            <Button
                                                size="sm"
                                                variant="outline"
                                                onClick={async () => {
                                                    await xangoesApi.respondToInvitation(inv.id, "REJECT");
                                                    await loadAll();
                                                }}
                                            >
                                                <X className="h-4 w-4" />
                                            </Button>
                                        </div>
                                    </div>
                                ))}

                                {teams.length === 0 ? (
                                    <p className="text-sm text-muted-foreground">You are not in any teams yet.</p>
                                ) : (
                                    teams.map((t) => (
                                        <div
                                            key={t.id}
                                            className="flex items-center justify-between border border-border rounded-md p-3"
                                        >
                                            <div>
                                                <p className="font-semibold">{t.name}</p>
                                                <p className="text-xs text-muted-foreground">
                                                    Members: {(t.members?.length || 0) + 1} • Event: {t.eventID}
                                                </p>
                                            </div>
                                            <Button
                                                size="sm"
                                                variant="ghost"
                                                onClick={async () => {
                                                    await xangoesApi.leaveTeam(t.id);
                                                    await loadAll();
                                                }}
                                            >
                                                Leave
                                            </Button>
                                        </div>
                                    ))
                                )}
                            </CardContent>
                        </Card>
                    </div>
                ) : tab === "payments" ? (
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                        <Card>
                            <CardHeader>
                                <CardTitle>Submit Payment Evidence</CardTitle>
                                <CardDescription>
                                    Record a registration, event, or merch payment for verification
                                </CardDescription>
                            </CardHeader>
                            <CardContent>
                                <form onSubmit={handleSubmitPayment} className="space-y-3">
                                    <div className="grid grid-cols-2 gap-3">
                                        <Input
                                            type="number"
                                            placeholder="Amount (₹)"
                                            value={txAmount}
                                            onChange={(e) => setTxAmount(e.target.value)}
                                            required
                                        />
                                        <select
                                            value={txType}
                                            onChange={(e) =>
                                                setTxType(e.target.value as "REGISTRATION" | "MERCH" | "EVENT")
                                            }
                                            className="h-10 rounded-md border border-input bg-background px-3 text-sm"
                                        >
                                            <option value="REGISTRATION">Registration</option>
                                            <option value="EVENT">Event</option>
                                            <option value="MERCH">Merch</option>
                                        </select>
                                    </div>
                                    <Input
                                        placeholder="External Transaction / UPI Reference ID"
                                        value={txRef}
                                        onChange={(e) => setTxRef(e.target.value)}
                                        required
                                    />
                                    <Input
                                        placeholder="Screenshot / Receipt URL (https://...)"
                                        value={txScreenshot}
                                        onChange={(e) => setTxScreenshot(e.target.value)}
                                        required
                                    />
                                    <Input
                                        placeholder="Notes (optional)"
                                        value={txComment}
                                        onChange={(e) => setTxComment(e.target.value)}
                                    />
                                    <Button type="submit" size="sm">
                                        <Receipt className="mr-1.5 h-4 w-4" /> Submit Payment
                                    </Button>
                                </form>
                            </CardContent>
                        </Card>

                        <Card>
                            <CardHeader>
                                <CardTitle>Payment History &amp; Receipts</CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-3">
                                {transactions.length === 0 ? (
                                    <p className="text-sm text-muted-foreground">No transactions submitted yet.</p>
                                ) : (
                                    transactions.map((tx) => (
                                        <div
                                            key={tx.id}
                                            className="border border-border rounded-md p-3 space-y-1 text-sm"
                                        >
                                            <div className="flex items-center justify-between">
                                                <span className="font-semibold">
                                                    ₹{tx.amount} • {tx.type}
                                                </span>
                                                <Badge
                                                    variant={
                                                        tx.isVerified
                                                            ? "success"
                                                            : tx.status === "REJECTED"
                                                            ? "destructive"
                                                            : "warning"
                                                    }
                                                >
                                                    {tx.isVerified ? "VERIFIED" : tx.status}
                                                </Badge>
                                            </div>
                                            <p className="text-xs font-mono text-muted-foreground">
                                                Ref: {tx.transactionID || tx.id}
                                            </p>
                                            {tx.rejectionReason && (
                                                <p className="text-xs text-destructive">
                                                    Reason: {tx.rejectionReason}
                                                </p>
                                            )}
                                        </div>
                                    ))
                                )}
                            </CardContent>
                        </Card>
                    </div>
                ) : (
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between">
                            <CardTitle>Notifications</CardTitle>
                            {unreadCount > 0 && (
                                <Button
                                    size="sm"
                                    variant="outline"
                                    onClick={async () => {
                                        await xangoesApi.markAllNotificationsRead();
                                        await loadAll();
                                    }}
                                >
                                    Mark all read
                                </Button>
                            )}
                        </CardHeader>
                        <CardContent className="space-y-3">
                            {notifications.length === 0 ? (
                                <p className="text-sm text-muted-foreground">You have no notifications.</p>
                            ) : (
                                notifications.map((n) => (
                                    <div
                                        key={n.id}
                                        className={`flex items-start justify-between gap-4 border border-border rounded-md p-3 ${
                                            n.isRead ? "opacity-70" : "bg-muted/20"
                                        }`}
                                    >
                                        <div>
                                            <div className="flex items-center gap-2">
                                                <span className="font-medium text-sm">{n.title}</span>
                                                <Badge variant="outline" className="text-[10px]">
                                                    {n.type}
                                                </Badge>
                                            </div>
                                            <p className="text-xs text-muted-foreground mt-1">{n.message}</p>
                                        </div>
                                        {!n.isRead && (
                                            <Button
                                                size="sm"
                                                variant="ghost"
                                                onClick={async () => {
                                                    await xangoesApi.markNotificationRead(n.id);
                                                    await loadAll();
                                                }}
                                            >
                                                Mark read
                                            </Button>
                                        )}
                                    </div>
                                ))
                            )}
                        </CardContent>
                    </Card>
                )}
            </div>
        </AppShell>
    );
}
