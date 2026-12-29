"use client";

import React from "react";
import { cn } from "@/lib/utils";

const LETTERS: Array<{ ch: string; color: string }> = [
    { ch: "X", color: "#4285F4" },
    { ch: "a", color: "#EA4335" },
    { ch: "n", color: "#FBBC04" },
    { ch: "g", color: "#4285F4" },
    { ch: "o", color: "#34A853" },
    { ch: "e", color: "#EA4335" },
    { ch: "s", color: "#FBBC04" },
];

export function XangoesLogo({
    size = "md",
    showMark = true,
    className,
}: {
    size?: "sm" | "md" | "lg" | "xl";
    showMark?: boolean;
    className?: string;
}) {
    const textSize =
        size === "sm"
            ? "text-base"
            : size === "lg"
            ? "text-3xl"
            : size === "xl"
            ? "text-5xl sm:text-6xl"
            : "text-xl";

    const dotSize = size === "sm" ? "h-2 w-2" : size === "lg" ? "h-2.5 w-2.5" : "h-2.5 w-2.5";

    return (
        <span className={cn("inline-flex items-center gap-2 font-bold tracking-tight select-none", className)}>
            {showMark && (
                <span className="inline-grid grid-cols-2 gap-0.5 shrink-0" aria-hidden="true">
                    <span className={cn(dotSize, "rounded-full")} style={{ backgroundColor: "#4285F4" }} />
                    <span className={cn(dotSize, "rounded-full")} style={{ backgroundColor: "#EA4335" }} />
                    <span className={cn(dotSize, "rounded-full")} style={{ backgroundColor: "#FBBC04" }} />
                    <span className={cn(dotSize, "rounded-full")} style={{ backgroundColor: "#34A853" }} />
                </span>
            )}
            <span className={cn(textSize, "leading-none")}>
                {LETTERS.map((item, idx) => (
                    <span key={idx} style={{ color: item.color }}>
                        {item.ch}
                    </span>
                ))}
            </span>
        </span>
    );
}
