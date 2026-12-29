"use client";

import React from "react";
import Link from "next/link";
import { Code2, LayoutDashboard, LogIn, ShieldCheck, Sparkles } from "lucide-react";

import { AppShell } from "@/components/layout/app-shell";
import { XangoesLogo } from "@/components/xangoes-logo";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Lead } from "@/components/ui/typography";
import { useAuth } from "@/context/auth-context";

export default function Home() {
    const { role, isAuthenticated } = useAuth();
    const isAdmin = role === "admin" || role === "super_admin";

    return (
        <AppShell>
            <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-14">
                <section className="text-center max-w-2xl mx-auto space-y-6">
                    <Badge variant="outline" className="text-xs font-medium border-[#4285F4]/30 text-[#1967D2] bg-[#E8F0FE]">
                        GDSC NIT Rourkela &bull; Internal Control Panel
                    </Badge>

                    <div className="flex justify-center">
                        <XangoesLogo size="xl" />
                    </div>

                    <Lead>
                        Centralized fest management platform for <strong>Admins</strong> and{" "}
                        <strong>Super Admins</strong>. Fest participants sign in directly on each fest&apos;s website.
                    </Lead>

                    <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                        {isAuthenticated && isAdmin ? (
                            <>
                                <Button asChild size="lg">
                                    <Link href="/admin" className="flex items-center gap-2">
                                        <LayoutDashboard className="h-4 w-4" />
                                        Open Admin Console
                                    </Link>
                                </Button>
                                {role === "super_admin" && (
                                    <Button asChild variant="outline" size="lg">
                                        <Link href="/admin/developer" className="flex items-center gap-2">
                                            <Code2 className="h-4 w-4" />
                                            Developer API Hub
                                        </Link>
                                    </Button>
                                )}
                            </>
                        ) : (
                            <Button asChild size="lg">
                                <Link href="/login" className="flex items-center gap-2">
                                    <LogIn className="h-4 w-4" />
                                    Admin Sign In
                                </Link>
                            </Button>
                        )}
                    </div>
                </section>

                <section className="grid grid-cols-1 md:grid-cols-3 gap-5">
                    <Card className="border-t-4" style={{ borderTopColor: "#4285F4" }}>
                        <CardHeader className="pb-2">
                            <CardTitle className="text-base flex items-center gap-2">
                                <Sparkles className="h-4 w-4 text-[#4285F4]" />
                                <span>Fest Admins</span>
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="text-sm text-muted-foreground">
                            Scoped strictly to the fest linked by a Super Admin. Manage that fest&apos;s description, events, and registrations.
                        </CardContent>
                    </Card>

                    <Card className="border-t-4" style={{ borderTopColor: "#34A853" }}>
                        <CardHeader className="pb-2">
                            <CardTitle className="text-base flex items-center gap-2">
                                <ShieldCheck className="h-4 w-4 text-[#34A853]" />
                                <span>Super Admins</span>
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="text-sm text-muted-foreground">
                            Register college fests, assign fest admin access by email, and control platform-wide settings.
                        </CardContent>
                    </Card>

                    <Card className="border-t-4" style={{ borderTopColor: "#EA4335" }}>
                        <CardHeader className="pb-2">
                            <CardTitle className="text-base flex items-center gap-2">
                                <Code2 className="h-4 w-4 text-[#EA4335]" />
                                <span>Developer API Hub</span>
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="text-sm text-muted-foreground">
                            Inspect endpoints for events, fests, auth, and payment gateway integrations with copyable cURL snippets.
                        </CardContent>
                    </Card>
                </section>
            </div>
        </AppShell>
    );
}
