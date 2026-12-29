"use client";

import React, { useCallback, useEffect, useState } from "react";
import { CheckCircle2, Search, XCircle } from "lucide-react";

import { H1, P } from "@/components/ui/typography";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { TransactionDTO, xangoesApi } from "@/lib/xangoes-api";

export default function AdminTransactionsPage() {
    const [transactions, setTransactions] = useState<TransactionDTO[]>([]);
    const [searchTerm, setSearchTerm] = useState("");
    const [typeFilter, setTypeFilter] = useState("ALL");
    const [verificationFilter, setVerificationFilter] = useState("ALL");
    const [loading, setLoading] = useState(true);
    const [feedback, setFeedback] = useState<string | null>(null);

    const loadTransactions = useCallback(async () => {
        setLoading(true);
        try {
            const res = await xangoesApi.listAdminTransactions({
                type: typeFilter === "ALL" ? undefined : typeFilter,
                isVerified:
                    verificationFilter === "ALL"
                        ? undefined
                        : verificationFilter === "VERIFIED",
                limit: 100,
            });
            setTransactions((res.data as TransactionDTO[]) || []);
        } catch (err: unknown) {
            setFeedback(err instanceof Error ? err.message : "Failed to load transactions");
        } finally {
            setLoading(false);
        }
    }, [typeFilter, verificationFilter]);

    useEffect(() => {
        loadTransactions();
    }, [loadTransactions]);

    const filtered = transactions.filter((tx) => {
        if (!searchTerm) return true;
        const q = searchTerm.toLowerCase();
        return (
            tx.id.toLowerCase().includes(q) ||
            (tx.transactionID || "").toLowerCase().includes(q) ||
            tx.userID.toLowerCase().includes(q) ||
            (tx.comment || "").toLowerCase().includes(q)
        );
    });

    const handleReview = async (id: string, action: "APPROVE" | "REJECT") => {
        setFeedback(null);
        try {
            await xangoesApi.reviewAdminTransaction(id, {
                action,
                rejectionReason: action === "REJECT" ? "Rejected by administrator" : undefined,
            });
            setFeedback(`Transaction ${action === "APPROVE" ? "approved" : "rejected"}.`);
            await loadTransactions();
        } catch (err: unknown) {
            setFeedback(err instanceof Error ? err.message : "Review action failed");
        }
    };

    return (
        <div className="space-y-8">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-border pb-6">
                <div>
                    <H1>Transactions &amp; Verification</H1>
                    <P className="text-muted-foreground mt-1">
                        Audit payment references, inspect evidence, and verify or reject delegate fees.
                    </P>
                </div>
            </div>

            {feedback && (
                <div className="rounded-md border border-border bg-muted/40 px-4 py-3 text-sm">
                    {feedback}
                </div>
            )}

            <div className="flex flex-col sm:flex-row gap-3">
                <div className="relative flex-1">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <input
                        type="text"
                        placeholder="Search by user ID, reference ID, or note..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="h-10 w-full rounded-md border border-input bg-background pl-9 pr-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                    />
                </div>
                <select
                    value={typeFilter}
                    onChange={(e) => setTypeFilter(e.target.value)}
                    className="h-10 rounded-md border border-input bg-background px-3 text-sm"
                >
                    <option value="ALL">All Types</option>
                    <option value="REGISTRATION">Registration</option>
                    <option value="EVENT">Event</option>
                    <option value="MERCH">Merch</option>
                </select>
                <select
                    value={verificationFilter}
                    onChange={(e) => setVerificationFilter(e.target.value)}
                    className="h-10 rounded-md border border-input bg-background px-3 text-sm"
                >
                    <option value="ALL">All States</option>
                    <option value="VERIFIED">Verified</option>
                    <option value="PENDING">Pending / Unverified</option>
                </select>
            </div>

            {loading ? (
                <Card className="animate-pulse h-48" />
            ) : filtered.length === 0 ? (
                <Card>
                    <CardContent className="py-10 text-center text-sm text-muted-foreground">
                        No transactions found.
                    </CardContent>
                </Card>
            ) : (
                <div className="space-y-4">
                    {filtered.map((tx) => (
                        <Card key={tx.id}>
                            <CardContent className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                                <div className="space-y-1">
                                    <div className="flex items-center gap-2">
                                        <span className="font-bold text-lg">₹{tx.amount}</span>
                                        <Badge variant="outline">{tx.type}</Badge>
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
                                        User: {tx.userID} • Ref: {tx.transactionID || tx.id}
                                    </p>
                                    {tx.comment && (
                                        <p className="text-xs text-muted-foreground">{tx.comment}</p>
                                    )}
                                    {tx.screenshot && (
                                        <a
                                            href={tx.screenshot}
                                            target="_blank"
                                            rel="noreferrer"
                                            className="text-xs underline text-primary"
                                        >
                                            View Payment Evidence
                                        </a>
                                    )}
                                </div>
                                {!tx.isVerified && tx.status !== "REJECTED" && (
                                    <div className="flex items-center gap-2">
                                        <Button
                                            size="sm"
                                            onClick={() => handleReview(tx.id, "APPROVE")}
                                        >
                                            <CheckCircle2 className="mr-1.5 h-4 w-4" />
                                            Approve
                                        </Button>
                                        <Button
                                            size="sm"
                                            variant="destructive"
                                            onClick={() => handleReview(tx.id, "REJECT")}
                                        >
                                            <XCircle className="mr-1.5 h-4 w-4" />
                                            Reject
                                        </Button>
                                    </div>
                                )}
                            </CardContent>
                        </Card>
                    ))}
                </div>
            )}
        </div>
    );
}
