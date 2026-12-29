"use client";

import React, { useCallback, useEffect, useState } from "react";
import { Download, Search } from "lucide-react";

import { H1, P } from "@/components/ui/typography";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { AdminRegistrationRowDTO, xangoesApi } from "@/lib/xangoes-api";

export default function AdminRegistrationsPage() {
    const [registrations, setRegistrations] = useState<AdminRegistrationRowDTO[]>([]);
    const [searchTerm, setSearchTerm] = useState("");
    const [statusFilter, setStatusFilter] = useState("ALL");
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const loadRegistrations = useCallback(async () => {
        setLoading(true);
        setError(null);
        try {
            const res = await xangoesApi.listAdminRegistrations({
                search: searchTerm || undefined,
                status: statusFilter === "ALL" ? undefined : statusFilter,
                limit: 100,
            });
            setRegistrations((res.data as AdminRegistrationRowDTO[]) || []);
        } catch (err: unknown) {
            setError(err instanceof Error ? err.message : "Failed to load registrations");
        } finally {
            setLoading(false);
        }
    }, [searchTerm, statusFilter]);

    useEffect(() => {
        loadRegistrations();
    }, [loadRegistrations]);

    const handleExportCsv = () => {
        const headers = ["ID", "Student", "Email", "Roll", "Event", "Team", "Status", "Paid"];
        const rows = registrations.map((r) => [
            r.id,
            r.studentName || "",
            r.studentEmail || "",
            r.rollNumber || "",
            r.eventName || r.eventID,
            r.teamName || "",
            r.status,
            r.hasPaid ? "Yes" : "No",
        ]);
        const csv = [headers, ...rows]
            .map((row) => row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(","))
            .join("\n");
        const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = "registrations.csv";
        a.click();
        URL.revokeObjectURL(url);
    };

    return (
        <div className="space-y-8">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-border pb-6">
                <div>
                    <H1>Registrations</H1>
                    <P className="text-muted-foreground mt-1">
                        Track student sign-ups, team allocations, roll numbers, and entry status.
                    </P>
                </div>
                <Button
                    variant="outline"
                    size="sm"
                    onClick={handleExportCsv}
                    disabled={registrations.length === 0}
                    className="flex items-center gap-1.5 self-start sm:self-auto"
                >
                    <Download className="h-4 w-4" />
                    <span>Export CSV</span>
                </Button>
            </div>

            {error && (
                <Card className="border-destructive">
                    <CardContent className="py-4 text-sm text-destructive">{error}</CardContent>
                </Card>
            )}

            <div className="flex flex-col sm:flex-row gap-3">
                <div className="relative flex-1">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <input
                        type="text"
                        placeholder="Search by student, email, roll number, or event..."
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
                    <option value="CONFIRMED">Confirmed</option>
                    <option value="PENDING_PAYMENT">Pending Payment</option>
                    <option value="CANCELLED">Cancelled</option>
                </select>
            </div>

            {loading ? (
                <Card className="animate-pulse h-48" />
            ) : registrations.length === 0 ? (
                <Card>
                    <CardContent className="py-10 text-center text-sm text-muted-foreground">
                        No registrations found.
                    </CardContent>
                </Card>
            ) : (
                <Card>
                    <CardContent className="p-0 overflow-x-auto">
                        <table className="w-full text-sm text-left">
                            <thead className="border-b border-border bg-muted/40 text-xs uppercase text-muted-foreground">
                                <tr>
                                    <th className="px-4 py-3">Student</th>
                                    <th className="px-4 py-3">Event</th>
                                    <th className="px-4 py-3">Team</th>
                                    <th className="px-4 py-3">Status</th>
                                    <th className="px-4 py-3">Date</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-border">
                                {registrations.map((reg) => (
                                    <tr key={reg.id} className="hover:bg-muted/20">
                                        <td className="px-4 py-3">
                                            <div className="font-medium">{reg.studentName || reg.userID}</div>
                                            <div className="text-xs text-muted-foreground">
                                                {reg.studentEmail} {reg.rollNumber ? `• ${reg.rollNumber}` : ""}
                                            </div>
                                        </td>
                                        <td className="px-4 py-3">{reg.eventName || reg.eventID}</td>
                                        <td className="px-4 py-3">{reg.teamName || "Individual"}</td>
                                        <td className="px-4 py-3">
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
                                        </td>
                                        <td className="px-4 py-3 text-xs text-muted-foreground">
                                            {new Date(reg.createdAt).toLocaleDateString()}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </CardContent>
                </Card>
            )}
        </div>
    );
}
