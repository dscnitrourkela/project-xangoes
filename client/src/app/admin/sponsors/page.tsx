"use client";

import React, { useCallback, useEffect, useState } from "react";
import { Handshake, Pencil, Plus, Trash2, X } from "lucide-react";

import { useAuth } from "@/context/auth-context";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { H1, P } from "@/components/ui/typography";
import { SponsorDTO, xangoesApi } from "@/lib/xangoes-api";

export default function AdminSponsorsPage() {
    const { role, user } = useAuth();
    const isSuperAdmin = role === "super_admin";
    const scopedFestId = !isSuperAdmin && user?.festID ? user.festID : undefined;

    const [sponsors, setSponsors] = useState<SponsorDTO[]>([]);
    const [loading, setLoading] = useState(true);
    const [showForm, setShowForm] = useState(false);
    const [editingId, setEditingId] = useState<string | null>(null);
    const [feedback, setFeedback] = useState<string | null>(null);

    const [festID, setFestID] = useState(scopedFestId || "nitrutsav-2027");
    const [name, setName] = useState("");
    const [subtitle, setSubtitle] = useState("");
    const [sponsorRole, setSponsorRole] = useState("");
    const [logo, setLogo] = useState("");
    const [website, setWebsite] = useState("");
    const [tier, setTier] = useState<SponsorDTO["tier"]>("GOLD");
    const [size, setSize] = useState<SponsorDTO["size"]>("md");
    const [priority, setPriority] = useState("1");

    const resetForm = () => {
        setEditingId(null);
        setFestID(scopedFestId || "nitrutsav-2027");
        setName("");
        setSubtitle("");
        setSponsorRole("");
        setLogo("");
        setWebsite("");
        setTier("GOLD");
        setSize("md");
        setPriority("1");
    };

    const startEdit = (spn: SponsorDTO) => {
        setEditingId(spn.id);
        setFestID(spn.festID);
        setName(spn.name);
        setSubtitle(spn.subtitle || "");
        setSponsorRole(spn.role || "");
        setLogo(spn.logo || "");
        setWebsite(spn.website || "");
        setTier(spn.tier);
        setSize(spn.size);
        setPriority(String(spn.priority ?? 1));
        setShowForm(true);
        window.scrollTo({ top: 0, behavior: "smooth" });
    };

    const loadSponsors = useCallback(async () => {
        setLoading(true);
        try {
            const res = await xangoesApi.listSponsors({ festID: scopedFestId });
            setSponsors((res.data as SponsorDTO[]) || []);
        } catch (err) {
            setFeedback(err instanceof Error ? err.message : "Failed to load sponsors");
        } finally {
            setLoading(false);
        }
    }, [scopedFestId]);

    useEffect(() => {
        loadSponsors();
    }, [loadSponsors]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setFeedback(null);
        try {
            const payload = {
                festID: scopedFestId || festID,
                name,
                subtitle: subtitle || null,
                role: sponsorRole || null,
                logo: logo || null,
                website: website || null,
                tier,
                size,
                priority: Number(priority) || 1,
            };
            if (editingId) {
                await xangoesApi.updateSponsor(editingId, payload);
                setFeedback("Sponsor updated successfully.");
            } else {
                await xangoesApi.createSponsor(payload);
                setFeedback("Sponsor added successfully.");
            }
            resetForm();
            setShowForm(false);
            await loadSponsors();
        } catch (err) {
            setFeedback(err instanceof Error ? err.message : "Failed to save sponsor");
        }
    };

    const tierBadge = (t: SponsorDTO["tier"]) => {
        if (t === "PLATINUM") return "bg-[#4285F4]/15 text-[#1967D2] border-[#4285F4]/30";
        if (t === "GOLD") return "bg-[#FBBC04]/20 text-[#9A6700] border-[#FBBC04]/40";
        return "bg-[#34A853]/15 text-[#137333] border-[#34A853]/30";
    };

    return (
        <div className="space-y-8">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-border pb-6">
                <div>
                    <H1 className="flex items-center gap-2.5">
                        <Handshake className="h-7 w-7 text-[#34A853]" />
                        <span>Sponsors &amp; Partners</span>
                    </H1>
                    <P className="text-muted-foreground mt-1">
                        Manage Platinum sponsors, Gold sponsors, and Partners synced live to the fest website.
                    </P>
                </div>
                <Button
                    onClick={() => {
                        resetForm();
                        setShowForm((s) => !s);
                    }}
                    className="flex items-center gap-1.5 self-start sm:self-auto"
                >
                    {showForm ? <X className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
                    <span>{showForm ? "Close Form" : "Add Sponsor"}</span>
                </Button>
            </div>

            {feedback && (
                <div className="rounded-lg border border-border bg-muted px-4 py-3 text-sm">
                    {feedback}
                </div>
            )}

            {showForm && (
                <Card className="border-t-4" style={{ borderTopColor: "#34A853" }}>
                    <CardHeader>
                        <CardTitle>{editingId ? "Edit Sponsor" : "Add Sponsor"}</CardTitle>
                        <CardDescription>
                            Changes appear live on the fest&apos;s Sponsors page.
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <form onSubmit={handleSubmit} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <Input
                                placeholder="Sponsor Name *"
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                required
                            />
                            <Input
                                placeholder="Fest ID (e.g. nitrutsav-2027)"
                                value={scopedFestId || festID}
                                onChange={(e) => setFestID(e.target.value)}
                                disabled={!!scopedFestId}
                                required
                            />
                            <select
                                value={tier}
                                onChange={(e) => setTier(e.target.value as SponsorDTO["tier"])}
                                className="h-10 rounded-md border border-input bg-background px-3 text-sm"
                            >
                                <option value="PLATINUM">Platinum Sponsor</option>
                                <option value="GOLD">Gold Sponsor</option>
                                <option value="PARTNER">Partner</option>
                            </select>
                            <div className="grid grid-cols-2 gap-2">
                                <select
                                    value={size}
                                    onChange={(e) => setSize(e.target.value as SponsorDTO["size"])}
                                    className="h-10 rounded-md border border-input bg-background px-3 text-sm"
                                >
                                    <option value="lg">Large</option>
                                    <option value="md">Medium</option>
                                    <option value="sm">Small</option>
                                </select>
                                <Input
                                    type="number"
                                    placeholder="Order"
                                    value={priority}
                                    onChange={(e) => setPriority(e.target.value)}
                                    min={0}
                                />
                            </div>
                            <Input
                                placeholder="Subtitle (e.g. Odisha Computer Application Centre)"
                                value={subtitle}
                                onChange={(e) => setSubtitle(e.target.value)}
                            />
                            <Input
                                placeholder="Role (e.g. Transaction partner, Media partner)"
                                value={sponsorRole}
                                onChange={(e) => setSponsorRole(e.target.value)}
                            />
                            <Input
                                placeholder="Logo URL (optional)"
                                value={logo}
                                onChange={(e) => setLogo(e.target.value)}
                            />
                            <Input
                                placeholder="Website URL (optional)"
                                value={website}
                                onChange={(e) => setWebsite(e.target.value)}
                            />
                            <div className="sm:col-span-2 flex items-center gap-2">
                                <Button type="submit">
                                    {editingId ? "Update Sponsor" : "Save Sponsor"}
                                </Button>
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

            {loading ? (
                <Card className="animate-pulse h-40" />
            ) : sponsors.length === 0 ? (
                <Card>
                    <CardContent className="py-10 text-center text-sm text-muted-foreground">
                        No sponsors found yet. Add one above.
                    </CardContent>
                </Card>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {sponsors.map((spn) => (
                        <Card key={spn.id} className="flex flex-col justify-between">
                            <CardHeader>
                                <div className="flex items-center justify-between gap-2">
                                    <Badge variant="outline" className={tierBadge(spn.tier)}>
                                        {spn.tier}
                                    </Badge>
                                    <span className="text-[11px] font-mono text-muted-foreground">
                                        #{spn.priority}
                                    </span>
                                </div>
                                <CardTitle className="mt-2">{spn.name}</CardTitle>
                                {(spn.subtitle || spn.role) && (
                                    <CardDescription>
                                        {spn.subtitle || spn.role}
                                    </CardDescription>
                                )}
                            </CardHeader>
                            <CardContent className="flex items-center gap-2 pt-0">
                                <Button
                                    size="sm"
                                    variant="outline"
                                    className="h-8 px-2"
                                    onClick={() => startEdit(spn)}
                                >
                                    <Pencil className="h-3.5 w-3.5" />
                                </Button>
                                <Button
                                    size="sm"
                                    variant="ghost"
                                    className="h-8 px-2"
                                    onClick={async () => {
                                        await xangoesApi.deleteSponsor(spn.id);
                                        await loadSponsors();
                                    }}
                                >
                                    <Trash2 className="h-3.5 w-3.5 text-[#EA4335]" />
                                </Button>
                            </CardContent>
                        </Card>
                    ))}
                </div>
            )}
        </div>
    );
}
