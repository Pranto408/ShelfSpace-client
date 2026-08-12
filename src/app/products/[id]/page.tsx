"use client";

import { useEffect, useState, FormEvent, use } from "react";
import Link from "next/link";
import { useAuth, ApiError } from "@/lib/auth-context";
import { apiRequest } from "@/lib/api";
import type { Product, Review } from "@/lib/types";
import { EmptyState, ErrorBanner, Pill, Spinner } from "@/components/ui";

export default function ProductDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const { user, token } = useAuth();

  const [product, setProduct] = useState<Product | null>(null);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  const [rating, setRating] = useState("5");
  const [comment, setComment] = useState("");
  const [formError, setFormError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const loadData = async () => {
    setIsLoading(true);
    setError("");
    try {
      const [productData, reviewData] = await Promise.all([
        apiRequest<Product>(`/products/${id}`),
        apiRequest<Review[]>("/reviews"),
      ]);
      setProduct(productData);
      setReviews(reviewData.filter((r) => r.productId === id));
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Failed to load product");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const handleReviewSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setFormError("");
    setIsSubmitting(true);
    try {
      await apiRequest<Review>("/reviews", {
        method: "POST",
        token,
        body: { productId: id, rating: Number(rating), comment: comment || undefined },
      });
      setComment("");
      setRating("5");
      await loadData();
    } catch (err) {
      setFormError(err instanceof ApiError ? err.message : "Failed to submit review");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading) return <Spinner />;

  if (error || !product) {
    return <ErrorBanner message={error || "Product not found"} />;
  }

  const statusTone: Record<string, "success" | "warning" | "danger"> = {
    AVAILABLE: "success",
    OUT_OF_STOCK: "warning",
    DISCONTINUED: "danger",
  };

  const avgRating =
    reviews.length > 0
      ? (reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length).toFixed(1)
      : null;

  return (
    <div className="space-y-10">
      <Link href="/products" className="text-sm text-slate-500 hover:text-slate-300">
        &larr; Back to products
      </Link>

      <div className="rounded-lg border border-slate-800 bg-slate-900/50 p-6">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h1 className="text-2xl font-semibold text-slate-100">{product.title}</h1>
            {product.category && (
              <span className="text-sm text-slate-500">{product.category.name}</span>
            )}
          </div>
          <Pill tone={statusTone[product.status] ?? "default"}>{product.status}</Pill>
        </div>

        {product.description && (
          <p className="text-slate-400 mt-4">{product.description}</p>
        )}

        <div className="flex items-center gap-6 mt-5 pt-5 border-t border-slate-800">
          <span className="text-2xl font-semibold text-emerald-400">
            ${product.price.toFixed(2)}
          </span>
          <span className="text-sm text-slate-500">{product.stock} in stock</span>
          {avgRating && (
            <span className="text-sm text-slate-400">
              ★ {avgRating} ({reviews.length} review{reviews.length === 1 ? "" : "s"})
            </span>
          )}
        </div>
      </div>

      <section className="space-y-4">
        <h2 className="text-lg font-medium text-slate-200">Reviews</h2>

        {user ? (
          <form
            onSubmit={handleReviewSubmit}
            className="rounded-lg border border-slate-800 bg-slate-900/50 p-5 space-y-3"
          >
            {formError && <ErrorBanner message={formError} />}
            <div className="flex items-center gap-3">
              <label className="text-sm text-slate-400">Rating</label>
              <select
                value={rating}
                onChange={(e) => setRating(e.target.value)}
                className="rounded-md bg-slate-950 border border-slate-700 px-3 py-1.5 text-sm text-slate-100 focus:border-emerald-500 outline-none"
              >
                {[5, 4, 3, 2, 1].map((n) => (
                  <option key={n} value={n}>
                    {n} star{n === 1 ? "" : "s"}
                  </option>
                ))}
              </select>
            </div>
            <textarea
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="Share your thoughts (optional)"
              rows={2}
              className="w-full rounded-md bg-slate-950 border border-slate-700 px-3 py-2 text-sm text-slate-100 focus:border-emerald-500 outline-none"
            />
            <button
              type="submit"
              disabled={isSubmitting}
              className="rounded-md bg-emerald-500 text-slate-950 font-medium text-sm px-4 py-2 hover:bg-emerald-400 transition-colors disabled:opacity-50"
            >
              {isSubmitting ? "Submitting..." : "Submit review"}
            </button>
          </form>
        ) : (
          <p className="text-sm text-slate-500">
            <Link href="/login" className="text-emerald-400 hover:underline">
              Log in
            </Link>{" "}
            to leave a review.
          </p>
        )}

        {reviews.length === 0 ? (
          <EmptyState title="No reviews yet" description="Be the first to leave one." />
        ) : (
          <div className="space-y-3">
            {reviews.map((r) => (
              <div
                key={r.id}
                className="rounded-lg border border-slate-800 bg-slate-900/30 p-4"
              >
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-slate-200">
                    {r.user?.name ?? "Anonymous"}
                  </span>
                  <span className="text-sm text-amber-400">
                    {"★".repeat(r.rating)}
                    <span className="text-slate-700">{"★".repeat(5 - r.rating)}</span>
                  </span>
                </div>
                {r.comment && (
                  <p className="text-sm text-slate-500 mt-1.5">{r.comment}</p>
                )}
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
