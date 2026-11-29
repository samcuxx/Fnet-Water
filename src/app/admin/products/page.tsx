"use client";

import React, { useCallback, useEffect, useState } from "react";
import { Droplets, Plus, Pencil, Trash2, X } from "lucide-react";
import AppLayout from "@/components/layout/AppLayout";
import AdminPageHeader from "@/components/admin/AdminPageHeader";

type ProductType = "REFILLABLE_BOTTLE" | "TAKEAWAY_BOTTLE" | "BULK_SUPPLY";

interface ProductItem {
  id: string;
  name: string;
  type: ProductType;
  description?: string;
  price: number;
  depositFee?: number;
  stockQuantity?: number;
  unit?: string;
  image?: string;
  isActive?: boolean;
}

export default function AdminProductsPage() {
  const [products, setProducts] = useState<ProductItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<ProductItem | null>(null);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  const [form, setForm] = useState({
    name: "",
    type: "TAKEAWAY_BOTTLE" as ProductType,
    price: "",
    depositFee: "0",
    stockQuantity: "100",
    unit: "pack",
    description: "",
    image: "/images/product/fnet-18l-bottle.jpg",
  });

  const loadProducts = useCallback(async () => {
    try {
      const res = await fetch("/api/products?all=true", { cache: "no-store" });
      const json = await res.json().catch(() => ({}));
      if (json?.success && Array.isArray(json.products)) {
        setProducts(json.products);
      }
    } catch {
      // keep existing
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadProducts();
  }, [loadProducts]);

  const openCreate = () => {
    setEditingProduct(null);
    setForm({
      name: "",
      type: "TAKEAWAY_BOTTLE",
      price: "",
      depositFee: "0",
      stockQuantity: "100",
      unit: "pack",
      description: "",
      image: "/images/product/fnet-18l-bottle.jpg",
    });
    setModalOpen(true);
  };

  const openEdit = (p: ProductItem) => {
    setEditingProduct(p);
    setForm({
      name: p.name,
      type: p.type || "TAKEAWAY_BOTTLE",
      price: String(p.price ?? 0),
      depositFee: String(p.depositFee ?? 0),
      stockQuantity: String(p.stockQuantity ?? 100),
      unit: p.unit || "pack",
      description: p.description || "",
      image: p.image || "/images/product/fnet-18l-bottle.jpg",
    });
    setModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setFeedback(null);
    try {
      const res = await fetch("/api/products", {
        method: editingProduct ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...(editingProduct ? { id: editingProduct.id } : {}),
          name: form.name,
          type: form.type,
          price: Number(form.price),
          depositFee: Number(form.depositFee || 0),
          stockQuantity: Number(form.stockQuantity || 0),
          unit: form.unit,
          description: form.description,
          image: form.image,
        }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok || !json.success) {
        setFeedback({ type: "err", text: json.message || "Could not save product." });
      } else {
        setFeedback({
          type: "ok",
          text: editingProduct ? "Product updated." : "Product added.",
        });
        setModalOpen(false);
        await loadProducts();
      }
    } catch {
      setFeedback({ type: "err", text: "Network error saving product." });
    } finally {
      setSaving(false);
    }
  };

  const handleToggleActive = async (p: ProductItem) => {
    try {
      const res = await fetch("/api/products", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: p.id, isActive: !p.isActive }),
      });
      if (res.ok) await loadProducts();
    } catch {
      // ignore
    }
  };

  const handleDelete = async (p: ProductItem) => {
    try {
      const res = await fetch(`/api/products?id=${encodeURIComponent(p.id)}`, {
        method: "DELETE",
      });
      const json = await res.json().catch(() => ({}));
      if (res.ok && json.success) {
        setFeedback({ type: "ok", text: `"${p.name}" deleted.` });
        await loadProducts();
      } else {
        setFeedback({ type: "err", text: json.message || "Could not delete product." });
      }
    } catch {
      setFeedback({ type: "err", text: "Network error deleting product." });
    }
  };

  return (
    <AppLayout role="ADMIN">
      <div className="space-y-5 pb-8">
        <AdminPageHeader
          title="Products"
          subtitle="Manage water catalog & pricing"
          backHref="/admin"
          rightElement={
            <button
              type="button"
              onClick={openCreate}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#0A84FF] text-white text-[13px] font-semibold active:scale-95 transition-transform cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              Add Product
            </button>
          }
        />

        {feedback && (
          <div
            className={`rounded-2xl px-4 py-3 text-[13px] font-medium flex items-center justify-between ${
              feedback.type === "ok"
                ? "bg-[#34C759]/12 text-[#34C759]"
                : "bg-[#FF3B30]/12 text-[#FF3B30]"
            }`}
          >
            <span>{feedback.text}</span>
            <button onClick={() => setFeedback(null)} className="p-1">
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 animate-pulse">
            {[0, 1, 2, 3, 4, 5].map((i) => (
              <div
                key={i}
                className="rounded-3xl bg-white dark:bg-[#1C1C1E] p-5 space-y-4"
              >
                <div className="h-36 rounded-2xl bg-[#F2F2F7] dark:bg-[#2C2C2E]" />
                <div className="flex items-start justify-between gap-3">
                  <div className="space-y-2">
                    <div className="h-4 w-32 rounded-full bg-[#F2F2F7] dark:bg-[#2C2C2E]" />
                    <div className="h-3 w-20 rounded-full bg-[#F2F2F7] dark:bg-[#2C2C2E]" />
                  </div>
                  <div className="h-7 w-20 rounded-full bg-[#F2F2F7] dark:bg-[#2C2C2E]" />
                </div>
              </div>
            ))}
          </div>
        ) : products.length === 0 ? (
          <div className="rounded-3xl bg-white dark:bg-[#1C1C1E] p-10 text-center">
            <Droplets className="w-8 h-8 text-[#0A84FF] mx-auto mb-2" />
            <p className="text-[15px] font-semibold text-[#1C1C1E] dark:text-white">
              No products in catalog
            </p>
            <button
              type="button"
              onClick={openCreate}
              className="mt-4 inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#0A84FF] text-white text-[13px] font-semibold"
            >
              <Plus className="w-4 h-4" />
              Add First Product
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {products.map((product) => (
              <div
                key={product.id}
                className="rounded-3xl bg-white dark:bg-[#1C1C1E] p-5 flex flex-col justify-between gap-4"
              >
                <div className="h-36 rounded-2xl bg-[#F2F2F7] dark:bg-[#2C2C2E] flex items-center justify-center overflow-hidden p-3 relative">
                  {product.image ? (
                    <img
                      src={product.image}
                      alt={product.name}
                      className="h-full w-auto object-contain"
                    />
                  ) : (
                    <Droplets className="w-10 h-10 text-[#0A84FF]" />
                  )}
                  <button
                    type="button"
                    onClick={() => handleToggleActive(product)}
                    className={`absolute top-2.5 right-2.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${
                      product.isActive !== false
                        ? "bg-[#34C759]/15 text-[#34C759]"
                        : "bg-[#8E8E93]/20 text-[#8E8E93]"
                    }`}
                  >
                    {product.isActive !== false ? "Active" : "Hidden"}
                  </button>
                </div>

                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-[15px] font-bold text-[#1C1C1E] dark:text-white truncate">
                        {product.name}
                      </p>
                      <p className="text-[12.5px] text-[#8E8E93] mt-0.5">
                        {product.unit || "unit"} · {product.stockQuantity ?? 0} in stock
                      </p>
                    </div>
                    <span className="px-3 py-1 rounded-full bg-[#0A84FF]/12 text-[#0A84FF] text-[13px] font-bold tabular-nums shrink-0">
                      GHS {Number(product.price || 0).toFixed(2)}
                    </span>
                  </div>

                  <div className="flex items-center gap-2 pt-1 border-t border-[#F2F2F7] dark:border-[#2C2C2E]">
                    <button
                      type="button"
                      onClick={() => openEdit(product)}
                      className="flex-1 h-9 rounded-full bg-[#F2F2F7] dark:bg-[#2C2C2E] text-[12.5px] font-semibold text-[#1C1C1E] dark:text-white flex items-center justify-center gap-1.5"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(product)}
                      className="h-9 px-3.5 rounded-full bg-[#FF3B30]/12 text-[#FF3B30] text-[12.5px] font-semibold flex items-center justify-center gap-1"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      Delete
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {modalOpen && (
          <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/40 backdrop-blur-sm p-4">
            <form
              onSubmit={handleSave}
              className="w-full max-w-md rounded-3xl bg-white dark:bg-[#1C1C1E] p-6 space-y-4 max-h-[90vh] overflow-y-auto"
            >
              <div className="flex items-center justify-between">
                <h3 className="text-[18px] font-bold text-[#1C1C1E] dark:text-white">
                  {editingProduct ? "Edit Product" : "Add Product"}
                </h3>
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="w-8 h-8 rounded-full bg-[#F2F2F7] dark:bg-[#2C2C2E] flex items-center justify-center text-[#8E8E93]"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="space-y-3">
                <input
                  type="text"
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="Product Name (e.g. 18.9L Refill)"
                  className="w-full h-11 px-4 rounded-2xl bg-[#F2F2F7] dark:bg-[#2C2C2E] text-[14px] text-[#1C1C1E] dark:text-white focus:outline-none"
                />

                <select
                  value={form.type}
                  onChange={(e) =>
                    setForm({ ...form, type: e.target.value as ProductType })
                  }
                  className="w-full h-11 px-4 rounded-2xl bg-[#F2F2F7] dark:bg-[#2C2C2E] text-[14px] text-[#1C1C1E] dark:text-white focus:outline-none"
                >
                  <option value="REFILLABLE_BOTTLE">Refillable Bottle</option>
                  <option value="TAKEAWAY_BOTTLE">Takeaway / Pack</option>
                  <option value="BULK_SUPPLY">Bulk Supply</option>
                </select>

                <div className="grid grid-cols-2 gap-3">
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    required
                    value={form.price}
                    onChange={(e) => setForm({ ...form, price: e.target.value })}
                    placeholder="Price (GHS)"
                    className="w-full h-11 px-4 rounded-2xl bg-[#F2F2F7] dark:bg-[#2C2C2E] text-[14px] text-[#1C1C1E] dark:text-white focus:outline-none"
                  />
                  <input
                    type="number"
                    step="1"
                    min="0"
                    value={form.stockQuantity}
                    onChange={(e) =>
                      setForm({ ...form, stockQuantity: e.target.value })
                    }
                    placeholder="Stock Qty"
                    className="w-full h-11 px-4 rounded-2xl bg-[#F2F2F7] dark:bg-[#2C2C2E] text-[14px] text-[#1C1C1E] dark:text-white focus:outline-none"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <input
                    type="text"
                    value={form.unit}
                    onChange={(e) => setForm({ ...form, unit: e.target.value })}
                    placeholder="Unit (bottle / pack)"
                    className="w-full h-11 px-4 rounded-2xl bg-[#F2F2F7] dark:bg-[#2C2C2E] text-[14px] text-[#1C1C1E] dark:text-white focus:outline-none"
                  />
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    value={form.depositFee}
                    onChange={(e) =>
                      setForm({ ...form, depositFee: e.target.value })
                    }
                    placeholder="Deposit Fee"
                    className="w-full h-11 px-4 rounded-2xl bg-[#F2F2F7] dark:bg-[#2C2C2E] text-[14px] text-[#1C1C1E] dark:text-white focus:outline-none"
                  />
                </div>

                <input
                  type="text"
                  value={form.image}
                  onChange={(e) => setForm({ ...form, image: e.target.value })}
                  placeholder="Image Path"
                  className="w-full h-11 px-4 rounded-2xl bg-[#F2F2F7] dark:bg-[#2C2C2E] text-[14px] text-[#1C1C1E] dark:text-white focus:outline-none"
                />

                <textarea
                  rows={2}
                  value={form.description}
                  onChange={(e) =>
                    setForm({ ...form, description: e.target.value })
                  }
                  placeholder="Short description..."
                  className="w-full p-3.5 rounded-2xl bg-[#F2F2F7] dark:bg-[#2C2C2E] text-[14px] text-[#1C1C1E] dark:text-white focus:outline-none resize-none"
                />
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="flex-1 h-11 rounded-full bg-[#F2F2F7] dark:bg-[#2C2C2E] text-[14px] font-semibold text-[#1C1C1E] dark:text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="flex-1 h-11 rounded-full bg-[#0A84FF] text-white text-[14px] font-semibold disabled:opacity-50"
                >
                  {saving ? "Saving..." : editingProduct ? "Save Changes" : "Add Product"}
                </button>
              </div>
            </form>
          </div>
        )}
      </div>
    </AppLayout>
  );
}
