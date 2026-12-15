import type { Metadata, Viewport } from "next";
import { Poppins } from "next/font/google";
import { RouteProvider } from "@/providers/router-provider";
import { Theme } from "@/providers/theme";
import "@/styles/globals.css";
import { cx } from "@/utils/cx";

const poppins = Poppins({
    subsets: ["latin", "latin-ext"],
    weight: ["400", "500", "700"],
    display: "swap",
    variable: "--font-poppins",
});

export const metadata: Metadata = {
    title: "Life Plan Academy — panel",
    description: "Panel trenerów i administracji Life Plan Academy",
};

export const viewport: Viewport = {
    themeColor: "#FFD803",
    colorScheme: "light",
};

export default function RootLayout({
    children,
}: Readonly<{
    children: React.ReactNode;
}>) {
    return (
        <html lang="en" suppressHydrationWarning>
            <body className={cx(poppins.variable, "bg-primary font-body antialiased")}>
                <RouteProvider>
                    <Theme>{children}</Theme>
                </RouteProvider>
            </body>
        </html>
    );
}
