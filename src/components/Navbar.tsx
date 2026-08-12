"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuth } from "@/lib/auth-context";

const links = [
  { href: "/categories", label: "Categories" },
  { href: "/products", label: "Products" },
  { href: "/orders", label: "Orders" },
];

export default function Navbar() {
  const { user, logout, isLoading } = useAuth();
  const pathname = usePathname();

  return (
    <header className="border-b border-slate-800 bg-slate-950/95 backdrop-blur sticky top-0 z-20">
      <div className="mx-auto max-w-6xl px-6 h-16 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2 shrink-0">
          <span className="h-7 w-7 rounded-md bg-emerald-500 flex items-center justify-center text-slate-950 font-bold text-sm">
            SS
          </span>
          <span className="font-semibold text-slate-100 tracking-tight">
            ShelfSpace
          </span>
        </Link>

        <nav className="hidden sm:flex items-center gap-1">
          {links.map((link) => {
            const active = pathname.startsWith(link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                  active
                    ? "bg-slate-800 text-emerald-400"
                    : "text-slate-400 hover:text-slate-100 hover:bg-slate-800/60"
                }`}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-3">
          {!isLoading && user ? (
            <>
              <div className="hidden sm:flex flex-col items-end leading-tight">
                <span className="text-sm text-slate-200">{user.name}</span>
                <span className="text-[11px] uppercase tracking-wide text-emerald-500">
                  {user.role}
                </span>
              </div>
              <button
                onClick={logout}
                className="text-sm px-3 py-1.5 rounded-md border border-slate-700 text-slate-300 hover:border-slate-500 hover:text-white transition-colors"
              >
                Log out
              </button>
            </>
          ) : !isLoading ? (
            <>
              <Link
                href="/login"
                className="text-sm px-3 py-1.5 rounded-md text-slate-300 hover:text-white transition-colors"
              >
                Log in
              </Link>
              <Link
                href="/register"
                className="text-sm px-3 py-1.5 rounded-md bg-emerald-500 text-slate-950 font-medium hover:bg-emerald-400 transition-colors"
              >
                Sign up
              </Link>
            </>
          ) : null}
        </div>
      </div>

      <nav className="sm:hidden flex items-center gap-1 px-4 pb-2 -mt-1 overflow-x-auto">
        {links.map((link) => {
          const active = pathname.startsWith(link.href);
          return (
            <Link
              key={link.href}
              href={link.href}
              className={`px-3 py-1.5 rounded-md text-sm font-medium whitespace-nowrap ${
                active
                  ? "bg-slate-800 text-emerald-400"
                  : "text-slate-400 hover:text-slate-100"
              }`}
            >
              {link.label}
            </Link>
          );
        })}
      </nav>
    </header>
  );
}
