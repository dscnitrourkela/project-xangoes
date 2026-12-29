import "@/lib/storage";
import "./globals.css";

import type { Metadata } from "next";

import { ThemeProvider } from "@/components/theme-provider";
import { AuthProvider } from "@/context/auth-context";
import { geist, inter } from "@/fonts";

export const metadata: Metadata = {
    title: "Xangoes",
    description: "Xangoes — Admin Console for Campus Fests by GDSC NIT Rourkela",
};

export default function RootLayout({
    children,
}: Readonly<{
    children: React.ReactNode;
}>) {
    return (
        <html lang="en" suppressHydrationWarning>
            <body className={`${geist.variable} ${inter.variable} antialiased`}>
                <div className="dsc-stripe" aria-hidden="true" />
                <ThemeProvider
                    attribute="class"
                    defaultTheme="light"
                    enableSystem={false}
                    disableTransitionOnChange
                >
                    <AuthProvider>
                        {children}
                    </AuthProvider>
                </ThemeProvider>
            </body>
        </html>
    );
}
