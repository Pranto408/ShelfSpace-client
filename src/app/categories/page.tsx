"use client";

import { useEffect, useState, FormEvent } from "react";
import { useAuth, ApiError } from "@/lib/auth-context";
import { apiRequest } from "@/lib/api";
import type { Category } from "@/lib/types";
import { EmptyState, ErrorBanner, Spinner } from "@/components/ui";

export default function CategoriesPage() {
  const { user, token } = useAuth();
  const [categories, setCategories] = useState<Category[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [formError, setFormError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const loadCategories = async () => {
    setIsLoading(true);
    setError("");
    try {
      const data = await apiRequest<Category[]>("/categories");
      setCategories(data);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Failed to load categories");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadCategories();
  }, []);

  const handleCreate = async (e: FormEvent) => {
    e.preventDefault();
    setFormError("");
    setIsSubmitting(true);
    try {
      await apiRequest<Category>("/categories", {
        method: "POST",
        token,
        body: { name, description: description || undefined },
      });
      setName("");
      setDescription("");
      await loadCategories();
    } catch (err) {
      setFormError(err instanceof ApiError ? err.message : "Failed to create category");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await apiRequest(`/categories/${id}`, { method: "DELETE", token });
      await loadCategories();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Failed to delete category");
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-semibold text-slate-100">Categories</h1>
        <p className="text-slate-500 text-sm mt-1">
          Product categories fetched live from{" "}
          <code className="text-slate-400">GET /categories</code>.
        </p>
      </div>

      {user?.role === "ADMIN" && (
        <form
          onSubmit={handleCreate}
          className="rounded-lg border border-slate-800 bg-slate-900/50 p-5 space-y-4"
        >
          <h2 className="font-medium text-slate-200 text-sm">Add a category</h2>
          {formError && <ErrorBanner message={formError} />}
          <div className="grid sm:grid-cols-2 gap-3">
            <input
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Name (e.g. Electronics)"
              className="rounded-md bg-slate-950 border border-slate-700 px-3 py-2 text-sm text-slate-100 focus:border-emerald-500 outline-none"
            />
            <input
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Description (optional)"
              className="rounded-md bg-slate-950 border border-slate-700 px-3 py-2 text-sm text-slate-100 focus:border-emerald-500 outline-none"
            />
          </div>
          <button
            type="submit"
            disabled={isSubmitting}
            className="rounded-md bg-emerald-500 text-slate-950 font-medium text-sm px-4 py-2 hover:bg-emerald-400 transition-colors disabled:opacity-50"
          >
            {isSubmitting ? "Creating..." : "Create category"}
          </button>
        </form>
      )}

      {error && <ErrorBanner message={error} />}

      {isLoading ? (
        <Spinner />
      ) : categories.length === 0 ? (
        <EmptyState
          title="No categories yet"
          description={
            user?.role === "ADMIN"
              ? "Use the form above to create the first one."
              : "Check back once an admin has added some."
          }
        />
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {categories.map((c) => (
            <div
              key={c.id}
              className="rounded-lg border border-slate-800 bg-slate-900/50 p-4"
            >
              <div className="flex items-start justify-between gap-2">
                <h3 className="font-medium text-slate-100">{c.name}</h3>
                {user?.role === "ADMIN" && (
                  <button
                    onClick={() => handleDelete(c.id)}
                    className="text-xs text-slate-500 hover:text-rose-400 transition-colors shrink-0"
                  >
                    Delete
                  </button>
                )}
              </div>
              {c.description && (
                <p className="text-sm text-slate-500 mt-1.5">{c.description}</p>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
