"use client";

import React, { useCallback, useEffect, useState } from "react";
import { Droplets } from "lucide-react";
import AppLayout from "@/components/layout/AppLayout";
import AdminPageHeader from "@/components/admin/AdminPageHeader";

interface ProductItem {
  id: string;
  name: string;
  size?: string;
  priceGHS?: number;
  price?: number;
  category?: string;
  image?: string;
  inStock?: boolean;
}

export default function AdminProductsPage() {
  const [products, setProducts] = useState<ProductItem[]>([]);
  const [loading, setLoading] = useState(true);

  const loadProducts = useCallback(async () => {
    try {
      const res = await fetch("/api/products", { cache: "no-store" });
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

  return (
    <AppLayout role="ADMIN">
      <div className="space-y-5 pb-8">
        <AdminPageHeader
          title="Products"
          subtitle="Active water catalog & pricing"
          backHref="/admin"
        />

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
              No active products
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {products.map((product) => {
              const price = Number(product.priceGHS ?? product.price ?? 0);
              return (
                <div
                  key={product.id}
                  className="rounded-3xl bg-white dark:bg-[#1C1C1E] p-5 flex flex-col justify-between gap-4"
                >
                  <div className="h-36 rounded-2xl bg-[#F2F2F7] dark:bg-[#2C2C2E] flex items-center justify-center overflow-hidden p-3">
                    {product.image ? (
                      <img
                        src={product.image}
                        alt={product.name}
                        className="h-full w-auto object-contain"
                      />
                    ) : (
                      <Droplets className="w-10 h-10 text-[#0A84FF]" />
                    )}
                  </div>

                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-[15px] font-bold text-[#1C1C1E] dark:text-white truncate">
                        {product.name}
                      </p>
                      <p className="text-[12.5px] text-[#8E8E93] mt-0.5">
                        {product.size || product.category || "Water Product"}
                      </p>
                    </div>
                    <span className="px-3 py-1 rounded-full bg-[#0A84FF]/12 text-[#0A84FF] text-[13px] font-bold tabular-nums shrink-0">
                      GHS {price.toFixed(2)}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </AppLayout>
  );
}
