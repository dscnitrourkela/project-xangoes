"use client";

import React, { useCallback, useEffect, useState } from "react";
import { Plus, ShieldAlert, ShieldCheck, Trash2 } from "lucide-react";

import { useAuth } from "@/context/auth-context";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { H1, P } from "@/components/ui/typography";
import { AdminRecordDTO, FestDTO, xangoesApi } from "@/lib/xangoes-api";

export default function AdminAccessPage() {
    const { role } = useAuth();
    const isSuperAdmin = role === "super_admin";

    const [admins, setAdmins] = useState<AdminRecordDTO[]>([]);
    const [fests, setFests] = useState<FestDTO[]>([]);
    const [loading, setLoading] = useState(true);
    const [feedback, setFeedback] = useState<string | null>(null);

    const [email, setEmail] = useState("");
    const [festID, setFestID] = useState("nitrutsav-2027");
    const [grantSuper, setGrantSuper] = useState(false);
    const [allowEdit, setAllowEdit] = useState(true);

    const loadData = useCallback(async () => {
        if (!isSuperAdmin) return;
        setLoading(true);
        try {
            const [adminsRes, festsRes] = await Promise.all([
                xangoesApi.listAdmins(),
                xangoesApi.listFests({ limit: 100 }),
            ]);
            const rawAdmins = adminsRes.data as unknown as { admins?: AdminRecordDTO[] } | AdminRecordDTO[];
            const adminList = Array.isArray(rawAdmins) ? rawAdmins : rawAdmins?.admins ?? [];
            const festList = (festsRes.data as FestDTO[]) || [];
            setAdmins(adminList.filter((a) => !a.isDeleted));
            setFests(festList);
            if (festList.length > 0 && !festID) {
                setFestID(festList[0].id);
            }
        } catch (err) {
            setFeedback(err instanceof Error ? err.message : "Failed to load admins");
        } finally {
            setLoading(false);
        }
    }, [isSuperAdmin, festID]);

    useEffect(() => {
        loadData();
    }, [loadData]);

    const handleGrant = async (e: React.FormEvent) => {
        e.preventDefault();
        setFeedback(null);
        try {
            await xangoesApi.createAdmin({
                email: email.trim().toLowerCase(),
                isSuperAdmin: grantSuper,
                festID: grantSuper ? null : festID || null,
                allowedToModifyContent: grantSuper ? true : allowEdit,
            });
            setEmail("");
            setGrantSuper(false);
            setFeedback("Admin access granted.");
            await loadData();
        } catch (err) {
            setFeedback(
                err instanceof Error
                    ? err.message
                    : "Failed to grant access (make sure the email has signed into Firebase once)."
            );
        }
    };

    if (!isSuperAdmin) {
        return (
            <Card className="border-[#EA4335]/30">
                <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-[#EA4335]">
                        <ShieldAlert className="h-5 w-5" />
                        <span>Super Admin Access Required</span>
                    </CardTitle>
                    <CardDescription>
                        Only a <strong>Super Admin</strong> can grant or revoke fest admin access.
                    </CardDescription>
                </CardHeader>
            </Card>
        );
    }

    return (
        <div className="space-y-8">
            <div className="border-b border-border pb-6">
                <H1 className="flex items-center gap-2.5">
                    <ShieldCheck className="h-7 w-7 text-[#4285F4]" />
                    <span>Access &amp; Roles</span>
                </H1>
                <P className="text-muted-foreground mt-1">
                    Assign which college fest each Admin manages. Admins can only view and edit their linked fest.
                </P>
            </div>

            {feedback && (
                <div className="rounded-lg border border-border bg-muted px-4 py-3 text-sm">
                    {feedback}
                </div>
            )}

            <Card className="border-t-4" style={{ borderTopColor: "#4285F4" }}>
                <CardHeader>
                    <CardTitle className="text-base flex items-center gap-2">
                        <Plus className="h-4 w-4 text-[#4285F4]" />
                        <span>Grant Admin Access</span>
                    </CardTitle>
                    <CardDescription>
                        The email must have signed in once via Firebase first so its account exists.
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <form onSubmit={handleGrant} className="grid grid-cols-1 md:grid-cols-4 gap-3 items-end">
                        <div className="space-y-1 md:col-span-2">
                            <label className="text-xs font-medium text-muted-foreground">Email *</label>
                            <Input
                                type="email"
                                required
                                placeholder="organiser@nitrkl.ac.in"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                            />
                        </div>

                        <div className="space-y-1">
                            <label className="text-xs font-medium text-muted-foreground">Role</label>
                            <select
                                value={grantSuper ? "super" : "admin"}
                                onChange={(e) => setGrantSuper(e.target.value === "super")}
                                className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm"
                            >
                                <option value="admin">Fest Admin</option>
                                <option value="super">Super Admin (Developer)</option>
                            </select>
                        </div>

                        {!grantSuper && (
                            <div className="space-y-1">
                                <label className="text-xs font-medium text-muted-foreground">Linked Fest</label>
                                <select
                                    value={festID}
                                    onChange={(e) => setFestID(e.target.value)}
                                    className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm"
                                >
                                    {fests.length === 0 ? (
                                        <option value="nitrutsav-2027">nitrutsav-2027</option>
                                    ) : (
                                        fests.map((f) => (
                                            <option key={f.id} value={f.id}>
                                                {f.name} ({f.id})
                                            </option>
                                        ))
                                    )}
                                </select>
                            </div>
                        )}

                        {!grantSuper && (
                            <label className="flex items-center gap-2 text-xs text-muted-foreground md:col-span-3">
                                <input
                                    type="checkbox"
                                    checked={allowEdit}
                                    onChange={(e) => setAllowEdit(e.target.checked)}
                                />
                                Allow editing fest description, events, and content
                            </label>
                        )}

                        <div className="md:col-span-1">
                            <Button type="submit" className="w-full">
                                Grant Access
                            </Button>
                        </div>
                    </form>
                </CardContent>
            </Card>

            {loading ? (
                <Card className="animate-pulse h-40" />
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {admins.map((adm) => (
                        <Card key={adm.id}>
                            <CardHeader className="pb-2">
                                <div className="flex items-center justify-between gap-2">
                                    <Badge variant={adm.isSuperAdmin ? "destructive" : "info"}>
                                        {adm.isSuperAdmin ? "Super Admin" : "Fest Admin"}
                                    </Badge>
                                    {!adm.isSuperAdmin && (
                                        <Button
                                            size="sm"
                                            variant="ghost"
                                            onClick={async () => {
                                                await xangoesApi.deleteAdmin(adm.id);
                                                await loadData();
                                            }}
                                        >
                                            <Trash2 className="h-3.5 w-3.5 text-[#EA4335]" />
                                        </Button>
                                    )}
                                </div>
                                <CardTitle className="text-base mt-2 break-all">{adm.email}</CardTitle>
                            </CardHeader>
                            <CardContent className="text-xs text-muted-foreground space-y-2">
                                {!adm.isSuperAdmin ? (
                                    <div className="flex items-center gap-2">
                                        <span>Linked fest:</span>
                                        <select
                                            value={adm.festID || ""}
                                            onChange={async (e) => {
                                                await xangoesApi.updateAdmin(adm.id, {
                                                    festID: e.target.value || null,
                                                });
                                                await loadData();
                                            }}
                                            className="h-8 rounded-md border border-input bg-background px-2 text-xs text-foreground"
                                        >
                                            <option value="">Unassigned</option>
                                            {fests.map((f) => (
                                                <option key={f.id} value={f.id}>
                                                    {f.name}
                                                </option>
                                            ))}
                                        </select>
                                    </div>
                                ) : (
                                    <p>Full platform access across all fests &amp; Developer API Hub.</p>
                                )}
                            </CardContent>
                        </Card>
                    ))}
                </div>
            )}
        </div>
    );
}
