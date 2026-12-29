"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import {
    createUserWithEmailAndPassword,
    GoogleAuthProvider,
    onAuthStateChanged,
    signInWithEmailAndPassword,
    signInWithPopup,
    signOut,
    type User,
} from "firebase/auth";
import { ShieldAlert } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/context/auth-context";
import { createSession, type SessionData } from "@/lib/api";
import { auth } from "@/lib/firebase";
import type { UserRole } from "@/types/api";

type Mode = "login" | "sign-up";

/**
 * Xangoes Admin-only Firebase Auth UI.
 * Only accounts granted `admin` or `super_admin` by a Super Admin may enter.
 * Fest participants sign in on the fest website itself (not here).
 */
export function AuthPanel({ mode }: { mode: Mode }) {
    const router = useRouter();
    const { syncSession, logout } = useAuth();
    const [user, setUser] = useState<User | null>(null);
    const [ready, setReady] = useState(false);
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [session, setSession] = useState<SessionData | null>(null);

    useEffect(() => {
        if (!auth) {
            setReady(true);
            return;
        }
        return onAuthStateChanged(auth, async (next) => {
            setUser(next);
            setReady(true);
            if (!next) {
                setSession(null);
                return;
            }

            try {
                const [{ status, body }, token] = await Promise.all([
                    createSession(),
                    next.getIdToken(),
                ]);

                if (body.success && body.data) {
                    const data = body.data;
                    setSession(data);
                    setError(null);

                    if (data.admin) {
                        const resolvedRole: UserRole = data.admin.isSuperAdmin
                            ? "super_admin"
                            : "admin";

                        syncSession(
                            {
                                id: data.user.id,
                                email: data.user.email,
                                name: data.user.name || next.displayName || data.user.email,
                                role: resolvedRole,
                                mobile: data.user.mobile ?? undefined,
                                college: data.user.college ?? undefined,
                                festID: data.admin.festID ?? null,
                            },
                            token
                        );
                    } else {
                        // Do not keep a participant session inside the Xangoes Admin console
                        logout();
                    }
                } else {
                    setError(`Server rejected session (${status}): ${body.message}`);
                }
            } catch (err) {
                setError(err instanceof Error ? err.message : "Failed to contact server");
            }
        });
    }, [syncSession, logout]);

    async function run(action: () => Promise<unknown>) {
        setBusy(true);
        setError(null);
        try {
            await action();
        } catch (e) {
            setError(e instanceof Error ? e.message : "Something went wrong");
        } finally {
            setBusy(false);
        }
    }

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!auth) {
            setError("Firebase is not configured in this environment.");
            return;
        }
        const firebaseAuth = auth;
        run(() =>
            mode === "sign-up"
                ? createUserWithEmailAndPassword(firebaseAuth, email, password)
                : signInWithEmailAndPassword(firebaseAuth, email, password)
        );
    };

    const google = () => {
        if (!auth) {
            setError("Firebase is not configured in this environment.");
            return;
        }
        const firebaseAuth = auth;
        return run(() => signInWithPopup(firebaseAuth, new GoogleAuthProvider()));
    };

    const handleSignOut = async () => {
        logout();
        if (auth) await signOut(auth);
        setSession(null);
    };

    if (!ready) return <p className="p-6 text-sm text-muted-foreground text-center">Loading…</p>;

    if (user) {
        const isSuperAdmin = !!session?.admin?.isSuperAdmin;
        const isAdmin = !!session?.admin;

        return (
            <div className="flex flex-col gap-4">
                <p className="text-sm text-muted-foreground text-center">
                    Signed in as <strong className="text-foreground">{user.email}</strong>
                </p>

                {session ? (
                    isAdmin ? (
                        <div className="rounded-xl border border-border bg-muted/40 p-4 space-y-3">
                            <div className="flex items-center justify-between gap-2">
                                <span className="text-sm font-medium text-foreground">
                                    {session.user.name || session.user.email}
                                </span>
                                <Badge variant={isSuperAdmin ? "destructive" : "info"}>
                                    {isSuperAdmin ? "Super Admin" : "Admin"}
                                </Badge>
                            </div>
                            {!isSuperAdmin && session.admin?.festID && (
                                <p className="text-xs text-muted-foreground">
                                    Linked fest:{" "}
                                    <code className="text-foreground font-semibold">
                                        {session.admin.festID}
                                    </code>
                                </p>
                            )}
                            <div className="flex flex-col gap-2 pt-1">
                                <Button onClick={() => router.push("/admin")}>
                                    Open Admin Console
                                </Button>
                                {isSuperAdmin && (
                                    <Button
                                        variant="outline"
                                        onClick={() => router.push("/admin/developer")}
                                    >
                                        Open Developer API Hub
                                    </Button>
                                )}
                            </div>
                        </div>
                    ) : (
                        <div className="rounded-xl border border-[#EA4335]/30 bg-[#EA4335]/10 p-4 space-y-2 text-sm">
                            <div className="flex items-center gap-2 font-semibold text-[#EA4335]">
                                <ShieldAlert className="h-4 w-4 shrink-0" />
                                <span>Admin access required</span>
                            </div>
                            <p className="text-xs text-foreground/80">
                                <strong>Xangoes</strong> is strictly for <strong>Admins</strong> and{" "}
                                <strong>Super Admins</strong>. Participant sign-in happens directly on
                                the fest website.
                            </p>
                            <p className="text-xs text-muted-foreground">
                                If you are a fest organiser, ask a Super Admin to grant access to{" "}
                                <strong>{user.email}</strong>.
                            </p>
                        </div>
                    )
                ) : (
                    !error && (
                        <p className="text-sm text-muted-foreground text-center">
                            Verifying admin permissions…
                        </p>
                    )
                )}

                {error && <p className="text-sm text-[#EA4335] text-center">{error}</p>}
                <Button variant="outline" onClick={handleSignOut}>
                    Sign out
                </Button>
            </div>
        );
    }

    const isSignUp = mode === "sign-up";
    return (
        <div className="flex flex-col gap-4">
            <Button onClick={google} disabled={busy} className="w-full">
                Continue with Google
            </Button>

            <div className="relative flex items-center py-1">
                <div className="flex-grow border-t border-border" />
                <span className="mx-3 shrink text-xs text-muted-foreground">or email</span>
                <div className="flex-grow border-t border-border" />
            </div>

            <form onSubmit={submit} className="flex flex-col gap-3">
                <input
                    type="email"
                    required
                    placeholder="Admin email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="h-10 rounded-lg border border-input bg-background px-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                />
                <input
                    type="password"
                    required
                    minLength={6}
                    placeholder="Password (min 6 characters)"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="h-10 rounded-lg border border-input bg-background px-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                />
                <Button type="submit" variant="outline" disabled={busy}>
                    {isSignUp ? "Register email" : "Sign in with email"}
                </Button>
            </form>
            {error && <p className="text-sm text-[#EA4335] text-center">{error}</p>}
        </div>
    );
}
