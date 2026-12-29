"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Save, UserCheck } from "lucide-react";

import { AppShell } from "@/components/layout/app-shell";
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
import { InstituteDTO, xangoesApi } from "@/lib/xangoes-api";

export default function ProfilePage() {
    const { user, isAuthenticated } = useAuth();
    const [institutes, setInstitutes] = useState<InstituteDTO[]>([]);
    const [name, setName] = useState(user?.name || "");
    const [mobile, setMobile] = useState(user?.mobile || "");
    const [college, setCollege] = useState(user?.college || "");
    const [rollNumber, setRollNumber] = useState(user?.rollNumber || "");
    const [city, setCity] = useState("");
    const [state, setState] = useState("");
    const [gender, setGender] = useState<"MALE" | "FEMALE" | "OTHERS">("MALE");
    const [saving, setSaving] = useState(false);
    const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

    useEffect(() => {
        xangoesApi
            .listInstitutes({ limit: 100 })
            .then((res) => setInstitutes((res.data as InstituteDTO[]) || []))
            .catch(() => {});
    }, []);

    useEffect(() => {
        if (!isAuthenticated) return;
        xangoesApi
            .getParticipantStatus()
            .then((res) => {
                const u = res.data?.user;
                if (u) {
                    setName(u.name || "");
                    setMobile(u.mobile || "");
                    setCollege(u.college || "");
                    setRollNumber(u.rollNumber || "");
                }
            })
            .catch(() => {});
    }, [isAuthenticated]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setSaving(true);
        setMessage(null);
        try {
            await xangoesApi.updateProfile({
                name,
                mobile,
                college,
                rollNumber: rollNumber || undefined,
                city: city || undefined,
                state: state || undefined,
                gender,
            });
            setMessage({ type: "success", text: "Profile updated successfully." });
        } catch (err: unknown) {
            setMessage({
                type: "error",
                text: err instanceof Error ? err.message : "Failed to update profile",
            });
        } finally {
            setSaving(false);
        }
    };

    if (!isAuthenticated) {
        return (
            <AppShell>
                <div className="max-w-xl mx-auto px-4 py-16 text-center space-y-4">
                    <H1>Profile</H1>
                    <P className="text-muted-foreground">Please sign in to manage your participant profile.</P>
                    <Button asChild>
                        <Link href="/login">Sign in</Link>
                    </Button>
                </div>
            </AppShell>
        );
    }

    return (
        <AppShell>
            <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-6">
                <Button variant="ghost" size="sm" asChild>
                    <Link href="/dashboard" className="flex items-center gap-1.5">
                        <ArrowLeft className="h-4 w-4" />
                        Back to Dashboard
                    </Link>
                </Button>

                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <UserCheck className="h-5 w-5 text-primary" />
                            <span>Participant Profile</span>
                        </CardTitle>
                        <CardDescription>
                            Complete your profile and institution details to register for fests and events.
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <form onSubmit={handleSubmit} className="space-y-4">
                            {message && (
                                <div
                                    className={`rounded-md p-3 text-sm ${
                                        message.type === "success"
                                            ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
                                            : "bg-destructive/10 text-destructive"
                                    }`}
                                >
                                    {message.text}
                                </div>
                            )}

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <div className="space-y-1.5">
                                    <label className="text-xs font-medium">Full Name *</label>
                                    <Input value={name} onChange={(e) => setName(e.target.value)} required />
                                </div>
                                <div className="space-y-1.5">
                                    <label className="text-xs font-medium">Mobile Number *</label>
                                    <Input
                                        value={mobile}
                                        onChange={(e) => setMobile(e.target.value)}
                                        placeholder="+919876543210"
                                        required
                                    />
                                </div>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <div className="space-y-1.5">
                                    <label className="text-xs font-medium">Institute / College *</label>
                                    {institutes.length > 0 ? (
                                        <select
                                            value={college}
                                            onChange={(e) => setCollege(e.target.value)}
                                            className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm"
                                            required
                                        >
                                            <option value="">Select Institute</option>
                                            {institutes.map((inst) => (
                                                <option key={inst.id} value={inst.id}>
                                                    {inst.name} ({inst.collegeStatus})
                                                </option>
                                            ))}
                                        </select>
                                    ) : (
                                        <Input
                                            value={college}
                                            onChange={(e) => setCollege(e.target.value)}
                                            placeholder="NIT Rourkela"
                                            required
                                        />
                                    )}
                                </div>
                                <div className="space-y-1.5">
                                    <label className="text-xs font-medium">Roll Number</label>
                                    <Input
                                        value={rollNumber}
                                        onChange={(e) => setRollNumber(e.target.value)}
                                        placeholder="122CS0421"
                                    />
                                </div>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                                <div className="space-y-1.5">
                                    <label className="text-xs font-medium">Gender</label>
                                    <select
                                        value={gender}
                                        onChange={(e) =>
                                            setGender(e.target.value as "MALE" | "FEMALE" | "OTHERS")
                                        }
                                        className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm"
                                    >
                                        <option value="MALE">Male</option>
                                        <option value="FEMALE">Female</option>
                                        <option value="OTHERS">Others</option>
                                    </select>
                                </div>
                                <div className="space-y-1.5">
                                    <label className="text-xs font-medium">City</label>
                                    <Input value={city} onChange={(e) => setCity(e.target.value)} />
                                </div>
                                <div className="space-y-1.5">
                                    <label className="text-xs font-medium">State</label>
                                    <Input value={state} onChange={(e) => setState(e.target.value)} />
                                </div>
                            </div>

                            <Button type="submit" disabled={saving}>
                                <Save className="mr-2 h-4 w-4" />
                                {saving ? "Saving..." : "Save Profile"}
                            </Button>
                        </form>
                    </CardContent>
                </Card>
            </div>
        </AppShell>
    );
}
