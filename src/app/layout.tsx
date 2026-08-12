import type { Metadata } from "next";
import "./globals.css";
import { AuthProvider } from "@/lib/auth-context";
import Navbar from "@/components/Navbar";

export const metadata: Metadata = {
  title: "EJP-13 Store",
  description: "Frontend for the SCIC/EJP-13 backend project",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body
        suppressHydrationWarning
        className="antialiased min-h-screen flex flex-col"
      >
        <AuthProvider>
          <Navbar />
          <main className="flex-1 mx-auto w-full max-w-6xl px-6 py-8">
            {children}
          </main>
          <footer className="border-t border-slate-800 py-6 text-center text-xs text-slate-600">
            ShelfSpace@2026 All Rights Reserved
          </footer>
        </AuthProvider>
      </body>
    </html>
  );
}
