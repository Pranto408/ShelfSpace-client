"use client";

import Link from "next/link";
import { useAuth } from "@/lib/auth-context";

const modules = [
  {
    href: "/categories",
    title: "Categories",
    description: "Browse product categories. Admins can create, edit, and remove them.",
  },
  {
    href: "/products",
    title: "Products",
    description: "Browse the catalog. Admins can add new products under a category.",
  },
  {
    href: "/orders",
    title: "Orders",
    description: "Place an order for one or more products and track its status.",
  },
];

export default function HomePage() {
  const { user, isLoading } = useAuth();

  return (
    <div className="space-y-12">
      <section className="pt-6 pb-2">
        <p className="text-emerald-500 text-sm font-medium tracking-wide uppercase mb-3">
          SCIC / EJP&#8209;13
        </p>
        <h1 className="text-4xl sm:text-5xl font-semibold tracking-tight text-slate-100 max-w-2xl">
          A small store, wired straight to the backend API.
        </h1>
        <p className="mt-4 text-slate-400 max-w-xl">
          Every action here &mdash; signing in, browsing products, leaving a review,
          placing an order &mdash; goes through the Express + Prisma + PostgreSQL
          backend in real time.
        </p>

        {!isLoading && !user && (
          <div className="mt-6 flex gap-3">
            <Link
              href="/register"
              className="px-4 py-2 rounded-md bg-emerald-500 text-slate-950 font-medium text-sm hover:bg-emerald-400 transition-colors"
            >
              Create an account
            </Link>
            <Link
              href="/login"
              className="px-4 py-2 rounded-md border border-slate-700 text-slate-200 text-sm hover:border-slate-500 transition-colors"
            >
              Log in
            </Link>
          </div>
        )}

        {!isLoading && user && (
          <div className="mt-6">
            <Link
              href="/products"
              className="px-4 py-2 rounded-md bg-emerald-500 text-slate-950 font-medium text-sm hover:bg-emerald-400 transition-colors inline-block"
            >
              Browse products
            </Link>
          </div>
        )}
      </section>

      <section className="grid sm:grid-cols-3 gap-4">
        {modules.map((m) => (
          <Link
            key={m.href}
            href={m.href}
            className="rounded-lg border border-slate-800 bg-slate-900/50 p-5 hover:border-emerald-500/40 hover:bg-slate-900 transition-colors"
          >
            <h2 className="font-medium text-slate-100">{m.title}</h2>
            <p className="text-sm text-slate-500 mt-1.5">{m.description}</p>
          </Link>
        ))}
      </section>
    </div>
  );
}
