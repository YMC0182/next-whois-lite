import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import Footer from "@/components/Footer";

const geistSans = Geist({
    variable: "--font-geist-sans",
    subsets: ["latin"],
});

const geistMono = Geist_Mono({
    variable: "--font-geist-mono",
    subsets: ["latin"],
});

export const metadata: Metadata = {
    title: "Whois 查询 - 保护隐私安全 无后台无记录",
    description: "一款简洁的开源 whois 查询工具，无后台无缓存无记录，保护隐私安全",
    icons: {
        icon: 'favicon.svg'
    }
};

export const viewport: Viewport = {
    width: 'device-width',
    initialScale: 1,
    maximumScale: 1,
};

export default function RootLayout({
    children,
}: Readonly<{
    children: React.ReactNode;
}>) {
    return (
        <html
            lang="en"
            className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
        >
            <body className="font-sans bg-white dark:bg-black text-neutral-900 dark:text-neutral-100" suppressHydrationWarning>
                {children}
                {process.env.DISABLE_COPY !== 'true' && <Footer />}
            </body>
        </html>
    );
}
