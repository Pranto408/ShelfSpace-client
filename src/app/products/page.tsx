"use client";

import { useEffect, useState, FormEvent } from "react";
import Link from "next/link";
import { useAuth, ApiError } from "@/lib/auth-context";
import { apiRequest } from "@/lib/api";
import type { Product, Category } from "@/lib/types";
import { EmptyState, ErrorBanner, Pill, Spinner } from "@/components/ui";

export default function ProductsPage() {
  const { user, token } = useAuth();
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [price, setPrice] = useState("");
  const [stock, setStock] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [formError, setFormError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const loadData = async () => {
    setIsLoading(true);
    setError("");
    try {
      const [productData, categoryData] = await Promise.all([
        apiRequest<Product[]>("/products"),
        apiRequest<Category[]>("/categories"),
      ]);
      setProducts(productData);
      setCategories(categoryData);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Failed to load products");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleCreate = async (e: FormEvent) => {
    e.preventDefault();
    setFormError("");
    setIsSubmitting(true);
    try {
      await apiRequest<Product>("/products", {
        method: "POST",
        token,
        body: {
          title,
          description: description || undefined,
          price: Number(price),
          stock: stock ? Number(stock) : undefined,
          categoryId,
        },
      });
      setTitle("");
      setDescription("");
      setPrice("");
      setStock("");
      setCategoryId("");
      await loadData();
    } catch (err) {
      setFormError(err instanceof ApiError ? err.message : "Failed to create product");
    } finally {
      setIsSubmitting(false);
    }
  };

  const statusTone: Record<string, "success" | "warning" | "danger"> = {
    AVAILABLE: "success",
    OUT_OF_STOCK: "warning",
    DISCONTINUED: "danger",
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-semibold text-slate-100">Products</h1>
        <p className="text-slate-500 text-sm mt-1">
          Live from <code className="text-slate-400">GET /products</code>, including
          each product&apos;s category.
        </p>
      </div>

      {user?.role === "ADMIN" && (
        <form
          onSubmit={handleCreate}
          className="rounded-lg border border-slate-800 bg-slate-900/50 p-5 space-y-4"
        >
          <h2 className="font-medium text-slate-200 text-sm">Add a product</h2>
          {formError && <ErrorBanner message={formError} />}
          {categories.length === 0 ? (
            <p className="text-sm text-amber-400">
              Create a category first &mdash; products require one.
            </p>
          ) : (
            <>
              <div className="grid sm:grid-cols-2 gap-3">
                <input
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Title"
                  className="rounded-md bg-slate-950 border border-slate-700 px-3 py-2 text-sm text-slate-100 focus:border-emerald-500 outline-none"
                />
                <select
                  required
                  value={categoryId}
                  onChange={(e) => setCategoryId(e.target.value)}
                  className="rounded-md bg-slate-950 border border-slate-700 px-3 py-2 text-sm text-slate-100 focus:border-emerald-500 outline-none"
                >
                  <option value="">Select category</option>
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
                <input
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Description (optional)"
                  className="rounded-md bg-slate-950 border border-slate-700 px-3 py-2 text-sm text-slate-100 focus:border-emerald-500 outline-none sm:col-span-2"
                />
                <input
                  required
                  type="number"
                  step="0.01"
                  min="0"
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  placeholder="Price"
                  className="rounded-md bg-slate-950 border border-slate-700 px-3 py-2 text-sm text-slate-100 focus:border-emerald-500 outline-none"
                />
                <input
                  type="number"
                  min="0"
                  value={stock}
                  onChange={(e) => setStock(e.target.value)}
                  placeholder="Stock (default 0)"
                  className="rounded-md bg-slate-950 border border-slate-700 px-3 py-2 text-sm text-slate-100 focus:border-emerald-500 outline-none"
                />
              </div>
              <button
                type="submit"
                disabled={isSubmitting}
                className="rounded-md bg-emerald-500 text-slate-950 font-medium text-sm px-4 py-2 hover:bg-emerald-400 transition-colors disabled:opacity-50"
              >
                {isSubmitting ? "Creating..." : "Create product"}
              </button>
            </>
          )}
        </form>
      )}

      {error && <ErrorBanner message={error} />}

      {isLoading ? (
        <Spinner />
      ) : products.length === 0 ? (
        <EmptyState
          title="No products yet"
          description={
            user?.role === "ADMIN"
              ? "Use the form above to add the first product."
              : "Check back once an admin has added some."
          }
        />
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {products.map((p) => (
            <Link
              key={p.id}
              href={`/products/${p.id}`}
              className="rounded-lg border border-slate-800 bg-slate-900/50 p-4 hover:border-emerald-500/40 hover:bg-slate-900 transition-colors flex flex-col gap-2"
            >
              <div className="flex items-start justify-between gap-2">
                <h3 className="font-medium text-slate-100">{p.title}</h3>
                <Pill tone={statusTone[p.status] ?? "default"}>{p.status}</Pill>
              </div>
              {p.category && (
                <span className="text-xs text-slate-500">{p.category.name}</span>
              )}
              {p.description && (
                <p className="text-sm text-slate-500 line-clamp-2">{p.description}</p>
              )}
              <div className="flex items-center justify-between mt-1 pt-2 border-t border-slate-800">
                <span className="text-emerald-400 font-medium">
                  ${p.price.toFixed(2)}
                </span>
                <span className="text-xs text-slate-500">{p.stock} in stock</span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
