"use client";

import React from "react";
import Link from "next/link";

import { AuthPanel } from "@/components/auth-panel";
import { XangoesLogo } from "@/components/xangoes-logo";
import {
    Card,
    CardContent,
    CardDescription,
    CardFooter,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";

export default function SignUpPage() {
    return (
        <div className="min-h-screen flex items-center justify-center bg-muted px-4 py-12 sm:px-6 lg:px-8">
            <div className="w-full max-w-md space-y-6">
                <div className="text-center space-y-2">
                    <Link href="/" className="inline-flex justify-center hover:opacity-85 transition-opacity">
                        <XangoesLogo size="lg" />
                    </Link>
                    <p className="text-sm text-muted-foreground">
                        GDSC NIT Rourkela &bull; Admin Onboarding
                    </p>
                </div>

                <Card className="shadow-sm border-border">
                    <CardHeader className="text-center pb-4">
                        <CardTitle>Register Admin Account</CardTitle>
                        <CardDescription>
                            Create your Firebase identity, then ask a Super Admin to link your fest role.
                        </CardDescription>
                    </CardHeader>

                    <CardContent>
                        <AuthPanel mode="sign-up" />
                    </CardContent>

                    <CardFooter className="flex flex-col gap-1 text-center border-t border-border py-4">
                        <p className="text-xs text-muted-foreground">
                            Already registered?{" "}
                            <Link href="/login" className="font-semibold text-primary hover:underline">
                                Sign in
                            </Link>
                        </p>
                        <p className="text-xs text-muted-foreground">
                            Fest participants sign in directly on the fest website, not here.
                        </p>
                    </CardFooter>
                </Card>
            </div>
        </div>
    );
}
