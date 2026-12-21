import type { Metadata, Viewport } from "next";
import { GeistSans } from "geist/font/sans";
import { GeistMono } from "geist/font/mono";
import "./globals.css";

import { ThemeProvider } from "@/components/providers/theme-provider";
import { Toaster } from "@/components/providers/toaster";
import { CommandPaletteProvider } from "@/components/layout/CommandPalette";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Sidebar } from "@/components/layout/Sidebar";

export const metadata: Metadata = {
  metadataBase: new URL("https://nexusrag.eleventh.dev"),
  title: {
    default: "NexusRAG — Tenant-aware RAG for Python SaaS",
    template: "%s · NexusRAG",
  },
  description:
    "Document Q&A for multi-tenant Python apps. FastAPI, LangGraph and PostgreSQL/pgvector with streaming answers and source citations.",
  applicationName: "NexusRAG",
  authors: [
    { name: "Ignazio De Santis" },
    { name: "Eleventh Solutions", url: "https://eleventh.dev" },
  ],
  creator: "Eleventh Solutions",
  publisher: "Eleventh Solutions",
  keywords: [
    "RAG",
    "document question answering",
    "Python SaaS",
    "FastAPI",
    "LangGraph",
    "PostgreSQL",
    "pgvector",
    "multi-tenant",
  ],
  openGraph: {
    type: "website",
    title: "NexusRAG — Tenant-aware RAG for Python SaaS",
    description:
      "Document Q&A with FastAPI, LangGraph and pgvector. Inspect tenant-scoped retrieval, streaming answers and source citations.",
    siteName: "NexusRAG",
  },
  twitter: {
    card: "summary",
    title: "NexusRAG — Tenant-aware RAG for Python SaaS",
    description:
      "Document Q&A with FastAPI, LangGraph and pgvector. Inspect tenant-scoped retrieval, streaming answers and source citations.",
  },
  icons: {
    icon: [{ url: "/favicon.svg", type: "image/svg+xml" }],
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: dark)", color: "#0b0b0d" },
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
  ],
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      className={`${GeistSans.variable} ${GeistMono.variable}`}
      suppressHydrationWarning
    >
      <body className="font-sans">
        <ThemeProvider>
          <TooltipProvider delayDuration={150}>
            <CommandPaletteProvider>
              <div className="flex h-screen overflow-hidden bg-background text-foreground">
                <Sidebar />
                <main className="flex flex-1 flex-col overflow-hidden">
                  {children}
                </main>
              </div>
              <Toaster />
            </CommandPaletteProvider>
          </TooltipProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
