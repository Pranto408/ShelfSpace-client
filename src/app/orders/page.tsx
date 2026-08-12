"use client";

import { useEffect, useState, FormEvent } from "react";
import Link from "next/link";
import { useAuth, ApiError } from "@/lib/auth-context";
import { apiRequest } from "@/lib/api";
import type { Product, Order, OrderStatus } from "@/lib/types";
import { EmptyState, ErrorBanner, Pill, Spinner } from "@/components/ui";

interface CartLine {
  productId: string;
  title: string;
  price: number;
  quantity: number;
}

const statusTone: Record<OrderStatus, "default" | "success" | "warning" | "danger"> = {
  PENDING: "warning",
  CONFIRMED: "default",
  SHIPPED: "default",
  DELIVERED: "success",
  CANCELLED: "danger",
};

export default function OrdersPage() {
  const { user, token } = useAuth();
  const [products, setProducts] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  const [selectedProductId, setSelectedProductId] = useState("");
  const [quantity, setQuantity] = useState("1");
  const [cart, setCart] = useState<CartLine[]>([]);
  const [formError, setFormError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [myOrders, setMyOrders] = useState<Order[]>([]);
  const [allOrders, setAllOrders] = useState<Order[]>([]);
  const [statusUpdating, setStatusUpdating] = useState<string | null>(null);

  const loadProducts = async () => {
    setIsLoading(true);
    setError("");
    try {
      const data = await apiRequest<Product[]>("/products");
      setProducts(data.filter((p) => p.status === "AVAILABLE" && p.stock > 0));
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Failed to load products");
    } finally {
      setIsLoading(false);
    }
  };

  const loadAllOrders = async () => {
    if (user?.role !== "ADMIN") return;
    try {
      const data = await apiRequest<Order[]>("/orders", { token });
      setAllOrders(data);
    } catch {
      // silently ignore — admin list is a bonus view
    }
  };

  useEffect(() => {
    loadProducts();
    loadAllOrders();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  const addToCart = () => {
    const product = products.find((p) => p.id === selectedProductId);
    if (!product) return;
    const qty = Math.max(1, Number(quantity) || 1);

    setCart((prev) => {
      const existing = prev.find((l) => l.productId === product.id);
      if (existing) {
        return prev.map((l) =>
          l.productId === product.id ? { ...l, quantity: l.quantity + qty } : l
        );
      }
      return [...prev, { productId: product.id, title: product.title, price: product.price, quantity: qty }];
    });
    setSelectedProductId("");
    setQuantity("1");
  };

  const removeFromCart = (productId: string) => {
    setCart((prev) => prev.filter((l) => l.productId !== productId));
  };

  const cartTotal = cart.reduce((sum, l) => sum + l.price * l.quantity, 0);

  const handlePlaceOrder = async (e: FormEvent) => {
    e.preventDefault();
    if (cart.length === 0) {
      setFormError("Add at least one product to the order first.");
      return;
    }
    setFormError("");
    setIsSubmitting(true);
    try {
      const order = await apiRequest<Order>("/orders", {
        method: "POST",
        token,
        body: {
          items: cart.map((l) => ({ productId: l.productId, quantity: l.quantity })),
        },
      });
      setMyOrders((prev) => [order, ...prev]);
      setCart([]);
      await loadProducts();
      await loadAllOrders();
    } catch (err) {
      setFormError(err instanceof ApiError ? err.message : "Failed to place order");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleStatusChange = async (orderId: string, status: OrderStatus) => {
    setStatusUpdating(orderId);
    try {
      await apiRequest<Order>(`/orders/${orderId}/status`, {
        method: "PATCH",
        token,
        body: { status },
      });
      await loadAllOrders();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Failed to update status");
    } finally {
      setStatusUpdating(null);
    }
  };

  if (!user) {
    return (
      <div className="max-w-md">
        <h1 className="text-2xl font-semibold text-slate-100">Orders</h1>
        <p className="text-slate-500 text-sm mt-2">
          <Link href="/login" className="text-emerald-400 hover:underline">
            Log in
          </Link>{" "}
          to place an order.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-10">
      <div>
        <h1 className="text-2xl font-semibold text-slate-100">Orders</h1>
        <p className="text-slate-500 text-sm mt-1">
          Build an order from available products, then submit it to{" "}
          <code className="text-slate-400">POST /orders</code>.
        </p>
      </div>

      {error && <ErrorBanner message={error} />}

      <section className="rounded-lg border border-slate-800 bg-slate-900/50 p-5 space-y-4">
        <h2 className="font-medium text-slate-200 text-sm">Build an order</h2>

        {isLoading ? (
          <Spinner />
        ) : products.length === 0 ? (
          <EmptyState title="No available products" description="Check back once products are in stock." />
        ) : (
          <>
            <div className="grid sm:grid-cols-[1fr_auto_auto] gap-3 items-center">
              <select
                value={selectedProductId}
                onChange={(e) => setSelectedProductId(e.target.value)}
                className="rounded-md bg-slate-950 border border-slate-700 px-3 py-2 text-sm text-slate-100 focus:border-emerald-500 outline-none"
              >
                <option value="">Select a product</option>
                {products.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.title} — ${p.price.toFixed(2)} ({p.stock} in stock)
                  </option>
                ))}
              </select>
              <input
                type="number"
                min="1"
                value={quantity}
                onChange={(e) => setQuantity(e.target.value)}
                className="w-24 rounded-md bg-slate-950 border border-slate-700 px-3 py-2 text-sm text-slate-100 focus:border-emerald-500 outline-none"
              />
              <button
                type="button"
                onClick={addToCart}
                disabled={!selectedProductId}
                className="rounded-md border border-slate-700 text-slate-200 text-sm px-4 py-2 hover:border-emerald-500 hover:text-emerald-400 transition-colors disabled:opacity-40"
              >
                Add
              </button>
            </div>

            {cart.length > 0 && (
              <div className="space-y-2 pt-2 border-t border-slate-800">
                {cart.map((line) => (
                  <div
                    key={line.productId}
                    className="flex items-center justify-between text-sm"
                  >
                    <span className="text-slate-300">
                      {line.title} × {line.quantity}
                    </span>
                    <div className="flex items-center gap-3">
                      <span className="text-slate-500">
                        ${(line.price * line.quantity).toFixed(2)}
                      </span>
                      <button
                        onClick={() => removeFromCart(line.productId)}
                        className="text-xs text-slate-600 hover:text-rose-400 transition-colors"
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                ))}
                <div className="flex items-center justify-between text-sm font-medium pt-2 border-t border-slate-800">
                  <span className="text-slate-200">Total</span>
                  <span className="text-emerald-400">${cartTotal.toFixed(2)}</span>
                </div>
              </div>
            )}

            <form onSubmit={handlePlaceOrder}>
              {formError && <div className="mb-3"><ErrorBanner message={formError} /></div>}
              <button
                type="submit"
                disabled={isSubmitting || cart.length === 0}
                className="rounded-md bg-emerald-500 text-slate-950 font-medium text-sm px-4 py-2 hover:bg-emerald-400 transition-colors disabled:opacity-50"
              >
                {isSubmitting ? "Placing order..." : "Place order"}
              </button>
            </form>
          </>
        )}
      </section>

      {myOrders.length > 0 && (
        <section className="space-y-3">
          <h2 className="text-lg font-medium text-slate-200">Placed this session</h2>
          <div className="space-y-3">
            {myOrders.map((o) => (
              <div key={o.id} className="rounded-lg border border-slate-800 bg-slate-900/30 p-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-slate-400">
                    Order #{o.id.slice(0, 8)}
                  </span>
                  <Pill tone={statusTone[o.status]}>{o.status}</Pill>
                </div>
                <ul className="mt-2 text-sm text-slate-300 space-y-1">
                  {o.items.map((item) => (
                    <li key={item.id}>
                      {item.product?.title ?? item.productId} × {item.quantity} — $
                      {(item.price * item.quantity).toFixed(2)}
                    </li>
                  ))}
                </ul>
                <div className="mt-2 pt-2 border-t border-slate-800 text-sm font-medium text-emerald-400">
                  Total: ${o.totalPrice.toFixed(2)}
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {user.role === "ADMIN" && (
        <section className="space-y-3">
          <h2 className="text-lg font-medium text-slate-200">All orders (admin)</h2>
          {allOrders.length === 0 ? (
            <EmptyState title="No orders yet" />
          ) : (
            <div className="overflow-x-auto rounded-lg border border-slate-800">
              <table className="w-full text-sm">
                <thead className="bg-slate-900/70 text-slate-400">
                  <tr>
                    <th className="text-left px-4 py-2.5 font-medium">Order</th>
                    <th className="text-left px-4 py-2.5 font-medium">Customer</th>
                    <th className="text-left px-4 py-2.5 font-medium">Total</th>
                    <th className="text-left px-4 py-2.5 font-medium">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800">
                  {allOrders.map((o) => (
                    <tr key={o.id}>
                      <td className="px-4 py-2.5 text-slate-300">#{o.id.slice(0, 8)}</td>
                      <td className="px-4 py-2.5 text-slate-400">{o.user?.name ?? "—"}</td>
                      <td className="px-4 py-2.5 text-emerald-400">
                        ${o.totalPrice.toFixed(2)}
                      </td>
                      <td className="px-4 py-2.5">
                        <select
                          value={o.status}
                          disabled={statusUpdating === o.id}
                          onChange={(e) =>
                            handleStatusChange(o.id, e.target.value as OrderStatus)
                          }
                          className="rounded-md bg-slate-950 border border-slate-700 px-2 py-1 text-xs text-slate-100 focus:border-emerald-500 outline-none disabled:opacity-50"
                        >
                          {["PENDING", "CONFIRMED", "SHIPPED", "DELIVERED", "CANCELLED"].map(
                            (s) => (
                              <option key={s} value={s}>
                                {s}
                              </option>
                            )
                          )}
                        </select>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      )}
    </div>
  );
}
